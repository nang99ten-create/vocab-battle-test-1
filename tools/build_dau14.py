#!/usr/bin/env python3
"""Gom ảnh của 12 nhân vật thêm sau (public/dau-nv.js) cho chế độ đối kháng vào sprites/dau/, ghi public/dau-data2.js.
   python3 tools/build_dau14.py            (chạy SAU tools/build_dau.py vì file đó xoá cả thư mục sprites/dau)
Nguồn: dáng mới gemini_raw/doi-khang-14/<nhân vật>/ (khung 768x768, chân ở 384,660, người cao 495), dáng cũ và hiệu ứng ở sprites/."""
import glob, hashlib, json, os, re, subprocess, sys
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); O = os.path.join(R, 'sprites/dau'); G = os.path.join(R, 'gemini_raw/doi-khang-14')
P = 1.15                                                 # px ảnh trên mỗi đơn vị sân, giống nhau cho mọi dáng
NV = json.loads(subprocess.check_output(['node', '-e', "console.log(JSON.stringify(require('./public/dau-nv.js')))"], cwd=R))
CU = dict(macda=('sprites/macda/char/', 'a_cast_0'), selina=('sprites/selina/pose/', '../loop/idle'), yeti=('sprites/yeti/', 'y1'), nyxaria=('sprites/nyxaria/v3/pose/', 'idle'), richter=('sprites/richter/', 's1'), ariael=('sprites/ariael/pose/', '../loop/idle'),
          amanzo=('sprites/amanzo/mage/', '../loop/idle'), zhalech=('public/sprites/zhalech/', 'idle'), hurri=('sprites/hurri-kaine/pose/', '../loop/idle'), caelor=('sprites/caelor/v2/pose/', 'hit1_001'), cinder=('sprites/cinder-magma/', 'loop/idle'), volhaad=('sprites/volhaad/', 'loop/idle'))
KHONG = {'bay', 'roi', 'nam', 'nhay1', 'nhay2', 'nhay3', 'khongj', 'khongj1', 'khongj2'}   # đang ở trên không hoặc nằm: neo giữa ảnh
for f in glob.glob(O + '/*'):
    if re.split(r'[-x]', os.path.basename(f))[0] in NV or any(os.path.basename(f).startswith((k + '-', k + 'x-', 'dung-' + k)) for k in NV): os.remove(f)
tot = 0
def save(m, name, q):
    global tot
    p = os.path.join(O, name + '.webp'); m.save(p, quality=q, method=4, alpha_quality=80); tot += os.path.getsize(p)
def mo(p): return Image.open(p).convert('RGBA')
def neo(a, dat):                                         # điểm đặt chân: nửa theo bàn chân, nửa theo trọng tâm người
    xs = np.where((a > 100).any(0))[0]
    if not dat: return (xs.min() + xs.max()) / 2
    h = np.where((a > 100).any(1))[0].max() + 1; f = np.where((a[int(h * .92):h] > 100).any(0))[0]; c = (a.astype(float).sum(0) * np.arange(a.shape[1])).sum() / a.astype(float).sum()
    return .5 * (f.min() + f.max()) / 2 + .5 * c
