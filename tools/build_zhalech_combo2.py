"""Zhalech – liên kích mới (48 khung thân + 36 khung hiệu ứng).

    python3 tools/build_zhalech_combo2.py

Nguồn: gemini_raw/zhalech/combo-v2/ (sheet1..8 = thân, fx01..14 = hiệu ứng).
Ra:    public/sprites/zhalech/k01..k48.webp, public/sprites/zhalech/fx/x05..x45.webp
       và cập nhật public/zhdata.js (khóa pose kNN, fx xNN; bỏ khóa liên kích cũ).

Thân: ô 512x384, nền trong suốt. Mọi khung dùng CHUNG một đường đất (G0) và
một tỉ lệ phóng (U) để nhân vật không nhảy cỡ giữa các khung; khung bay giữ
nguyên độ cao Gemini vẽ. ax = tâm thân (trung vị alpha ở hàng giữa).
Hiệu ứng: ô 512x512; mọi khung trong một tấm giữ chung toạ độ ô nên chuyển
động vẽ sẵn (vòng chém trôi sang phải, chữ X hội tụ…) được giữ nguyên. cx,cy
là điểm neo (tâm ô, hoặc đầu sao chổi / tâm vụ nổ), u = cạnh ô gốc.
"""
import hashlib, json, os, re
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'gemini_raw', 'zhalech', 'combo-v2')
OUT = os.path.join(ROOT, 'public', 'sprites', 'zhalech')
DATA = os.path.join(ROOT, 'public', 'zhdata.js')
U = 1.70           # 307 px (đứng, ảnh mới) -> ~520 px (idle trong game)
PAD = 6

