#!/usr/bin/env python3
"""Gom ảnh cho chế độ đối kháng vào sprites/dau/ (thu nhỏ cho nhẹ máy). Chạy lại khi đổi hiệu ứng trong public/dau-draw.js:
   python3 tools/build_dau.py
Cần: pip install pillow opencv-python numpy; node. Nguồn: sprites/levi-hydrosmind, sprites/vexor, gemini_raw/dau-nguoi."""
import json, os, re, shutil, subprocess
import cv2, numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
O = os.path.join(R, 'sprites/dau')
# ---------- nhân vật: ảnh NGUYÊN NGƯỜI. Dáng ra đòn lấy từ chế độ từ vựng, dáng đỡ/trúng đòn/ngã/đi lấy từ gemini_raw/dau-nguoi ----------
def bo_js(f, ten): return json.loads(subprocess.check_output(['node', '-e', f"const s=require('fs').readFileSync('{f}','utf8');console.log(JSON.stringify(new Function(s+';return {ten}')()))"], cwd=R))
LH, VX = bo_js('./public/levi-data.js', 'LH_DATA'), bo_js('./public/vexor-data.js', 'VX_DATA')
d = json.loads(subprocess.check_output(['node', '-e', "global.window={};require('./public/dau-draw.js');console.log(JSON.stringify({n:window.DAUDRAW.names(),k:window.DAUDRAW.frames()}))"], cwd=R))
shutil.rmtree(O, ignore_errors=True); os.makedirs(O)
BIG = dict(bg=1600, mo=760, face=600, can_mat=760, hai_long=640, cot_sen=520, thuy_quyen=520, trieu_dang=560, song_chan=560, no_nuoc=560, cb=600, grip=700, cd=520, cong=420, phong_an=400, roi_nuoc=700, ca_chep=640, va_cham=440, mo_giay=420, bk=520, ab=520, ct=420, an=420)
tot = 0
def save(m, name, q=76):
    global tot
    p = os.path.join(O, name + '.webp'); m.save(p, quality=q, method=6, alpha_quality=70); tot += os.path.getsize(p)
def put(src, name, mx, q=76):
    m = Image.open(os.path.join(R, 'sprites', src)); m = m.convert('RGB' if name.startswith('bg') else 'RGBA')
    if name.startswith('double'): m = m.resize((round(m.width * .52), round(m.height * .52)), Image.LANCZOS)   # con rối: giữ đúng tỉ lệ giữa các dáng
    elif max(m.size) > mx: m.thumbnail((mx, mx), Image.LANCZOS)
    save(m, name, q)
CHUNG = {}
def khung_chung(g, n):                                 # ảnh nhiều lớp của Vexor (chỉ khâu, hai con rối): đặt lên cùng một khung để vẽ như ảnh thường
    if g not in CHUNG:
        e = [l for r in VX['g'][g] for l in r]; x0, y0 = min(l[2] for l in e), min(l[3] for l in e)
        CHUNG[g] = (x0, y0, max(l[2] + l[0] for l in e) - x0, max(l[3] + l[1] for l in e) - y0)
    x0, y0, w, h = CHUNG[g]; lop = n[-1] if n[-1] in 'st' else ''; so = int(n.rstrip('st')); r = VX['g'][g][so - 1]
    m = Image.new('RGBA', (round(w), round(h)))
    for i, l in enumerate(r):
        if lop and 'st'[i] != lop: continue
        im = Image.open(os.path.join(R, f"sprites/vexor/{g}/{so:02d}{'st'[i] if len(r) > 1 else ''}.webp")).convert('RGBA').resize((max(1, round(l[0])), max(1, round(l[1]))), Image.LANCZOS)
        m.alpha_composite(im, (max(0, round(l[2] - x0)), max(0, round(l[3] - y0))))
    return m
for n in d['n']:
    k = re.sub(r'_\d+[st]?$', '', n)
    if k in ('ast', 'br'): m = khung_chung(k, n.split('_')[1]); m.thumbnail((520, 520), Image.LANCZOS); save(m, n, 80); continue
    if n == 'rope': src = 'vexor/cut/09s.webp'
    elif os.path.exists(os.path.join(R, 'sprites/levi-hydrosmind/fx', n + '.webp')): src = f'levi-hydrosmind/fx/{n}.webp'
    else: src = f"vexor/{k}/{n.split('_')[-1]}.webp"
    put(src, n, BIG.get(k, 380))

def tach_nen(p, tim):                                  # tách nền tím / xanh lá và khử màu nền ám vào viền
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    bg = np.median(np.concatenate([a[:8].reshape(-1, 3), a[-8:].reshape(-1, 3)]), 0)
    k, K = (np.minimum(r, b) - g, min(bg[0], bg[2]) - bg[1]) if tim else (g - np.maximum(r, b), bg[1] - max(bg[0], bg[2]))
    al = np.clip((.86 - k / K) / .56, 0, 1); c = np.where(al[..., None] > .02, (a - (1 - al[..., None]) * bg) / np.maximum(al[..., None], .02), a)
    if tim: ex = np.maximum(0, np.minimum(c[..., 0], c[..., 2]) - c[..., 1] - 8); c[..., 0] -= ex; c[..., 2] -= ex * .8
    else: c[..., 1] = np.minimum(c[..., 1], np.maximum(c[..., 0], c[..., 2]) * .97)
    return np.dstack([np.clip(c, 0, 255), al * 255]).astype(np.uint8)
