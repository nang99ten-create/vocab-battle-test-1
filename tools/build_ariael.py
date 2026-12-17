#!/usr/bin/env python3
"""Cắt ảnh Ariael (đã tách nền sẵn, RGBA) thành sprite + sinh public/ardata.js.

Ảnh gốc là các tấm 2688x1512, mỗi tấm 3 tư thế (hoặc 3 hiệu ứng) xếp ngang, nền trong suốt, có dấu ✦ của Gemini ở góc dưới phải.
Công cụ:  - xoá dấu ✦,  - tách từng ô theo cột có điểm ảnh,  - cắt sát viền,  - đo điểm neo (ax = giữa hai bàn chân, gy = đế giày),
          - làm mờ mép cho hiệu ứng bị cắt vuông (chuỗi xích c1,c2 / tia ngang b1 / quầng sách khổng lồ),  - ghi webp + public/ardata.js.

    python3 tools/build_ariael.py --src /mnt/user-data/uploads            # mặc định: đọc <hash>-image.png trong thư mục --src
    python3 tools/build_ariael.py --src gemini_raw/ariael --only fx       # chỉ làm lại hiệu ứng
Ảnh thô 2688x1512 nặng ~6 MB/tấm nên KHÔNG đưa vào git; chỉ sprite thành phẩm (sprites/ariael) + ardata.js được commit.
Ảnh vẽ thêm (hiệu ứng thay thế) khai báo ở EXTRA bên dưới: nền đen -> alpha theo độ sáng (đã dọn ✦).
"""
import argparse, json, os, sys, hashlib, time
import numpy as np, cv2
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'sprites', 'ariael')

# tên tư thế theo thứ tự kịch bản: hash ảnh -> các khung (trái -> phải)
POSES = [("217e9c7c", ["z01", "z02", "z03"]), ("89b82298", ["z04", "z05", "z06"]), ("c651d9aa", ["z07", "z08", "z09"]),
         ("09a61dfe", ["z10", "z11", "z12"]), ("25257b7e", ["z13", "z14", "z15"]), ("1df459b0", ["z16", "z17", "z18"]),
         ("b2b140d5", ["z19", "z20", "z21"]), ("bcc16a5b", ["z22", "z23", "z24"]), ("24e31607", ["z25", "z26", "z27"]),
         ("e96566f9", ["z28", "z29", "z30"]), ("83ff0abb", ["z31", "z32"])]
# hiệu ứng: hash -> tên
FXS = [("9c6d5ee2", ["p1", "p2", "p3"]), ("6dd992e5", ["q1", "q2", "q3"]), ("13f2344b", ["_x1", "_x2", "c3"]),
       ("192cc881", ["i1", "i2", "i3"]), ("7b671324", ["f1", "f2", "f3"]), ("16082ead", ["tome"]), ("2dec5087", ["g1", "g2"]),
       ("0e1ddff0", ["pl1"]), ("c098c4a3", ["b1", "b2"]), ("2f3e3497", ["v1"])]
# làm mờ mép (ảnh gốc bị cắt vuông ở mép ô):  kiểu -> (độ rộng mờ theo tỉ lệ)
FADE = {"b1": ("lr", .22), "tome": ("edge", .06), "f3": ("top", .10)}
# điểm neo (tỉ lệ w,h) khác tâm ảnh: cột sáng neo ở chân, vòng phép neo ở tâm vòng
ANCHOR = {"pl1": (.5, .93), "f3": (.5, .93)}
PS = 0.34      # tỉ lệ thu nhỏ tư thế (cao ~398 px, gần cỡ Richter)
FXSC = {"tome": .4, "pl1": .4, "v1": .4, "b1": .45, "b2": .5, "g2": .5, "i2": .5}