def cells(img, cols, rows):
    W, H = img.size
    for r in range(rows):
        for c in range(cols):
            yield img.crop((c * W // cols, r * H // rows, (c + 1) * W // cols, (r + 1) * H // rows))

def bbox(a, th=8):
    ys, xs = np.where(a[..., 3] > th)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

def save(im, path, fx=False):
    # hiệu ứng: lưu KHÔNG nén mất dữ liệu -> giữ nguyên quầng sáng / hạt mờ của ảnh gốc
    if fx: im.save(path, 'WEBP', lossless=True, quality=100, method=4)
    else: im.save(path, 'WEBP', quality=90, method=6, alpha_quality=95)
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:9]

# ---------------- thân ----------------
order = [8, 7, 6, 5, 4, 3, 2, 1]                 # k01..k48 theo mô tả chiêu
body = []
for s in order:
    body += list(cells(Image.open(os.path.join(RAW, f'sheet{s}.webp')).convert('RGBA'), 3, 2))
grounded = list(range(0, 18)) + [42, 43, 44, 45, 46, 47]   # k01-18, k43-48 chạm đất
feet = [bbox(np.array(c))[3] for i, c in enumerate(body) if i in grounded]
G0 = float(np.median(feet))
poses = {}
for i, cell in enumerate(body):
    a = np.array(cell)
    x0, y0, x1, y1 = bbox(a)
    x0, y0, x1, y1 = max(0, x0 - PAD), max(0, y0 - PAD), min(a.shape[1], x1 + PAD), min(a.shape[0], y1 + PAD)
    al = a[..., 3].astype(float)
    mid0, mid1 = int(y0 + (y1 - y0) * .3), int(y0 + (y1 - y0) * .7)
    col = (al[mid0:mid1] * (al[mid0:mid1] > 170)).sum(0)
    cs = np.cumsum(col); ax = float(np.searchsorted(cs, cs[-1] / 2)) if cs[-1] else (x0 + x1) / 2
    crop = cell.crop((x0, y0, x1, y1))
    w, h = round(crop.width * U), round(crop.height * U)
    n = f'k{i + 1:02d}'
    v = save(crop.resize((w, h), Image.LANCZOS), os.path.join(OUT, n + '.webp'))
    poses[n] = {'ax': round((ax - x0) * U, 2), 'gy': round((G0 - y0) * U, 2), 'w': w, 'h': h, 'v': v}

# ---------------- hiệu ứng ----------------
fxmap = {1: [5, 6, 7], 2: [8, 9, 10], 3: [12, 13, 14], 4: [15, 16, 17], 5: [20, 21, 22], 6: [23, 24, 25],
         7: [27, 28, 29], 8: [30, 31, 32], 9: [34, 35, 36], 10: [37, 38, 39], 11: [40], 12: [41], 13: [42], 14: [43, 44, 45]}
fx = {}
def bright_center(a, lower=False):
    rgb = a[..., :3].astype(int); m = (rgb.min(2) > 235) & (a[..., 3] > 200)
    if lower: m[: a.shape[0] // 2] = False
    ys, xs = np.where(m)
    return float(np.median(xs)), float(np.median(ys))
for f, frames in fxmap.items():
    img = Image.open(os.path.join(RAW, f'fx{f:02d}.webp')).convert('RGBA')
    cs = [img] if len(frames) == 1 else list(cells(img, 3, 1))
    arr = [np.array(c) for c in cs]
    if f == 14:   # khói đọng trên mặt đất: neo ở chân khối khói chung
        bb = [bbox(a, 40) for a in arr]
        anchor = [((min(b[0] for b in bb) + max(b[2] for b in bb)) / 2, max(b[3] for b in bb) - 10)] * 3
    elif f in (11, 12, 13):
        anchor = [bright_center(arr[0], True)]
    else:
        anchor = [(256.0, 256.0)] * len(cs)
    if f == 10:   # x38, x39 là sao chổi đang lao: neo ở đầu (điểm sáng thấp-phải nhất)
        for j in (1, 2):
            a = arr[j]; m = (a[..., 3] > 200) & (a[..., :3].astype(int).max(2) > 150)
            ys, xs = np.where(m); k = np.argmax(xs + ys); anchor[j] = (float(xs[k]), float(ys[k]))
    for j, (c, a, n) in enumerate(zip(cs, arr, frames)):
        x0, y0, x1, y1 = bbox(a, 0)   # giữ mọi điểm sáng mờ (không cắt hạt bụi / quầng)
        x0, y0, x1, y1 = max(0, x0 - PAD), max(0, y0 - PAD), min(a.shape[1], x1 + PAD), min(a.shape[0], y1 + PAD)
        name = f'x{n:02d}'
        v = save(c.crop((x0, y0, x1, y1)), os.path.join(OUT, 'fx', name + '.webp'), fx=True)
        fx[name] = {'cx': round(anchor[j][0] - x0, 2), 'cy': round(anchor[j][1] - y0, 2), 'w': int(x1 - x0), 'h': int(y1 - y0),
                    'u': c.height, 'v': v}

# ---------------- zhdata.js ----------------
src = open(DATA, encoding='utf8').read()
d = json.loads(re.match(r'window\.ZHD=(.*);\s*$', src, re.S).group(1))
OLD_FX = re.compile(r'^(cfx\d+|vortex\d|abyss|collapse|burst|burstStart|burstEnd|finBurst)$')
for k in [k for k in d['pose'] if re.match(r'^c\d\d$', k)]:
    del d['pose'][k]; p = os.path.join(OUT, k + '.webp'); os.path.exists(p) and os.remove(p)
for k in [k for k in d['fx'] if OLD_FX.match(k)]:
    del d['fx'][k]; p = os.path.join(OUT, 'fx', k + '.webp'); os.path.exists(p) and os.remove(p)
d['pose'].update(poses); d['fx'].update(fx)
d['pose'] = dict(sorted(d['pose'].items())); d['fx'] = dict(sorted(d['fx'].items()))
out = 'window.ZHD=' + json.dumps(d, sort_keys=True, separators=(',', ':'), default=float) + ';\n'
open(DATA, 'w', encoding='utf8').write(out)
print('G0', G0, 'poses', len(poses), 'fx', len(fx))
for n in ('k01', 'k19', 'k32', 'k48'): print(n, poses[n])
for n in ('x07', 'x38', 'x40', 'x41', 'x43'): print(n, fx[n])
