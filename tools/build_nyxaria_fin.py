#!/usr/bin/env python3
"""Nyxaria – ĐÒN KẾT LIỄU: cắt tư thế (đứng / ngai / ngồi / roi), hiệu ứng (nứt đất, dải gai, lồng cầu gai, vòng phép, nổ) và dây gai + đầu lâu mở màn.
Dùng:  python3 tools/build_nyxaria_fin.py --src DIR_ANH     (DIR_ANH chứa 14..36 .webp/.png do Gemini xuất)
Ảnh vào: 19 (đứng + ngai hiện), 36 (ngai, KHÔNG có tù nhân), 22/27 (ngồi quất roi), 14 (nứt đất), 17/18 (dải gai), 25/26 (cầu gai + vòng phép + nổ), 28-35 (dây gai + đầu lâu, nền trong suốt).
Kết quả: sprites/nyxaria/{f*,t*,w*}.webp, sprites/nyxaria/fx/*.webp, rồi gộp số đo vào public/nxdata.js (không sửa tay)."""
import os, sys, argparse
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_nyxaria as B

PS, OUT = B.PS, B.OUT
# hệ số đưa px bảng -> px chuẩn (bảng 36 = 1). Đo bằng độ rộng sừng ngai + chiều cao ngai.
SS = {'19': .98, '36': 1.0, '22': 1.43, '27': 1.43}
FLOOR_H = 367.5          # từ đỉnh vương miện ngai tới sàn (px chuẩn)


def load(src, nm):
    im = np.array(Image.open(os.path.join(src, nm)).convert('RGB'))
    H, W = im.shape[:2]
    reg = im[H - 200:, W - 200:].astype(int)
    s, L = reg.max(2) - reg.min(2), reg.mean(2)
    ys, xs = np.where((s < 18) & (L > 70))
    if len(xs):   # ✦ của Gemini
        x0, x1, y0, y1 = xs.min() + W - 206, xs.max() + W - 194, ys.min() + H - 206, ys.max() + H - 194
        im = B.remove_gemini_star(im, (x0, y0, x1, y1))
    return im


def grid(im, cols, ysplit):
    H, W = im.shape[:2]
    xs = [round(W * i / cols) for i in range(cols + 1)]
    return [(xs[c], xs[c + 1], r0, r1) for r0, r1 in ((0, ysplit), (ysplit, H)) for c in range(cols)]


def matte_solid(c, T=13, minhole=350):
    """ngai đá tối: nền đen = vùng tối nối ra viền (hoặc lỗ lớn); mọi thứ còn lại ĐẶC (không bị trong suốt như matte_glow), quầng sét mềm theo độ sáng."""
    mx = c.max(2).astype(np.float32)
    dark = mx < T
    lab, n = ndi.label(dark)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    sz = ndi.sum(dark, lab, range(1, n + 1)) if n else []
    bg = np.isin(lab, [i + 1 for i in range(n) if (i + 1) in edge or sz[i] > minhole]) & dark
    solid = ~ndi.binary_erosion(bg, iterations=1)
    solid = cv2.GaussianBlur(solid.astype(np.float32), (0, 0), .8)
    ramp = np.clip((mx - 5) / 26.0, 0, 1)
    a = np.maximum(solid, ramp)
    ys, xs = np.where(a > .5)
    keep = ndi.binary_dilation(ndi.label(a > .3)[0] == np.bincount(ndi.label(a > .3)[0].ravel())[1:].argmax() + 1, iterations=12)
    return (a * keep).astype(np.float32)


def throne_ref(a, s):
    """trục ngai (cx) và đỉnh vương miện (top) theo px bảng."""
    m = a > .5
    ys, xs = np.where(m)
    top = ys.min()
    h = ys.max() - top
    rows = (ys > top + .08 * h) & (ys < top + .35 * h)
    cx0 = xs[ys < top + 6].mean()
    half = cx0 - xs[rows].min()
    sub = a[top:top + 40] > .5
    yy, xx = np.where(sub)
    k = np.abs(xx - xx[yy < 6].mean()) < .9 * half
    return float(xx[k].mean()), int(top)


