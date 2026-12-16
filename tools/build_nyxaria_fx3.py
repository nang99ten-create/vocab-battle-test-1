#!/usr/bin/env python3
"""Nyxaria – hai VỤ NỔ làm lại từ ảnh tác giả vẽ (nền trắng).
Dùng:  python3 tools/build_nyxaria_fx3.py --src DIR_ANH   (DIR_ANH chứa 72.webp / 73.webp)
  72  vụ nổ gai tím (sét toả, gai nhọn)   -> xp   (dùng cho LIÊN KÍCH)
  73  vụ nổ đầu lâu tím có gai và sét      -> xs   (dùng cho KẾT LIỄU)
Tách nền trắng bằng "unmix" (màu = (ảnh - 255*(1-a)) / a, a = 1 - min(r,g,b)/255, có nâng độ đặc để gai đặc, không mờ),
vùng lõi sáng (gần trắng) được lấp bằng nền toả tròn để không thủng lỗ.  Ghi số đo vào public/nxdata.js (KHÔNG sửa tay)."""
import os, sys, argparse, json
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_nyxaria as B

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sprites', 'nyxaria')


def unmix(path, core):
    """ảnh webp của tác giả ĐÃ có kênh alpha (nền trong suốt): dùng nguyên màu + alpha, chỉ vá dấu ✦ Gemini ở góc dưới phải."""
    im = np.array(Image.open(path).convert('RGBA')).astype(np.float32)
    rgb, a = im[..., :3], im[..., 3] / 255.0
    a[872:944, 872:944] = 0                                   # dấu ✦ của Gemini ở góc dưới phải
    return rgb, np.clip(a, 0, 1)


def save(name, rgb, a, meta):
    ys, xs = np.where(a > .03)
    x0, x1, y0, y1 = max(0, xs.min() - 3), min(a.shape[1], xs.max() + 4), max(0, ys.min() - 3), min(a.shape[0], ys.max() + 4)
    rgba = np.dstack([rgb, a * 255])[y0:y1, x0:x1].astype(np.uint8)
    h, w = rgba.shape[:2]
    e = np.minimum(np.minimum(np.arange(w)[None, :], w - 1 - np.arange(w)[None, :]), np.minimum(np.arange(h)[:, None], h - 1 - np.arange(h)[:, None]))
    rgba[..., 3] = (rgba[..., 3] * np.clip(e / 4.0, 0, 1)).astype(np.uint8)
    p = os.path.join(OUT, 'fx', name + '.webp')
    Image.fromarray(rgba, 'RGBA').save(p, quality=88, alpha_quality=92, method=6)
    cx, cy = 512 - x0, 512 - y0                              # tâm vụ nổ = tâm ảnh gốc (1024x1024)
    meta[name] = dict(w=int(w), h=int(h), ox=int(x0), oy=int(y0), bx=float(cx), by=float(cy), br=float(min(w, h) / 2))
    print('fx', name, meta[name], os.path.getsize(p) // 1024, 'KB')


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--src', required=True); a = ap.parse_args()
    meta = {}
    for n, nm, core in ((72, 'xp', .13), (73, 'xs', .05)):
        rgb, al = unmix(os.path.join(a.src, f'{n}.webp'), core)
        save(nm, rgb, al, meta)
    B.write_data(json.loads(json.dumps(dict(fx=meta), default=float)))
