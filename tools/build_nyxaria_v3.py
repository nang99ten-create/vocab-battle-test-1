#!/usr/bin/env python3
"""NYXARIA v3 – bộ chiêu "Rapper số 1" từ gói nyxaria.zip (frames.json + mo_ta_chieu.md).

    python3 tools/build_nyxaria_v3.py <thư mục đã giải nén nyxaria.zip>

Ra:  sprites/nyxaria/v3/{pose,fx,ui}/*.webp  và  public/nx3data.js (FILE SINH RA, đừng sửa tay).
     frames.json + mo_ta_chieu.md được chép vào gemini_raw/nyxaria-v3/ để tra cứu (ảnh gốc không đưa vào git).

Tư thế: khung 1400x720, cắt viền trong suốt, giữ nguyên độ phân giải; mọi toạ độ (pivot, whip_tip,
grip_palm, free_palm, hip, place_in_throne) quy về ảnh đã cắt. hu = số px của 1 H (sừng -> gót).
Hiệu ứng: ảnh đã tách sẵn; thu nhỏ để cạnh dài <= FX_MAX, nhưng ghi lại cỡ gốc (ow, oh) để game tính
cỡ hiển thị theo H giống mô tả. ax, ay = điểm neo (tỉ lệ trong ảnh):
  - hiệu ứng mặt đất: đáy giữa;  vệt quất / va chạm: tâm vùng sáng;  vệt trăng từ tay: đuôi trái.
Dây trói, roi quấn, song lồng KHÔNG có ảnh: game vẽ bằng code (public/nyxaria-thorn.js).
"""
import hashlib, json, os, shutil, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.abspath(sys.argv[1])
OUT = os.path.join(ROOT, 'sprites', 'nyxaria', 'v3')
DATA = os.path.join(ROOT, 'public', 'nx3data.js')
FX_MAX = 1100
MOVES = {'danh_thuong_1': 'hit1', 'danh_thuong_2': 'hit2', 'lien_kich': 'combo', 'ket_lieu': 'fin'}
GROUND = {'chan_dich', 'chan_nyx', 'chan_ngai', 'got_giay'}
HOT = {'nguyet', 'ngang', 'cheo', 'duoi', 'quat_cuoi', 'bo', 'luot'}
BOTTOM_FX = {'gai', 'hong_khep', 'ngai_troi', 'mua_gai', 'bo'}
for d in ('pose', 'fx', 'ui'): os.makedirs(os.path.join(OUT, d), exist_ok=True)

def save(im, rel, q=88):
    p = os.path.join(OUT, rel)
    im.save(p, 'WEBP', quality=q, method=6, alpha_quality=92)
    return hashlib.sha1(open(p, 'rb').read()).hexdigest()[:8]

def bbox(a, th=6):
    ys, xs = np.where(a[..., 3] > th)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1

def hot_point(a):
    m = (a[..., :3].min(2) > 235) & (a[..., 3] > 200)
    if m.sum() < 20: m = (a[..., :3].max(2) > 230) & (a[..., 3] > 180)
    ys, xs = np.where(m)
    if not len(xs): return None
    w = a[ys, xs, :3].sum(1).astype(float)
    return float((xs * w).sum() / w.sum()), float((ys * w).sum() / w.sum())

R = lambda v: round(float(v), 2)
fj = json.load(open(os.path.join(SRC, 'frames.json'), encoding='utf8'))
out = {'fps': fj['fps'], 'moves': {}}

# ---------- dáng đứng ----------
im = Image.open(os.path.join(SRC, fj['idle'])).convert('RGBA'); a = np.array(im)
x0, y0, x1, y1 = bbox(a, 20)
IS = 0.5                                              # dáng đứng gốc cao ~1090 px: thu nửa là đủ nét trong game
idle = im.crop((x0, y0, x1, y1)); idle = idle.resize((round(idle.width * IS), round(idle.height * IS)), Image.LANCZOS)
foot = a[..., 3] > 120; ys, xs = np.where(foot); gy = ys.max() - y0
low = xs[ys > ys.max() - 40]
out['idle'] = {'f': 'pose/idle', 'v': save(idle, 'pose/idle.webp'), 'w': idle.width, 'h': idle.height,
               'ax': R((np.median(low) - x0) * IS), 'gy': R(gy * IS), 'sh': R((gy - (bbox(a, 120)[1] - y0)) * IS)}
nho = idle.copy(); nho.thumbnail((240, 320)); out['idle']['nho'] = save(nho, 'ui/nho.webp')