def save_pose(name, c, a, q, ax, gy, meta, gx_gz=None):
    ys, xs = np.where(a > .02)
    bx0, bx1, by0, by1 = max(0, xs.min() - 2), xs.max() + 3, max(0, ys.min() - 2), ys.max() + 3
    rgba = np.dstack([c, (a * 255).astype(np.uint8)])[by0:by1, bx0:bx1]
    w, h = int(round(rgba.shape[1] * q)), int(round(rgba.shape[0] * q))
    up = cv2.resize(B.prem(rgba), (w, h), interpolation=cv2.INTER_AREA if q < 1 else cv2.INTER_LANCZOS4)
    up = B.unprem(np.clip(up, 0, 255))
    rgb = cv2.GaussianBlur(up[..., :3], (0, 0), 1.0)
    up[..., :3] = np.clip(up[..., :3].astype(np.float32) * 1.25 - rgb.astype(np.float32) * .25, 0, 255).astype(np.uint8)
    up = B.crisp(up, 2000)
    p = os.path.join(OUT, name + '.webp')
    Image.fromarray(up, 'RGBA').save(p, quality=82, alpha_quality=90, method=6)
    meta[name] = dict(w=w, h=h, ax=round((ax - bx0) * q, 1), gy=round((gy - by0) * q, 1))
    print('pose', name, meta[name], os.path.getsize(p) // 1024, 'KB')


def build_fin_poses(src):
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    cells = {}
    S36 = load(src, '36.webp'); S19 = load(src, '19.webp'); S22 = load(src, '22.webp'); S27 = load(src, '27.webp')
    def cell(im, nm, g, i):
        x0, x1, y0, y1 = g[i - 1]
        c = im[y0:y1, x0:x1]
        return c, B.matte_glow(c)
    g36, g19 = grid(S36, 3, 420), grid(S19, 3, 420)
    g22, g27 = grid(S22, 4, 416), grid(S27, 3, 416)
    # tham chiếu: 36-1 (đứng trước ngai) -> trục ngai, chân; FOFF = chân lệch phải trục bao nhiêu
    c1, a1 = cell(S36, '36', g36, 1)
    axis1, top1 = throne_ref(a1, 1.0)
    fx1, fb1 = B.feet_of(a1)
    FOFF = fx1 - axis1
    print('tham chiếu: trục', axis1, 'đỉnh', top1, 'chân', fx1, fb1, 'lệch', FOFF)
    def throne_cell(name, im, g, idx, key, sib=None):
        s = SS[key]
        c, a = cell(im, key, g, idx)
        a = matte_solid(c)
        axis, top = throne_ref(a, s)
        save_pose(name, c, a, PS * s, axis + FOFF / s, top + FLOOR_H / s, meta)
        return axis + FOFF / s, top + FLOOR_H / s, c, a
    # ngai: 36-1..6
    a_t5 = cell(S36, '36', g36, 5)[1]
    for i in range(1, 7): throne_cell(f't{i}', S36, g36, i, '36', a_t5 if i == 6 else None)
    # 19-5, 19-6: đứng trước ngai (ngai hiện)
    ax5, gy5, c5, a5 = throne_cell('f5', S19, g19, 5, '19')
    throne_cell('f6', S19, g19, 6, '19', a5)
    fx5, fb5 = B.feet_of(a5)
    dx, dy = fx5 - ax5, fb5 - gy5     # chân thật so với điểm neo -> để 19-1..4 khớp khi hoà chồng sang 19-5
    # 19-1..4: đứng, chưa có ngai (neo theo chân)
    for i in range(1, 5):
        c, a = cell(S19, '19', g19, i)
        fx, fb = B.feet_of(a)
        save_pose(f'f{i}', c, a, PS * SS['19'], fx - dx, fb - dy, meta)
    # ngồi quất roi: 22-1,2,4,5 -> w1..w4 ; 27-1,3,4,5 -> w5..w8
    for n, (im, g, idx, key) in {'w1': (S22, g22, 1, '22'), 'w2': (S22, g22, 2, '22'), 'w3': (S22, g22, 4, '22'), 'w4': (S22, g22, 5, '22'),
                                 'w5': (S27, g27, 1, '27'), 'w6': (S27, g27, 3, '27'), 'w7': (S27, g27, 4, '27'), 'w8': (S27, g27, 5, '27')}.items():
        throne_cell(n, im, g, idx, key)
    # chỗ kẻ địch quỳ (tù nhân trong ảnh gốc 20): lệch phải trục ngai 173 px bảng -> đơn vị ảnh, tính từ điểm neo của Nyxaria
    meta['_kx'] = round((173 - FOFF) * PS, 1)
    return meta


# ------------------------------------------------------------------ hiệu ứng
def finish_fx(name, rgb, al, meta, quality=80):
    ys, xs = np.where(al > 6)
    px0, px1, py0, py1 = max(0, xs.min() - 3), xs.max() + 4, max(0, ys.min() - 3), ys.max() + 4
    rgba = np.dstack([np.clip(rgb, 0, 255), al])[py0:py1, px0:px1].astype(np.uint8)
    h, w = rgba.shape[:2]
    e = np.minimum(np.minimum(np.arange(w)[None, :], w - 1 - np.arange(w)[None, :]), np.minimum(np.arange(h)[:, None], h - 1 - np.arange(h)[:, None]))
    rgba[..., 3] = (rgba[..., 3] * np.clip(e / 4.0, 0, 1)).astype(np.uint8)
    p = os.path.join(OUT, 'fx', name + '.webp')
    Image.fromarray(rgba, 'RGBA').save(p, quality=quality, alpha_quality=88, method=6)
    yy, xx = np.mgrid[0:h, 0:w]
    wg = rgba[..., 3].astype(np.float32) ** 2
    core = rgba[..., 3] > 200
    cy_, cx_ = np.where(core)
    meta[name] = dict(w=w, h=h, cx=round(float((xx * wg).sum() / wg.sum()), 1), cy=round(float((yy * wg).sum() / wg.sum()), 1),
                      x0=int(cx_.min()), x1=int(cx_.max()), y0=int(cy_.min()), y1=int(cy_.max()))
    print('fx', name, meta[name], os.path.getsize(p) // 1024, 'KB')


def fx_solid(c):
    c = c.astype(np.float32)
    return c, np.clip((c.max(2) - 8) * 255.0 / 34.0, 0, 255)


def fx_hybrid(c):
    """gai/xích xám-tối: ĐẶC; quầng/sét tím bão hoà: CỘNG SÁNG (không thành tấm tím đặc, không viền đen)."""
    c = c.astype(np.float32)
    mx, mn = c.max(2), c.min(2)
    sat = (mx - mn) / np.maximum(mx, 1)
    w = 1 - np.clip((sat - .32) / .22, 0, 1)                      # 1 = xám (đặc), 0 = tím (sáng)
    a_s = np.clip((mx - 8) * 255.0 / 34.0, 0, 255) * w
    cc = np.maximum(c - 7, 0) * (255.0 / 248.0)
    a_g = cc.max(2) * (1 - w) * .92
    al = np.maximum(a_s, a_g)
    rg = np.where(a_g[..., None] > .5, cc * 255.0 / np.maximum(cc.max(2), 1e-3)[..., None], 0)
    ws = (a_s / np.maximum(a_s + a_g, 1e-3))[..., None]
    return ws * c + (1 - ws) * rg, al


def fx_add(c):
    c = np.maximum(c.astype(np.float32) - 7, 0) * (255.0 / 248.0)
    al = c.max(2)
    return np.where(al[..., None] > .5, c * 255.0 / np.maximum(al[..., None], 1e-3), 0), al


def build_fin_fx(src):
    os.makedirs(os.path.join(OUT, 'fx'), exist_ok=True)
    meta = {}
    # nứt đất: ảnh 14, 3 dải xếp dọc (mỗi dải 252 px), bỏ chữ "FRAME n"
    im = load(src, '14.webp')
    for i in range(3):
        c = im[i * 252 + 5:(i + 1) * 252 - 5].copy()
        reg = c[0:48, 0:140].astype(np.float32)
        s, L = reg.max(2) - reg.min(2), reg.mean(2)
        m = cv2.dilate(((s < 40) & (L > 60)).astype(np.uint8), np.ones((5, 5), np.uint8))
        c[0:48, 0:140] = cv2.inpaint(c[0:48, 0:140], m, 5, cv2.INPAINT_TELEA)
        rgb, al = fx_hybrid(c)
        finish_fx(f'z{i + 1}', rgb, al, meta)
    # dải gai bay (17) và dải gai quấn cầu (18): lấy khối chính (vòng tím bên trái -> mũi bên phải)
    for nm, key, box in (('17.webp', 'z4', (12, 1013, 150, 620)), ('18.webp', 'z5', (10, 777, 156, 624))):
        im = load(src, nm)
        x0, x1, y0, y1 = box
        rgb, al = fx_hybrid(im[y0:y1, x0:x1])
        if key == 'z4': al[290:, 880:] = 0      # bóng đổ rời ở góc dưới phải ảnh 17
        finish_fx(key, rgb, al, meta)
    # cầu gai nạp sét: 25 ô 1, 3, 6 (3 cột x 2 hàng)
    im = load(src, '25.webp')
    cells = [(35, 384, 34, 387), (450, 800, 34, 388), (864, 1216, 32, 383), (28, 384, 448, 803), (451, 798, 450, 803), (865, 1213, 448, 803)]
    for key, i in (('b1', 0), ('b3', 2), ('b6', 5)):
        x0, x1, y0, y1 = cells[i]
        rgb, al = fx_hybrid(im[y0 - 8:y1 + 8, x0 - 8:x1 + 8])
        finish_fx(key, rgb, al, meta)
    # chuỗi cầu + vòng phép + gai trồi + nổ + khói: 26 (3x2)
    im = load(src, '26.webp')
    H, W = im.shape[:2]
    for i in range(6):
        col, row = i % 3, i // 3
        x0, x1 = round(W * col / 3) + 6, round(W * (col + 1) / 3) - 6
        y0, y1 = round(H * row / 2) + 6, round(H * (row + 1) / 2) - 6
        c = im[y0:y1, x0:x1]
        rgb, al = fx_add(c) if i >= 4 else fx_hybrid(c)
        finish_fx(f'e{i + 1}', rgb, al, meta, 78)
    # dây gai + đầu lâu mở màn (ảnh đã có nền trong suốt): thu về rộng 720 px
    for n in (28, 29, 30, 31, 33, 34, 35):
        p = os.path.join(src, f'{n}.webp')
        rgba = np.array(Image.open(p).convert('RGBA'))
        H, W = rgba.shape[:2]
        rgba[H - 150:, W - 190:, 3] = 0           # ✦ (góc dưới phải)
        a = rgba[..., 3]
        ys, xs = np.where(a > 8)
        rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        u = 720.0 / rgba.shape[1]
        h, w = int(round(rgba.shape[0] * u)), 720
        up = cv2.resize(B.prem(rgba), (w, h), interpolation=cv2.INTER_AREA)
        up = B.unprem(np.clip(up, 0, 255))
        pp = os.path.join(OUT, 'fx', f'v{n}.webp')
        Image.fromarray(up, 'RGBA').save(pp, quality=76, alpha_quality=86, method=6)
        meta[f'v{n}'] = dict(w=w, h=h, cx=w / 2, cy=h / 2)
        print('vine', n, w, h, os.path.getsize(pp) // 1024, 'KB')
    return meta


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    ap.add_argument('--only', default='poses,fx')
    a = ap.parse_args()
    meta = {}
    only = a.only.split(',')
    if 'poses' in only:
        pm = build_fin_poses(a.src)
        kx = pm.pop('_kx')
        meta['pose'] = pm
        meta['kx'] = kx
    if 'fx' in only:
        meta['fx'] = build_fin_fx(a.src)
    B.write_data(meta)
