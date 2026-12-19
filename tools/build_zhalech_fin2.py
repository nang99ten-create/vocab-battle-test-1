"""Zhalech – đòn kết liễu HẮC NHẬT PHÁN QUYẾT (48 khung thân + 48 khung hiệu ứng).

    python3 tools/build_zhalech_fin2.py

Nguồn: gemini_raw/zhalech/fin-v2/ (Zhalech-KL-*.webp = thân, Hac-Nhat-FX-*.webp = hiệu ứng).
Ra:    public/sprites/zhalech/f01..f48.webp, public/sprites/zhalech/fx/ffx01..ffx48.webp
       và cập nhật public/zhdata.js (thay toàn bộ khóa fNN / ffxNN cũ).

Thân: ô 512x384, chung đường đất G0 và tỉ lệ U (khung 01 cao bằng k01 của liên kích)
để không nhảy cỡ khi chuyển giữa các chiêu. ax = tâm thân (trung vị alpha ở hàng giữa).
Hiệu ứng: ô 512x512 (bộ 3) hoặc ảnh đơn 1920x960; mọi ảnh vẽ tâm mục tiêu ở giữa ô,
nên điểm neo là (256,256) / (960,480). u = cạnh đứng của ô gốc.
"""
import glob, hashlib, json, os, re
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'gemini_raw', 'zhalech', 'fin-v2')
OUT = os.path.join(ROOT, 'public', 'sprites', 'zhalech')
DATA = os.path.join(ROOT, 'public', 'zhdata.js')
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

src = open(DATA, encoding='utf8').read()
d = json.loads(re.match(r'window\.ZHD=(.*);\s*$', src, re.S).group(1))

# ---------------- thân ----------------
body = []
for f in sorted(glob.glob(os.path.join(RAW, 'Zhalech-KL-*.webp'))):
    body += list(cells(Image.open(f).convert('RGBA'), 3, 2))
assert len(body) == 48
grounded = list(range(0, 9)) + [43, 44, 45, 46, 47]          # khung 01-09, 44-48 chạm đất
G0 = float(np.median([bbox(np.array(body[i]))[3] for i in grounded]))
b1 = bbox(np.array(body[0]), 60)
U = 522.0 / (b1[3] - b1[1])                                   # k01 đứng cao ~522 px
poses = {}
for i, cell in enumerate(body):
    a = np.array(cell)
    x0, y0, x1, y1 = bbox(a)
    x0, y0, x1, y1 = max(0, x0 - PAD), max(0, y0 - PAD), min(a.shape[1], x1 + PAD), min(a.shape[0], y1 + PAD)
    al = a[..., 3].astype(float)
    m0, m1 = int(y0 + (y1 - y0) * .3), int(y0 + (y1 - y0) * .7)
    col = (al[m0:m1] * (al[m0:m1] > 170)).sum(0)
    cs = np.cumsum(col); ax = float(np.searchsorted(cs, cs[-1] / 2)) if cs[-1] else (x0 + x1) / 2
    crop = cell.crop((x0, y0, x1, y1))
    w, h = round(crop.width * U), round(crop.height * U)
    n = f'f{i + 1:02d}'
    v = save(crop.resize((w, h), Image.LANCZOS), os.path.join(OUT, n + '.webp'))
    poses[n] = {'ax': round((ax - x0) * U, 2), 'gy': round((G0 - y0) * U, 2), 'w': w, 'h': h, 'v': v}

# ---------------- hiệu ứng ----------------
fx = {}
for f in sorted(glob.glob(os.path.join(RAW, 'Hac-Nhat-FX-*.webp'))):
    nums = [int(x) for x in re.findall(r'FX-(\d+)(?:-(\d+))?', f)[0] if x]
    frames = list(range(nums[0], nums[-1] + 1))
    img = Image.open(f).convert('RGBA')
    cs = [img] if len(frames) == 1 else list(cells(img, 3, 1))
    assert len(cs) == len(frames), f
    for c, n in zip(cs, frames):
        a = np.array(c)
        x0, y0, x1, y1 = bbox(a, 0)   # giữ mọi điểm sáng mờ (không cắt hạt bụi / quầng)
        x0, y0, x1, y1 = max(0, x0 - PAD), max(0, y0 - PAD), min(a.shape[1], x1 + PAD), min(a.shape[0], y1 + PAD)
        name = f'ffx{n:02d}'
        v = save(c.crop((x0, y0, x1, y1)), os.path.join(OUT, 'fx', name + '.webp'), fx=True)
        fx[name] = {'cx': round(c.width / 2 - x0, 2), 'cy': round(c.height / 2 - y0, 2),
                    'w': x1 - x0, 'h': y1 - y0, 'u': c.height, 'v': v}
assert len(fx) == 48

# ---------------- zhdata.js ----------------
for k in [k for k in d['pose'] if re.match(r'^f\d\d$', k)]: del d['pose'][k]
for k in [k for k in d['fx'] if re.match(r'^ffx\d\d$', k)]: del d['fx'][k]
d['pose'].update(poses); d['fx'].update(fx)
d['pose'] = dict(sorted(d['pose'].items())); d['fx'] = dict(sorted(d['fx'].items()))
out = 'window.ZHD=' + json.dumps(d, sort_keys=True, separators=(',', ':'), default=float) + ';\n'
open(DATA, 'w', encoding='utf8').write(out)
print('G0', G0, 'U', round(U, 3))
for n in ('f01', 'f20', 'f38', 'f48'): print(n, poses[n])
for n in ('ffx01', 'ffx34', 'ffx38'): print(n, fx[n])