ng, fx = {}, {}
for k, n in NV.items():
    thu, idle = CU[k]; pre = n.get('goc') or {}; ng[k] = {}
    im = mo(os.path.join(R, thu + idle + '.webp')); cao = im.crop(im.getbbox()).height
    if k == 'selina': im2 = mo(os.path.join(R, thu + 'dt101.webp')); cao_cu = im2.crop(im2.getbbox()).height
    else: cao_cu = cao
    ds = {'dung', 'do', 'mat', 'bung', 'choang', 'bay', 'roi', 'nam'}
    for v in n['dang'].values(): ds |= set([v] if isinstance(v, str) else v)
    for m in n['mv'].values(): ds |= set(m['tu']) | {m['tr']} | ({m['sau']} if 'sau' in m else set())
    for c in n['cine'].values(): ds |= {e[1] for e in c['a']}
    for d in sorted(ds):
        moi = os.path.join(G, k, d + '.webp')
        if d == 'dung': m, s = mo(os.path.join(R, thu + idle + '.webp')), 330 * P / cao
        elif os.path.exists(moi): m, s = mo(moi), P / 1.5
        else:
            t = re.match(r'(n1|n2|c|k)-(\d+)$', d); f = os.path.join(R, thu + ((pre[t[1]] + t[2]) if t and pre else d) + '.webp')
            if not os.path.exists(f): sys.exit(f'Thiếu ảnh dáng {k} {d}: {f}')
            m, s = mo(f), 330 * P / cao_cu * n.get('tl', 1)
        a = np.asarray(m)[..., 3]; day = 660 * s if os.path.exists(moi) and d != 'dung' else None
        ys, xs = np.where(a > 24); hop = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        ax = neo(a[hop[1]:hop[3], hop[0]:hop[2]], d not in KHONG)
        c = m.crop(hop); w, h = max(1, round(c.width * s)), max(1, round(c.height * s)); ay = h - 2
        if day is not None and d not in KHONG: ay = min(h + 12, max(h - 8, round(day - hop[1] * s)))
        ng[k][d] = [w, h, round(ax * s, 1), ay]; save(c.resize((w, h), Image.LANCZOS), f'{k}-{d}', 80)
    m = mo(os.path.join(R, thu + idle + '.webp')); m = m.crop(m.getbbox()); m.thumbnail((420, 420), Image.LANCZOS); save(m, 'dung-' + k, 84)
    fx[k] = {}
    for ten, e in n['anh'].items():
        e, mx = (e.split('|') + ['420'])[:2]; e, so = (e.split(':') + ['0'])[:2]; mx, so = int(mx), int(so)
        if e[0] == '@': fs = sorted(glob.glob(os.path.join(G, k, e[1:] + '.webp')))
        else:
            goc = os.path.join(R, 'public/sprites' if e[0] == '~' else 'sprites'); e = e.lstrip('~'); q = re.search(r'\{(.*?)\}', e)
            fs = [f for x in (q[1].split(',') if q else ['']) for f in sorted(glob.glob(os.path.join(goc, (e.replace(q[0], x) if q else e) + '.webp')))]
        if not fs: sys.exit(f'Thiếu ảnh hiệu ứng {k} {ten} {e}')
        if so and len(fs) > so: fs = [fs[round(i * (len(fs) - 1) / (so - 1))] for i in range(so)]
        ims = []
        for f in fs: m = mo(f); b = m.getbbox(); ims.append(m if len(fs) > 1 and e[0] != '@' else m.crop(b))
        if ten == 'mat': ims = [m.crop((0, 0, m.width, min(m.height, round(m.width * 1.5)))) for m in ims]   # cận mặt: chỉ lấy phần trên
        rong = max(m.width for m in ims); z = min(1, mx / max(max(m.size) for m in ims)); fx[k][ten] = []
        for i, m in enumerate(ims, 1):
            t = f'{k}x-{ten}-{i}'; fx[k][ten].append([t, round(m.width / rong, 3)]); save(m.resize((max(1, round(m.width * z)), max(1, round(m.height * z))), Image.LANCZOS), t, 72 if ten == 'mat' else 74)
# mặt để chọn nhân vật và để ở thanh máu: (x, y tâm đầu theo tỉ lệ ảnh đứng, cạnh ô vuông theo tỉ lệ bề ngang)
MAT = dict(levi=(.49, .10, .36), vexor=(.42, .10, .36), macda=(.64, .08, .38), selina=(.67, .16, .4), yeti=(.57, .09, .5), nyxaria=(.47, .13, .23), richter=(.5, .085, .74), ariael=(.45, .13, .38), amanzo=(.58, .09, .34), zhalech=(.68, .115, .38), hurri=(.59, .09, .36), caelor=(.46, .15, .36), cinder=(.59, .10, .32), volhaad=(.47, .155, .38))
GOC = dict(levi='sprites/levi-hydrosmind/loop/idle.webp', vexor='sprites/vexor/loop/idle.webp')
for k, (x, y, c) in MAT.items():
    m = mo(os.path.join(R, GOC.get(k) or CU[k][0] + CU[k][1] + '.webp')); m = m.crop(m.getbbox()); c = c * m.width / 2; x, y = x * m.width, y * m.height
    save(m.crop((round(x - c), round(y - c), round(x + c), round(y + c))).resize((136, 136), Image.LANCZOS), 'mat-' + k, 82)
bam = {f[:-5]: hashlib.md5(open(os.path.join(O, f), 'rb').read()).hexdigest()[:8] for f in sorted(os.listdir(O)) if f.startswith('mat-') or any(f.startswith((k + '-', k + 'x-', 'dung-' + k)) for k in NV)}
j = lambda x: json.dumps(x, separators=(',', ':'))
open(os.path.join(R, 'public/dau-data2.js'), 'w').write('/* Sinh bởi tools/build_dau14.py. Đừng sửa tay. */\nObject.assign(DAU_NG,' + j(ng) + ');\nconst DAU_FX=' + j(fx) + ';\nObject.assign(DAU_ANH,' + j(bam) + ');\n')
for k in NV: print(k, len(ng[k]), 'dáng', sum(len(x) for x in fx[k].values()), 'hiệu ứng', sum(os.path.getsize(os.path.join(O, f)) for f in os.listdir(O) if f.startswith((k + '-', k + 'x-'))) // 1024, 'KB')
print(len(bam), 'ảnh', tot // 1024, 'KB')
