#!/usr/bin/env python3
"""Dựng ảnh nhân vật Voltra (nền đen) -> sprites/voltra/*.webp + public/vldata.js.
Dùng:  python3 tools/build_voltra.py --src <thư mục chứa 37..52 (.webp/.png)>

Nguồn (đánh số theo thứ tự tác giả gửi, file 37..52):
  37 đứng (idle)        38 lướt tới (đòn thường dạng 1)   39 chém từ dưới lên (2 khung)   40 lướt lùi về
  41 hạ 2 vũ khí (6)    42 hai vũ khí cắm đất            43 tụ lực + chưởng (5)           44 luồng chưởng
  45 lướt đâm xuyên (liên kích)  46 quay đầu             47/48 đâm liên hoàn (12)         49 tụ cầu điện (6)
  50 bắn cầu (6)        51 quả cầu điện (6)              52 vòng điện nổ (6)
Nguyên tắc:
  * Tư thế nhân vật: nền đen -> alpha theo độ sáng, lõi đặc; vùng tối giữa các nét điện được XOÁ (trong suốt), chỉ giữ nét điện rõ.
  * Hiệu ứng (vệt, luồng, cầu, vòng): alpha dốc theo độ sáng (ngưỡng ~34) + màu bão hoà -> chỉ còn nét điện sáng rõ, không có khoảng tối.
  * Căn chân: điểm (ax, gy) = giữa hai mũi giày / chạm đất, mọi tư thế dùng chung điểm đặt -> không trượt chân khi đổi khung.
"""
import argparse, glob, hashlib, json, os, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import build_nyxaria as B

ROOT = B.ROOT
OUT = os.path.join(ROOT, 'sprites', 'voltra')
PS = 0.9            # ảnh bảng -> đơn vị nhân vật (đầu ~52 đơn vị, bằng idle)
PSD = 1.1           # bảng lướt (nhân vật nhỏ hơn trong ảnh)
IDLE_U = 440 / 1162.0
Q = 86              # chất lượng webp tư thế
STARS = {37: (662, 1091, 711, 1139), 38: (1867, 308, 1909, 351), 40: (1799, 259, 1840, 300), 41: (1143, 720, 1190, 766),
         44: (1881, 264, 1925, 308), 45: (1801, 331, 1847, 377), 47: (110, 643, 155, 688), 50: (1032, 661, 1072, 707),
         52: (1040, 704, 1086, 751), 49: (1035, 715, 1105, 780)}


def load(src, n):
    f = glob.glob(os.path.join(src, f'{n}.*'))[0]
    im = np.array(Image.open(f).convert('RGB'))
    if n in STARS:   # dấu ✦ của công cụ tạo ảnh: vá ảnh vùng xám nhạt
        x0, y0, x1, y1 = [v - 6 if i < 2 else v + 6 for i, v in enumerate(STARS[n])]
        reg = im[y0:y1, x0:x1].astype(np.float32)
        s, L = reg.max(2) - reg.min(2), reg.mean(2)
        m = cv2.dilate(((s < 34) & (L > 50)).astype(np.uint8), np.ones((7, 7), np.uint8))
        im[y0:y1, x0:x1] = cv2.inpaint(im[y0:y1, x0:x1], m, 6, cv2.INPAINT_TELEA)
    return im


def matte_v(rgb, T=92, hole=40):
    """tư thế: thân đặc; nét điện/tia lửa: alpha dốc theo độ sáng; khoảng tối giữa các nét -> trong suốt."""
    mx = rgb.max(2).astype(np.float32)
    fg = ndi.binary_closing(mx > T, iterations=1)
    lab, n = ndi.label(fg)
    if n:                                   # bỏ hạt bụi nhỏ
        sz = ndi.sum(fg, lab, range(1, n + 1)); fg = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > 40])
    filled = ndi.binary_fill_holes(fg)
    holes = filled & ~fg
    lab, n = ndi.label(holes)
    if n:
        sz = ndi.sum(holes, lab, range(1, n + 1)); filled &= ~np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > hole])
    d = ndi.distance_transform_edt(filled)
    ramp = np.clip((mx - 80) / 90.0, 0, 1)
    a = np.where(filled & (d >= 3), 1.0, np.where(filled, np.maximum(ramp, .55 * np.clip(d / 3, 0, 1)), ramp))
    a = np.where(mx > 60, a, 0)
    return np.clip(a, 0, 1).astype(np.float32)


def fx_rgba(c, black=34.0, full=120.0):
    """hiệu ứng điện: alpha dốc (chỉ nét sáng), màu bão hoà theo độ sáng cực đại -> không viền/khoảng tối."""
    c = c.astype(np.float32)
    mx = c.max(2)
    a = np.clip((mx - black) / (full - black), 0, 1)
    rgb = np.where(mx[..., None] > 1, c * (255.0 / np.maximum(mx[..., None], 1)), 0)
    rgb = np.clip(rgb * 0.92 + 20, 0, 255)           # nâng nhẹ, không cháy trắng
    return np.dstack([rgb, a * 255]).astype(np.uint8)


def glow_color(c, a):
    """vùng nửa trong suốt (quầng/tia lửa): đẩy màu lên sáng (không để lại vệt tối xám đen)."""
    c = c.astype(np.float32); mx = c.max(2, keepdims=True)
    bright = np.clip(c * np.minimum(255.0 / np.maximum(mx, 1), 4.0), 0, 255)
    w = np.clip((1 - a) * 3, 0, 1)[..., None]
    return (c * (1 - w) + bright * w).astype(np.uint8)


