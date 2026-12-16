#!/usr/bin/env python3
"""Nyxaria – BỘ HIỆU ỨNG DÂY LEO / VẾT NỨT / CẦU GAI (làm lại, độ phân giải cao).
Dùng:  python3 tools/build_nyxaria_fx2.py --src DIR_ANH
DIR_ANH chứa 9 ảnh do tác giả vẽ (đánh số theo thứ tự gửi, ảnh 1 là ảnh chụp màn hình nên bỏ):
  a2   vết nứt đất có gai, 3 dải dọc (FRAME 1..3)                       -> ck1..ck3
  a3   vòng phép + dây leo + cầu gai quấn xích + nứt đất cuối dây       -> vp
  a4   như a3 (có đất văng)                                              -> vq
  a5   vòng phép + dây leo xích (mũi tự do)                              -> vn
  a6   vòng phép + dây leo thắt thành nút xích                           -> vk
  a7   hai khung dây leo quấn / xoè gai                                  -> cw1, cw2
  a8   6 ô cầu gai xích (ô 1 trắng, ô 2 dây leo vào cầu)                 -> sp1..sp4 (ô 3..6)
  a9   6 ô cầu gai nạp sét                                               -> sq1..sq6
  a10  6 ô cầu + ma pháp trận + gai trồi + nổ + khói                     -> sr1..sr6
Mọi ảnh giữ nguyên độ phân giải gốc (không thu nhỏ trước), tách nền bằng fx_hybrid (gai/xích xám = ĐẶC, quầng/sét tím = cộng sáng),
chỉ làm nét nhẹ, vá dấu ✦ của Gemini, rồi gộp số đo vào public/nxdata.js (KHÔNG sửa tay)."""
import os, sys, argparse
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_nyxaria as B
import build_nyxaria_fin as F


def hyb(c):
    """như F.fx_hybrid nhưng ngưỡng bão hoà cao hơn (.46): dây gai / thân gai tím xám = ĐẶC (không bị mờ ma), chỉ quầng sáng + sét tím rất bão hoà mới cộng sáng."""
    c = c.astype(np.float32)
    mx, mn = c.max(2), c.min(2)
    sat = (mx - mn) / np.maximum(mx, 1)
    w = 1 - np.clip((sat - .46) / .2, 0, 1)
    a_s = np.clip((mx - 8) * 255.0 / 34.0, 0, 255) * w
    cc = np.maximum(c - 7, 0) * (255.0 / 248.0)
    a_g = cc.max(2) * (1 - w) * .92
    al = np.maximum(a_s, a_g)
    rg = np.where(a_g[..., None] > .5, cc * 255.0 / np.maximum(cc.max(2), 1e-3)[..., None], 0)
    ws = (a_s / np.maximum(a_s + a_g, 1e-3))[..., None]
    return ws * c + (1 - ws) * rg, al

OUT = B.OUT


def find(src, stem):
    for e in ('png', 'webp', 'jpg'):
        p = os.path.join(src, f'{stem}.{e}')
        if os.path.exists(p): return f'{stem}.{e}'
    raise SystemExit(f'thiếu ảnh {stem}.*')


