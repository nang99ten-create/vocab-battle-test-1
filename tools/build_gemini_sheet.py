#!/usr/bin/env python3
"""Cắt bảng 6 khung (3 cột x 2 hàng) do Gemini vẽ thành ảnh rời cho game.

  # tư thế nhân vật (nền trắng): tách nền, căn bàn chân, giữ độ phân giải gốc
  python3 tools/build_gemini_sheet.py --sheet gemini_raw/nyxaria/pose_whip.png --kind pose \
      --names g1,g2,g3,g4,g5,g6 --out sprites/nyxaria --height 431 --data public/nxdata.js --var NXD --section pose
  # hiệu ứng (nền đen): nền đen -> trong suốt, tâm hiệu ứng (cx,cy)
  python3 tools/build_gemini_sheet.py --sheet gemini_raw/nyxaria/fx_orb.png --kind fx \
      --names o1,o2,o3,o4,o5,o6 --out sprites/nyxaria/fx --unit 1 --data public/nxdata.js --var NXD --section fx

Số đo ghi vào file dữ liệu của nhân vật (window.<VAR>=...;) ở mục --section:
  pose: {w,h,ax,gy}  (đơn vị của game; ax = giữa hai bàn chân, gy = đế giày)
  fx:   {w,h,cx,cy}
Đơn vị: --height = chiều cao nhân vật (đỉnh đầu -> đế giày) của KHUNG ĐẦU, tính theo đơn vị game; mọi khung dùng chung một tỉ lệ.
Ảnh ghi ra giữ đúng số pixel gốc (không phóng to) -> nét; game tự co giãn theo w,h.
Dấu ✦ của Gemini (góc dưới phải bảng) được xoá. Hình vươn sang ô bên cạnh (roi, giáo) vẫn được giữ: cắt theo vùng liền khối, không theo lưới.
"""
import os, re, json, argparse, hashlib
import numpy as np
import cv2
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def kill_sparkle(rgb, bg):
    """Xoá dấu ✦ Gemini ở góc dưới phải: khối XÁM TRUNG TÍNH nhỏ (hiệu ứng/nhân vật luôn có màu) -> tô màu nền."""
    H, W = rgb.shape[:2]
    y0, x0 = int(H * .74), int(W * .84)
    reg = rgb[y0:, x0:].astype(np.int16)
    mx, mn = reg.max(2), reg.min(2)
    lo, hi = (150, 244) if bg[0] > 128 else (45, 255)
    gray = (mx - mn < 14) & (mx >= lo) & (mx <= hi)
    n, lab, st, _ = cv2.connectedComponentsWithStats(gray.astype(np.uint8), 8)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if a > 80 and w < W * .06 and h < H * .1 and .5 < w / max(h, 1) < 2:
            m = cv2.dilate((lab == i).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
            reg[m] = bg
    rgb[y0:, x0:] = reg.astype(np.uint8)
    return rgb


def matte_white(rgb):
    """Nền trắng -> alpha. Nền = vùng gần trắng NỐI VỚI MÉP ẢNH (da sáng bên trong người không bị xoá)."""
    H, W = rgb.shape[:2]
    mn = rgb.min(2).astype(np.float32)
    # nền = trắng tinh, không ngả màu (da sáng của nhân vật luôn ngả màu nên không bị coi là nền)
    near = ((mn > 243) & (rgb.max(2).astype(np.float32) - mn < 7)).astype(np.uint8)
    ff = near.copy(); mask = np.zeros((H + 2, W + 2), np.uint8)
    for x, y in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1), (W // 2, 0), (W // 2, H - 1), (0, H // 2), (W - 1, H // 2)]:
        if ff[y, x] == 1: cv2.floodFill(ff, mask, (x, y), 2)
    bgm = ff == 2
    # lỗ nền kín bên trong (giữa tay và người...) cũng là nền nếu đủ lớn
    holes = (near == 1) & ~bgm
    n, lab, st, _ = cv2.connectedComponentsWithStats(holes.astype(np.uint8), 4)
    rgbi = rgb.astype(np.int16)
    for i in range(1, n):
        if st[i, 4] <= 24: continue
        m = lab == i; px = rgbi[m]
        # khe nền thật: trắng tinh, trung tính. Vải trắng của nhân vật (áo...) hơi ngả màu, ít điểm 255 -> giữ lại
        pure = (px.min(1) >= 253).mean(); tint = np.abs(px[:, 0] - px[:, 2]).mean()
        if pure > .35 and tint < 2.5: bgm |= m
    fg = ~bgm
    # viền mềm: ở dải 2px quanh biên, alpha theo độ "không trắng"
    edge = cv2.dilate(bgm.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & fg
    a = fg.astype(np.float32)
    soft = np.clip((255 - mn) / (255 - 150), 0, 1)
    a[edge] = np.minimum(a[edge], soft[edge])
    # khử viền trắng: màu = (màu - (1-a)*trắng)/a
    af = a[..., None]
    col = rgb.astype(np.float32)
    col = np.where(af > .02, (col - (1 - af) * 255) / np.maximum(af, .02), 0)
    return np.dstack([np.clip(col, 0, 255), a * 255]).astype(np.uint8)


def matte_black(rgb):
    """Nền đen -> alpha (hiệu ứng sáng): a theo độ sáng lớn nhất, màu chia lại cho a."""
    mx = rgb.max(2).astype(np.float32)
    a = np.clip((mx - 14) / 190, 0, 1) ** .85
    af = a[..., None]
    col = np.where(af > .02, rgb.astype(np.float32) / np.maximum(af, .02), 0)
    return np.dstack([np.clip(col, 0, 255), a * 255]).astype(np.uint8)


def matte_solid(rgb):
    """Nền đen -> alpha cho VẬT THỂ ĐẶC (thiên thạch, rồng đá): thân vật thể đặc 100% (đá tối không bị trong suốt),
    chỉ phần lửa/khói mảnh ở rìa mới trong suốt theo độ sáng như matte_black."""
    mx = rgb.max(2).astype(np.float32)
    ag = np.clip((mx - 14) / 190, 0, 1) ** .85                       # alpha kiểu ánh sáng
    m = (mx > 24).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8))
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))   # bỏ hạt lửa/khói mảnh: chỉ giữ khối đặc
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    keep = np.zeros(m.shape, np.uint8)
    for i in range(1, n):
        if st[i, 4] >= 1500: keep[lab == i] = 1
    keep = cv2.erode(keep, np.ones((3, 3), np.uint8))
    asd = cv2.GaussianBlur(keep.astype(np.float32), (5, 5), 1.2)
    a = np.maximum(ag, asd)
    af = a[..., None]
    col = np.where(af > .02, rgb.astype(np.float32) / np.maximum(af, .02), 0)
    return np.dstack([np.clip(col, 0, 255), a * 255]).astype(np.uint8)


