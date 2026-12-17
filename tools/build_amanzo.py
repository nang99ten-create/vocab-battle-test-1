#!/usr/bin/env python3
"""AMANZO – pháp sư hệ Mộc. Cắt ảnh Gemini (gemini_raw/amanzo) thành sprite cho game.

  python3 tools/build_amanzo.py [--qa qa/]
  -> sprites/amanzo/{idle,nho,<tư thế>}.webp, sprites/amanzo/fx/<hiệu ứng>.webp, public/amdata.js (số đo, đừng sửa tay)

Tư thế (nền trắng, 3 tư thế/ảnh, quay phải):  a1_* -> h1_01..h1_09 (đánh thường 1), a2_* -> h2_01..h2_09 (đánh thường 2),
  c_* -> c01..c24 (liên kích), f_* -> f01..f18 (kết liễu).  Hiệu ứng (nền đen, không có nhân vật):  fx_<tên>_3_01_03.png
  = 3 khung nhỏ trong 3 ô bằng nhau -> <tên>1..<tên>3 ; fx_<tên>.png = 1 hiệu ứng lớn cả ảnh.
Mỗi bảng Gemini vẽ nhân vật hơi to/nhỏ khác nhau -> đo bề ngang khuôn mặt (vùng da) của từng bảng để đưa mọi tư thế về cùng tỉ lệ.
Neo chân: ax = giữa hai đế giày, gy = đế giày (tư thế nhảy cộng thêm AIR px để nhân vật lơ lửng đúng chỗ, không teleport).
Hiệu ứng: mép ô / mép ảnh được làm mờ dần (khung viền trống) để nét vẽ không bị cắt vuông.
"""
import argparse, glob, hashlib, json, os, re, time
import numpy as np, cv2
from PIL import Image
from build_gemini_sheet import kill_sparkle, figures, matte_white, matte_black

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'gemini_raw', 'amanzo')
OUT = os.path.join(ROOT, 'sprites', 'amanzo')
PX = 0.6                 # tỉ lệ lưu ảnh tư thế (dáng đứng ~410 px)
FACE = 57.0              # bề ngang mặt chuẩn (px ảnh gốc) ứng với PX
PREFIX = {'a1': 'h1_', 'a2': 'h2_', 'c': 'c', 'f': 'f'}
AIR = {'c16': 70, 'c17': 95, 'c18': 55}     # nhảy lên không (px ảnh lưu)
BAND = 45                # neo chân: lấy cả hai chiếc giày (45 px phía trên đế thấp nhất)
IDLE = 'h1_09'
FXN = {'a1': 'sl', 'a2': 'rt'}             # tên ngắn: sl = lá chém, rt = rễ gai
SOLID = {'rt', 'cv', 'cb2', 'fb2', 'fb3', 'fb4'}        # thân rễ/cây/nắm đấm gỗ: đặc, không trong suốt
GROUND = {'rt', 'cv', 'cb2', 'fb1', 'fb3', 'fb4'}       # mọc từ mặt đất: neo ở đáy
FXSC = {'cb1': .9, 'cb2': .9, 'cb3': .9, 'fb1': .9, 'fb2': .9, 'fb3': .9, 'fb4': .9}


def save(arr, path, q=90):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    Image.fromarray(arr).save(path, 'WEBP', quality=q, alpha_quality=100, method=4)
    return hashlib.md5(open(path, 'rb').read()).hexdigest()[:6]


def face_w(rgb, core):
    ys, xs = np.where(core)
    r, g, b = [rgb[..., i].astype(int) for i in range(3)]
    skin = core & (r > 190) & (r - b > 30) & (r > g) & (g > b)
    skin[ys.min() + 330:] = False
    n, lab, st, _ = cv2.connectedComponentsWithStats(skin.astype(np.uint8), 8)
    return float(st[1 + np.argmax(st[1:, 4]), 2]) if n > 1 else FACE


