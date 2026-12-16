#!/usr/bin/env python3
"""Dựng ảnh nhân vật Richter (hệ Thổ) -> sprites/richter/*.webp + public/rcdata.js.
Dùng:  python3 tools/build_richter.py --src <thư mục chứa p1..p6.png (tư thế) và e1..e4.png (hiệu ứng)> [--card <ảnh đứng>]

Nguồn: mỗi ảnh là bảng 6 khung (3 cột x 2 hàng, nền đen) do Gemini vẽ:
  p1 đập tay xuống đất (a1..a6)   p2 nâng đá + ném (b1..b6)   p3 bắn đá liên hoàn (c1..c6)   p4 dậm chân + đấm đất (d1..d6)
  p5 mở đầu gồng sức (h1..h6)   p6 kết thúc phủi bụi, chỉnh mũ (f1..f6)
  e1 gai đá trồi (s1..s6)         e2 tảng đá tụ lại (g1..g6)  e3 đá vỡ nổ (x1..x6)           e4 cột đá phun trào (k1..k6)
Nguyên tắc:
  * Tư thế: nền đen -> alpha (thân đặc, mép dốc mềm), vá dấu ✦, cắt sát.
  * Căn chân: mọi khung dùng CÙNG một điểm neo = mũi giày chân sau (chân trái, bên trái ảnh) chạm đất,
    vì Richter đứng yên một chỗ suốt liên kích -> đổi khung không trượt / nhảy.
  * Hiệu ứng: alpha theo độ sáng + màu giữ nguyên (đá nâu đặc, quầng cam cộng sáng); neo = giữa đáy (chạm đất) hoặc tâm.
"""
import argparse, glob, hashlib, json, os, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'sprites', 'richter')
DATA = os.path.join(ROOT, 'public', 'rcdata.js')
Q = 90


def load(path):
    return np.array(Image.open(path).convert('RGB'))


def unstar_fx(im):
    """✦ của Gemini nằm cố định quanh (W-120, H-122), cỡ ~48px; trên bụi/đá -> vá màu xung quanh."""
    h, w = im.shape[:2]
    cx, cy, R = w - 120, h - 122, 30
    reg = im[cy - R:cy + R, cx - R:cx + R].astype(np.int16)
    sat = reg.max(2) - reg.min(2)
    yy, xx = np.mgrid[-R:R, -R:R]
    star = (np.abs(xx) ** .5 + np.abs(yy) ** .5) < 5.4   # hình sao 4 cánh lõm
    m = (star & (sat < 45) & (reg.mean(2) > 40)).astype(np.uint8)
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    sub = np.ascontiguousarray(im[cy - R:cy + R, cx - R:cx + R])
    im[cy - R:cy + R, cx - R:cx + R] = cv2.inpaint(sub, m, 7, cv2.INPAINT_TELEA)
    return im


def unstar(im, box=None, fx=False):
    """vá dấu ✦ của Gemini (xám nhạt, không bão hoà) ở góc phải dưới mỗi ô / cả ảnh."""
    h, w = im.shape[:2]
    x0, y0, x1, y1 = box if box else (w - 150, h - 150, w, h)
    reg = im[y0:y1, x0:x1].astype(np.float32)
    s, L = reg.max(2) - reg.min(2), reg.mean(2)
    # dấu ✦ là xám đều (~85) trên nền đen; quần trắng sáng hơn nhiều -> chỉ lấy dải xám
    m = ((s < 22) & (L > 55) & (L < 125)).astype(np.uint8)
    lab, n = ndi.label(m)
    keep = np.zeros_like(m)
    for i in range(1, n + 1):
        ys, xs = np.where(lab == i)
        if 60 < len(ys) < 4000 and (ys.max() - ys.min()) < 90 and (xs.max() - xs.min()) < 90:
            hh, ww = ys.max() - ys.min() + 1, xs.max() - xs.min() + 1
            if 0.6 < hh / ww < 1.6 and len(ys) > 0.25 * hh * ww: keep[lab == i] = 1
    if keep.any():
        keep = cv2.dilate(keep, np.ones((5, 5), np.uint8))
        if fx:   # hiệu ứng: dấu nằm trên bụi/đá -> vá bằng màu xung quanh
            im[y0:y1, x0:x1] = cv2.inpaint(np.ascontiguousarray(im[y0:y1, x0:x1]), keep, 9, cv2.INPAINT_TELEA)
            return im
        sub = im[y0:y1, x0:x1]
        # chỉ xoá điểm tối/xám của dấu, không đụng vùng sáng (quần, da)
        sub[(keep > 0) & (sub.max(2) < 135)] = 0
    return im


