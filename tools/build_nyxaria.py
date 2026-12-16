#!/usr/bin/env python3
"""Dựng ảnh cho NYXARIA (ác quỷ tím, roi gai) từ ba nguồn tham chiếu do Gemini / Dreaming AI tạo:

    python3 tools/build_nyxaria.py --video <aura.mp4> --poses <bảng pose 3x2> --fx <bảng hiệu ứng 3x2> [--only idle,poses,fx]

  idle   : video "aura" (bản ghi màn hình, nền caro xám, có thanh điều khiển + watermark) -> tách nền -> cắt một vòng
           chuyển động khép kín (chu kỳ ~1.1 s, trộn mép cho khớp) -> sprites/nyxaria/idle.webp (webp ĐỘNG, như Selina)
  poses  : 6 tư thế p1..p6 (nền đen) -> tách nền, xoá dấu ✦ của Gemini, phóng về cùng "mật độ" với idle, ghi p1..p6.webp
  fx     : 6 khung hiệu ứng chém x1..x6 (nền đen) -> alpha = độ sáng, ghi sprites/nyxaria/fx/x1..x6.webp
Mọi toạ độ ghi ra public/nxdata.js (FILE SINH RA, đừng sửa tay) theo "đơn vị ảnh": 1 đơn vị = 1 px của idle.webp
(idle thu 0.625 so với video; tư thế phóng 1.325 so với bảng gốc để nhân vật cao bằng nhau).
Điểm neo (ax, gy) = giữa hai bàn chân / mũi giày chạm đất, để engine tự căn chân khi đổi khung.
Cần: ffmpeg, numpy, scipy, opencv-python-headless, pillow.
"""
import argparse, glob, hashlib, json, os, subprocess, sys, tempfile
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage as ndi
from multiprocessing import Pool

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'sprites', 'nyxaria')

# ------------------------------------------------------------------ video idle
VX0, VX1, VY0, VY1 = 152, 1096, 0, 696   # vùng ảnh thật trong khung 1248x704 (hai bên là dải đen, đáy có thanh điều khiển)
IS = 0.625                                # video px -> đơn vị ảnh (idle.webp)
LOOP_START, LOOP_LEN, LOOP_BLEND = 27, 66, 10   # chu kỳ chuyển động tự nhiên của video (khung 27 ~ khung 93)
IDLE_STEP = 2                              # 60 -> 30 khung/s
FOOT_Y, FOOT_X = 689.0, 498.0              # mũi giày chạm đất, giữa hai bàn chân (px video, đo trên cả 121 khung: chân đứng yên ±1px)


def video_fix_ui(im):
    """xoá thanh tiến trình mỏng ở y~663 (x<570) bằng cách nội suy hàng trên/dưới."""
    a = im.astype(np.float32)
    top, bot = a[659, 150:575], a[668, 150:575]
    for k, y in enumerate(range(660, 668)):
        t = (k + 1) / 9.0
        a[y, 150:575] = top * (1 - t) + bot * t
    return a


def video_matte(im, smin=26, lmin=118, min_bg=24, min_fg=30):
    """Nền = xám trung tính (độ bão hoà thấp) và sáng. Nhân vật tối hoặc tím. Trả (ảnh float, mặt nạ nhân vật)."""
    a = video_fix_ui(im)[VY0:VY1, VX0:VX1]
    af = cv2.GaussianBlur(a, (0, 0), 0.8)
    s, L = af.max(2) - af.min(2), af.mean(2)
    lm = lmin - np.clip((np.arange(L.shape[0]) - 640) / 56.0, 0, 1) * 30     # đáy video tối dần (lớp phủ điều khiển)
    bg = (s < smin) & (L > lm[:, None])
    bg = cv2.medianBlur(bg.astype(np.uint8) * 255, 3) > 127
    lab, n = ndi.label(bg)                       # vùng "nền" nhỏ nằm trong nhân vật (ánh xích) -> giữ lại làm nhân vật
    if n:
        sz = ndi.sum(bg, lab, range(1, n + 1))
        bg &= ~np.isin(lab, [i + 1 for i, v in enumerate(sz) if v < min_bg])
    fg = ~bg
    hz = (L > 150) & (s < 78)                    # sương tím nhạt quanh roi / đuôi (không phải da): chỉ xét ngoài thân
    zone = np.zeros_like(fg); zone[:, :270] = True; zone[:, 690:] = True
    fg &= ~(hz & zone)
    halo = (L > 135) & (s < 52)                  # viền sáng nhạt (nền lẫn vào mép): ăn tối đa 2px
    for _ in range(2):
        edge = fg & ~ndi.binary_erosion(fg, iterations=1)
        fg &= ~(edge & halo)
    lab, n = ndi.label(fg)                       # đốm nhỏ trôi nổi (nhiễu nén)
    if n:
        sz = ndi.sum(fg, lab, range(1, n + 1))
        fg &= ~np.isin(lab, [i + 1 for i, v in enumerate(sz) if v < min_fg])
    return a, fg