def poses(meta, qa):
    for p in sorted(glob.glob(os.path.join(RAW, '*.png'))):
        m = re.fullmatch(r'(a1|a2|c|f)_3_(\d+)_(\d+)\.png', os.path.basename(p))
        if not m: continue
        start = int(m[2])
        rgb = np.array(Image.open(p).convert('RGB'))
        a = matte_white(kill_sparkle(rgb.copy(), (255, 255, 255)))
        masks = figures(a, cols=3, rows=1)
        cores = [mk & (a[..., 3] > 128) for mk in masks]
        fw = float(np.median([face_w(rgb, c) for c in cores]))
        s = PX * FACE / fw
        for i, (mk, core) in enumerate(zip(masks, cores)):
            name = f'{PREFIX[m[1]]}{start + i:02d}'
            if any(v.any() for v in (core[0], core[-1], core[:, 0], core[:, -1])):
                raise ValueError(f'Tư thế chạm mép ảnh (bị cắt): {p} {name}')
            ys, xs = np.where(mk)
            y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            cut = a[y0:y1, x0:x1].copy(); cut[..., 3] = np.where(mk[y0:y1, x0:x1], cut[..., 3], 0)
            h, w = cut.shape[:2]
            d = cv2.resize(cut, (round(w * s), round(h * s)), interpolation=cv2.INTER_AREA)
            d = kill_fringe(d)
            al = d[..., 3] > 128
            yy, xx = np.where(al); gy = int(yy.max())
            band = cv2.morphologyEx(al.astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))[max(0, gy - BAND):gy + 1]
            cols = np.where(band.any(0))[0]
            ax = (cols.min() + cols.max() + 1) / 2 if len(cols) else d.shape[1] / 2
            v = save(d, f'{OUT}/{name}.webp')
            meta['pose'][name] = dict(w=d.shape[1], h=d.shape[0], ax=round(float(ax), 1), gy=float(gy + 1 + AIR.get(name, 0)), v=v)
    # dáng đứng + ảnh chọn nhân vật (cao 420)
    meta['pose']['idle'] = dict(meta['pose'][IDLE])
    im = np.array(Image.open(f'{OUT}/{IDLE}.webp').convert('RGBA'))
    meta['pose']['idle']['v'] = save(im, f'{OUT}/idle.webp', 92)
    k = 420 / im.shape[0]
    n = cv2.resize(im, (round(im.shape[1] * k), 420), interpolation=cv2.INTER_AREA)
    save(n, f'{OUT}/nho.webp'); meta['nho'] = dict(w=n.shape[1], h=n.shape[0])


def matte_wood(rgb, thr=60):
    """Nền đen -> alpha cho rễ/cây/nắm đấm gỗ: thân gỗ đặc 100%, quầng sáng tối quanh nó vẫn trong suốt theo độ sáng."""
    f = rgb.astype(np.float32); mx = f.max(2)
    ag = np.clip((mx - 14) / 190, 0, 1) ** .85
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    brown = (r >= g) & (r - b >= 6) & (mx > 16)      # bóng tối nâu dưới thân gỗ vẫn là gỗ (không bị khoét lỗ)
    m = ((mx > thr) | brown).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats((1 - m).astype(np.uint8), 4)
    for i in range(1, n):
        if st[i, 4] < 1200: m[lab == i] = 1          # bóng tối nhỏ bên trong thân gỗ
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8); keep = np.zeros_like(m)
    for i in range(1, n):
        if st[i, 4] >= 1500: keep[lab == i] = 1
    keep = cv2.erode(keep, np.ones((3, 3), np.uint8))
    a = np.maximum(ag, cv2.GaussianBlur(keep.astype(np.float32), (9, 9), 2.5))[..., None]
    col = np.where(a > .02, f / np.maximum(a, .02), 0)
    return np.dstack([np.clip(col, 0, 255), a[..., 0] * 255]).astype(np.uint8)