for mk, mv in fj['moves'].items():
    key = MOVES[mk]; M = {'name': mv['name'], 'ticks': mv['total_ticks'], 'hits': mv['hit_frames'],
                          'code': mv['code_ranges'], 'poses': [], 'fx': []}
    for f in mv['frames']:
        im = Image.open(os.path.join(SRC, f['file'])).convert('RGBA'); a = np.array(im)
        x0, y0, x1, y1 = bbox(a)
        x0, y0 = max(0, x0 - 2), max(0, y0 - 2); x1, y1 = min(im.width, x1 + 2), min(im.height, y1 + 2)
        name = f'pose/{key}_{f["frame"]:03d}'
        P = {'n': f['frame'], 'f': name, 'v': save(im.crop((x0, y0, x1, y1)), name + '.webp'), 'w': x1 - x0, 'h': y1 - y0,
             'px': f['pivot_px'][0] - x0, 'py': f['pivot_px'][1] - y0, 'hu': f['height_unit_px'],
             't': f['tick'], 'k': f['ticks']}
        if f.get('hit'): P['hit'] = 1
        if f.get('code'): P['code'] = 1
        if 'dash_progress' in f: P['dash'] = f['dash_progress']
        if 'jump_y_H' in f: P['jump'] = f['jump_y_H']
        if 'anchors_px' in f:
            P['anc'] = {k[0]: [v[0] - x0, v[1] - y0] for k, v in f['anchors_px'].items()}   # w=whip_tip g=grip_palm f=free_palm
        if 'hip_px' in f: P['hip'] = [f['hip_px'][0] - x0, f['hip_px'][1] - y0]
        if 'place_in_throne' in f:
            t = f['place_in_throne']; s = t['scale']
            P['th'] = {'s': s, 'x': R(t['top_left_px'][0] + x0 * s), 'y': R(t['top_left_px'][1] + y0 * s)}
        M['poses'].append(P)
    for e in mv['effects']:
        E = {'id': e['effect'], 'at': e['anchor'], 'size': e['size'], 'frames': []}
        for k in ('width_H', 'height_H', 'path_H'):
            if k in e: E[{'width_H': 'wH', 'height_H': 'hH', 'path_H': 'path'}[k]] = e[k]
        for i, f in enumerate(e['frames']):
            im = Image.open(os.path.join(SRC, f['file'])).convert('RGBA'); a = np.array(im)
            ow, oh = im.size
            bx0, by0, bx1, by1 = bbox(a, 30)
            if e['effect'] in HOT and (hp := hot_point(a)):
                ax, ay = hp
            elif e['anchor'] == 'roi_den_dich':
                col = np.where(a[..., 3] > 60)
                j = np.argmin(col[1]); ax, ay = float(col[1][j]), float(col[0][j])
            elif e['anchor'] == 'got_den_dich':
                ax, ay = bx0, (by0 + by1) / 2
            elif e['anchor'] in GROUND or e['effect'] in BOTTOM_FX:
                ax, ay = (bx0 + bx1) / 2, by1
            else:
                ax, ay = (bx0 + bx1) / 2, (by0 + by1) / 2
            sc = min(1, FX_MAX / max(ow, oh))
            if sc < 1: im = im.resize((round(ow * sc), round(oh * sc)), Image.LANCZOS)
            name = f'fx/{key}_{e["effect"]}_{i + 1:02d}'
            E['frames'].append({'f': name, 'v': save(im, name + '.webp', 86), 'w': im.width, 'h': im.height, 'ow': ow, 'oh': oh,
                                'ax': R(ax / ow), 'ay': R(ay / oh), 't': f['tick'], 'k': f['ticks']})
        M['fx'].append(E)
    for k in ('portraits', 'events'):
        if k in mv: M[k] = mv[k]
    if 'portraits' in mv:
        for p in mv['portraits']:
            im = Image.open(os.path.join(SRC, p['file'])).convert('RGB'); n = 'ui/can_' + os.path.basename(p['file'])[0]
            p['f'] = n; p['v'] = save(im, n + '.webp', 86); p['w'], p['h'] = im.size; del p['file']
    if 'throne' in mv:
        t = mv['throne']; W, H = t['display_rect_px'][2], t['display_rect_px'][3]
        T = {k: t[k] for k in ('floor_px', 'seat_px', 'pads_px', 'height_unit_px', 'sink_fraction')}
        T['w'], T['h'] = W, H
        for side in ('back', 'front'):
            im = Image.open(os.path.join(SRC, t[side])).convert('RGBA').resize((W, H), Image.LANCZOS)
            T[side] = {'f': 'ui/ngai_' + side, 'v': save(im, f'ui/ngai_{side}.webp', 88)}
        M['throne'] = T
    out['moves'][key] = M

body = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
out['v'] = hashlib.sha1(body.encode()).hexdigest()[:8]
open(DATA, 'w', encoding='utf8').write('/* sinh bởi tools/build_nyxaria_v3.py – đừng sửa tay */\nwindow.NX3=' +
                                        json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
raw = os.path.join(ROOT, 'gemini_raw', 'nyxaria-v3'); os.makedirs(raw, exist_ok=True)
for n in ('frames.json', 'mo_ta_chieu.md'): shutil.copy(os.path.join(SRC, n), raw)
print('idle', out['idle']); print({k: (len(m['poses']), sum(len(e['frames']) for e in m['fx'])) for k, m in out['moves'].items()})