def tach_dang(im):                                     # mỗi mảng liền nhau = một dáng, xếp theo hàng rồi theo cột
    m = cv2.dilate((im[..., 3] > 60).astype(np.uint8), np.ones((9, 9))); n, l, s, _ = cv2.connectedComponentsWithStats(m); o = []
    for i in range(1, n):
        if s[i, 4] < 6000: continue
        q = im.copy(); q[l != i] = 0; ys, xs = np.where(q[..., 3] > 20); o.append(((ys.min() + ys.max()) // 2 > im.shape[0] // 2, xs.min(), q[ys.min():ys.max() + 1, xs.min():xs.max() + 1]))
    return [x[2] for x in sorted(o, key=lambda x: (x[0], x[1]))]
def hop_mau(im, mau, k):                               # kéo tông màu về gần bộ ảnh cũ để chuyển dáng không đổi màu
    A = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2LAB).astype(np.float32); B = cv2.cvtColor(mau[..., :3], cv2.COLOR_RGB2LAB).astype(np.float32); u, v = im[..., 3] > 200, mau[..., 3] > 200
    for i in range(3):
        ma, sa, mb, sb = A[..., i][u].mean(), A[..., i][u].std(), B[..., i][v].mean(), B[..., i][v].std()
        A[..., i] = A[..., i] * (1 - k) + ((A[..., i] - ma) * min(1.15, max(.8, sb / sa)) + mb) * k
    return np.dstack([cv2.cvtColor(np.clip(A, 0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB), im[..., 3]])
# tên dáng -> (ảnh, thứ tự, tỉ lệ, neo): 'd' = giữa hai bàn chân, 'g' = giữa ảnh, số = dịch khỏi bàn chân trụ
MOI = {
    'levi': dict(do=('levi-1', 0, 1.03, 'd'), mat=('levi-1', 1, 1.03, 'd'), bung=('levi-1', 2, 1.03, 'd'), choang=('levi-1', 3, 1.03, 'd'),
                 bay=('levi-2', 0, .94, 'g'), roi=('levi-2', 1, .94, 'g'), nam=('levi-2', 2, .92, 'g'), da=('levi-2', 3, .94, 30),
                 di1=('levi-3', 0, 1.03, 'd'), di2=('levi-3', 1, 1.03, 0), di3=('levi-3', 2, 1.03, 'd'), di4=('levi-3', 3, 1.03, 0)),
    'vexor': dict(do=('vexor-1', 0, 1.03, 'd'), mat=('vexor-trung-mat', 0, .515, 'd'), bung=('vexor-1', 2, 1.03, 'd'), choang=('vexor-1', 3, 1.03, 'd'),
                  bay=('vexor-2', 0, 1.1, 'g'), day=('vexor-2', 1, 1.1, 'g'), nhay=('vexor-2', 2, 1.1, 'g'), roi=('vexor-2', 3, 1, 'g'), nam=('vexor-2', 4, .92, 'g'))
}
kho, ng = {}, {}
for ch, names in d['k'].items():
    ng[ch] = {}
    ref = np.asarray(Image.open(os.path.join(R, 'sprites', 'levi-hydrosmind/pose/dt117.webp' if ch == 'levi' else 'vexor/v4/69.webp')).convert('RGBA'))
    for n in names:
        if n in MOI[ch]:
            f, i, k, neo = MOI[ch][n]
            if f not in kho: kho[f] = tach_dang(tach_nen(os.path.join(R, 'gemini_raw/dau-nguoi', f + '.png'), ch == 'levi'))
            im = hop_mau(kho[f][i], ref, .6); h0, w0 = im.shape[:2]; m = Image.fromarray(im).resize((round(w0 * k), round(h0 * k)), Image.LANCZOS)
            xs = np.where((im[int(h0 * .95):, :, 3] > 120).any(0))[0]; ax = w0 / 2 if neo == 'g' else (xs.min() + xs.max()) / 2 + (0 if neo == 'd' else neo)
            v = [m.width, m.height, round(ax * k, 1), m.height - 3]
        elif ch == 'levi':
            e = LH['pose'][n[:2] if n[:2] in ('lk', 'kl') else n[:3]][int(n[-2:]) - 1]; v = e[:4]; m = Image.open(os.path.join(R, f'sprites/levi-hydrosmind/pose/{n}.webp')).convert('RGBA')
        else:
            g, i = n.split('-'); e = VX['g'][g][int(i) - 1][0]; k = next(t[g][3] for m in VX['t'].values() for t in m if g in t and t[g][0] == int(i)) / .6945; v = [round(e[0] * k, 1), round(e[1] * k, 1), round(-e[2] * k, 1), round(-e[3] * k, 1)]
            m = Image.open(os.path.join(R, f'sprites/vexor/{g}/{i}.webp')).convert('RGBA')
            if m.width > v[0] * 1.1: m = m.resize((round(v[0]), round(v[1])), Image.LANCZOS)
        ng[ch][n] = v; save(m, f'{ch}-{n}', 74)
    put(f"{'levi-hydrosmind' if ch == 'levi' else ch}/loop/idle.webp", 'dung-' + ch, 640, 88)
put('vexor/flat/04.webp', 'bong', 300)
kc = {g: [round(x, 1) for x in v] for g, v in CHUNG.items()}
import hashlib
files = sorted(os.listdir(O))
v = {f[:-5]: hashlib.md5(open(os.path.join(O, f), 'rb').read()).hexdigest()[:8] for f in files}
open(os.path.join(R, 'public/dau-data.js'), 'w').write('/* Sinh bởi tools/build_dau.py. Đừng sửa tay. */\nconst DAU_NG=' + json.dumps(ng, separators=(',', ':')) + ';\nconst DAU_KC=' + json.dumps(kc, separators=(',', ':')) + ';\nconst DAU_ANH=' + json.dumps(v, separators=(',', ':')) + ';\n')
print(len(files), 'ảnh', tot // 1024, 'KB')