def trim(rgba, pad=2, th=8):
    ys, xs = np.where(rgba[..., 3] > th)
    y0, y1, x0, x1 = max(0, ys.min() - pad), min(rgba.shape[0], ys.max() + pad + 1), max(0, xs.min() - pad), min(rgba.shape[1], xs.max() + pad + 1)
    return rgba[y0:y1, x0:x1], x0, y0


def feet(a):
    """giữa hai mũi giày + chạm đất, bỏ qua tia điện mảnh/bụi: xét lõi đặc (mở 7x7), vùng giày."""
    core = ndi.binary_opening(a > .8, structure=np.ones((7, 7), bool))
    if not core.any(): core = a > .5
    ys = np.where(core.any(1))[0]; bot = ys.max()
    band = core[max(0, bot - 34):bot + 1]
    thick = ndi.binary_opening(band.sum(0) >= 8, iterations=1)
    lab, n = ndi.label(thick)
    if n == 0: xs = np.where(core[bot - 5:bot + 1].any(0))[0]; return (xs.min() + xs.max()) / 2.0, float(bot)
    sp = sorted([(np.where(lab == i)[0].min(), np.where(lab == i)[0].max()) for i in range(1, n + 1)], key=lambda s: s[1] - s[0], reverse=True)[:2]
    return (min(s[0] for s in sp) + max(s[1] for s in sp)) / 2.0, float(bot)


def save(path, rgba, quality, aq=92):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    Image.fromarray(rgba, 'RGBA').save(path, quality=quality, alpha_quality=aq, method=6)
    return os.path.getsize(path) // 1024


def edge_fade(a, px=44):
    """nội dung chạm mép ô cắt (tia điện, vệt giáo vươn sang ô bên cạnh) -> mờ dần, không để lại vết cắt thẳng."""
    h, w = a.shape; out = a.copy()
    for side in 'lrtb':
        sl = {'l': a[:, :3], 'r': a[:, -3:], 't': a[:3], 'b': a[-3:]}[side]
        if (sl > .25).sum() < 3: continue
        n = px
        g = np.clip(np.arange(n) / float(n), 0, 1) ** 1.2
        if side == 'l': out[:, :n] *= g[None, :]
        if side == 'r': out[:, -n:] *= g[::-1][None, :]
        if side == 't': out[:n] *= g[:, None]
        if side == 'b' and False: out[-n:] *= g[::-1][:, None]
    return out


def pose_from(c, name, scale, meta, kind='pose', fy=None, a=None, erase=None, fade=False, anchor=None, cut=None):
    """c = ảnh RGB của ô; trả về RGBA đã cắt, ghi meta(w,h,ax,gy) theo đơn vị."""
    if a is None: a = matte_v(c)
    if erase is not None: a = a * (1 - erase)
    if cut is not None:       # xoá phần quả cầu / chùm sáng vẽ liền vào tư thế (đã có lớp riêng bay ra): cut(rgb, x0, y0) -> mặt nạ 0..1 theo toạ độ ô
        rgb0 = glow_color(c, a); _, x0p, y0p = trim(np.dstack([rgb0, (a * 255).astype(np.uint8)]))
        a = a * (1 - cut(rgb0, x0p, y0p))
    if fade: a = edge_fade(a)
    fx_, fy_ = anchor if anchor else feet(a)
    rgba = np.dstack([glow_color(c, a), (a * 255).astype(np.uint8)])
    rgba, x0, y0 = trim(rgba)
    h, w = rgba.shape[:2]
    save(os.path.join(OUT, f'{name}.webp'), rgba, Q)
    meta[name] = dict(w=round(w * scale, 1), h=round(h * scale, 1), ax=round((fx_ - x0) * scale, 1), gy=round((fy_ - y0) * scale, 1))
    return rgba, x0, y0, fx_, fy_


