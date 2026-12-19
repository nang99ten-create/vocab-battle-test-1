"""Cắt bộ ảnh chiêu thức theo chuẩn gói mô tả (dùng chung cho Amanzo v4 và Zhalech).

Chuẩn của tác giả:
  * Ảnh động tác: lưới 3 × 2, ô 512 × 384, mốc chân CỐ ĐỊNH (224, 346) trong mọi ô.
    -> giữ đúng mốc này (không tự đo tâm thân) để chuyển động vẽ sẵn trong ô
       (bước tới, trượt, nhún) không bị triệt tiêu.
  * Dải hiệu ứng: 3 × 1, ô 512 × 512, mốc giữa (256, 256); ảnh đơn (vd 1920 × 960) mốc ở giữa ảnh.
    Mỗi khung có thể có điểm neo riêng (đầu đũa, đầu sao chổi, mảnh lá vàng…) do mô tả quy định.

Một chiêu dùng MỘT tỉ lệ U (px ô -> đơn vị game) cho cả thân lẫn hiệu ứng; U lưu vào
khóa `sc` của hiệu ứng để game vẽ hiệu ứng đúng cỡ so với thân.
"""
import glob, hashlib, os, re
import numpy as np
from PIL import Image

FOOT = (224, 346)
PAD = 6


def cells(img, cols, rows):
    W, H = img.size
    for r in range(rows):
        for c in range(cols):
            yield img.crop((c * W // cols, r * H // rows, (c + 1) * W // cols, (r + 1) * H // rows))


def bbox(a, th=8):
    ys, xs = np.where(a[..., 3] > th)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def save(im, path, fx=False):
    # hiệu ứng: lưu KHÔNG nén mất dữ liệu -> giữ nguyên quầng sáng / hạt mờ của ảnh gốc
    if fx: im.save(path, 'WEBP', lossless=True, quality=100, method=4)
    else: im.save(path, 'WEBP', quality=90, method=6, alpha_quality=95)
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:9]


def frames_of(pattern):
    """Đọc mọi tệp *-NN-MM.(webp|png) hoặc *-NN.(webp|png) theo số khung."""
    out = {}
    for f in sorted(glob.glob(pattern)):
        nums = [int(x) for x in re.findall(r'-(\d+)(?:-(\d+))?\.\w+$', f)[0] if x]
        a, b = nums[0], nums[-1]
        img = Image.open(f).convert('RGBA')
        n = b - a + 1
        cs = [img] if n == 1 else list(cells(img, 3, 2 if n == 6 else 1))
        assert len(cs) == n, f
        for i, c in enumerate(cs):
            out[a + i] = c
    return out


def stand_height(cell, th=60):
    x0, y0, x1, y1 = bbox(np.array(cell), th)
    return FOOT[1] - y0


def cut_poses(frames, U, prefix, outdir, tips=None):
    """frames: {n: ô 512x384}. Trả {tên: meta}. tips: {n: (x, y) trong ô} -> meta['tip']."""
    poses = {}
    for n, cell in sorted(frames.items()):
        a = np.array(cell)
        x0, y0, x1, y1 = bbox(a)
        x0, y0 = max(0, min(x0 - PAD, FOOT[0] - 4)), max(0, y0 - PAD)
        x1, y1 = min(a.shape[1], max(x1 + PAD, FOOT[0] + 4)), min(a.shape[0], max(y1 + PAD, FOOT[1] + 2))
        crop = cell.crop((x0, y0, x1, y1))
        w, h = round(crop.width * U), round(crop.height * U)
        name = f'{prefix}{n:02d}'
        v = save(crop.resize((w, h), Image.LANCZOS), os.path.join(outdir, name + '.webp'))
        m = {'ax': round((FOOT[0] - x0) * U, 2), 'gy': round((FOOT[1] - y0) * U, 2), 'w': w, 'h': h, 'v': v}
        if tips and n in tips:
            m['tip'] = [round((tips[n][0] - x0) * U, 2), round((tips[n][1] - y0) * U, 2)]
        poses[name] = m
    return poses


def cut_fx(frames, U, prefix, outdir, anchors=None):
    """frames: {n: ô}. anchors: {n: (x, y) trong ô}; mặc định là giữa ô."""
    fx = {}
    for n, c in sorted(frames.items()):
        a = np.array(c)
        x0, y0, x1, y1 = bbox(a, 0)   # giữ mọi điểm sáng mờ (không cắt hạt bụi / quầng)
        x0, y0, x1, y1 = max(0, x0 - PAD), max(0, y0 - PAD), min(a.shape[1], x1 + PAD), min(a.shape[0], y1 + PAD)
        ax, ay = (anchors or {}).get(n, (c.width / 2, c.height / 2))
        name = f'{prefix}{n:02d}'
        v = save(c.crop((x0, y0, x1, y1)), os.path.join(outdir, name + '.webp'), fx=True)
        fx[name] = {'cx': round(ax - x0, 2), 'cy': round(ay - y0, 2), 'w': x1 - x0, 'h': y1 - y0,
                    'u': c.height, 'sc': round(U, 4), 'v': v}
    return fx
