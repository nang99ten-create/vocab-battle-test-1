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


def write_data(meta):
    path = os.path.join(ROOT, 'public', 'nxdata.js')
    old = {}
    if os.path.exists(path):
        try:
            old = json.loads(open(path, encoding='utf8').read().split('window.NXD=', 1)[1].rstrip().rstrip(';'))
        except Exception:
            old = {}
    old.update(meta)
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
    ap.add_argument('--only', default='idle,poses,fx'); ap.add_argument('--qa', default='')
    a = ap.parse_args()
    only = a.only.split(',')
    meta = {}
    if 'idle' in only and a.video: meta['idle'] = build_idle(a.video, a.qa or None)
    if 'poses' in only and a.poses: meta['pose'] = build_poses(a.poses, a.qa or None)
    if 'fx' in only and a.fx: meta['fx'] = build_fx(a.fx)
    write_data(meta)