# ---- ô tư thế trong bảng: (tên, ảnh, x0, x1, y0, y1)
CELLS = [
    ('s1', 39, 20, 410, 0, 425), ('s2', 39, 420, 849, 0, 425),
    ('l1', 41, 60, 440, 45, 460), ('l2', 41, 462, 858, 70, 460), ('l3', 41, 858, 1300, 90, 460),
    ('l4', 41, 20, 460, 480, 870), ('l5', 41, 462, 862, 470, 870), ('l6', 41, 870, 1290, 460, 870),
    ('g1', 43, 60, 345, 10, 420), ('g2', 43, 460, 780, 36, 420), ('g3', 43, 862, 1200, 40, 420),
    ('g4', 43, 20, 415, 445, 845), ('g5', 43, 425, 850, 445, 845),
    ('n0', 46, 30, 417, 0, 409),
    ('m1', 47, 10, 412, 25, 385), ('m2', 47, 414, 805, 45, 385), ('m3', 47, 808, 1205, 45, 385),
    ('m4', 47, 0, 405, 395, 785), ('m5', 47, 408, 800, 395, 785), ('m6', 47, 800, 1215, 380, 785),
    ('m7', 48, 15, 426, 10, 392), ('m8', 48, 427, 822, 10, 392), ('m9', 48, 824, 1215, 10, 392),
    ('m10', 48, 15, 412, 420, 785), ('m11', 48, 416, 816, 420, 785), ('m12', 48, 818, 1215, 420, 785),
    ('q1', 49, 0, 355, 30, 440), ('q2', 49, 355, 725, 30, 440), ('q3', 49, 725, 1233, 30, 440),
    ('q4', 49, 0, 345, 444, 905), ('q5', 49, 345, 745, 444, 905), ('q6', 49, 745, 1233, 444, 905),
    ('t1', 50, 0, 320, 0, 400), ('t2', 50, 320, 756, 0, 400), ('t3', 50, 756, 1177, 0, 400),
    ('t4', 50, 0, 330, 405, 800), ('t5', 50, 330, 760, 405, 800), ('t6', 50, 760, 1177, 405, 800),
]
# ô hiệu ứng (nền đen): (tên, ảnh, x0, x1, y0, y1)
FXCELLS = [
    ('o1', 51, 60, 380, 0, 310), ('o2', 51, 400, 790, 0, 310), ('o3', 51, 790, 1241, 0, 310),
    ('o4', 51, 0, 390, 400, 777), ('o5', 51, 390, 818, 400, 777), ('o6', 51, 818, 1241, 400, 777),
    ('r1', 52, 60, 300, 60, 380), ('r2', 52, 400, 720, 60, 380), ('r3', 52, 780, 1185, 40, 400),
    ('r4', 52, 0, 330, 420, 873), ('r5', 52, 330, 785, 420, 873), ('r6', 52, 785, 1185, 420, 873),
]
FXS = 0.6           # tỉ lệ lưu ảnh hiệu ứng (so với bảng gốc)