def figures(rgba, ncell=6, cols=3, rows=2):
    ncell = cols * rows
    """Gom vùng liền khối, gán vào ô theo khối lượng lớn nhất -> list 6 mặt nạ."""
    H, W = rgba.shape[:2]
    al = rgba[..., 3] > 24
    n, lab, st, cen = cv2.connectedComponentsWithStats(cv2.dilate(al.astype(np.uint8), np.ones((3, 3), np.uint8)), 8)
    masks = [np.zeros((H, W), bool) for _ in range(ncell)]
    cw, ch = W / cols, H / rows
    for i in range(1, n):
        if st[i, 4] < 60: continue
        cx, cy = cen[i]
        c = min(cols - 1, int(cx // cw)) + cols * min(rows - 1, int(cy // ch))
        masks[c] |= (lab == i) & al
    return masks


FOOT = 'mid'


def feet(alpha):
    """(ax, gy): giữa hai bàn chân + đế giày, bỏ phần mảnh (roi, đuôi, giáo) bằng phép mở hình thái."""
    m = (alpha > 128).astype(np.uint8)
    thick = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((11, 11), np.uint8))
    ys = np.where(thick.any(1))[0]
    if len(ys) == 0: ys = np.where(m.any(1))[0]; thick = m
    gy = ys[-1] + 1
    band = thick[max(0, gy - 14):gy]
    xs = np.where(band.any(0))[0]
    if FOOT == 'back':        # chân sau (bên trái) – cách neo của Richter
        col = band.any(0).astype(np.uint8)
        n, lab = cv2.connectedComponents(col[None, :])
        segs = [np.where(lab[0] == i)[0] for i in range(1, n)]
        segs = [s for s in segs if len(s) >= 8] or segs
        s = min(segs, key=lambda s: s[0])
        return (s[0] + s[-1] + 1) / 2, float(gy)
    return (xs.min() + xs.max() + 1) / 2, float(gy)


def save_webp(arr, path):
    Image.fromarray(arr).save(path, 'WEBP', quality=92, alpha_quality=100, method=6)
    return hashlib.md5(open(path, 'rb').read()).hexdigest()[:8]


def merge(data_path, var, section, entries):
    t = open(data_path, encoding='utf8').read()
    m = re.search(r'(window\.' + var + r'=)(\{.*\})(;)', t, re.S)
    d = json.loads(m.group(2))
    d.setdefault(section, {}).update(entries)
    t = t[:m.start(2)] + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + t[m.end(2):]
    open(data_path, 'w', encoding='utf8').write(t)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sheet', help='bảng 3x2 (6 khung)')
    ap.add_argument('--foot', choices=['mid', 'back'], default='mid', help='điểm neo chân: giữa hai chân / chân sau')
    ap.add_argument('--grid', default='3x2', help='bảng: cột x hàng (vd 3x1 = 3 động tác một hàng)')
    ap.add_argument('--frames', help='hoặc: danh sách ảnh đơn, mỗi ảnh một khung, cách nhau bằng dấu phẩy')
    ap.add_argument('--fit', default='', help='pose: danh sách chiều cao (đơn vị game) riêng từng khung, rỗng = dùng tỉ lệ chung')
    ap.add_argument('--kind', choices=['pose', 'fx'], required=True)
    ap.add_argument('--names', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--height', type=float, help='pose: chiều cao nhân vật của khung đầu (đơn vị game)')
    ap.add_argument('--punit', type=float, help='pose: đơn vị game trên mỗi pixel (dùng chung tỉ lệ với một bảng khác thay cho --height)')
    ap.add_argument('--ref', type=int, default=0, help='pose: khung (0..5) dùng để đo chiều cao --height')
    ap.add_argument('--unit', type=float, default=1.0, help='fx: đơn vị game trên mỗi pixel ảnh')
    ap.add_argument('--anchor', choices=['mass', 'cell'], default='mass', help='fx: tâm = trọng tâm độ sáng (mass) hoặc tâm ô lưới (cell, giữ vị trí như Gemini vẽ)')
    ap.add_argument('--data'); ap.add_argument('--var'); ap.add_argument('--section')
    ap.add_argument('--qa', default='')
    ap.add_argument('--matte', choices=['glow', 'solid'], default='glow', help='fx: glow = trong suốt theo độ sáng; solid = vật thể đặc (đá, rồng)')
    a = ap.parse_args()
    global FOOT; FOOT = a.foot
    names = a.names.split(',')
    names = [n for n in names]
    def prep(rgb):
        if a.kind == 'pose':
            return matte_white(kill_sparkle(rgb, (255, 255, 255)))
        return (matte_solid if a.matte == 'solid' else matte_black)(kill_sparkle(rgb, (0, 0, 0)))
    if a.frames:      # ảnh đơn: mỗi ảnh một khung, giữ vùng liền khối lớn (bỏ hạt bụi lẻ)
        srcs = a.frames.split(',')
        frames = [prep(np.array(Image.open(s).convert('RGB'))) for s in srcs]
        masks = []
        for f in frames:
            al = f[..., 3] > 24
            n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(al.astype(np.uint8), np.ones((3, 3), np.uint8)), 8)
            keep = np.zeros(al.shape, bool)
            big = st[1:, 4].max() if n > 1 else 0
            for i in range(1, n):
                if st[i, 4] >= max(60, big * .002): keep |= lab == i
            masks.append(keep & al)
    else:
        frames, masks = [], []
        for sh in a.sheet.split(','):      # có thể nhiều bảng nối tiếp
            gc, gr = map(int, a.grid.split('x'))
            rgba = prep(np.array(Image.open(sh).convert('RGB')))
            ms = figures(rgba, cols=gc, rows=gr)
            frames += [rgba] * len(ms); masks += ms
    fits = [float(x) if x else None for x in a.fit.split(',')] if a.fit else [None] * len(names)
    os.makedirs(os.path.join(ROOT, a.out), exist_ok=True)
    entries, qa = {}, []
    unit = None
    for i, (nm, m) in enumerate(zip(names, masks)):
        if nm in ('', '-'): continue
        rgba = frames[i]
        ys, xs = np.where(m)
        pad = 4
        y0, y1 = max(0, ys.min() - pad), min(rgba.shape[0], ys.max() + 1 + pad)
        x0, x1 = max(0, xs.min() - pad), min(rgba.shape[1], xs.max() + 1 + pad)
        cut = rgba[y0:y1, x0:x1].copy()
        cut[..., 3] = np.where(m[y0:y1, x0:x1], cut[..., 3], 0)
        h, w = cut.shape[:2]
        if a.kind == 'pose':
            ax, gy = feet(cut[..., 3])
            top = np.where((cut[..., 3] > 128).any(1))[0][0]
            if unit is None and a.punit: unit = a.punit
            if unit is None:
                rm = masks[a.ref]; ry = np.where(rm.any(1))[0]; rf = frames[a.ref]
                rc = rf[ry[0]:ry[-1] + 1].copy(); rc[..., 3] = np.where(rm[ry[0]:ry[-1] + 1], rc[..., 3], 0)
                _, rgy = feet(rc[..., 3]); unit = a.height / (rgy - np.where((rc[..., 3] > 128).any(1))[0][0])
            u0 = unit
            if fits[i]: unit = fits[i] / (gy - top)
            e = dict(w=round(w * unit, 1), h=round(h * unit, 1), ax=round(ax * unit, 1), gy=round(gy * unit, 1))
        else:
            unit = a.unit
            wgt = cut[..., 3].astype(np.float64) ** 2
            cy, cx = (np.indices(wgt.shape) * wgt).reshape(2, -1).sum(1) / max(wgt.sum(), 1)
            if a.anchor == 'cell':
                Hs, Ws = rgba.shape[:2]
                if a.frames: cx, cy = Ws / 2 - x0, Hs / 2 - y0          # ảnh đơn: tâm ảnh
                else:
                    gc, gr = map(int, a.grid.split('x')); j = i % (gc * gr)
                    cx, cy = (j % gc + .5) * Ws / gc - x0, (j // gc + .5) * Hs / gr - y0
            e = dict(w=round(w * unit, 1), h=round(h * unit, 1), cx=round(cx * unit, 1), cy=round(cy * unit, 1))
        if a.kind == 'pose': unit = u0
        e['v'] = save_webp(cut, os.path.join(ROOT, a.out, nm + '.webp'))
        entries[nm] = e
        qa.append(cut)
        print(nm, (w, h), e)
    if a.data:
        merge(os.path.join(ROOT, a.data), a.var, a.section, entries)
    if a.qa:
        Hm = max(c.shape[0] for c in qa)
        row = np.full((Hm, sum(c.shape[1] + 10 for c in qa), 3), (52, 64, 90), np.uint8); x = 0
        for c in qa:
            al = c[..., 3:4] / 255.
            row[:c.shape[0], x:x + c.shape[1]] = (c[..., :3] * al + np.array((52, 64, 90)) * (1 - al)).astype(np.uint8)
            cv2.line(row, (x, 0), (x, Hm - 1), (90, 100, 130), 1); x += c.shape[1] + 10
        Image.fromarray(row).save(a.qa)


if __name__ == '__main__':
    main()
