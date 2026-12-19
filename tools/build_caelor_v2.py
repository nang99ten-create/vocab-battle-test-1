#!/usr/bin/env python3
"""Caelor v2 (gói caelor.zip, 4 chiêu cung thủ, 12 khung/giây).

Dùng: python3 tools/build_caelor_v2.py <thư mục đã giải nén caelor.zip>
Sinh:  sprites/caelor/v2/{pose,demon,fx,ui}/*.webp  và  public/cae2data.js (window.CE2)

- Tư thế Caelor / ác ma: khung 768×640, mốc chân (384, 606). Cắt theo vùng có hình, ghi góc trên trái (x, y).
- Hiệu ứng: cắt theo vùng có hình, ghi kích thước khung gốc và vùng có hình (bx, by, bw, bh) theo px gốc;
  ảnh lưu thu nhỏ để cạnh dài nhất ≤ 1100 px. Kích thước hiển thị tính theo vùng có hình (width_in_body_heights).
- Bảng playback giữ nguyên ý nghĩa: mỗi khung chung ghi số tư thế và số ảnh của từng hiệu ứng (từ 1).
"""
import hashlib, io, json, os, sys
import numpy as np
from PIL import Image

SRC = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'sprites', 'caelor', 'v2')
KEYS = {'danh_thuong_1': 'hit1', 'danh_thuong_2': 'hit2', 'lien_kich': 'combo', 'ket_lieu': 'fin'}
FX_MAX = 1100
for d in ('pose', 'demon', 'fx', 'ui'):
    os.makedirs(os.path.join(OUT, d), exist_ok=True)


def bbox(im):
    a = np.array(im)[..., 3]
    ys, xs = np.where(a > 12)
    if not len(xs):
        return 0, 0, 1, 1
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def save(im, rel, q=88):
    buf = io.BytesIO()
    im.save(buf, 'WEBP', quality=q, method=4)
    data = buf.getvalue()
    with open(os.path.join(OUT, rel + '.webp'), 'wb') as f:
        f.write(data)
    return hashlib.md5(data).hexdigest()[:8]


def sprite(path, rel, scale=1.0):
    """Tư thế: cắt theo vùng có hình, trả về góc trên trái trên khung gốc."""
    im = Image.open(os.path.join(SRC, path)).convert('RGBA')
    x0, y0, x1, y1 = bbox(im)
    c = im.crop((x0, y0, x1, y1))
    if scale != 1:
        c = c.resize((max(1, round(c.width * scale)), max(1, round(c.height * scale))), Image.LANCZOS)
    v = save(c, rel)
    return {'f': rel, 'v': v, 'w': x1 - x0, 'h': y1 - y0, 'x': x0, 'y': y0}


def effect(path, rel):
    im = Image.open(os.path.join(SRC, path)).convert('RGBA')
    W, H = im.size
    x0, y0, x1, y1 = bbox(im)
    # để chừa viền mờ của quầng sáng: nới 2% mỗi phía
    px, py = round((x1 - x0) * .02), round((y1 - y0) * .02)
    cx0, cy0, cx1, cy1 = max(0, x0 - px), max(0, y0 - py), min(W, x1 + px), min(H, y1 + py)
    c = im.crop((cx0, cy0, cx1, cy1))
    k = min(1.0, FX_MAX / max(c.size))
    if k < 1:
        c = c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS)
    v = save(c, rel, 86)
    # cx, cy, cw, ch: vùng ảnh đã lưu (px gốc); bx..bh: vùng có hình (px gốc)
    return {'f': rel, 'v': v, 'cx': cx0, 'cy': cy0, 'cw': cx1 - cx0, 'ch': cy1 - cy0,
            'bx': x0, 'by': y0, 'bw': x1 - x0, 'bh': y1 - y0}


J = json.load(open(os.path.join(SRC, 'frames.json'), encoding='utf-8'))
data = {'fps': J['fps'], 'foot': J['foot_anchor_px'], 'moves': {}}

# dáng đứng: 1920×1600, mốc chân (960, 1515), tỉ lệ 0.4 so với khung chiêu -> lưu ở 0.5
idle = Image.open(os.path.join(SRC, J['idle']['path'])).convert('RGBA')
x0, y0, x1, y1 = bbox(idle)
IS = .5
c = idle.crop((x0, y0, x1, y1)).resize((round((x1 - x0) * IS), round((y1 - y0) * IS)), Image.LANCZOS)
fx_, fy_ = J['idle']['foot_anchor_px']
data['idle'] = {'f': 'ui/idle', 'v': save(c, 'ui/idle'), 'w': c.width, 'h': c.height,
                'ax': round((fx_ - x0) * IS, 1), 'ay': round((fy_ - y0) * IS, 1), 'sh': round((fy_ - y0) * IS, 1)}
# chiều cao đứng trên khung chiêu (px): dáng đứng × 0.4
data['hu'] = round((fy_ - y0) * J['idle']['relative_scale'], 1)
# ảnh nhỏ cho thẻ chọn: phần trên người
face = idle.crop((x0, y0, x1, y0 + round((y1 - y0) * .62)))
face.thumbnail((360, 360), Image.LANCZOS)
data['nho'] = {'f': 'ui/nho', 'v': save(face, 'ui/nho')}

for mk, M in J['moves'].items():
    key = KEYS[mk]
    out = {'name': M['name'], 'n': M['duration_frames'], 'hits': M['hits'], 'actors': {}, 'fx': {}}
    for an, A in M['actors'].items():
        sub = 'pose' if an == 'caelor' else 'demon'
        out['actors'][an] = {
            'motion': A['motion'],
            'poses': [sprite(f, f'{sub}/{key}_{i + 1:03d}') for i, f in enumerate(A['files'])]}
    for E in M['effects']:
        e = {k: v for k, v in E.items() if k not in ('files', 'path', 'anchor', 'count', 'times')}
        e['frames'] = [effect(f, f"fx/{key}_{E['name']}_{i + 1:02d}") for i, f in enumerate(E['files'])]
        out['fx'][E['name']] = e
    out['play'] = [[p['actors'].get('caelor'), p['actors'].get('ac_ma'), p['effects'], p['cutin']] for p in M['playback']]
    for k in ('target_collapse', 'ko', 'demon_fade'):
        if k in M:
            out[k] = M[k]
    if 'cutins' in M:
        cs = []
        for i, C in enumerate(M['cutins']):
            im = Image.open(os.path.join(SRC, C['path'])).convert('RGBA')
            im.thumbnail((1100, 1100), Image.LANCZOS)
            cs.append({'f': f'ui/can_{i + 1}', 'v': save(im, f'ui/can_{i + 1}', 88), 'w': im.width, 'h': im.height,
                       'start': C['start'], 'end': C['end']})
        out['cutins'] = cs
    data['moves'][key] = out
    print(key, {a: len(v['poses']) for a, v in out['actors'].items()}, len(out['fx']), 'fx')

data['v'] = hashlib.md5(json.dumps(data, sort_keys=True).encode()).hexdigest()[:8]
with open(os.path.join(ROOT, 'public', 'cae2data.js'), 'w', encoding='utf-8') as f:
    f.write('/* sinh bởi tools/build_caelor_v2.py – đừng sửa tay */\nwindow.CE2=')
    json.dump(data, f, ensure_ascii=False, separators=(',', ':'), default=float)
    f.write(';\n')
print('idle', data['idle'], 'hu', data['hu'])
