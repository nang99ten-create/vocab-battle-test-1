"""Zhalech – hai đòn đánh thường mới ĐIỆP CHÂM và NGUYỆT LIÊM (mỗi đòn 12 khung thân + 12 khung hiệu ứng),
và dáng đứng yên lấy từ CÙNG bộ ảnh (khung 01 Điệp Châm) để không lệch tông với lúc ra đòn.

    python3 tools/build_zhalech_normals.py

Nguồn: gemini_raw/zhalech/normal-v2/{diep-cham,nguyet-liem}/ (xem Mo-ta-*.txt).
Ra:    public/sprites/zhalech/dc01..dc12, nl01..nl12, idle, nho
       public/sprites/zhalech/fx/dcx01..dcx12, nlx01..nlx12
       và cập nhật public/zhdata.js (xoá đòn thường cũ p02..p15, cut*, wind*, fan).

Tỉ lệ: khung 01 cao 522 đơn vị (bằng k01 / f01 của liên kích và kết liễu) -> không nhảy cỡ giữa các chiêu.
Điệp Châm 01–06: điểm neo hiệu ứng = tâm con bướm (x = 131 + 16·(n-1), y = 256), game gắn vào chóp quạt.
"""
import json, os, re, shutil, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet_cut import frames_of, stand_height, cut_poses, cut_fx

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'gemini_raw', 'zhalech', 'normal-v2')
OUT = os.path.join(ROOT, 'public', 'sprites', 'zhalech')
DATA = os.path.join(ROOT, 'public', 'zhdata.js')
STAND = 522.0

# chóp quạt trong ô 512x384 (đọc từ ảnh); khung 07 = cuối tầm đâm
DC_TIP = {1: (272, 94), 2: (292, 110), 3: (300, 115), 4: (265, 133), 5: (380, 133), 6: (430, 137), 7: (471, 140)}

src = open(DATA, encoding='utf8').read()
d = json.loads(re.match(r'window\.ZHD=(.*);\s*$', src, re.S).group(1))
for k in [k for k in d['pose'] if re.match(r'^(p\d\d|dc\d\d|nl\d\d)$', k)]:
    del d['pose'][k]; p = os.path.join(OUT, k + '.webp'); os.path.exists(p) and os.remove(p)
for k in [k for k in d['fx'] if re.match(r'^(cut\d|wind\d|fan|dcx\d\d|nlx\d\d)$', k)]:
    del d['fx'][k]; p = os.path.join(OUT, 'fx', k + '.webp'); os.path.exists(p) and os.remove(p)

for move, prefix, tips, anchors in (
        ('diep-cham', 'dc', DC_TIP, {n: (131 + 16 * (n - 1), 256) for n in range(1, 7)}),
        ('nguyet-liem', 'nl', None, None)):
    base = os.path.join(RAW, move)
    name = 'Diep-Cham' if prefix == 'dc' else 'Nguyet-Liem'
    body = frames_of(os.path.join(base, name + '-[0-9]*.webp'))
    fxf = frames_of(os.path.join(base, name + '-FX-*.webp'))
    assert len(body) == 12 and len(fxf) == 12, move
    U = STAND / stand_height(body[1])
    d['pose'].update(cut_poses(body, U, prefix, OUT, tips))
    d['fx'].update(cut_fx(fxf, U, prefix + 'x', os.path.join(OUT, 'fx'), anchors))
    print(move, 'U', round(U, 4))

# dáng đứng yên = khung 01 Điệp Châm (cùng ảnh, cùng tỉ lệ, cùng neo)
m = dict(d['pose']['dc01']); m.pop('tip', None)
shutil.copyfile(os.path.join(OUT, 'dc01.webp'), os.path.join(OUT, 'idle.webp'))
shutil.copyfile(os.path.join(OUT, 'dc01.webp'), os.path.join(OUT, 'nho.webp'))
d['pose']['idle'] = m
nho = Image.open(os.path.join(OUT, 'nho.webp'))
d['nho'] = {'w': nho.width, 'h': nho.height}
d['v'] = '20261219-zh2'

d['pose'] = dict(sorted(d['pose'].items())); d['fx'] = dict(sorted(d['fx'].items()))
open(DATA, 'w', encoding='utf8').write('window.ZHD=' + json.dumps(d, sort_keys=True, separators=(',', ':'), default=float) + ';\n')
for n in ('idle', 'dc01', 'dc07', 'nl08'): print(n, d['pose'][n])
for n in ('dcx01', 'dcx07', 'nlx08'): print(n, d['fx'][n])