def clean_sparkle(im):
    """xoá dấu ✦ (một cụm nhỏ ở góc dưới phải)"""
    H, W = im.shape[:2]
    y0, x0 = int(H * .72), int(W * .84)
    a = im[y0:, x0:, 3]
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > 20).astype(np.uint8), 8)
    for i in range(1, n):
        x, y, w, h, ar = st[i]
        if w < W * .05 and h < H * .09 and ar > 60:
            m = cv2.dilate((lab == i).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
            im[y0:, x0:][m] = 0
    return im

def load(src, h):
    p = os.path.join(src, h + '-image.png')
    if not os.path.exists(p):
        p = os.path.join(src, h + '.png')
    im = np.array(Image.open(p).convert('RGBA'))
    return clean_sparkle(im)

def segs(a, thr, minw, gap=30):
    col = (a > thr).sum(0) > 3
    out = []; s = None
    for x in range(len(col)):
        if col[x] and s is None: s = x
        if not col[x] and s is not None: out.append([s, x]); s = None
    if s is not None: out.append([s, len(col)])
    m = []
    for sg in out:
        if m and sg[0] - m[-1][1] < gap: m[-1][1] = sg[1]
        else: m.append(sg)
    return [s for s in m if s[1] - s[0] >= minw]

def keep_main(sub, thr=24):
    """bỏ mảnh vụn nhỏ rời (bụi/dấu) quanh nhân vật"""
    al = sub[..., 3] > thr
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(al.astype(np.uint8), np.ones((3, 3), np.uint8)), 8)
    big = st[1:, 4].max(); keep = np.zeros(al.shape, bool)
    for i in range(1, n):
        if st[i, 4] >= max(80, big * .003): keep |= lab == i
    sub[..., 3] = np.where(keep, sub[..., 3], 0)
    return sub

def fade_mask(shape, kind, k):
    H, W = shape
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    if kind == 'disc':       # ô vuông -> đĩa mờ dần ra rìa (xích toả ra từ tâm)
        r = np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2))
        return np.clip((1.0 - r) / .38, 0, 1) ** 1.2
    if kind == 'lr':
        u = np.minimum(xx, W - 1 - xx) / (W * k)
        return np.clip(u, 0, 1) ** 1.5
    if kind == 'top':
        return np.clip(yy / (H * k), 0, 1) ** 1.2
    # edge: mờ cả 4 mép
    u = np.minimum(np.minimum(xx, W - 1 - xx) / (W * k), np.minimum(yy, H - 1 - yy) / (H * k))
    return np.clip(u, 0, 1) ** 1.4

def save_webp(im, path, q=88):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    Image.fromarray(im).save(path, 'WEBP', quality=q, method=4)

def build_poses(src, meta):
    for h, names in POSES:
        im = load(src, h)
        ss = segs(im[..., 3], 40, 80)
        assert len(ss) == len(names), (h, ss)
        for (x0, x1), nm in zip(ss, names):
            sub = keep_main(im[:, max(0, x0 - 6):x1 + 6].copy())
            ys, xs = np.where(sub[..., 3] > 10)
            c = sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            H, W = c.shape[:2]
            band = c[max(0, H - 60):, :, 3] > 100            # đôi giày ở sát đáy
            cols = np.where(band.any(0))[0]
            ax = (cols.min() + cols.max()) / 2 if len(cols) else W / 2
            d = cv2.resize(c, (round(W * PS), round(H * PS)), interpolation=cv2.INTER_AREA)
            ver = hashlib.md5(d.tobytes()).hexdigest()[:6]
            save_webp(d, f'{OUT}/{nm}.webp', 90)
            meta['pose'][nm] = dict(w=d.shape[1], h=d.shape[0], ax=round(ax * PS, 1), gy=d.shape[0] - 1.0, v=ver)
    # dáng đứng + ảnh chọn nhân vật
    z = meta['pose']['z31']
    meta['pose']['idle'] = dict(z)
    im = np.array(Image.open(f'{OUT}/z31.webp').convert('RGBA'))
    save_webp(im, f'{OUT}/idle.webp', 92)
    big = Image.open(f'{OUT}/z31.webp')
    # ảnh chọn nhân vật: cao 420 như các nhân vật khác
    h0 = load(src, "83ff0abb"); ss = segs(h0[..., 3], 40, 80)
    x0, x1 = ss[0]; sub = keep_main(h0[:, max(0, x0 - 6):x1 + 6].copy())
    ys, xs = np.where(sub[..., 3] > 10); c = sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    k = 420 / c.shape[0]
    d = cv2.resize(c, (round(c.shape[1] * k), 420), interpolation=cv2.INTER_AREA)
    save_webp(d, f'{OUT}/nho.webp', 90)
    meta['nho'] = dict(w=d.shape[1], h=d.shape[0])