def cells(im, cols=3, rows=2):
    h, w = im.shape[:2]
    out = []
    for r in range(rows):
        for c in range(cols):
            out.append((c * w // cols, (c + 1) * w // cols, r * h // rows, (r + 1) * h // rows))
    return out


def matte_pose(rgb, T=16):
    mx = rgb.max(2).astype(np.float32)
    fg = mx > T
    fg = ndi.binary_closing(fg, iterations=2)
    lab, n = ndi.label(fg)
    if n:
        sz = ndi.sum(fg, lab, range(1, n + 1)); big = max(sz)
        fg = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > max(120, big * .01)])
    # lấp lỗ nhỏ / lỗ có màu; lỗ đen lớn (khoảng hở giữa tay và mũ) là nền -> giữ trong suốt
    holes = ndi.binary_fill_holes(fg) & ~fg
    hl, hn = ndi.label(holes)
    for i in range(1, hn + 1):
        hm = hl == i
        if hm.sum() < 250 or mx[hm].mean() > 22: fg |= hm
    d = ndi.distance_transform_edt(fg)
    ramp = np.clip((mx - 4) / 40.0, 0, 1)
    a = np.where(fg & (d >= 2.5), 1.0, np.where(fg, np.maximum(ramp, np.clip(d / 2.5, 0, 1) * .8), 0))
    a = cv2.GaussianBlur(a.astype(np.float32), (3, 3), 0) * (a > 0) + 0
    return np.clip(a, 0, 1).astype(np.float32)


def matte_fx(rgb, black=10.0, full=70.0):
    """hiệu ứng đá: đá nâu (tối) vẫn đặc -> alpha theo độ sáng nhưng dốc sớm; quầng cam sáng giữ màu."""
    c = rgb.astype(np.float32); mx = c.max(2)
    a = np.clip((mx - black) / (full - black), 0, 1) ** .8
    return a.astype(np.float32)


def trim(rgba, pad=3, th=6):
    ys, xs = np.where(rgba[..., 3] > th)
    y0, y1 = max(0, ys.min() - pad), min(rgba.shape[0], ys.max() + pad + 1)
    x0, x1 = max(0, xs.min() - pad), min(rgba.shape[1], xs.max() + pad + 1)
    return rgba[y0:y1, x0:x1], x0, y0


def back_foot(a):
    """điểm neo: mép trái chân sau (giày bên trái) ở đáy + y chạm đất."""
    core = a > .6
    ys = np.where(core.any(1))[0]; bot = ys.max()
    band = core[max(0, bot - 28):bot + 1]
    cols = np.where(band.sum(0) >= 4)[0]
    lab, n = ndi.label(np.isin(np.arange(core.shape[1]), cols))
    segs = [(np.where(lab == i)[0].min(), np.where(lab == i)[0].max()) for i in range(1, n + 1)]
    segs = [s for s in segs if s[1] - s[0] >= 14] or segs
    left = min(segs, key=lambda s: s[0])
    return (left[0] + left[1]) / 2.0, float(bot)


def save(path, rgba, quality=Q, aq=95):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    Image.fromarray(rgba, 'RGBA').save(path, quality=quality, alpha_quality=aq, method=6)
    return os.path.getsize(path) // 1024


def edge_fade(a, px=26):
    out = a.copy()
    g = np.clip(np.arange(px) / float(px), 0, 1) ** 1.3
    out[:, :px] *= g[None, :]; out[:, -px:] *= g[::-1][None, :]; out[:px] *= g[:, None]
    return out


def build_poses(src, meta, sheets):
    for key, names in sheets:
        f = glob.glob(os.path.join(src, key + '.*'))
        if not f: print('thiếu', key); continue
        im = unstar(load(f[0]))
        for nm, (x0, x1, y0, y1) in zip(names, cells(im)):
            c = im[y0:y1, x0:x1].copy()
            a = matte_pose(c)
            fx_, fy_ = back_foot(a)
            rgb = np.where(a[..., None] > 0, c, 0).astype(np.uint8)
            rgba, tx, ty = trim(np.dstack([rgb, (a * 255).astype(np.uint8)]))
            kb = save(os.path.join(OUT, nm + '.webp'), rgba)
            meta['pose'][nm] = dict(w=rgba.shape[1], h=rgba.shape[0], ax=round(fx_ - tx, 1), gy=round(fy_ - ty, 1))
            print(nm, meta['pose'][nm], kb, 'KB')