def build_idle(src, meta):
    im = load(src, 37)
    a = matte_v(im, T=60)
    fx_, fy_ = feet(a)
    rgba = np.dstack([im, (a * 255).astype(np.uint8)])
    rgba, x0, y0 = trim(rgba)
    s = 0.5
    h, w = rgba.shape[:2]
    up = cv2.resize(B.prem(rgba), (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA)
    kb = save(os.path.join(OUT, 'idle.webp'), B.unprem(np.clip(up, 0, 255)), 88)
    meta['idle'] = dict(w=round(w * IDLE_U, 1), h=round(h * IDLE_U, 1), ax=round((fx_ - x0) * IDLE_U, 1), gy=round((fy_ - y0) * IDLE_U, 1))
    # ảnh thẻ chọn nhân vật (nhỏ)
    nh = cv2.resize(B.prem(rgba), (int(w * .22), int(h * .22)), interpolation=cv2.INTER_AREA)
    save(os.path.join(OUT, 'nho.webp'), B.unprem(np.clip(nh, 0, 255)), 82)
    meta['nho'] = dict(w=meta['idle']['w'], h=meta['idle']['h'])      # cỡ ảnh đứng thẳng (chỉ dùng cho thẻ chọn nhân vật)
    print('idle', meta['idle'], kb, 'KB')


def build_ready_idle(meta):
    """idle trong trận = tư thế sẵn sàng l1 (cùng tỉ lệ với mọi tư thế đòn -> chiều cao các khung không lệch nhau).
    Ảnh đứng thẳng của tác giả (ảnh 37) chỉ còn dùng cho thẻ chọn nhân vật (nho.webp)."""
    import shutil
    shutil.copyfile(os.path.join(OUT, 'l1.webp'), os.path.join(OUT, 'idle.webp'))
    meta['idle'] = dict(meta['pose']['l1'])
    print('idle = l1', meta['idle'])


# quả cầu điện / chùm sáng vẽ liền vào tư thế ném (t2..t6) bị cắt cụt ở mép ô và trùng với quả cầu bay ra (C.ball):
# xoá đi, chỉ giữ người + tia điện nhỏ.  (tâm cầu cx,cy, bán kính r, mép ngón tay tip: toạ độ ảnh đã cắt)  /  band = (x bắt đầu cắt dần, y tối đa)
THROW_CUT = {'t2': (283, 84, 66, 252, None), 't3': (333, 91, 66, 282, None), 't4': (265, 100, 60, 232, None),
             't5': (None, 0, 0, 0, (306, 'h78')), 't6': (None, 0, 0, 0, (246, 'h80'))}


def throw_cut(spec):
    cx, cy, r, tip, band = spec

    def f(rgb, x0, y0):
        h, w = rgb.shape[:2]
        Y, X = np.mgrid[0:h, 0:w]
        X = X - x0; Y = Y - y0                         # sang toạ độ ảnh đã cắt
        R, G, B = [rgb[..., i].astype(np.float32) for i in range(3)]
        m = np.zeros((h, w), np.float32)
        if cx is not None:
            disk = ((X - cx) ** 2 + (Y - cy) ** 2) < (1.22 * r) ** 2
            glow = (G > 206) | (B > 170) | ((R > 250) & (G > 190))
            wide = (np.abs(Y - cy) < 1.6 * r) & (X > tip) & (X < cx + 2.2 * r)
            m = ((disk & ((X > tip) | glow)) | wide).astype(np.float32)
        if band is not None:
            xc, ym = band
            hh = {'h78': .78, 'h80': .80}[ym] * 356
            m = np.maximum(m, np.clip((X - xc) / 22.0, 0, 1) * (Y < hh))
        return cv2.GaussianBlur(m, (0, 0), 1.5)
    return f


def build_poses(src, meta):
    ims = {}
    erase_planted = {'l5', 'l6'}
    for name, n, x0, x1, y0, y1 in CELLS:
        im = ims.setdefault(n, load(src, n))
        c = im[y0:y1, x0:x1]
        a = matte_v(c)
        er = None
        if name in erase_planted:      # xoá 2 vũ khí cắm đất (vẽ riêng thành lớp wp)
            lab, k = ndi.label(a > .35)
            sz = ndi.sum(a > .35, lab, range(1, k + 1)); big = 1 + int(np.argmax(sz))
            er = ((lab != big) & (lab > 0)).astype(np.float32)
            er = cv2.dilate(er, np.ones((9, 9), np.uint8))
        pose_from(c, name, PS, meta['pose'], a=a, erase=er, fade=name[0] in 'mqt', cut=throw_cut(THROW_CUT[name]) if name in THROW_CUT else None)
        print('pose', name, meta['pose'][name])


def spear_tips(a):
    """hai mũi giáo cắm đất (trái, phải): điểm thấp nhất mỗi thành phần hẹp-cao."""
    lab, k = ndi.label(a > .35)
    out = []
    for i, o in enumerate(ndi.find_objects(lab)):
        h, w = o[0].stop - o[0].start, o[1].stop - o[1].start
        if h > 120 and w < 140:
            ys, xs = np.where(lab[o] == i + 1)
            yb = ys.max(); out.append((o[1].start + xs[ys > yb - 6].mean(), o[0].start + yb))
    return sorted(out)


def build_wp(src, meta, poses_im):
    """lớp 2 vũ khí cắm đất (ảnh 42) đặt đúng chỗ so với ô l6 (bàn chân)."""
    im = load(src, 42)[20:, :]
    a = matte_v(im)
    x0, x1, y0, y1 = [v for v in CELLS if v[0] == 'l6'][0][2:]
    c6 = load(src, 41)[y0:y1, x0:x1]; a6 = matte_v(c6)
    lab6, k6 = ndi.label(a6 > .35)
    big = 1 + int(np.argmax(ndi.sum(a6 > .35, lab6, range(1, k6 + 1))))
    fx6, fy6 = feet(np.where(lab6 == big, a6, 0))
    t6, t42 = spear_tips(a6), spear_tips(a)
    print('mũi giáo ô l6', t6, ' ảnh 42', t42, ' chân l6', fx6, fy6)
    if len(t6) != 2 or len(t42) != 2: raise SystemExit('không tìm đủ 2 mũi giáo')
    r = (t6[1][0] - t6[0][0]) / (t42[1][0] - t42[0][0])
    rgba = np.dstack([im, (a * 255).astype(np.uint8)])
    rgba, ox, oy = trim(rgba)
    h, w = rgba.shape[:2]
    save(os.path.join(OUT, 'wp.webp'), rgba, 86)
    # gốc đặt = giữa hai mũi (trên đất); dx,dy tính từ điểm đặt chân của l6, đơn vị
    mx_, my_ = (t42[0][0] + t42[1][0]) / 2 - ox, (t42[0][1] + t42[1][1]) / 2 - oy
    tx6, ty6 = (t6[0][0] + t6[1][0]) / 2, (t6[0][1] + t6[1][1]) / 2
    k = r * PS
    meta['wp'] = dict(w=round(w * k, 1), h=round(h * k, 1), ox=round(mx_ * k, 1), oy=round(my_ * k, 1),
                      dx=round((tx6 - fx6) * PS, 1), dy=round((ty6 - fy6) * PS, 1))
    print('wp', meta['wp'], 'tỉ lệ', round(r, 3))


def ramp_cut(a, x_lo, x_hi, keep_right):
    """nhân alpha theo dốc ngang x_lo..x_hi (keep_right: giữ phần phải)."""
    x = np.arange(a.shape[1], dtype=np.float32)
    g = np.clip((x - x_lo) / float(x_hi - x_lo), 0, 1)
    if not keep_right: g = 1 - g
    return a * g[None, :]


def build_dash(src, meta, specs=None):
    """lướt: tách người chạy (pose) và vệt điện (fx) từ cùng một ảnh, nối bằng dốc alpha bù nhau."""
    if specs is None:
        specs = [  # tên, ảnh, người ở bên phải?, xa (bắt đầu dốc), xb (kết thúc dốc), [tỉ lệ]
            ('r1', 38, True, 1480, 1600), ('r2', 40, False, 250, 380), ('r3', 45, True, 1440, 1580)]
    for nm, n, right, xa, xb, *rest in specs:
        sc = rest[0] if rest else PSD
        im = load(src, n)
        H, W = im.shape[:2]
        a_run = matte_v(im, T=44)
        # --- người chạy
        if right:
            run = im[:, xa:]; ar = ramp_cut(a_run[:, xa:], 0, xb - xa, True)
        else:
            run = im[:, :xb]; ar = ramp_cut(a_run[:, :xb], xa, xb, False)
        # chân: xét lõi đặc không ở vùng dốc
        core = a_run[:, xa:] if right else a_run[:, :xb]
        rgba_r, x0, y0, fx_, fy_ = pose_from(run, nm, sc, meta['pose'], a=ar)
        # --- vệt điện (fx): phần còn lại + dốc bù
        a_fx = fx_rgba(im)[..., 3].astype(np.float32) / 255
        if right: tr = im[:, :xb]; at = ramp_cut(a_fx[:, :xb], xa, xb, False)
        else:     tr = im[:, xa:]; at = ramp_cut(a_fx[:, xa:], 0, xb - xa, True)
        f = fx_rgba(tr); f[..., 3] = (at * 255).astype(np.uint8)
        tcrop, tx0, ty0 = trim(f, pad=2)
        h, w = tcrop.shape[:2]
        up = cv2.resize(B.prem(tcrop), (int(w * FXS), int(h * FXS)), interpolation=cv2.INTER_AREA)
        save(os.path.join(OUT, 'fx', f'v{nm}.webp'), B.unprem(np.clip(up, 0, 255)), 80)
        # điểm nối: mép người chạy (x = xa hoặc xb) ↔ trong ảnh vệt (toạ độ ảnh vệt đã cắt), và dòng chạm đất
        join_x = (xb - tx0) if right else (xa - tx0)        # px (gốc) trong ảnh vệt cắt
        ground = fy_ + y0 - ty0                             # chạm đất trong ảnh vệt cắt (px gốc)
        # người chạy: điểm nối nằm cách điểm đặt chân dx đơn vị (+ = về phía mặt quay)
        runx0 = xa if right else 0
        join_run = (xa + 0.0 if right else xb + 0.0)
        # vị trí điểm nối so với (fx_) trong toạ độ ảnh gốc: người chạy cắt từ runx0, chân ở runx0 + x0 + fx_
        foot_abs = runx0 + x0 + fx_
        dx = (join_run - foot_abs) * sc
        if True:       # bản sửa (luôn dùng: vệt phải dính đúng điểm nối của người, không hở): điểm nối đúng theo toạ độ gốc (xb phía người phải, xa phía người trái), chân = fx_ trong ô cắt
            dx = ((xb if right else xa) - (runx0 + fx_)) * sc
        meta['pose'][nm]['tdx'] = round(dx, 1)            # + = về phía trước (phải khi người quay phải)
        meta['fx'][f'v{nm}'] = dict(w=round(w * FXS, 1), h=round(h * FXS, 1), cx=round(join_x * FXS, 1), cy=round(ground * FXS, 1),
                                    len=round(w * sc, 1), side='l' if right else 'r')
        print('dash', nm, meta['pose'][nm], meta['fx'][f'v{nm}'])


def build_beam(src, meta):
    """luồng chưởng (ảnh 44): phần bên phải mép vòng sáng; người = ô g5 (ảnh 43)."""
    im = load(src, 44)
    xb = 330
    c = im[:, xb:]
    f = fx_rgba(c)
    # cắt dốc mép trái cho khớp vòng chưởng
    a = f[..., 3].astype(np.float32) / 255
    a = ramp_cut(a, 0, 60, True); f[..., 3] = (a * 255).astype(np.uint8)
    tcrop, tx0, ty0 = trim(f)
    h, w = tcrop.shape[:2]
    up = cv2.resize(B.prem(tcrop), (int(w * FXS), int(h * FXS)), interpolation=cv2.INTER_AREA)
    kb = save(os.path.join(OUT, 'fx', 'bm.webp'), B.unprem(np.clip(up, 0, 255)), 80)
    # trục luồng = hàng sáng nhất ở mép trái (nguồn chưởng)
    col = a[:, :80].sum(1); cy = float(np.argmax(ndi.uniform_filter1d(col, 25))) - ty0
    meta['fx']['bm'] = dict(w=round(w * FXS, 1), h=round(h * FXS, 1), cx=0, cy=round(cy * FXS, 1), len=round(w * PSD, 1))
    print('beam', meta['fx']['bm'], kb, 'KB')


def build_fx(src, meta):
    ims = {}
    for name, n, x0, x1, y0, y1 in FXCELLS:
        im = ims.setdefault(n, load(src, n))
        f = fx_rgba(im[y0:y1, x0:x1])
        tcrop, tx0, ty0 = trim(f, pad=3)
        h, w = tcrop.shape[:2]
        up = cv2.resize(B.prem(tcrop), (int(w * FXS), int(h * FXS)), interpolation=cv2.INTER_AREA)
        kb = save(os.path.join(OUT, 'fx', f'{name}.webp'), B.unprem(np.clip(up, 0, 255)), 82)
        yy, xx = np.mgrid[0:up.shape[0], 0:up.shape[1]]; wgt = (up[..., 3] / 255.0) ** 2
        meta['fx'][name] = dict(w=up.shape[1], h=up.shape[0], cx=round(float((xx * wgt).sum() / wgt.sum()), 1), cy=round(float((yy * wgt).sum() / wgt.sum()), 1))
        if name[0] == 'o':   # tâm quả cầu = điểm sáng nhất (lõi trắng nóng), đường kính ~ 0.8 bề cao khung o1
            core = cv2.GaussianBlur((np.minimum(up[..., :3].min(2), up[..., 3]) > 215).astype(np.float32), (0, 0), 7)
            by_, bx_ = np.unravel_index(core.argmax(), core.shape)
            meta['fx'][name]['bx'] = int(bx_); meta['fx'][name]['by'] = int(by_)
        print('fx', name, meta['fx'][name], kb, 'KB')



# =====================================================================
#  KẾT LIỄU (ảnh 53..67)
#  53 giải phóng sức mạnh (6)   54/55 cột sét + tia toả   56 vòng điện (dùng lại r1..r6 của ảnh 52)
#  57 đâm lướt (vệt dài)  58 bay vọt lên (vệt dọc)  59 ghép hai giáo (6)  60 xoay giáo (6)  61 đâm thẳng xuống (cột sét)
#  62 cây giáo ghép  63 lướt về không vũ khí  64 giáo toả điện (6)  65 phẩy tay (6)  66/67 sét giáng từ trời (6)
# =====================================================================
FIN_SC = {53: 1.0, 57: 1.2, 58: .9, 59: .9, 60: .95, 61: .9, 63: 1.06, 65: 1.0}
STARS.update({53: (1100, 693, 1145, 738), 57: (1772, 288, 1832, 350), 59: (1090, 690, 1138, 742), 60: (1140, 705, 1195, 765),
              61: (398, 1398, 441, 1448), 63: (1768, 252, 1840, 325), 64: (1058, 606, 1084, 632), 65: (1100, 695, 1140, 740),
              66: (1262, 556, 1308, 602)})
# (tên, ảnh, x0, x1, y0, y1, [chế độ, điểm đặt chân thủ công trong ô])
FIN_CELLS = [
    ('f1', 53, 40, 380, 30, 400), ('f2', 53, 430, 820, 55, 400),
    ('f3', 53, 828, 1249, 0, 402, 'bright', (202, 390)), ('f4', 53, 0, 412, 415, 817, 'bright', (190, 388)),
    ('f5', 53, 415, 830, 435, 817), ('f6', 53, 850, 1249, 430, 817),
    ('j1', 59, 30, 395, 5, 415), ('j2', 59, 400, 815, 15, 415), ('j3', 59, 820, 1245, 15, 415),
    ('j4', 59, 0, 400, 425, 835), ('j5', 59, 402, 810, 435, 835), ('j6', 59, 812, 1245, 435, 835),
    ('k1', 60, 30, 455, 25, 445), ('k2', 60, 465, 865, 35, 445), ('k3', 60, 895, 1265, 35, 445),
    ('k4', 60, 90, 360, 435, 855), ('k5', 60, 520, 760, 435, 855), ('k6', 60, 930, 1210, 435, 855),
    ('c1', 65, 30, 330, 35, 405), ('c2', 65, 440, 760, 25, 405), ('c3', 65, 850, 1180, 35, 405),
    ('c4', 65, 15, 390, 455, 820), ('c5', 65, 415, 790, 530, 835), ('c6', 65, 870, 1180, 455, 820)]
DASH_FIN = [('d1', 57, True, 1480, 1620, FIN_SC[57], True), ('d2', 63, False, 250, 370, FIN_SC[63], True)]
U_SW = 0.181        # đơn vị / px ảnh gốc của cây giáo ghép (ảnh 62): khớp độ dài giáo trong ảnh 60 (k4)
U_E = 1.72 * U_SW   # ảnh 64 (giáo nhỏ hơn) -> cùng cỡ ảnh 62 (theo đường kính quả cầu)


def matte_bright(c):
    """ô nền sáng (nổ năng lượng): alpha theo độ sáng, mờ dần theo elip quanh người + mép ô -> không còn ô vuông sáng."""
    mx = c.max(2).astype(np.float32)
    a = np.clip((mx - 45) / 110.0, 0, 1)
    h, w = a.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((xx - w / 2.0) / (w / 2.0)) ** 2 + ((yy - .6 * h) / (.6 * h)) ** 2)
    g = np.clip((1 - r) / .42, 0, 1); g = g * g * (3 - 2 * g)
    edge = np.clip((h - 1 - yy) / 28.0, 0, 1)
    return a * g * edge