def build_fx(src, meta):
    for h, names in FXS:
        im = load(src, h)
        ss = segs(im[..., 3], 12, 60)
        assert len(ss) == len(names), (h, ss)
        for (x0, x1), nm in zip(ss, names):
            if nm.startswith('_'): continue
            sub = im[:, max(0, x0 - 10):x1 + 10].copy()
            ys, xs = np.where(sub[..., 3] > 8)
            c = sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
            if nm in FADE:
                kind, k = FADE[nm]
                c[..., 3] = (c[..., 3].astype(np.float32) * fade_mask(c.shape[:2], kind, k)).astype(np.uint8)
            s = FXSC.get(nm, .5)
            d = cv2.resize(c, (round(c.shape[1] * s), round(c.shape[0] * s)), interpolation=cv2.INTER_AREA)
            ax, ay = ANCHOR.get(nm, (.5, .5))
            ver = hashlib.md5(d.tobytes()).hexdigest()[:6]
            save_webp(d, f'{OUT}/fx/{nm}.webp', 86)
            meta['fx'][nm] = dict(w=d.shape[1], h=d.shape[0], cx=round(d.shape[1] * ax, 1), cy=round(d.shape[0] * ay, 1), v=ver)

# ảnh vẽ thêm trên Gemini (nền đen, 1344x756, 3 hiệu ứng/ảnh): tệp -> tên
EXTRA = [("sp_sheet.png", ["sp1", "sp2", "sp3"]), ("ch_sheet.png", ["c4", "c5", "b3"])]
EANCHOR = {"sp2": (.985, .5), "sp1": (.5, .5)}      # sp2 = ngọn giáo bay, neo ở MŨI giáo; sp1 = ký tự hội tụ, neo ở tâm vòng
EFXSC = {}

def black_to_alpha(rgb):
    """nền đen -> alpha theo độ sáng (hiệu ứng phát sáng), màu giữ nguyên (bỏ nhân alpha)"""
    f = rgb.astype(np.float32)
    mx = f.max(2)
    al = np.clip((mx - 5) / 250.0, 0, 1) ** .85
    col = np.where(mx[..., None] > 1, f / np.maximum(mx[..., None], 1) * 255, 0)
    out = np.dstack([np.clip(col, 0, 255), al * 255]).astype(np.uint8)
    return out

def build_extra(raw, meta):
    for fn, names in EXTRA:
        rgb = np.array(Image.open(os.path.join(raw, fn)).convert('RGB'))
        H, W = rgb.shape[:2]
        rgb[int(H * .78):, int(W * .88):] = 0                 # dấu ✦ Gemini
        im = black_to_alpha(rgb)
        ss = segs(im[..., 3], 45, 40, 14)
        assert len(ss) == len(names), (fn, ss)
        for (x0, x1), nm in zip(ss, names):
            sub = im[:, max(0, x0 - 6):x1 + 6]
            ys, xs = np.where(sub[..., 3] > 8)
            c = sub[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            s = EFXSC.get(nm, 1.0)
            d = cv2.resize(c, (round(c.shape[1] * s), round(c.shape[0] * s)), interpolation=cv2.INTER_AREA) if s != 1 else c
            ax, ay = EANCHOR.get(nm, (.5, .5))
            ver = hashlib.md5(d.tobytes()).hexdigest()[:6]
            save_webp(d, f'{OUT}/fx/{nm}.webp', 90)
            meta['fx'][nm] = dict(w=d.shape[1], h=d.shape[0], cx=round(d.shape[1] * ax, 1), cy=round(d.shape[0] * ay, 1), v=ver)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', default='/mnt/user-data/uploads')
    ap.add_argument('--only', default='pose,fx,extra')
    ap.add_argument('--raw', default=os.path.join(ROOT, 'gemini_raw', 'ariael'))
    a = ap.parse_args()
    dpath = os.path.join(ROOT, 'public', 'ardata.js')
    meta = dict(pose={}, fx={}, nho={}, v=time.strftime('%m%d%H'))
    if os.path.exists(dpath) and a.only != 'pose,fx,extra':
        s = open(dpath).read(); old = json.loads(s[s.index('=') + 1:].rstrip().rstrip(';'))
        meta.update({k: old[k] for k in ('pose', 'fx', 'nho') if k in old})
    if 'pose' in a.only: build_poses(a.src, meta)
    if 'fx' in a.only: build_fx(a.src, meta)
    if 'extra' in a.only: build_extra(a.raw, meta)
    meta['fx'] = {k: v for k, v in meta['fx'].items() if os.path.exists(f'{OUT}/fx/{k}.webp')}   # bỏ mục không còn ảnh
    # tên hiệu ứng thay thế vẽ thêm trên Gemini (nếu có) được các script khác ghi vào meta['fx'] -> giữ nguyên
    open(dpath, 'w').write('/* Số đo ảnh Ariael, sinh bởi tools/build_ariael.py. Đừng sửa tay. */\nwindow.ARD=' + json.dumps(meta, separators=(',', ':')) + ';\n')
    print('pose', len(meta['pose']), 'fx', len(meta['fx']))

if __name__ == '__main__':
    main()