def build_fx(src, meta, sheets):
    prev = {}
    for key, names, anchor in sheets:
        f = glob.glob(os.path.join(src, key + '.*'))
        if not f: print('thiếu', key); continue
        im = unstar_fx(load(f[0]))
        gnd_rows = []
        for nm, (x0, x1, y0, y1) in zip(names, cells(im)):
            c = im[y0:y1, x0:x1].copy()
            a = edge_fade(matte_fx(c))
            rgba = np.dstack([c, (a * 255).astype(np.uint8)])
            if (rgba[..., 3] > 6).sum() < 50: print('rỗng', nm); continue
            rgba, tx, ty = trim(rgba)
            kb = save(os.path.join(OUT, 'fx', nm + '.webp'), rgba, 88, 92)
            h, w = rgba.shape[:2]
            ys, xs = np.where(rgba[..., 3] > 60)
            cw, chh = x1 - x0, y1 - y0
            if anchor == 'ground':     # neo: giữa ô theo chiều ngang (cả chuỗi đứng yên một chỗ), đáy phần đặc (chạm đất)
                cx, cy = cw / 2.0 - tx, float(ys.max())
                gnd_rows.append((nm, ty, float(ys.max()) + ty))
            elif anchor == 'cell':     # neo tâm ô (vụ nổ: tâm cố định qua mọi khung)
                cx, cy = cw / 2.0 - tx, chh / 2.0 - ty
            else:                      # neo tâm khối đặc nhất (tảng đá / tâm nổ), không bị vệt bụi kéo lệch
                solid = ndi.binary_opening(rgba[..., 3] > 235, iterations=2)
                if solid.sum() < 200: solid = rgba[..., 3] > 60
                dt = ndi.distance_transform_edt(solid)
                yy, xx = np.where(dt >= dt.max() * .8)
                cx, cy = float(xx.mean()), float(yy.mean())
            if nm in TRACK and TRACK[nm] in prev:   # tảng đá đang bay: tìm đúng tảng đá bằng so khớp mẫu với khung trước
                tpl, = [prev[TRACK[nm]]]
                res = cv2.matchTemplate(rgba[..., :3], tpl, cv2.TM_CCOEFF_NORMED)
                _, _, _, (mx_, my_) = cv2.minMaxLoc(res)
                cx, cy = mx_ + tpl.shape[1] / 2.0, my_ + tpl.shape[0] / 2.0
            R = 70; yc, xc = int(cy), int(cx)
            if R <= yc < h - R and R <= xc < w - R: prev[nm] = np.ascontiguousarray(rgba[yc - R:yc + R, xc - R:xc + R, :3])
            meta['fx'][nm] = dict(w=w, h=h, cx=round(float(cx), 1), cy=round(float(cy), 1))
            print(nm, meta['fx'][nm], kb, 'KB')
        if gnd_rows:   # cả chuỗi dùng chung MỘT đường mặt đất trong ô (đường đáy thấp nhất của khung đông đặc nhất)
            g = float(np.median([b for _, _, b in gnd_rows]))
            for nm, ty, _ in gnd_rows: meta['fx'][nm]['cy'] = round(g - ty, 1)


def build_card(path, meta):
    im = load(path); im = unstar(im)
    a = matte_pose(im)
    rgba, _, _ = trim(np.dstack([np.where(a[..., None] > 0, im, 0).astype(np.uint8), (a * 255).astype(np.uint8)]))
    h, w = rgba.shape[:2]; s = 420.0 / h
    p = rgba.astype(np.float32); p[..., :3] *= p[..., 3:4] / 255.0
    p = cv2.resize(p, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA)
    a2 = p[..., 3:4]; rgb = np.where(a2 > .5, p[..., :3] * 255.0 / np.maximum(a2, 1e-3), 0)
    out = np.dstack([np.clip(rgb, 0, 255), np.clip(a2, 0, 255)]).astype(np.uint8)
    save(os.path.join(OUT, 'nho.webp'), out, 88)
    meta['nho'] = dict(w=out.shape[1], h=out.shape[0])


def load_meta():
    if os.path.exists(DATA):
        t = open(DATA).read(); t = t[t.index('{'):t.rindex('}') + 1]
        return json.loads(t)
    return {'pose': {}, 'fx': {}}


def write_meta(meta):
    hs = hashlib.md5()
    for f in sorted(glob.glob(os.path.join(OUT, '**', '*.webp'), recursive=True)):
        hs.update(open(f, 'rb').read())
    meta['v'] = hs.hexdigest()[:8]
    if 'a1' in meta['pose']: meta['idle'] = dict(meta['pose']['a1'])
    with open(DATA, 'w') as fh:
        fh.write('/* Số đo ảnh Richter, sinh bởi tools/build_richter.py. Đừng sửa tay. */\nwindow.RCD=' + json.dumps(meta, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('->', DATA, meta['v'])


POSES = [('p1', ['a1', 'a2', 'a3', 'a4', 'a5', 'a6']), ('p2', ['b1', 'b2', 'b3', 'b4', 'b5', 'b6']),
         ('p3', ['c1', 'c2', 'c3', 'c4', 'c5', 'c6']), ('p4', ['d1', 'd2', 'd3', 'd4', 'd5', 'd6']),
         ('p5', ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']), ('p6', ['f1', 'f2', 'f3', 'f4', 'f5', 'f6'])]
TRACK = {'g5': 'g4', 'g6': 'g4'}
FX = [('e1', ['s1', 's2', 's3', 's4', 's5', 's6'], 'ground'), ('e2', ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'], 'center'),
      ('e3', ['x1', 'x2', 'x3', 'x4', 'x5', 'x6'], 'cell'), ('e4', ['k1', 'k2', 'k3', 'k4', 'k5', 'k6'], 'ground')]

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True); ap.add_argument('--card'); ap.add_argument('--only', default='poses,fx,card')
    o = ap.parse_args(); only = o.only.split(',')
    meta = load_meta(); meta.setdefault('pose', {}); meta.setdefault('fx', {})
    if 'poses' in only: build_poses(o.src, meta, POSES)
    if 'fx' in only: build_fx(o.src, meta, FX)
    if 'card' in only and o.card: build_card(o.card, meta)
    write_meta(meta)