def video_finish(a, fg, fade_right=30):
    """alpha mềm ~1px; màu viền lấy từ vùng đặc gần nhất (hết viền xám); mờ mép phải (roi bị video cắt ngang)."""
    core = ndi.binary_erosion(fg, iterations=1)
    al = cv2.GaussianBlur(core.astype(np.float32), (0, 0), 0.9)
    al = np.maximum(np.clip((al - 0.12) / 0.7, 0, 1), core.astype(np.float32))
    solid = ndi.binary_erosion(fg, iterations=2)
    idx = ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    col = np.where(solid[..., None], a, a[idx[0], idx[1]])
    x = np.arange(al.shape[1], dtype=np.float32)
    al = al * np.clip((al.shape[1] - 1 - x) / fade_right, 0, 1)[None, :] ** 2
    return np.dstack([np.clip(col, 0, 255), al * 255]).astype(np.uint8)


def _frame_job(f):
    im = np.array(Image.open(f).convert('RGB'))
    a, fg = video_matte(im)
    return video_finish(a, fg)


def prem(rgba):
    f = rgba.astype(np.float32); f[..., :3] *= f[..., 3:4] / 255.0
    return f


def unprem(p):
    a = p[..., 3:4]
    rgb = np.where(a > 0.5, p[..., :3] * 255.0 / np.maximum(a, 1e-3), 0)
    return np.dstack([np.clip(rgb, 0, 255), np.clip(a, 0, 255)]).astype(np.uint8)