def build_vdash(src, meta, nm, n, top_person, ya, yb, anchor, sc, y_lo=0, y_hi=None):
    """vọt dọc: người + vệt dọc cùng một ảnh, nối bằng dốc alpha bù nhau theo trục y."""
    im = load(src, n); H, W = im.shape[:2]; y_hi = y_hi or H
    a_run = matte_v(im, T=44); a_fx = fx_rgba(im)[..., 3].astype(np.float32) / 255
    y = np.arange(H, dtype=np.float32)
    g = np.clip((y - ya) / float(yb - ya), 0, 1)          # 0 trên ya, 1 dưới yb
    gp = (1 - g) if top_person else g                       # phần giữ lại của người
    if top_person: r0, r1 = 0, int(yb); t0, t1 = int(ya), y_hi
    else:          r0, r1 = int(ya), H;   t0, t1 = y_lo, int(yb)
    run = im[r0:r1]; ar = (a_run * gp[:, None])[r0:r1]
    pose_from(run, nm, sc, meta['pose'], a=ar, anchor=(anchor[0], anchor[1] - r0))
    f = fx_rgba(im[t0:t1]); at = (a_fx * (1 - gp)[:, None])[t0:t1]; f[..., 3] = (at * 255).astype(np.uint8)
    tcrop, tx0, ty0 = trim(f, pad=2)
    h, w = tcrop.shape[:2]
    up = cv2.resize(B.prem(tcrop), (int(w * FXS), int(h * FXS)), interpolation=cv2.INTER_AREA)
    kb = save(os.path.join(OUT, 'fx', f'v{nm}.webp'), B.unprem(np.clip(up, 0, 255)), 80)
    joinY = (ya + yb) / 2.0 - t0 - ty0
    meta['fx'][f'v{nm}'] = dict(w=round(w * FXS, 1), h=round(h * FXS, 1), cx=round((anchor[0] - tx0) * FXS, 1), cy=round(joinY * FXS, 1),
                                len=round(h * sc, 1), side='d' if top_person else 'u')
    meta['pose'][nm]['tdy'] = round(((ya + yb) / 2.0 - anchor[1]) * sc, 1)     # điểm nối so với điểm neo (+ = xuống dưới)
    print('vdash', nm, meta['pose'][nm], meta['fx'][f'v{nm}'], kb, 'KB')


