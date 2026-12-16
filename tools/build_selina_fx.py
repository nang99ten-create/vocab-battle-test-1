#!/usr/bin/env python3
"""Dựng chuỗi khung hiệu ứng của Selina từ 4 video tham chiếu (nền đen, 1280x720, 24 khung/s).

    python3 tools/build_selina_fx.py --src-dir <thư mục chứa 4 mp4> [--only tr,fb,cb,fs] [--preview qa/]

Mỗi video -> một "chuỗi" (tr = hoá hình, fb = vụ nổ kết liễu, fs = lông vũ hoá cánh-kiếm, cb = vụ nổ liên kích):
  1. giải nén khung bằng ffmpeg, xoá dấu watermark ✦ ở góc phải-dưới (gỡ lớp phủ đã biết, không vẽ đè)
  2. mờ dần 4 mép khung (smoothstep) để không còn "vạch cắt" khi hiệu ứng chạm mép video (chống tràn khung)
  3. đổi nền đen -> kênh alpha (alpha = max(R,G,B), màu = RGB/alpha): đặt lên sân thì phần đen trong suốt,
     phần sáng giữ nguyên, nên không cần mix-blend-mode (nền sân nằm trong #cam có preserve-3d, blend không ổn định)
  4. chỉ giữ các khung đã chọn (bảng SEQ bên dưới: bước nhảy riêng cho từng đoạn: chậm = thưa, đòn nhanh = dày)
  5. ghi webp vào sprites/thienthan/fx/<chuỗi>/NN.webp và sinh public/ttseq.js (khung, thời điểm video, điểm neo)
public/ttseq.js là file SINH RA, đừng sửa tay: sửa bảng SEQ rồi chạy lại.
"""
import argparse, glob, json, os, shutil, subprocess, sys, tempfile
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'sprites', 'thienthan', 'fx')
FPS = 24.0
VW, VH = 1280, 720
STAR = (1130, 570, 1190, 630)             # hộp bao dấu ✦ (x0,y0,x1,y1)

# src = đoạn tên file chứa trong mp4; scale = tỉ lệ xuất so với 1280x720; fade = (trái, phải, trên, dưới) tính theo px video
# segs = [(khung đầu, khung cuối, bước)]  (khung tính từ 1)
# ax,ay = điểm neo trong khung video (px video): tr = giữa hai bàn chân, fb/cb = tâm vòng phép, fs = tâm cánh-kiếm cuối
# ref = số đo tham chiếu để game đặt tỉ lệ: tr: cao người (chân -> đỉnh hào quang), fb/cb: bán kính ngang vòng phép, fs: sải cánh
# oval = mặt nạ hình bầu dục bo tròn (siêu elip) thay cho fade 4 mép: (cx, cy, rx, ry_trên, ry_dưới, p, d0).
#   Hiệu ứng mờ dần theo đường cong quanh tâm, về 0 trước khi chạm mép video -> không còn vạch cắt thẳng
#   (lông vũ / tia sáng / sương chạm mép video trước đây bị cắt thành đường ngang/dọc).
SEQ = {
  # hoá hình: lấy dày (gần như từng khung video) cho mượt, kéo tới hết video (giọng nói kéo dài tới 10 s)
  'tr': dict(src='gemini', black=8, scale=.5, q=52, aq=55, oval=(640, 470, 640, 470, 250, 4, .7), ax=612, ay=628, ref=556,
             segs=[(25, 64, 2), (65, 104, 2), (105, 160, 1), (162, 240, 2)]),
  'fb': dict(src='vu_no', black=12, scale=.5, q=54, aq=56, oval=(648, 500, 640, 500, 220, 2, .42), ax=648, ay=588, ref=532,
             segs=[(5, 25, 2), (26, 69, 2), (70, 96, 1)]),
  'cb': dict(src='472c0209', black=22, scale=.5, q=56, aq=58, fade=(96, 96, 70, 22), ax=650, ay=585, ref=500,
             segs=[(6, 22, 4), (24, 56, 2), (59, 95, 3)]),
  'fs': dict(src='75f71f4a', black=14, scale=.42, q=58, aq=58, fade=(80, 80, 50, 50), ax=715, ay=395, ref=600,
             segs=[(17, 82, 3)]),
}


