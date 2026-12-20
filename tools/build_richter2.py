#!/usr/bin/env python3
"""Richter bản mới (áo poncho tua rua, khoanh tay) -> sprites/richter/*.webp + public/rcdata.js.
Dùng:  python3 tools/build_richter2.py [--src gemini_raw/richter2] [--only poses,card,fx]

Nguồn (gemini_raw/richter2):
  card       ảnh đứng nền trắng (ảnh chọn nhân vật nho.webp)
  p_stomp    s1..s6  dậm chân (bảng 3x2 nền đen)        p_raise  r1..r6  giơ hai tay lên cao
  p_throw    t1..t6  vung tay ném                         p_spread w1..w6  dang rộng hai tay
  p_point    p1..p6  chỉ tay
  sand       sd1..sd4  lớp cát dâng lên (4 ô)              gate   gt1..gt3  cổng cát mở ra
  arm        arm       cánh tay cát (nắm đấm phải) – nối dài bằng chính các mảnh ghép của nó
  rocks      ro1..     đất đá bị hút vào kẻ địch          giant  gi1..gi7  người cát trồi lên (sàn xanh = sàn đấu)
  slam       gs1..gs5  người cát đập tay                   debris db1..   đá vụn                pile  pile  đống cát vụn
Hiệu ứng cũ s/g/x/k (gai đá, tảng đá, nổ đá, cột đá) giữ nguyên số đo trong rcdata.js.
"""
import argparse, glob, hashlib, json, os
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
import build_richter as B

ROOT = B.ROOT
OUT = B.OUT
DATA = B.DATA
KEEP_FX = ['s', 'g', 'x', 'k']          # tiền tố hiệu ứng cũ còn dùng


def src(o, key):
    f = glob.glob(os.path.join(o.src, key + '.*'))
    return f[0]