def fade_edges(a, left=0, right=0, top=0, bottom=0):
    h, w = a.shape; out = a.copy()
    def ramp(n):
        t = np.clip(np.arange(n, dtype=np.float32) / max(1, n), 0, 1); return t * t * (3 - 2 * t)
    if left:   out[:, :left] *= ramp(left)[None, :]
    if right:  out[:, -right:] *= ramp(right)[::-1][None, :]
    if top:    out[:top] *= ramp(top)[:, None]
    if bottom: out[-bottom:] *= ramp(bottom)[::-1][:, None]
    return out


def save_fx(name, f, scale, meta, quality=80, cxcy=None):
    """lưu hiệu ứng RGBA (đã có alpha): cắt, thu nhỏ; trả về (cắt, x0, y0) + ghi w,h,(cx,cy)."""
    tcrop, tx0, ty0 = trim(f, pad=2); h, w = tcrop.shape[:2]
    up = cv2.resize(B.prem(tcrop), (int(w * scale), int(h * scale)), interpolation=cv2.INTER_AREA)
    kb = save(os.path.join(OUT, 'fx', f'{name}.webp'), B.unprem(np.clip(up, 0, 255)), quality)
    d = dict(w=up.shape[1], h=up.shape[0])
    if cxcy: d['cx'] = round((cxcy[0] - tx0) * scale, 1); d['cy'] = round((cxcy[1] - ty0) * scale, 1)
    meta['fx'][name] = d
    return tcrop, tx0, ty0, kb