def save(name, rgb, al, meta, trim=True, extra=None, q=86, sharpen=True):
    """lưu một ảnh hiệu ứng; trim=True: cắt sát; edge ramp 3 px để không còn viền ô."""
    rgb = np.clip(rgb, 0, 255)
    if trim:
        ys, xs = np.where(al > 6)
        x0, x1, y0, y1 = int(max(0, xs.min() - 3)), int(xs.max() + 4), int(max(0, ys.min() - 3)), int(ys.max() + 4)
    else:
        x0, y0, (y1, x1) = 0, 0, al.shape
    rgba = np.dstack([rgb, al])[y0:y1, x0:x1].astype(np.uint8)
    h, w = rgba.shape[:2]
    e = np.minimum(np.minimum(np.arange(w)[None, :], w - 1 - np.arange(w)[None, :]), np.minimum(np.arange(h)[:, None], h - 1 - np.arange(h)[:, None]))
    rgba[..., 3] = (rgba[..., 3] * np.clip(e / 3.0, 0, 1)).astype(np.uint8)
    if sharpen: rgba = B.crisp(rgba, 2600, sig=1.1, cap=1.4)
    p = os.path.join(OUT, 'fx', name + '.webp')
    Image.fromarray(rgba, 'RGBA').save(p, quality=q, alpha_quality=92, method=6)
    meta[name] = dict(w=w, h=h, ox=x0, oy=y0, **(extra or {}))
    print('fx', name, meta[name], os.path.getsize(p) // 1024, 'KB')
    return x0, y0


def cluster_center(c, x0, x1):
    """tâm vòng phép tím sáng bão hoà ở dải x0..x1"""
    cc = c.astype(float); mx = cc.max(2); mn = cc.min(2); sat = (mx - mn) / np.maximum(mx, 1)
    ys, xs = np.where(((sat > .45) & (mx > 150))[:, x0:x1])
    return float(xs.mean() + x0), float(ys.mean())


def load_a8(src):
    """a8: ô trắng giữ chỗ (tràn xuống hàng dưới) -> đen; ✦ ở ô cuối -> vá riêng (chỉ pixel xám-sáng trong hộp nhỏ, tránh xích)."""
    c = np.array(Image.open(os.path.join(src, find(src, 'a8'))).convert('RGB'))
    H, W = c.shape[:2]
    white = (c.min(2) > 235)
    lab = cv2.connectedComponentsWithStats(white.astype(np.uint8))
    for i in range(1, lab[0]):
        if lab[2][i][4] > 20000: c[lab[1] == i] = 0
    x0, y0, x1, y1 = int(W * .905), int(H * .865), int(W * .985), int(H * .965)
    sub = c[y0:y1, x0:x1].astype(np.float32); mx, mn = sub.max(2), sub.min(2)
    m = ((mx - mn) < 28) & (mx > 120)
    m = cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8))
    c[y0:y1, x0:x1] = cv2.inpaint(c[y0:y1, x0:x1], m, 6, cv2.INPAINT_TELEA)
    return c


def measure_ball(al, rune):
    """tâm / đường kính quả cầu (px ảnh): vùng alpha cao ở phần trên (sr: bỏ vòng phép + gai trồi ở đáy); gy = tâm vòng phép (chỉ sr)"""
    h, w = al.shape
    top = al[:int(h * (.7 if rune else 1))]
    yy, xx = np.where(top > 190)
    bx, by = float(xx.mean()), float(yy.mean())
    r = float(np.sqrt(len(xx) / np.pi))
    out = dict(bx=round(bx, 1), by=round(by, 1), br=round(r, 1))
    if rune:
        low = al[int(h * .8):]
        yy2, xx2 = np.where(low > 70)
        if len(yy2): out['gy'] = round(float(yy2.mean()) + h * .8, 1)
    return out


