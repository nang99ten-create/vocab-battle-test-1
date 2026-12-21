#!/usr/bin/env python3
"""Gom ảnh cho chế độ đối kháng vào sprites/dau/ (thu nhỏ cho nhẹ máy). Chạy lại khi đổi hiệu ứng trong public/dau-draw.js:
   python3 tools/build_dau.py
Cần: pip install pillow; node. Nguồn: sprites/rig, sprites/levi-hydrosmind/fx, sprites/vexor."""
import json, os, re, shutil, subprocess
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
O = os.path.join(R, 'sprites/dau')
js = "global.window={};require('./public/dau-draw.js');const s=require('fs').readFileSync('./public/rig-data.js','utf8');const D=new Function(s+';return RIG_DATA')();console.log(JSON.stringify({n:window.DAUDRAW.names(),d:{levi:D.levi,vexor:D.vexor}}))"
d = json.loads(subprocess.check_output(['node', '-e', js], cwd=R))
shutil.rmtree(O, ignore_errors=True); os.makedirs(O)
BIG = dict(bg=1600, mo=760, face=600, can_mat=760, hai_long=640, cot_sen=520, thuy_quyen=520, trieu_dang=560, song_chan=560, no_nuoc=560, cb=600, grip=700, cd=520, cong=420, phong_an=400)
tot = 0
def put(src, name, mx, q=76):
    global tot
    m = Image.open(os.path.join(R, 'sprites', src)); m = m.convert('RGB' if name.startswith('bg') else 'RGBA')
    if name.startswith('double'): m = m.resize((round(m.width * .52), round(m.height * .52)), Image.LANCZOS)   # con rối: giữ đúng tỉ lệ giữa các dáng
    elif max(m.size) > mx: m.thumbnail((mx, mx), Image.LANCZOS)
    p = os.path.join(O, name + '.webp'); m.save(p, quality=q, method=4); tot += os.path.getsize(p)
for n in d['n']:
    k = re.sub(r'_\d+$', '', n)
    if n == 'rope': src = 'vexor/cut/09s.webp'
    elif os.path.exists(os.path.join(R, 'sprites/levi-hydrosmind/fx', n + '.webp')): src = f'levi-hydrosmind/fx/{n}.webp'
    else: src = f"vexor/{k}/{n.split('_')[-1]}.webp"
    put(src, n, BIG.get(k, 380))
rig = {}
for c, D in d['d'].items():
    for n, p in D['parts'].items(): put(f'rig/{c}/{n}.webp', f'{c}-{n}', 900, 90); p.pop('src')
    rig[c] = dict(parts=D['parts'], order=D['order'])
    put(f"{'levi-hydrosmind' if c == 'levi' else c}/loop/idle.webp", 'dung-' + c, 640, 88)
put('vexor/flat/04.webp', 'bong', 300)
import hashlib
files = sorted(os.listdir(O))
v = {f[:-5]: hashlib.md5(open(os.path.join(O, f), 'rb').read()).hexdigest()[:8] for f in files}
open(os.path.join(R, 'public/dau-data.js'), 'w').write('/* Sinh bởi tools/build_dau.py. Đừng sửa tay. */\nconst DAU_RIG=' + json.dumps(rig, separators=(',', ':')) + ';\nconst DAU_ANH=' + json.dumps(v, separators=(',', ':')) + ';\n')
print(len(files), 'ảnh', tot // 1024, 'KB')