def build_fin(src, meta):
    # ---- tư thế
    ims = {}
    for cell in FIN_CELLS:
        name, n, x0, x1, y0, y1 = cell[:6]; mode = cell[6] if len(cell) > 6 else None; anc = cell[7] if len(cell) > 7 else None
        im = ims.setdefault(n, load(src, n)); c = im[y0:y1, x0:x1]
        a = matte_bright(c) if mode == 'bright' else matte_v(c)
        pose_from(c, name, PS * FIN_SC[n], meta['pose'], a=a, fade=(mode != 'bright'), anchor=anc)
        print('pose', name, meta['pose'][name])
    # ---- lướt dọc / ngang
    build_dash(src, meta, DASH_FIN)
    build_vdash(src, meta, 'u1', 58, True, 600, 700, (205, 585), PS * FIN_SC[58], y_hi=1750)
    build_vdash(src, meta, 'p1', 61, False, 1110, 1190, (245, 1464), PS * FIN_SC[61], y_lo=0)
    # ---- cột sét trời (55) và tia toả (54): người nhỏ ở đáy bị cắt bỏ, mờ dần phía dưới
    for nm, n, box, fb, fs in [('fc', 55, (120, 0, 900, 870), 120, 70), ('fb', 54, (0, 0, 1345, 910), 150, 90)]:
        im = load(src, n); x0, y0, x1, y1 = box; f = fx_rgba(im[y0:y1, x0:x1])
        a = fade_edges(f[..., 3].astype(np.float32) / 255, left=fs, right=fs, bottom=fb); f[..., 3] = (a * 255).astype(np.uint8)
        top = a[:int(a.shape[0] * .5)]; col = (top ** 2).sum(0); cx = float((np.arange(len(col)) * col).sum() / col.sum())
        _, tx0, ty0, kb = save_fx(nm, f, .5, meta, 80, cxcy=(cx, a.shape[0]))
        print('fx', nm, meta['fx'][nm], kb, 'KB')
    # ---- sét giáng từ trời (66/67): a1..a6
    order = [('a1', 66, 0, 468), ('a2', 66, 475, 935), ('a3', 67, 0, 468), ('a4', 67, 475, 935), ('a5', 67, 945, 1409), ('a6', 66, 945, 1409)]
    for nm, n, x0, x1 in order:
        im = load(src, n); f = fx_rgba(im[:, x0:x1])
        a = fade_edges(f[..., 3].astype(np.float32) / 255, left=36, right=36); f[..., 3] = (a * 255).astype(np.uint8)
        bot = a[-260:]; col = (bot ** 2).sum(0); cx = float((np.arange(len(col)) * col).sum() / max(col.sum(), 1))
        _, tx0, ty0, kb = save_fx(nm, f, .65, meta, 80, cxcy=(cx, a.shape[0] * .9))
        print('fx', nm, meta['fx'][nm], kb, 'KB')
    # ---- cây giáo ghép (62) -> chạm đất ở mũi dưới
    im = load(src, 62); a = matte_v(im, T=60)
    rgba = np.dstack([glow_color(im, a), (a * 255).astype(np.uint8)])
    rgba, x0, y0 = trim(rgba); h, w = rgba.shape[:2]
    orb = None
    # tâm quả cầu: vùng tròn lớn nhất (đường kính ~70px) – tìm bằng khớp mẫu hình tròn
    g = a[:, :]; k = 35
    tpl = np.zeros((2 * k + 1, 2 * k + 1), np.float32); cv2.circle(tpl, (k, k), k - 2, 1.0, -1)
    res = cv2.matchTemplate((g > .5).astype(np.float32), tpl, cv2.TM_CCORR_NORMED)
    # chọn khớp ở trong 600px trên (ngọn giáo), nơi quả cầu nằm
    res[600:] = 0; res[:150] = 0
    oy_, ox_ = np.unravel_index(res.argmax(), res.shape); ocx, ocy = ox_ + k, oy_ + k
    sw_s = 0.45
    up = cv2.resize(B.prem(rgba), (int(w * sw_s), int(h * sw_s)), interpolation=cv2.INTER_AREA)
    kb = save(os.path.join(OUT, 'fx', 'sw.webp'), B.unprem(np.clip(up, 0, 255)), 86)
    meta['fx']['sw'] = dict(w=up.shape[1], h=up.shape[0], cx=round((w / 2.0) * sw_s, 1), cy=up.shape[0], u=round(U_SW / sw_s, 4),
                            ox=round((ocx - x0) * sw_s, 1), oy=round((ocy - y0) * sw_s, 1))
    print('fx sw', meta['fx']['sw'], 'orb', (ocx, ocy), kb, 'KB')
    # ---- điện quấn quanh giáo (64): lấy phần KHÁC nhau giữa các khung (giáo đứng yên = trung vị) -> chỉ còn nét điện
    im = load(src, 64)
    cells = [(40, 20, 270, 300), (470, 20, 700, 300), (880, 20, 1110, 300), (40, 350, 270, 630), (470, 350, 700, 630), (870, 350, 1110, 630)]
    gray = cv2.cvtColor(im, cv2.COLOR_RGB2GRAY).astype(np.float32)
    ref = gray[164 - 24:164 + 24, 147 - 24:147 + 24]
    cen = []
    for (x0, y0, x1, y1) in cells:
        r = cv2.matchTemplate(gray[y0:y1, x0:x1], ref, cv2.TM_CCOEFF_NORMED); _, _, _, mxloc = cv2.minMaxLoc(r)
        cen.append((x0 + mxloc[0] + 24, y0 + mxloc[1] + 24))
    WX, WY0, WY1 = 135, 150, 135
    wins = np.stack([im[cy - WY0:cy + WY1, cx - WX:cx + WX].astype(np.float32) for cx, cy in cen])
    med = np.median(wins, axis=0)
    for i, w_ in enumerate(wins):
        diff = np.clip(w_ - med * .96, 0, 255)
        f = fx_rgba(diff.astype(np.uint8), black=60, full=170)
        sc_ = .8; up = cv2.resize(B.prem(f), (int(f.shape[1] * sc_), int(f.shape[0] * sc_)), interpolation=cv2.INTER_AREA)
        kb = save(os.path.join(OUT, 'fx', f'e{i + 1}.webp'), B.unprem(np.clip(up, 0, 255)), 80)
        meta['fx'][f'e{i + 1}'] = dict(w=up.shape[1], h=up.shape[0], cx=round(WX * sc_, 1), cy=round(WY0 * sc_, 1), u=round(U_E / sc_, 4))
    print('fx e1..e6', cen, meta['fx']['e1'])


