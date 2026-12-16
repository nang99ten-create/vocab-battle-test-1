"""Sinh khung hình trung gian (in-between) cho sprite RGBA bằng RIFE (rife-ncnn-vulkan).

Nguyên tắc:
  * Hai khung được đặt lên cùng một canvas sao cho ĐIỂM NEO (bàn chân/hông) trùng nhau,
    nên khung giữa cũng giữ đúng điểm neo -> nhân vật không "nhún" khi đổi khung.
  * RIFE chỉ nhận RGB, nên nội suy riêng: màu đã nhân alpha (premultiplied, nền đen) và kênh alpha
    (ảnh xám). Ghép lại rồi chia alpha để ra RGBA sạch.
  * Mỗi khung giữa được chấm điểm (mờ, bóng ma, diện tích lệch) để loại cặp quá khác nhau.
"""
import os, subprocess, tempfile, shutil
import numpy as np
import cv2

HERE = os.path.dirname(os.path.abspath(__file__))
RIFE_DIR = os.environ.get('RIFE_DIR', os.path.join(HERE, '.rife', 'rife'))
RIFE_BIN = os.path.join(RIFE_DIR, 'rife-ncnn-vulkan')
RIFE_MODEL = os.path.join(RIFE_DIR, os.environ.get('RIFE_MODEL', 'rife-v4.6'))
GPU = os.environ.get('RIFE_GPU', '0')


class Sprite:
    """rgba: (h,w,4) uint8.  ax, ay: điểm neo tính bằng px trong ảnh (float)."""
    def __init__(self, rgba, ax, ay):
        self.rgba, self.ax, self.ay = rgba, float(ax), float(ay)

    @property
    def h(self): return self.rgba.shape[0]
    @property
    def w(self): return self.rgba.shape[1]


def _place(sp, W, H, ox, oy):
    can = np.zeros((H, W, 4), np.uint8)
    x0, y0 = int(round(ox - sp.ax)), int(round(oy - sp.ay))
    sx0, sy0 = max(0, -x0), max(0, -y0)
    x0c, y0c = max(0, x0), max(0, y0)
    x1c, y1c = min(W, x0 + sp.w), min(H, y0 + sp.h)
    can[y0c:y1c, x0c:x1c] = sp.rgba[sy0:sy0 + (y1c - y0c), sx0:sx0 + (x1c - x0c)]
    return can


def _rife(a_png, b_png, out_png, t):
    cmd = [RIFE_BIN, '-0', a_png, '-1', b_png, '-o', out_png, '-m', RIFE_MODEL, '-s', f'{t:.4f}', '-g', GPU]
    subprocess.run(cmd, check=True, capture_output=True)


def _fill_edges(rgb, alp, solid=0.6):
    """Ở rìa trong suốt, màu = premult/alpha dễ nhiễu (viền đen/sáng). Thay bằng màu lân cận ở vùng đặc."""
    m = (alp >= solid).astype(np.float32)
    out = rgb.copy()
    num = rgb * m[..., None]
    for r in (3, 7, 15):
        k = (2 * r + 1, 2 * r + 1)
        n = cv2.blur(num, k); d = cv2.blur(m, k)
        fill = n / np.maximum(d[..., None], 1e-4)
        use = (alp < solid) & (d > 0.02)
        out[use] = fill[use]
        m = np.maximum(m, (d > 0.02).astype(np.float32)); num = out * m[..., None]
    return out