def resize_rgba(rgba, s):
    """thu phóng ảnh RGBA đúng cách (nhân alpha trước) để mép không bị viền đen."""
    if abs(s - 1) < 1e-3: return rgba
    p = rgba.astype(np.float32); p[..., :3] *= p[..., 3:4] / 255.0
    h, w = rgba.shape[:2]
    p = cv2.resize(p, (max(1, round(w * s)), max(1, round(h * s))), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
    a = np.clip(p[..., 3:4], 0, 255)
    rgb = np.where(a > .5, p[..., :3] * 255.0 / np.maximum(a, 1e-3), 0)
    return np.dstack([np.clip(rgb, 0, 255), a]).astype(np.uint8)


def pose_cell(c):
    a = B.matte_pose(c)
    rgb = np.where(a[..., None] > 0, c, 0).astype(np.uint8)
    return np.dstack([rgb, (a * 255).astype(np.uint8)])


def back_foot(rgba):
    """neo = giữa chiếc giày sau (chiếc giày bên trái ảnh) ở đáy. Giày = khối nâu sẫm CAO (bụi đất thấp, dẹt -> bị loại)."""
    rgb = rgba[..., :3].astype(np.int16); a = rgba[..., 3] > 150
    boot = a & (rgb.max(2) < 140) & (rgb[..., 0] > rgb[..., 2] + 10)
    boot = ndi.binary_opening(boot, iterations=1)
    lab, n = ndi.label(ndi.binary_closing(boot, iterations=3))
    bot_all = np.where(boot.any(1))[0].max()
    cand = []
    for i in range(1, n + 1):
        ys, xs = np.where(lab == i)
        if ys.max() - ys.min() >= 40 and xs.max() - xs.min() >= 14 and ys.max() > bot_all - 30:
            cand.append((xs.min(), xs.max(), ys.max()))
    x0, x1, gy = min(cand, key=lambda c: c[0])
    return (x0 + x1) / 2.0, float(gy)


POSES = [('p_stomp', 's'), ('p_raise', 'r'), ('p_throw', 't'), ('p_spread', 'w'), ('p_point', 'p')]
REF_H = 384.0      # chiều cao dáng khoanh tay (khung 1) – giữ như Richter cũ để cỡ trong trận không đổi


def build_poses(o, meta):
    meta['pose'] = {}
    for key, pre in POSES:
        im = B.unstar(B.load(src(o, key)))
        cs = [pose_cell(im[y0:y1, x0:x1].copy()) for (x0, x1, y0, y1) in B.cells(im)]
        # cả bảng một tỉ lệ: khung 1 (khoanh tay) cao REF_H
        ys = np.where(cs[0][..., 3].max(1) > 40)[0]
        s = REF_H / (ys.max() - ys.min() + 1)
        for i, c in enumerate(cs):
            nm = pre + str(i + 1)
            rgba = resize_rgba(c, s)
            fx_, fy_ = back_foot(rgba)
            rgba, tx, ty = B.trim(rgba)
            kb = B.save(os.path.join(OUT, nm + '.webp'), rgba)
            meta['pose'][nm] = dict(w=rgba.shape[1], h=rgba.shape[0], ax=round(fx_ - tx, 1), gy=round(fy_ - ty, 1))
            print(nm, meta['pose'][nm], kb, 'KB')


def build_card(o, meta):
    im = np.array(Image.open(src(o, 'card')).convert('RGB'))
    L = im.astype(np.int16)
    white = (L.min(2) > 236) & ((L.max(2) - L.min(2)) < 14)
    lab, n = ndi.label(white)
    border = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    bg = np.isin(lab, list(border))
    fg = ~bg
    fg = ndi.binary_opening(fg, iterations=1)
    lab, n = ndi.label(fg)
    sz = ndi.sum(fg, lab, range(1, n + 1)); fg = lab == (np.argmax(sz) + 1)
    fg = ndi.binary_fill_holes(fg) | (fg)
    a = cv2.GaussianBlur(fg.astype(np.float32), (3, 3), 0)
    rgba = np.dstack([im, (a * 255).astype(np.uint8)])
    rgba, _, _ = B.trim(rgba)
    rgba = resize_rgba(rgba, 420.0 / rgba.shape[0])
    B.save(os.path.join(OUT, 'nho.webp'), rgba, 88)
    meta['nho'] = dict(w=rgba.shape[1], h=rgba.shape[0])
    # ảnh bảng chọn nhân vật (cao 200, cắt sát)
    ch = resize_rgba(rgba, 200.0 / rgba.shape[0])
    B.save(os.path.join(ROOT, 'sprites', 'chon', 'c12.webp'), ch, 88)
    print('nho', meta['nho'])


# ---------------- hiệu ứng ----------------
def comps(mask, min_px=200, grow=6):
    """các vật thể tách rời (gộp vụn nhỏ quanh vật bằng cách nở mặt nạ)."""
    big = ndi.binary_dilation(mask, iterations=grow)
    lab, n = ndi.label(big)
    out = []
    for i in range(1, n + 1):
        m = (lab == i) & mask
        if m.sum() < min_px: continue
        ys, xs = np.where(m)
        out.append((m, xs.min(), xs.max() + 1, ys.min(), ys.max() + 1))
    return out


def fx_save(nm, rgba, meta, cx=None, cy=None, q=88):
    rgba, tx, ty = B.trim(rgba)
    h, w = rgba.shape[:2]
    kb = B.save(os.path.join(OUT, 'fx', nm + '.webp'), rgba, q, 92)
    meta['fx'][nm] = dict(w=w, h=h, cx=round((w / 2 if cx is None else cx - tx), 1), cy=round((h / 2 if cy is None else cy - ty), 1))
    print(nm, meta['fx'][nm], kb, 'KB')
    return tx, ty


def solid_alpha(rgb, lo=14, hi=40):
    mx = rgb.max(2).astype(np.float32)
    return np.clip((mx - lo) / (hi - lo), 0, 1)


def build_sand(o, meta):
    im = np.array(Image.open(src(o, 'sand')).convert('RGB'))
    boxes = [(29, 441, 0, 364), (468, 881, 0, 364), (908, 1320, 0, 364), (29, 441, 384, 729)]   # 4 ô (nền đen liền nhau nên cắt theo toạ độ)
    for k, (x0, x1, y0, y1) in enumerate(boxes[:4]):
        c = im[y0:y1, x0:x1].astype(np.float32)
        mx = c.max(2)
        a = np.clip((mx - 8) / 70.0, 0, 1) ** .75       # cát đặc, bụi mờ bay phía trên trong suốt dần
        # cát: phần đặc phía dưới; cắt phẳng mép trái/phải/đáy của ô (mép đen của ô)
        rgba = np.dstack([c.astype(np.uint8), (a * 255).astype(np.uint8)])
        ys, xs = np.where(a > .9)
        rgba = rgba[:, xs.min():xs.max() + 1]
        rgba = rgba[:np.where(rgba[..., 3].max(1) > 200)[0].max() + 1]
        nm = 'sd%d' % (k + 1)
        # đỉnh lớp cát đặc (để code biết phần bụi phía trên)
        col = (rgba[..., 3] > 230).mean(1)
        top = int(np.argmax(col > .5))
        _, ty = fx_save(nm, rgba, meta, q=86)
        meta['fx'][nm]['top'] = int(top - ty)
        print(' sand top', top, rgba.shape)


def build_gate(o, meta):
    im = np.array(Image.open(src(o, 'gate')).convert('RGB'))
    L = im.astype(np.int16)
    white = L.min(2) > 200
    m = (L.max(2) > 30) & ~white
    m = ndi.binary_fill_holes(ndi.binary_closing(m, iterations=2))
    cs = sorted(comps(m, 300, 2), key=lambda c: c[1])
    for k, (mm, x0, x1, y0, y1) in enumerate(cs[:3]):
        c = im[y0:y1, x0:x1]; a = ndi.binary_fill_holes(mm[y0:y1, x0:x1]).astype(np.float32)
        a = cv2.GaussianBlur(a, (3, 3), 0)
        rgba = np.dstack([c, (a * 255).astype(np.uint8)])
        fx_save('gt%d' % (k + 1), rgba, meta, q=90)


def build_arm(o, meta):
    """cánh tay hướng phải (nắm đấm bên phải, ô dưới). Nối dài về phía vai bằng cách lặp đúng một chu kỳ mảnh ghép."""
    im = np.array(Image.open(src(o, 'arm')).convert('RGB'))
    h, w = im.shape[:2]
    c = im[h // 2 + 80:h - 120].copy()
    c = B.unstar_fx(np.ascontiguousarray(np.pad(c, ((0, 0), (0, 0), (0, 0)))))
    a = solid_alpha(c, 18, 46)
    m = a > .5
    lab, n = ndi.label(ndi.binary_dilation(m, iterations=4))
    sz = ndi.sum(m, lab, range(1, n + 1)); keep = lab == (np.argmax(sz) + 1)
    a = a * keep
    ys, xs = np.where(a > .5)
    c, a = c[ys.min() - 20:ys.max() + 20, xs.min():xs.max() + 1], a[ys.min() - 20:ys.max() + 20, xs.min():xs.max() + 1]
    rgba = np.dstack([c, (a * 255).astype(np.uint8)])
    # thân tay: hàng giữa; tìm các đường nối (cột tối dọc) để biết chu kỳ mảnh ghép
    H = rgba.shape[0]; mid = rgba[H // 2 - 30:H // 2 + 30, :, :3].astype(np.float32).mean(2).mean(0)
    # nắm đấm: phần cao nhất ở bên phải
    colh = (rgba[..., 3] > 128).sum(0)
    arm_h = int(np.median(colh[: len(colh) // 3]))
    fist_x = int(np.where(colh > arm_h * 1.25)[0].min())         # cổ tay
    dark = mid < (np.median(mid) - 28)
    seams = [x for x in range(4, fist_x - 4) if dark[x] and not dark[x - 1]]
    gaps = np.diff(seams); per = int(np.median(gaps[(gaps > 60)])) if len(gaps) else 150
    s0 = seams[1] + per // 2 if len(seams) > 1 else 60
    tile = rgba[:, s0:s0 + per]
    left = rgba[:, s0:]                       # bỏ phần đầu cụt (mép bị cắt), thêm các chu kỳ giống hệt
    N = 11
    longarm = np.concatenate([tile] * N + [left], 1)
    print('arm per', per, 'seams', seams[:8], 'fist_x', fist_x - s0, 'arm_h', arm_h)
    tx, ty = fx_save('arm', longarm, meta, q=88)
    f = meta['fx']['arm']
    f['wrist'] = round(fist_x - s0 + per * N - tx, 1)        # x cổ tay trong ảnh
    f['thick'] = arm_h
    f['cy'] = round(H / 2.0 - ty, 1)


def build_rocks(o, meta):
    im = np.array(Image.open(src(o, 'rocks')).convert('RGB'))
    L = im.astype(np.int16)
    white = (L.min(2) > 225)
    white = ndi.binary_dilation(white, iterations=3)
    obj = (L.max(2) > 34) & ~white
    obj[:, 990:1010] = False
    obj = ndi.binary_fill_holes(ndi.binary_closing(obj, iterations=2))
    cs = [c for c in comps(obj, 1500, 10)]
    cs.sort(key=lambda c: (c[1] > 1000, c[3] // 180, c[1]))
    k = 0
    for mm, x0, x1, y0, y1 in cs:
        cc = im[y0:y1, x0:x1]
        a = solid_alpha(cc, 20, 50) * mm[y0:y1, x0:x1]
        if (a > .5).sum() < 2500: continue
        k += 1
        # tâm = tâm khối đặc lớn nhất
        sol = ndi.binary_opening(a > .9, iterations=3)
        yy, xx = np.where(sol if sol.any() else a > .5)
        fx_save('ro%d' % k, np.dstack([cc, (a * 255).astype(np.uint8)]), meta, xx.mean() + 0, yy.mean() + 0, q=86)
    meta['n_ro'] = k


def green_key(c):
    f = c.astype(np.int16)
    g = (f[..., 1] > f[..., 0] + 40) & (f[..., 1] > f[..., 2] + 40)
    return g


def floor_line(c):
    g = green_key(c)
    rows = g.mean(1)
    return int(np.argmax(rows > .5))


def giant_cell(c):
    f = c.astype(np.int16)
    g = green_key(c)
    gd = ndi.binary_dilation(g, iterations=2)
    blk = f.max(2) < 18
    red = (f[..., 0] > 150) & (f[..., 1] < 80) & (f[..., 2] < 80)
    bg = g | blk | red
    a = (~bg).astype(np.float32)
    a = ndi.binary_opening(a > 0, iterations=1).astype(np.float32)
    lab, n = ndi.label(ndi.binary_dilation(a > 0, iterations=3))
    if n:
        sz = ndi.sum(a > 0, lab, range(1, n + 1))
        keep = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > 40])
        a *= keep
    # khử ánh xanh ở mép
    out = c.copy().astype(np.int16)
    edge = gd & (a > 0)
    out[..., 1] = np.where(edge, np.minimum(out[..., 1], np.maximum(out[..., 0], out[..., 2])), out[..., 1])
    # dấu ✦ Gemini (xám trung tính) ở góc phải dưới
    h, w = a.shape; L = f.mean(2); sat = f.max(2) - f.min(2)
    star = np.zeros_like(a, bool); star[int(h * .55):, int(w * .7):] = True
    a[star & (sat < 24) & (L > 45) & (L < 170)] = 0
    # đường kẻ trắng ở mép ô
    a[-8:] = 0
    a = cv2.GaussianBlur(a, (3, 3), 0) * (a > 0)
    return np.dstack([np.clip(out, 0, 255).astype(np.uint8), (a * 255).astype(np.uint8)])


def build_giant(o, meta):
    im = np.array(Image.open(src(o, 'giant')).convert('RGB'))
    W = im.shape[1]; cw = W / 4.0; rh = im.shape[0] / 2.0
    cells = [(int(i * cw), int((i + 1) * cw), 0, int(rh)) for i in range(4)] + [(int(i * cw), int((i + 1) * cw), int(rh), im.shape[0]) for i in range(3)]
    heads = []
    for k, (x0, x1, y0, y1) in enumerate(cells):
        c = im[y0 + 2:y1 - 2, x0 + 2:x1 - 2]
        fl = floor_line(c)
        rgba = giant_cell(c)
        rgba = B.unstar_fx(np.ascontiguousarray(rgba[..., :3])) if False else rgba
        cx = c.shape[1] / 2.0
        ys = np.where(rgba[..., 3].max(1) > 128)[0]
        heads.append(fl - ys.min())
        fx_save('gi%d' % (k + 1), rgba, meta, cx, fl, q=86)
    meta['fx']['gi7']['hh'] = heads[-1]
    print('giant heights', heads)


def build_slam(o, meta):
    im = np.array(Image.open(src(o, 'slam')).convert('RGB'))
    H, W = im.shape[:2]
    xs, ry = [0, 408, 822, 1236], 410          # lưới 3x2 kẻ đỏ (đo tay)
    cells = []
    for r0, r1 in [(0, ry), (ry, H)]:
        for i in range(len(xs) - 1):
            cells.append((xs[i], xs[i + 1], r0, r1))
    k = 0
    href = meta['fx']['gi7']['hh']
    for (x0, x1, y0, y1) in cells:
        c = im[y0 + 4:y1 - 4, x0 + 4:x1 - 4]
        if green_key(c).mean() < .1: continue
        k += 1
        fl = floor_line(c)
        rgba = giant_cell(c)
        if k == 1:
            ys = np.where(rgba[..., 3].max(1) > 128)[0]
            s = href / float(fl - ys.min())
            ax0 = c.shape[1] / 2.0
            # căn ngang theo mũ giáp (đầu) khớp với gi7
            print('slam scale', s)
        rgba2 = resize_rgba(rgba, s)
        fx_save('gs%d' % k, rgba2, meta, ax0 * s, fl * s, q=86)
        if k >= 5: break


def build_debris(o, meta):
    im = np.array(Image.open(src(o, 'debris')).convert('RGB'))
    im = B.unstar_fx(im)
    a = solid_alpha(im, 20, 50)
    cs = comps(a > .5, 300, 3)
    cs.sort(key=lambda c: (c[3] // 100, c[1]))
    k = 0
    for mm, x0, x1, y0, y1 in cs:
        k += 1
        aa = a[y0:y1, x0:x1] * ndi.binary_dilation(mm[y0:y1, x0:x1], iterations=2)
        fx_save('db%d' % k, np.dstack([im[y0:y1, x0:x1], (aa * 255).astype(np.uint8)]), meta, q=84)
    meta['n_db'] = k


def build_pile(o, meta):
    im = np.array(Image.open(src(o, 'pile')).convert('RGB'))
    a = solid_alpha(im, 18, 46)
    ys, xs = np.where(a > .5)
    fx_save('pile', np.dstack([im, (a * 255).astype(np.uint8)]), meta, (xs.min() + xs.max()) / 2, ys.max(), q=88)


def write_meta(meta):
    hs = hashlib.md5()
    for f in sorted(glob.glob(os.path.join(OUT, '**', '*.webp'), recursive=True)):
        hs.update(open(f, 'rb').read())
    meta['v'] = hs.hexdigest()[:8]
    meta['idle'] = dict(meta['pose']['s1'])
    with open(DATA, 'w') as fh:
        fh.write('/* Số đo ảnh Richter, sinh bởi tools/build_richter2.py. Đừng sửa tay. */\nwindow.RCD=' + json.dumps(meta, ensure_ascii=False, separators=(',', ':'), default=float) + ';\n')
    print('->', DATA, meta['v'])


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', default=os.path.join(ROOT, 'gemini_raw', 'richter2'))
    ap.add_argument('--only', default='poses,card,fx')
    o = ap.parse_args(); only = o.only.split(',')
    meta = B.load_meta(); meta.setdefault('fx', {})
    meta['fx'] = {k: v for k, v in meta['fx'].items() if k[0] in KEEP_FX and k[1:].isdigit() or k in ('arm', 'pile') or k[:2] in ('sd', 'gt', 'ro', 'gi', 'gs', 'db')}
    if 'poses' in only: build_poses(o, meta)
    if 'card' in only: build_card(o, meta)
    if 'fx' in only or 'sand' in only: build_sand(o, meta)
    if 'fx' in only or 'gate' in only: build_gate(o, meta)
    if 'fx' in only or 'arm' in only: build_arm(o, meta)
    if 'fx' in only or 'rocks' in only: build_rocks(o, meta)
    if 'fx' in only or 'giant' in only: build_giant(o, meta); build_slam(o, meta)
    if 'fx' in only or 'debris' in only: build_debris(o, meta)
    if 'fx' in only or 'pile' in only: build_pile(o, meta)
    write_meta(meta)