def kill_fringe(d, depth=7):
    """Xoá viền trắng/xám nhạt bám quanh thân (nét viền do nền trắng để lại)."""
    for _ in range(2):
        al = (d[..., 3] > 20).astype(np.uint8)
        dist = cv2.distanceTransform(al, cv2.DIST_L2, 3)
        c = d[..., :3].astype(np.int16)
        pale = (c.min(2) > 175) & (c.max(2) - c.min(2) < 45)
        kill = pale & (dist > 0) & (dist <= depth)
        d[..., 3] = np.where(kill, 0, d[..., 3])
    a = d[..., 3].astype(np.float32); sm = cv2.GaussianBlur(a, (3, 3), .7)
    d[..., 3] = np.minimum(a, sm).astype(np.uint8)          # mép mượt, không răng cưa
    return d


def fade(shape, k):
    h, w = shape
    fy = np.clip(np.minimum(np.arange(h), h - 1 - np.arange(h)) / max(1, h * k), 0, 1)
    fx = np.clip(np.minimum(np.arange(w), w - 1 - np.arange(w)) / max(1, w * k), 0, 1)
    return (np.minimum(fy[:, None], fx[None, :]) ** 1.5)


def fx(meta):
    for p in sorted(glob.glob(os.path.join(RAW, 'fx', '*.png'))):
        m = re.fullmatch(r'fx_([a-z0-9]+?)(?:_3_(\d+)_(\d+))?\.png', os.path.basename(p))
        key, start = FXN.get(m[1], m[1]), int(m[2] or 1)
        rgb = kill_sparkle(np.array(Image.open(p).convert('RGB')), (0, 0, 0))
        H, W = rgb.shape[:2]
        cells = [rgb[:, round(W * i / 3):round(W * (i + 1) / 3)] for i in range(3)] if m[2] else [rgb]
        for i, c in enumerate(cells):
            c = c.copy()
            if m[2]: c[:6] = 0; c[-6:] = 0; c[:, :6] = 0; c[:, -6:] = 0     # vạch kẻ ô
            a = (matte_wood if key in SOLID else matte_black)(c)
            a[..., 3] = (a[..., 3] * fade(a.shape[:2], .07 if m[2] else .05)).astype(np.uint8)
            ys, xs = np.where(a[..., 3] > 10)
            if not len(ys): raise ValueError(f'Ô hiệu ứng rỗng: {p} {i}')
            cut = a[max(0, ys.min() - 4):ys.max() + 5, max(0, xs.min() - 4):xs.max() + 5]
            sc = FXSC.get(key, 1)
            if sc != 1: cut = cv2.resize(cut, (round(cut.shape[1] * sc), round(cut.shape[0] * sc)), interpolation=cv2.INTER_AREA)
            name = f'{key}{start + i}' if m[2] else key
            h, w = cut.shape[:2]
            wg = cut[..., 3].astype(float) ** 2; yy, xx = np.indices(wg.shape); sm = wg.sum()
            cx, cy = (xx * wg).sum() / sm, (yy * wg).sum() / sm
            if key in GROUND:
                al = cut[..., 3] > 90; rows = np.where(al.any(1))[0]; cy = rows.max() - (rows.max() - rows.min()) * .06
            v = save(cut, f'{OUT}/fx/{name}.webp', 88)
            meta['fx'][name] = dict(w=w, h=h, cx=round(float(cx), 1), cy=round(float(cy), 1), v=v)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--qa'); ap.add_argument('--only', default='pose,fx'); a = ap.parse_args()
    meta = dict(pose={}, fx={}, nho={}, v=time.strftime('%m%d%H'))
    dp = os.path.join(ROOT, 'public', 'amdata.js')
    if a.only != 'pose,fx' and os.path.exists(dp):
        old = json.loads(re.search(r'AMD=(\{.*\});', open(dp).read()).group(1)); meta.update({k: old[k] for k in ('pose', 'fx', 'nho')})
    if 'pose' in a.only: meta['pose'] = {}; poses(meta, a.qa)
    if 'fx' in a.only: meta['fx'] = {}; fx(meta)
    open(os.path.join(ROOT, 'public', 'amdata.js'), 'w').write(
        '/* Số đo ảnh Amanzo, sinh bởi tools/build_amanzo.py. Đừng sửa tay. */\nwindow.AMD=' + json.dumps(meta, separators=(',', ':')) + ';\n')
    print('pose', len(meta['pose']), 'fx', len(meta['fx']))


if __name__ == '__main__':
    main()
