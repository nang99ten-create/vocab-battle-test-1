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


def pose_from(c, name, scale, meta, kind='pose', fy=None, a=None, erase=None, fade=False):
    """c = ảnh RGB của ô; trả về RGBA đã cắt, ghi meta(w,h,ax,gy) theo đơn vị."""
    if a is None: a = matte_v(c)
    if erase is not None: a = a * (1 - erase)
    if fade: a = edge_fade(a)
    fx_, fy_ = feet(a)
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
    print('idle', meta['idle'], kb, 'KB')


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
        pose_from(c, name, PS, meta['pose'], a=a, erase=er, fade=name[0] in 'mqt')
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


def build_dash(src, meta):
    """lướt: tách người chạy (pose) và vệt điện (fx) từ cùng một ảnh, nối bằng dốc alpha bù nhau."""
    specs = [  # tên, ảnh, người ở bên phải?, xa (bắt đầu dốc), xb (kết thúc dốc), PS
        ('r1', 38, True, 1480, 1600), ('r2', 40, False, 250, 380), ('r3', 45, True, 1440, 1580)]
    for nm, n, right, xa, xb in specs:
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
        rgba_r, x0, y0, fx_, fy_ = pose_from(run, nm, PSD, meta['pose'], a=ar)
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
        dx = (join_run - foot_abs) * PSD
        meta['pose'][nm]['tdx'] = round(dx, 1)            # + = về phía trước (phải khi người quay phải)
        meta['fx'][f'v{nm}'] = dict(w=round(w * FXS, 1), h=round(h * FXS, 1), cx=round(join_x * FXS, 1), cy=round(ground * FXS, 1),
                                    len=round(w * PSD, 1), side='l' if right else 'r')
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
    ap = argparse.ArgumentParser(); ap.add_argument('--src', required=True); ap.add_argument('--only', default='idle,poses,dash,fx')
    a = ap.parse_args()
    os.makedirs(os.path.join(OUT, 'fx'), exist_ok=True)
    meta = dict(idle={}, pose={}, fx={}, wp={})
    only = a.only.split(',')
    if 'idle' in only: build_idle(a.src, meta)
    if 'poses' in only: build_poses(a.src, meta); build_wp(a.src, meta, None)
    if 'dash' in only: build_dash(a.src, meta); build_beam(a.src, meta)
    if 'fx' in only: build_fx(a.src, meta)
    write_data(meta)