def sm(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def edge_mask(w, h, fade):
    l, r, t, b = fade
    x = np.arange(w, dtype=np.float32)
    y = np.arange(h, dtype=np.float32)
    mx = sm(x / l) * sm((w - 1 - x) / r)
    my = sm(y / t) * sm((h - 1 - y) / b)
    return my[:, None] * mx[None, :]


def oval_mask(w, h, o):
    cx, cy, rx, rt, rb, p, d0 = o
    x = np.abs(np.arange(w, dtype=np.float32) - cx) / rx
    yy = np.arange(h, dtype=np.float32) - cy
    y = np.where(yy < 0, -yy / rt, yy / rb)
    d = (x[None, :] ** p + y[:, None] ** p) ** (1.0 / p)
    return (1 - sm((d - d0) / (1 - d0))).astype(np.float32)


def decode(video, dst):
    os.makedirs(dst, exist_ok=True)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', video, '-vsync', '0', os.path.join(dst, '%04d.png')], check=True)
    return sorted(glob.glob(os.path.join(dst, '*.png')))


def star_template(frames):
    """Dấu ✦ giống hệt ở mọi khung: lấy giá trị nhỏ nhất theo thời gian trong hộp (= dấu trên nền đen)."""
    x0, y0, x1, y1 = STAR
    mn = None
    for f in frames[::4]:
        a = np.asarray(Image.open(f).convert('RGB'))[y0:y1, x0:x1].astype(np.float32)
        mn = a if mn is None else np.minimum(mn, a)
    return mn


def clean(a, T):
    """a: HxWx3 float 0..255. Gỡ lớp phủ ✦ (pixel = gốc*(1-k) + k*255, k = T/255)."""
    x0, y0, x1, y1 = STAR
    k = np.clip(T / 255.0, 0, .6)
    reg = a[y0:y1, x0:x1]
    a[y0:y1, x0:x1] = np.clip((reg - T) / (1 - k), 0, 255)
    # vết dư còn sót: nội suy hai chiều từ 4 cạnh của hộp (nội suy Coons) – hộp nằm ở góc, nội dung hầu như không có
    h, w = y1 - y0, x1 - x0
    u = np.linspace(0, 1, w, dtype=np.float32)[None, :, None]
    v = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    L, R = a[y0:y1, x0 - 1:x0], a[y0:y1, x1:x1 + 1]
    Tp, Bt = a[y0 - 1:y0, x0:x1], a[y1:y1 + 1, x0:x1]
    patch = (1 - u) * L + u * R + (1 - v) * Tp + v * Bt \
        - ((1 - u) * (1 - v) * a[y0 - 1, x0 - 1] + u * (1 - v) * a[y0 - 1, x1] + (1 - u) * v * a[y1, x0 - 1] + u * v * a[y1, x1])
    a[y0:y1, x0:x1] = np.clip(patch, 0, 255)
    return a


def to_rgba(a, mask, size, black=0):
    """a: HxWx3 float 0..255 trên nền đen -> RGBA (alpha = max kênh).
    black = mức đen nền của video (sương mờ 5-16/255): trừ đi, nếu không sẽ thành vệt tối bậc thang trên sân sáng."""
    if black:
        a = np.maximum(a - black, 0) * (255.0 / (255.0 - black))
    a = a * mask[..., None]
    im = Image.fromarray(np.clip(a + .5, 0, 255).astype(np.uint8), 'RGB').resize(size, Image.LANCZOS)
    a = np.asarray(im).astype(np.float32) / 255.0
    al = a.max(2)
    col = a / np.maximum(al[..., None], 1e-3)
    # đầu gối alpha: sương rất mờ (< ~6%) tắt hẳn, chuyển mượt – tránh viền bậc thang ở mức alpha thấp
    al = al * sm((al - .03) / .08)
    # vùng gần như trong suốt: màu không quan trọng -> kéo về vàng nhạt cho nén gọn hơn
    gold = np.array([1.0, .92, .62], np.float32)
    w = np.clip(al / .12, 0, 1)[..., None]
    col = col * w + gold * (1 - w)
    out = np.dstack([col, al])
    return Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')


def pick(segs):
    ids = []
    for f0, f1, st in segs:
        ids += list(range(f0, f1 + 1, st))
    return sorted(set(ids))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src-dir', required=True)
    ap.add_argument('--only', default='tr,fb,cb,fs')
    ap.add_argument('--preview', default='')
    ap.add_argument('--keep', action='store_true', help='giữ thư mục khung tạm')
    A = ap.parse_args()
    only = A.only.split(',')
    man = {}
    tmp = tempfile.mkdtemp(prefix='ttfx_')
    try:
        # mẫu dấu ✦ lấy từ video hoá hình (góc đó là nền đen sạch); 4 video cùng một dấu
        v0 = [v for v in glob.glob(os.path.join(A.src_dir, '*.mp4')) if SEQ['tr']['src'] in os.path.basename(v).lower()]
        if not v0:
            sys.exit('thiếu video hoá hình (tr) để lấy mẫu dấu ✦')
        T = star_template(decode(v0[0], os.path.join(tmp, 'tr_wm')))
        for key in only:
            P = SEQ[key]
            vids = [v for v in glob.glob(os.path.join(A.src_dir, '*.mp4')) if P['src'] in os.path.basename(v).lower()]
            if not vids:
                sys.exit(f'không thấy video cho {key} ({P["src"]}) trong {A.src_dir}')
            frames = decode(vids[0], os.path.join(tmp, key))
            size = (int(VW * P['scale'] + .5), int(VH * P['scale'] + .5))
            mask = oval_mask(VW, VH, P['oval']) if 'oval' in P else edge_mask(VW, VH, P['fade'])
            ids = pick(P['segs'])
            od = os.path.join(OUT, key)
            if os.path.isdir(od):
                shutil.rmtree(od)
            os.makedirs(od)
            fl, tot = [], 0
            for n, i in enumerate(ids):
                a = np.asarray(Image.open(frames[i - 1]).convert('RGB')).astype(np.float32)
                a = clean(a, T)
                im = to_rgba(a, mask, size, P['black'])
                p = os.path.join(od, f'{n:02d}.webp')
                im.save(p, 'WEBP', quality=P['q'], alpha_quality=P['aq'], method=6)
                tot += os.path.getsize(p)
                fl.append([n, round((i - 1) / FPS * 1000)])
            man[key] = dict(w=size[0], h=size[1], vw=VW, vh=VH, ax=P['ax'], ay=P['ay'], ref=P['ref'], n=len(ids),
                            t=[t for _, t in fl])
            print(f'{key}: {len(ids)} khung, {tot/1024:.0f} KB ({tot/len(ids)/1024:.0f} KB/khung), {size[0]}x{size[1]}')
            if A.preview:
                os.makedirs(A.preview, exist_ok=True)
        js = '/* SINH RA bởi tools/build_selina_fx.py từ 4 video tham chiếu – đừng sửa tay. t = thời điểm trong video (ms) của từng khung. */\n'
        old = {}
        pf = os.path.join(ROOT, 'public', 'ttseq.js')
        if os.path.exists(pf):
            try:
                old = json.loads(open(pf, encoding='utf8').read().split('window.TTSEQ=', 1)[1].strip().rstrip(';'))
            except Exception:
                old = {}
        old.update(man)
        js += 'window.TTSEQ=' + json.dumps(old, separators=(',', ':')) + ';\n'
        open(pf, 'w', encoding='utf8').write(js)
        print('ghi', pf)
    finally:
        if not A.keep:
            shutil.rmtree(tmp, ignore_errors=True)


if __name__ == '__main__':
    main()