def build(src):
    os.makedirs(os.path.join(OUT, 'fx'), exist_ok=True)
    meta = {}
    # ---- vết nứt có gai (a2): 3 dải dọc 252 px, bỏ chữ "FRAME n"; cắt chung một khung dọc để 3 khung chồng khít
    im = F.load(src, find(src, 'a2'))
    rows = []
    for i in range(3):
        c = im[i * 252 + 5:(i + 1) * 252 - 5].copy()
        reg = c[0:48, 0:140].astype(np.float32)
        s, L = reg.max(2) - reg.min(2), reg.mean(2)
        m = cv2.dilate(((s < 40) & (L > 60)).astype(np.uint8), np.ones((5, 5), np.uint8))
        c[0:48, 0:140] = cv2.inpaint(c[0:48, 0:140], m, 5, cv2.INPAINT_TELEA)
        rows.append(F.fx_hybrid(c))
    ys = np.concatenate([np.where(a > 6)[0] for _, a in rows]); y0, y1 = max(0, ys.min() - 3), ys.max() + 4
    for i, (rgb, al) in enumerate(rows):
        save(f'ck{i + 1}', rgb[y0:y1], al[y0:y1], meta, trim=False, extra=dict(base=0))
    # đáy của khối gai ở bên trái = chân nhân vật; đo từ dải 3: hàng dưới cùng còn gai đặc (alpha cao) trong 330 px đầu
    rgb, al = rows[2]
    core = (al[y0:y1, :330] > 200).any(1); base = int(np.where(core)[0].max())
    top = int(np.where(core)[0].min())
    meta['ck1'].update(base=base, top=top); meta['ck2'].update(base=base, top=top); meta['ck3'].update(base=base, top=top)
    # ---- dây leo kéo (a3, a4, a5, a6): giữ cả ảnh, cắt sát
    for key, stem in (('vp', 'a3'), ('vq', 'a4'), ('vn', 'a5'), ('vk', 'a6')):
        c = F.load(src, find(src, stem))
        rgb, al = hyb(c)
        rx, ry = cluster_center(c, 0, 240)
        ox, oy = save(key, rgb, al, meta, extra=dict())
        meta[key].update(rx=round(rx - ox, 1), ry=round(ry - oy, 1))
        if key in ('vp', 'vq'):
            # tâm cầu quấn ở cuối dây: trọng tâm vùng xích sáng bên phải
            m = (al > 120); m[:, :700] = False
            yy, xx = np.where(m)
            meta[key].update(bx=round(float(xx.mean()) - ox, 1), by=round(float(yy.mean()) - oy, 1))
        if key in ('vn', 'vk'):                                   # mũi dây (hoặc nút thắt) xa nhất
            m = al > 60; xx = np.where(m.any(0))[0]
            meta[key].update(tip=round(float(xx.max()) - ox, 1))
        if key in ('vp', 'vq'): meta[key]['tip'] = meta[key]['bx']  # tâm cầu quấn ở cuối dây
    # ---- cuộn dây quấn (a7): 2 khung 417 px
    c = F.load(src, find(src, 'a7'))
    H, W = c.shape[:2]
    for key, (x0, x1, y0, y1) in (('cw1', (212, 410, 80, 350)), ('cw2', (560, 835, 30, 372))):
        rgb, al = hyb(c[y0:y1, x0:x1])
        # mờ mép trái (phần dây còn dính) để cuộn nằm gọn quanh kẻ địch
        ramp = np.clip((np.arange(x1 - x0)[None, :] - 4) / 36.0, 0, 1)
        al = al * ramp
        save(key, rgb, al, meta, extra=dict())
    # ---- lưới cầu: a8 (3x2), a9 (3x2), a10 (3x2)
    def cells(stem, ids, names, cols=3, rows_=2, mg=6, extra=None):
        c = F.load(src, find(src, stem)) if stem != 'a8' else load_a8(src)
        H, W = c.shape[:2]
        for i, nm in zip(ids, names):
            col, row = i % cols, i // cols
            x0, x1 = round(W * col / cols) + mg, round(W * (col + 1) / cols) - mg
            y0, y1 = round(H * row / rows_) + mg, round(H * (row + 1) / rows_) - mg
            rgb, al = F.fx_add(c[y0:y1, x0:x1]) if (extra and nm in extra) else hyb(c[y0:y1, x0:x1])
            if nm == 'sp4': al[284:324, 292:336] = 0          # ✦ còn sót ở góc dưới phải
            ex = dict(measure_ball(al, nm.startswith('sr')))
            save(nm, rgb, al, meta, trim=False, extra=ex)
    cells('a8', [2, 3, 4, 5], ['sp1', 'sp2', 'sp3', 'sp4'])
    cells('a9', range(6), [f'sq{i + 1}' for i in range(6)])
    cells('a10', range(6), [f'sr{i + 1}' for i in range(6)], extra=('sr5', 'sr6'))
    return meta


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    a = ap.parse_args()
    import json
    B.write_data(json.loads(json.dumps(dict(fx=build(a.src)), default=float)))