def _mid_canvas(A, B, ts, pad=6, scale=1.0):
    """Trả về (danh sách RGBA canvas ở các mốc t, ox, oy)."""
    ox = max(A.ax, B.ax) + pad
    oy = max(A.ay, B.ay) + pad
    W = int(np.ceil(ox + max(A.w - A.ax, B.w - B.ax) + pad))
    H = int(np.ceil(oy + max(A.h - A.ay, B.h - B.ay) + pad))
    ca, cb = _place(A, W, H, ox, oy), _place(B, W, H, ox, oy)
    if scale != 1.0:
        W2, H2 = int(W * scale), int(H * scale)
        ca = cv2.resize(ca, (W2, H2), interpolation=cv2.INTER_AREA)
        cb = cv2.resize(cb, (W2, H2), interpolation=cv2.INTER_AREA)
    tmp = tempfile.mkdtemp(prefix='mid_')
    try:
        def prep(c):
            a = c[..., 3:4].astype(np.float32) / 255
            col = (c[..., 2::-1].astype(np.float32) * a).clip(0, 255).astype(np.uint8)   # premultiplied, nền đen (BGR để cv2 ghi đúng)
            alp = np.repeat(c[..., 3:4], 3, axis=2)
            return col, alp
        ca_c, ca_a = prep(ca); cb_c, cb_a = prep(cb)
        paths = {}
        for nm, im in (('ac', ca_c), ('aa', ca_a), ('bc', cb_c), ('ba', cb_a)):
            p = os.path.join(tmp, nm + '.png'); cv2.imwrite(p, im); paths[nm] = p
        outs = []
        for t in ts:
            oc, oa = os.path.join(tmp, f'oc{t}.png'), os.path.join(tmp, f'oa{t}.png')
            _rife(paths['ac'], paths['bc'], oc, t)
            _rife(paths['aa'], paths['ba'], oa, t)
            col = cv2.imread(oc).astype(np.float32)
            alp = cv2.imread(oa).astype(np.float32).mean(axis=2) / 255
            alp = np.clip((alp - 0.02) / 0.96, 0, 1)                      # cắt nhiễu nền
            rgb = (col / np.maximum(alp[..., None], 1 / 255))[..., ::-1]   # BGR -> RGB
            rgb = _fill_edges(np.clip(rgb, 0, 255), alp)
            rgb[alp < 0.01] = 0
            out = np.dstack([rgb, alp * 255]).astype(np.uint8)
            if scale != 1.0:
                out = cv2.resize(out, (W, H), interpolation=cv2.INTER_CUBIC)
            outs.append(out)
        return outs, ox, oy, ca if scale == 1.0 else _place(A, W, H, ox, oy), cb if scale == 1.0 else _place(B, W, H, ox, oy)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def _lapvar(c):
    g = cv2.cvtColor(c[..., :3], cv2.COLOR_RGB2GRAY)
    m = c[..., 3] > 200
    if m.sum() < 50: return 0.0
    lap = cv2.Laplacian(g, cv2.CV_32F)
    return float(lap[m].var())


def score(mid, ca, cb):
    """Chấm điểm 0..1 (cao = tốt) + các chỉ số thành phần."""
    am, aa, ab = (x[..., 3] / 255.0 for x in (mid, ca, cb))
    area_m, area_a, area_b = am.sum(), aa.sum(), ab.sum()
    ref = (area_a + area_b) / 2 + 1e-6
    area_ratio = area_m / ref
    semi = lambda a: float(((a > .15) & (a < .85)).sum()) / (float((a > .15).sum()) + 1)
    ghost = semi(am) / (max(semi(aa), semi(ab)) + 0.02)
    sharp = _lapvar(mid) / (min(_lapvar(ca), _lapvar(cb)) + 1e-6)
    # khung giữa phải "nằm giữa": hợp của hai khung bao được nó, và không quá xa cả hai
    inter = np.minimum(am, np.maximum(aa, ab)).sum() / (am.sum() + 1e-6)
    s = 1.0
    s *= np.clip(1 - abs(np.log(max(area_ratio, 1e-3))) / np.log(1.7), 0, 1)
    s *= np.clip(1.6 - ghost * .45, 0, 1) if ghost > 1.2 else 1.0
    s *= np.clip(sharp / .55, 0, 1) if sharp < .55 else 1.0
    s *= np.clip((inter - .55) / .3, 0, 1) if inter < .85 else 1.0
    return float(s), dict(area=round(float(area_ratio), 2), ghost=round(float(ghost), 2), sharp=round(float(sharp), 2), inter=round(float(inter), 2))


def crop_sprite(rgba, ox, oy, thr=6, pad=2):
    ys, xs = np.where(rgba[..., 3] > thr)
    if len(xs) == 0: return None
    x0, x1 = max(0, xs.min() - pad), min(rgba.shape[1], xs.max() + 1 + pad)
    y0, y1 = max(0, ys.min() - pad), min(rgba.shape[0], ys.max() + 1 + pad)
    return Sprite(rgba[y0:y1, x0:x1].copy(), ox - x0, oy - y0)


def make_mids(A, B, ts=(0.5,), scale=1.0):
    """-> list[(Sprite|None, score, metrics)] cho từng t."""
    outs, ox, oy, ca, cb = _mid_canvas(A, B, ts, scale=scale)
    res = []
    for o in outs:
        sc, m = score(o, ca, cb)
        res.append((crop_sprite(o, ox, oy), sc, m))
    return res


def pose_distance(A, B):
    """0 = giống hệt, 1 = không trùng pixel nào (so sánh mặt nạ alpha sau khi căn điểm neo). Rẻ, không cần RIFE."""
    ox = max(A.ax, B.ax) + 2; oy = max(A.ay, B.ay) + 2
    W = int(np.ceil(ox + max(A.w - A.ax, B.w - B.ax) + 2)); H = int(np.ceil(oy + max(A.h - A.ay, B.h - B.ay) + 2))
    a = _place(A, W, H, ox, oy)[..., 3] > 40; b = _place(B, W, H, ox, oy)[..., 3] > 40
    return 1.0 - float((a & b).sum()) / float((a | b).sum() + 1)