def build_idle(video, qa=None):
    tmp = tempfile.mkdtemp(prefix='nyx_')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', video, '-vsync', '0', os.path.join(tmp, '%04d.png')], check=True)
    fs = sorted(glob.glob(os.path.join(tmp, '*.png')))
    need = range(LOOP_START, LOOP_START + LOOP_LEN + LOOP_BLEND)
    with Pool(max(1, min(4, os.cpu_count() or 1))) as p:
        fr = p.map(_frame_job, [fs[i] for i in need])
    P = [prem(r) for r in fr]
    # vòng khép kín: đầu vòng trộn với phần "tiếp nối" của khung cuối -> không có khớp nhảy
    loop = []
    for t in range(LOOP_LEN):
        if t < LOOP_BLEND:
            w = (LOOP_BLEND - t) / float(LOOP_BLEND); w = w * w * (3 - 2 * w)
            loop.append(P[t] * (1 - w) + P[LOOP_LEN + t] * w)
        else:
            loop.append(P[t])
    loop = loop[::IDLE_STEP]
    al = np.max([l[..., 3] for l in loop], axis=0)
    ys, xs = np.where(al > 12)
    pad = 6
    x0, x1, y0, y1 = max(0, xs.min() - pad), min(al.shape[1], xs.max() + 1 + pad), 0, al.shape[0]
    top_pad = 8
    W, H = int(round((x1 - x0) * IS)), int(round((y1 - y0 + top_pad) * IS))
    frames = []
    for l in loop:
        c = np.zeros((y1 - y0 + top_pad, x1 - x0, 4), np.float32)
        c[top_pad:] = l[y0:y1, x0:x1]
        c = cv2.resize(c, (W, H), interpolation=cv2.INTER_AREA)
        frames.append(Image.fromarray(unprem(c), 'RGBA'))
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, 'idle.webp')
    frames[0].save(path, save_all=True, append_images=frames[1:], duration=int(round(1000 * IDLE_STEP / 60.0)), loop=0,
                   quality=62, alpha_quality=70, method=5, minimize_size=False, exact=False)
    ax, gy = (FOOT_X - x0) * IS, (FOOT_Y - y0 + top_pad) * IS
    if qa:
        os.makedirs(qa, exist_ok=True)
        sheet = np.hstack([np.array(frames[i * len(frames) // 6]) for i in range(6)])
        Image.fromarray(sheet).save(os.path.join(qa, 'idle_strip.png'))
    # ảnh thẻ chọn nhân vật (tĩnh): khung giữa chu kỳ
    nho = frames[len(frames) // 3].resize((W * 6 // 10, H * 6 // 10), Image.LANCZOS)
    nho.save(os.path.join(OUT, 'nho.webp'), quality=82, alpha_quality=90, method=6)
    print('idle', len(frames), 'khung', W, 'x', H, os.path.getsize(path) // 1024, 'KB')
    return dict(w=W, h=H, ax=round(ax, 1), gy=round(gy, 1), n=len(frames), ms=int(round(1000 * IDLE_STEP / 60.0)))


# ------------------------------------------------------------------ tư thế (nền đen)
PS = 1.325                  # bảng pose gốc -> đơn vị ảnh (cao ~325 px gốc = ~430 đơn vị, bằng nhân vật trong idle)
POSE_BOX = {1: (19, 408, 66, 402), 2: (432, 768, 60, 401), 3: (848, 1177, 60, 401),
            4: (17, 339, 476, 818), 5: (432, 751, 476, 818), 6: (849, 1167, 476, 818)}


def matte_black(rgb, T=6, hole=500):
    """Nền đen thuần. Phần trong silhouette đặc (alpha 1), chỉ mép 3px mới mềm -> tóc/giày đen không bị trong suốt."""
    mx = rgb.max(2).astype(np.float32)
    fg = ndi.binary_closing(mx > T, iterations=2)
    filled = ndi.binary_fill_holes(fg)
    holes = filled & ~fg
    lab, n = ndi.label(holes)
    if n:
        sz = ndi.sum(holes, lab, range(1, n + 1))
        filled &= ~np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > hole])
    d = ndi.distance_transform_edt(filled)
    soft = np.clip((mx - 2) / 12.0, 0, 1)
    a = np.where(d >= 3, 1.0, soft)
    return np.clip(np.where(filled | (mx > T), a, 0), 0, 1).astype(np.float32)


def feet_of(alpha):
    """điểm chân: dưới cùng của thân (giày), giữa hai mũi giày. Bỏ qua đuôi roi / tà váy mảnh bằng cách chỉ xét cột đủ dày."""
    m = alpha > 0.5
    ys = np.where(m.any(1))[0]
    bot = ys.max()
    band = m[bot - 40:bot + 1]
    thick = band.sum(0) >= 9
    thick = ndi.binary_opening(thick, iterations=2)
    lab, n = ndi.label(thick)
    spans = sorted([(np.where(lab == i)[0].min(), np.where(lab == i)[0].max()) for i in range(1, n + 1)], key=lambda s: s[1] - s[0], reverse=True)[:2]
    lo, hi = min(s[0] for s in spans), max(s[1] for s in spans)
    return (lo + hi) / 2.0, float(bot)


def remove_gemini_star(rgb, box):
    """dấu ✦ trong suốt màu xám-trắng phủ lên tranh: xoá bằng vá ảnh (inpaint) vùng xám nhạt trong hộp."""
    x0, y0, x1, y1 = box
    reg = rgb[y0:y1, x0:x1].astype(np.float32)
    s, L = reg.max(2) - reg.min(2), reg.mean(2)
    m = ((s < 38) & (L > 55)).astype(np.uint8)
    m = cv2.dilate(m, np.ones((5, 5), np.uint8))
    out = rgb.copy()
    out[y0:y1, x0:x1] = cv2.inpaint(rgb[y0:y1, x0:x1], m, 7, cv2.INPAINT_TELEA)
    return out


def build_poses(sheet, qa=None):
    im = np.array(Image.open(sheet).convert('RGB'))
    im = remove_gemini_star(im, (1096, 684, 1160, 744))
    meta = {}
    os.makedirs(OUT, exist_ok=True)
    tiles = []
    for k, (x0, x1, y0, y1) in POSE_BOX.items():
        c = im[y0 - 8:y1 + 8, x0 - 8:x1 + 8]
        a = matte_black(c)
        fx_, fy_ = feet_of(a)
        ys, xs = np.where(a > 0.02)
        bx0, bx1, by0, by1 = max(0, xs.min() - 2), xs.max() + 3, max(0, ys.min() - 2), ys.max() + 3
        rgba = np.dstack([c, (a * 255).astype(np.uint8)])[by0:by1, bx0:bx1]
        w, h = int(round(rgba.shape[1] * PS)), int(round(rgba.shape[0] * PS))
        up = cv2.resize(prem(rgba), (w, h), interpolation=cv2.INTER_LANCZOS4)
        up = unprem(np.clip(up, 0, 255))
        # làm nét nhẹ sau khi phóng (ảnh gốc mềm hơn idle)
        rgb = cv2.GaussianBlur(up[..., :3], (0, 0), 1.0)
        up[..., :3] = np.clip(up[..., :3].astype(np.float32) * 1.35 - rgb.astype(np.float32) * .35, 0, 255).astype(np.uint8)
        Image.fromarray(up, 'RGBA').save(os.path.join(OUT, f'p{k}.webp'), quality=90, alpha_quality=100, method=6)
        meta[f'p{k}'] = dict(w=w, h=h, ax=round((fx_ - bx0) * PS, 1), gy=round((fy_ - by0) * PS, 1))
        tiles.append(up)
        print('pose', k, meta[f'p{k}'], os.path.getsize(os.path.join(OUT, f'p{k}.webp')) // 1024, 'KB')
    return meta


# ------------------------------------------------------------------ hiệu ứng chém (nền đen)
FX_BOX = {1: (100, 90, 330, 330), 2: (440, 30, 830, 400), 3: (830, 20, 1245, 410), 4: (15, 440, 405, 825),
          5: (425, 440, 815, 815), 6: (870, 450, 1210, 800)}
FX_STAR = (1096, 684, 1160, 744)
FX_K = {1: 1.0, 2: 1.0, 3: 1.0, 4: 1.0, 5: 1.0, 6: 1.0}


def build_fx(sheet):
    im = np.array(Image.open(sheet).convert('RGB')).astype(np.float32)
    x0, y0, x1, y1 = FX_STAR
    reg = im[y0:y1, x0:x1]
    s, L = reg.max(2) - reg.min(2), reg.mean(2)
    m = cv2.dilate(((s < 30) & (L > 30)).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    reg[m] = 0
    os.makedirs(os.path.join(OUT, 'fx'), exist_ok=True)
    meta = {}
    for k, (bx0, by0, bx1, by1) in FX_BOX.items():
        c = im[by0:by1, bx0:bx1]
        black = 7.0
        c = np.maximum(c - black, 0) * (255.0 / (255.0 - black))
        al = c.max(2)
        rgb = np.where(al[..., None] > 0.5, c * 255.0 / np.maximum(al[..., None], 1e-3), 0)
        ys, xs = np.where(al > 6)
        px0, px1, py0, py1 = max(0, xs.min() - 6), min(c.shape[1], xs.max() + 7), max(0, ys.min() - 6), min(c.shape[0], ys.max() + 7)
        rgba = np.dstack([np.clip(rgb, 0, 255), al])[py0:py1, px0:px1].astype(np.uint8)
        # mờ 6px quanh mép cắt (quầng sáng yếu không còn vạch)
        h, w = rgba.shape[:2]
        e = np.minimum(np.minimum(np.arange(w)[None, :], w - 1 - np.arange(w)[None, :]), np.minimum(np.arange(h)[:, None], h - 1 - np.arange(h)[:, None]))
        rgba[..., 3] = (rgba[..., 3] * np.clip(e / 6.0, 0, 1)).astype(np.uint8)
        Image.fromarray(rgba, 'RGBA').save(os.path.join(OUT, 'fx', f'x{k}.webp'), quality=80, alpha_quality=90, method=6)
        # tâm hiệu ứng = tâm vùng sáng (trọng tâm theo alpha)
        yy, xx = np.mgrid[0:h, 0:w]; wgt = rgba[..., 3].astype(np.float32) ** 2
        cx, cy = float((xx * wgt).sum() / wgt.sum()), float((yy * wgt).sum() / wgt.sum())
        meta[f'x{k}'] = dict(w=w, h=h, cx=round(cx, 1), cy=round(cy, 1))
        print('fx', k, meta[f'x{k}'], os.path.getsize(os.path.join(OUT, 'fx', f'x{k}.webp')) // 1024, 'KB')
    return meta



# ------------------------------------------------------------------ LIÊN KÍCH: tư thế (nền đen) + hiệu ứng
# Bảng ảnh "kiểu mới" (váy đen, tóc ngắn hơn một chút): 3 = khung 1-6, 4 = 7-12, 6 = 19-24, 7 = 25-30. Bảng 5 (khung 13-18) là ảnh nhỏ, nét thấp và
# kiểu cũ (áo choàng tím) nên KHÔNG dùng: khung 13-18 dựng lại từ tư thế bảng 4/6 + hiệu ứng bảng 10.
# Mỗi ô = hộp bao quanh vùng sáng (đã nở 7px), trong toạ độ bảng gốc 1248 px.
CB_SHEETS = {
    '3.webp': (1, [(23, 319, 46, 397), (413, 748, 49, 396), (829, 1167, 55, 396), (0, 390, 471, 811), (442, 826, 477, 811), (842, 1248, 475, 811)]),
    '4.webp': (7, [(15, 394, 52, 397), (422, 822, 63, 397), (864, 1230, 30, 397), (17, 407, 458, 811), (428, 778, 481, 811), (842, 1245, 477, 811)]),
    '6.webp': (19, [(25, 409, 46, 397), (425, 830, 50, 396), (874, 1223, 55, 396), (6, 414, 459, 811), (442, 826, 434, 811), (842, 1222, 476, 811)]),
    '7.webp': (25, [(23, 426, 46, 396), (437, 757, 49, 395), (853, 1176, 55, 396), (19, 343, 472, 810), (425, 751, 478, 810), (836, 1149, 476, 811)]),
}
CB_STAR = (1098, 681, 1158, 741)
# điểm nắm roi (tay cầm) trong hộp ô, đơn vị ảnh gốc: dùng để kéo dây roi từ tay tới kẻ địch ở giai đoạn treo (khung 25-30)
CB_GRIP = {25: (257, 147), 26: (125, 172), 27: (125, 172), 28: (120, 172), 29: (120, 172), 30: (131, 145)}


def matte_glow(rgb, T=20, hole=500, op=7):
    """nền đen: lõi đặc (tóc/giày đen không thủng), quầng sáng/sét chỉ mờ theo độ sáng."""
    mx = rgb.max(2).astype(np.float32)
    core = ndi.binary_closing(mx > T, iterations=2)
    core = ndi.binary_opening(core, structure=cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (op, op)).astype(bool))
    lab, n = ndi.label(core)
    if n:
        sz = ndi.sum(core, lab, range(1, n + 1)); core = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > 800])
    filled = ndi.binary_fill_holes(core)
    holes = filled & ~core
    lab, n = ndi.label(holes)
    if n:
        sz = ndi.sum(holes, lab, range(1, n + 1))
        filled &= ~np.isin(lab, [i + 1 for i, s in enumerate(sz) if s > hole])
    filled = ndi.binary_dilation(filled, iterations=1)
    d = ndi.distance_transform_edt(filled)
    ramp = np.clip((mx - 5) / 26.0, 0, 1)
    return np.clip(np.where(filled & (d >= 3), 1.0, ramp), 0, 1).astype(np.float32)


def _lapv(rgb, a):
    g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32)
    m = a > .9
    return float(cv2.Laplacian(g, cv2.CV_32F)[m].var()) if m.any() else 1e9


def crisp(up, target=2200, sig=1.4, cap=2.2):
    """làm nét ảnh RGBA đã phóng: các khung nguồn bị mềm (độ nét var-Laplacian < target) được unsharp kênh sáng (YCrCb),
    chặn quầng (kẹp theo min/max lân cận) và tăng dần cho tới khi đạt target. Khung đã nét thì giữ nguyên."""
    rgb, a = np.ascontiguousarray(up[..., :3]), up[..., 3].astype(np.float32) / 255
    if _lapv(rgb, a) >= target: return up
    ycc = cv2.cvtColor(rgb, cv2.COLOR_RGB2YCrCb).astype(np.float32)
    Y = ycc[..., 0]
    lo, hi = cv2.erode(Y, np.ones((5, 5), np.uint8)), cv2.dilate(Y, np.ones((5, 5), np.uint8))
    bl = cv2.GaussianBlur(Y, (0, 0), sig)
    amt, out = .4, rgb
    while amt <= cap:
        o = ycc.copy(); o[..., 0] = np.clip(np.clip(Y + amt * (Y - bl), lo - 6, hi + 6), 0, 255)
        out = cv2.cvtColor(o.astype(np.uint8), cv2.COLOR_YCrCb2RGB)
        if _lapv(out, a) >= target: break
        amt += .2
    res = up.copy(); res[..., :3] = out
    return res


def build_combo_poses(src):
    os.makedirs(OUT, exist_ok=True)
    meta, pairs_src = {}, {}
    for fn, (f0, cells) in CB_SHEETS.items():
        im = np.pad(np.array(Image.open(os.path.join(src, fn)).convert('RGB')), ((12, 12), (12, 12), (0, 0)))
        im = remove_gemini_star(im, (CB_STAR[0] + 12, CB_STAR[1] + 12, CB_STAR[2] + 12, CB_STAR[3] + 12))
        floors = [int(np.median([c[3] for c in cells[:3]])) - 6, int(np.median([c[3] for c in cells[3:]])) - 6]
        for i, (x0, x1, y0, y1) in enumerate(cells):
            k = f0 + i
            fl = floors[i // 3]
            c = im[y0 - 6 + 12:y1 + 6 + 12, x0 - 6 + 12:x1 + 6 + 12]
            a = matte_glow(c)
            # chân: giữa hai mũi giày ở hàng nền (fl); chạm đất = fl
            gyl = fl - (y0 - 6) + 1
            band = (a[max(0, gyl - 40):gyl] > 0.5)
            thick = ndi.binary_opening(band.sum(0) >= 9, iterations=2)
            lab, n = ndi.label(thick)
            spans = sorted([(np.where(lab == j)[0].min(), np.where(lab == j)[0].max()) for j in range(1, n + 1)], key=lambda s: s[1] - s[0], reverse=True)[:2]
            fxl = (min(s[0] for s in spans) + max(s[1] for s in spans)) / 2.0
            ys, xs = np.where(a > 0.02)
            bx0, bx1, by0, by1 = max(0, xs.min() - 2), xs.max() + 3, max(0, ys.min() - 2), ys.max() + 3
            rgba = np.dstack([c, (a * 255).astype(np.uint8)])[by0:by1, bx0:bx1]
            w, h = int(round(rgba.shape[1] * PS)), int(round(rgba.shape[0] * PS))
            up = cv2.resize(prem(rgba), (w, h), interpolation=cv2.INTER_LANCZOS4)
            up = unprem(np.clip(up, 0, 255))
            rgb = cv2.GaussianBlur(up[..., :3], (0, 0), 1.0)
            up[..., :3] = np.clip(up[..., :3].astype(np.float32) * 1.3 - rgb.astype(np.float32) * .3, 0, 255).astype(np.uint8)
            up = crisp(up)
            Image.fromarray(up, 'RGBA').save(os.path.join(OUT, f'c{k}.webp'), quality=88, alpha_quality=92, method=6)
            m = dict(w=w, h=h, ax=round((fxl - bx0) * PS, 1), gy=round((gyl - by0) * PS, 1))
            if k in CB_GRIP:
                gx, gy_ = CB_GRIP[k]
                m['gx'] = round((gx + 6 - bx0) * PS, 1); m['gz'] = round((gy_ + 6 - by0) * PS, 1)
            meta[f'c{k}'] = m
            print('pose', k, m, os.path.getsize(os.path.join(OUT, f'c{k}.webp')) // 1024, 'KB')
    return meta


def cb_fx_cells(im):
    mx = im.max(2)
    m = cv2.dilate((mx > 14).astype(np.uint8), np.ones((15, 15), np.uint8))
    m[CB_STAR[1]:CB_STAR[3], CB_STAR[0]:CB_STAR[2]] = 0  # dấu ✦ không tính là hiệu ứng
    lab, n = ndi.label(m)
    cells = {}
    for i, o in enumerate(ndi.find_objects(lab)):
        if (lab[o] == i + 1).sum() < 1200: continue
        cx, cy = (o[1].start + o[1].stop) // 2, (o[0].start + o[0].stop) // 2
        key = (min(2, cx // 416), min(1, cy // 416))
        b = cells.setdefault(key, [1e9, -1, 1e9, -1])
        b[0], b[1], b[2], b[3] = min(b[0], o[1].start + 7), max(b[1], o[1].stop - 7), min(b[2], o[0].start + 7), max(b[3], o[0].stop - 7)
    return cells


# tên -> (bảng, cột, hàng)
CB_FX = {'k7': ('9.png', 0, 0), 'k8': ('9.png', 1, 0), 'k9': ('9.png', 2, 0), 'k10': ('9.png', 0, 1), 'k11': ('9.png', 1, 1), 'k12': ('9.png', 2, 1),
         'k13': ('10.png', 0, 0), 'k14': ('10.png', 1, 0), 'k15': ('10.png', 2, 0), 'k16': ('10.png', 0, 1), 'k17': ('10.png', 1, 1), 'k18': ('10.png', 2, 1),
         'k26': ('12.webp', 1, 0), 'k27': ('12.webp', 2, 0), 'k28': ('12.webp', 0, 1), 'k29': ('12.webp', 1, 1), 'k30': ('12.webp', 2, 1),
         'k31': ('13.webp', 0, 0), 'k32': ('13.webp', 1, 0), 'k33': ('13.webp', 2, 0), 'k34': ('13.webp', 0, 1), 'k35': ('13.webp', 1, 1), 'k36': ('13.webp', 2, 1)}


CB_SOLID = {'k28', 'k29', 'k30', 'k31', 'k32', 'k33', 'k34', 'k35'}


def build_combo_fx(src):
    os.makedirs(os.path.join(OUT, 'fx'), exist_ok=True)
    meta = {}
    cache = {}
    for name, (fn, col, row) in CB_FX.items():
        if fn not in cache:
            im = np.array(Image.open(os.path.join(src, fn)).convert('RGB'))
            x0, y0, x1, y1 = CB_STAR
            # dấu ✦: vá ảnh (vùng xám nhạt) – bảng 12/13 có ✦ nằm trong khung lồng/vệt
            reg = im[y0:y1, x0:x1].astype(np.float32)
            s, L = reg.max(2) - reg.min(2), reg.mean(2)
            msk = cv2.dilate((((s < 22) & (L > 40)) | (reg[..., 1] > 70)).astype(np.uint8), np.ones((9, 9), np.uint8))   # ✦ lẫn vào nền tím: kênh G cao bất thường
            im[y0:y1, x0:x1] = cv2.inpaint(im[y0:y1, x0:x1], msk, 5, cv2.INPAINT_TELEA)
            cache[fn] = (im.astype(np.float32), cb_fx_cells(im))
        im, cells = cache[fn]
        bx0, bx1, by0, by1 = [int(v) for v in cells[(col, row)]]
        c = im[by0:by1, bx0:bx1]
        black = 7.0
        c = np.maximum(c - black, 0) * (255.0 / (255.0 - black))
        al = c.max(2)
        if name in CB_SOLID:
            # lồng gai tối màu: alpha theo độ sáng nhưng dốc (thanh gai đặc, không thành sương mờ), giữ nguyên màu gốc
            c0 = im[by0:by1, bx0:bx1]
            al = np.clip((c0.max(2) - 8) * 255.0 / 34.0, 0, 255)
            rgb = c0
        else:
            rgb = np.where(al[..., None] > 0.5, c * 255.0 / np.maximum(al[..., None], 1e-3), 0)
        ys, xs = np.where(al > 6)
        px0, px1, py0, py1 = max(0, xs.min() - 4), min(c.shape[1], xs.max() + 5), max(0, ys.min() - 4), min(c.shape[0], ys.max() + 5)
        rgba = np.dstack([np.clip(rgb, 0, 255), al])[py0:py1, px0:px1].astype(np.uint8)
        h, w = rgba.shape[:2]
        e = np.minimum(np.minimum(np.arange(w)[None, :], w - 1 - np.arange(w)[None, :]), np.minimum(np.arange(h)[:, None], h - 1 - np.arange(h)[:, None]))
        rgba[..., 3] = (rgba[..., 3] * np.clip(e / 5.0, 0, 1)).astype(np.uint8)
        Image.fromarray(rgba, 'RGBA').save(os.path.join(OUT, 'fx', f'{name}.webp'), quality=82, alpha_quality=90, method=6)
        yy, xx = np.mgrid[0:h, 0:w]; wgt = rgba[..., 3].astype(np.float32) ** 2
        meta[name] = dict(w=w, h=h, cx=round(float((xx * wgt).sum() / wgt.sum()), 1), cy=round(float((yy * wgt).sum() / wgt.sum()), 1))
        print('fx', name, meta[name], os.path.getsize(os.path.join(OUT, 'fx', f'{name}.webp')) // 1024, 'KB')
    return meta


def write_data(meta):
    path = os.path.join(ROOT, 'public', 'nxdata.js')
    old = {}
    if os.path.exists(path):
        try:
            old = json.loads(open(path, encoding='utf8').read().split('window.NXD=', 1)[1].rstrip().rstrip(';'))
        except Exception:
            old = {}
    for k, v in meta.items():
        if isinstance(v, dict) and isinstance(old.get(k), dict) and k in ('pose', 'fx'): old[k].update(v)
        else: old[k] = v
    # mã phiên bản theo nội dung ảnh (trình duyệt tải lại khi ảnh đổi)
    h = hashlib.md5()
    for f in sorted(glob.glob(os.path.join(OUT, '**', '*.webp'), recursive=True)):
        if os.sep + 'mid' + os.sep in f: continue
        h.update(open(f, 'rb').read())
    old['v'] = h.hexdigest()[:8]
    open(path, 'w', encoding='utf8').write('/* Số đo ảnh Nyxaria, sinh bởi tools/build_nyxaria.py. Đừng sửa tay. */\nwindow.NXD=' + json.dumps(old, separators=(',', ':')) + ';\n')
    print('ghi', path)


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--video'); ap.add_argument('--poses'); ap.add_argument('--fx')
    ap.add_argument('--combo', help='thư mục chứa các bảng ảnh Liên Kích (3,4,6,7 .webp và 9,10 .png, 12,13 .webp)')
    ap.add_argument('--only', default='idle,poses,fx,combo')
    ap.add_argument('--sharpen', help='làm nét lại (crisp) các ảnh webp có sẵn trong thư mục này (ví dụ khung giữa RIFE)'); ap.add_argument('--qa', default='')
    a = ap.parse_args()
    only = a.only.split(',')
    meta = {}
    if 'idle' in only and a.video: meta['idle'] = build_idle(a.video, a.qa or None)
    if 'poses' in only and a.poses: meta['pose'] = build_poses(a.poses, a.qa or None)
    if 'fx' in only and a.fx: meta['fx'] = build_fx(a.fx)
    if 'combo' in only and a.combo:
        meta.setdefault('pose', {}).update(build_combo_poses(a.combo))
        meta.setdefault('fx', {}).update(build_combo_fx(a.combo))
    if a.sharpen:
        for f in sorted(glob.glob(os.path.join(a.sharpen, '*.webp'))):
            im = np.array(Image.open(f).convert('RGBA')); o = crisp(im, 2000)
            if o is not im and not np.array_equal(o, im):
                Image.fromarray(o, 'RGBA').save(f, quality=88, alpha_quality=92, method=6); print('nét lại', os.path.basename(f))
    if meta: write_data(meta)