def load_meta():
    p = os.path.join(ROOT, 'public', 'vldata.js')
    if os.path.exists(p):
        s = open(p, encoding='utf8').read(); m = json.loads(s[s.index('=') + 1:].strip().rstrip(';'))
        for k in ('idle', 'pose', 'fx', 'wp'): m.setdefault(k, {})
        return m
    return dict(idle={}, pose={}, fx={}, wp={})


# điểm tay (lòng bàn tay phát chưởng) / tâm quả cầu điện, toạ độ trong ảnh đã lưu (px) -> đơn vị
PTS = {'g4': (285, 82), 'g5': (268, 92), 't2': (283, 84), 't3': (333, 91), 't4': (265, 100)}


def write_data(meta):
    for n, (x, y) in PTS.items():
        meta['pose'][n]['gx'] = round(x * PS, 1); meta['pose'][n]['gz'] = round(y * PS, 1)
    h = hashlib.md5()
    for f in sorted(glob.glob(os.path.join(OUT, '**', '*.webp'), recursive=True)):
        if os.sep + 'mid' + os.sep in f: continue
        h.update(open(f, 'rb').read())
    meta['v'] = h.hexdigest()[:8]
    path = os.path.join(ROOT, 'public', 'vldata.js')
    open(path, 'w', encoding='utf8').write('/* Số đo ảnh Voltra, sinh bởi tools/build_voltra.py. Đừng sửa tay. */\nwindow.VLD=' + json.dumps(meta, separators=(',', ':')) + ';\n')
    print('ghi', path)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--src', required=True); ap.add_argument('--only', default='idle,poses,dash,fx,fin')
    a = ap.parse_args()
    os.makedirs(os.path.join(OUT, 'fx'), exist_ok=True)
    meta = load_meta()
    meta.setdefault('nho', {})
    only = a.only.split(',')
    if 'idle' in only: build_idle(a.src, meta)
    if 'poses' in only: build_poses(a.src, meta); build_wp(a.src, meta, None)
    if 'idle' in only or 'poses' in only: build_ready_idle(meta)
    if 'dash' in only: build_dash(a.src, meta); build_beam(a.src, meta)
    if 'fx' in only: build_fx(a.src, meta)
    if 'fin' in only: build_fin(a.src, meta)
    write_data(meta)
