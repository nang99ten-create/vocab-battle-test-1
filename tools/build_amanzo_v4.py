"""Amanzo v4 – đánh thường DIỆP NHẬN HỒI PHONG (12+12 khung) và liên kích LỘC VƯƠNG KHAI HOA (48+48 khung),
cùng dáng đứng yên lấy từ CÙNG bộ ảnh (khung 01 Diệp Nhận) để không lệch tông với lúc ra đòn.

    python3 tools/build_amanzo_v4.py

Nguồn: gemini_raw/amanzo/normal-v4/ và gemini_raw/amanzo/combo-v4/ (xem Mo-ta-*.txt).
Ra:    sprites/amanzo/n01..n12, l01..l48, idle, nho
       sprites/amanzo/fx/nx01..nx12, lx01..lx48
       và cập nhật public/amdata.js (xoá tư thế/hiệu ứng của đòn thường và liên kích cũ;
       giữ nguyên mọi thứ kết liễu còn dùng).

Tỉ lệ: mỗi chiêu một U sao cho người đứng ở khung 01 cao bằng dáng đứng cũ (~419 đơn vị, đo từ đỉnh tóc tới mốc chân).
Điểm neo hiệu ứng theo mô tả: đầu đũa (Diệp Nhận 01–05), thân lá khi phóng (06–07), mảnh lá vàng khi về (10–12),
hạt giống (Lộc Vương 01–06), đầu sao chổi (07–10, khung 10 = (428, 280) chạm cẳng chân).
"""
import json, os, re, shutil, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet_cut import frames_of, stand_height, cut_poses, cut_fx

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'gemini_raw', 'amanzo')
OUT = os.path.join(ROOT, 'sprites', 'amanzo')
DATA = os.path.join(ROOT, 'public', 'amdata.js')
STAND = 419.0

# đầu đũa / điểm giữ hạt trong ô 512x384
N_TIP = {1: (294, 72), 2: (295, 65), 3: (217, 35), 4: (205, 17), 5: (245, 30), 12: (296, 70)}
L_TIP = {1: (316, 48), 2: (295, 108), 3: (318, 158), 4: (242, 145), 5: (120, 232), 6: (300, 150),
         7: (405, 190), 8: (385, 45), 9: (378, 236)}
N_FX = {6: (205, 262), 7: (225, 282), 10: (130, 205), 11: (110, 236), 12: (107, 241)}
L_FX = {**{n: (248, 245) for n in range(1, 7)}, 7: (185, 205), 8: (283, 210), 9: (412, 262), 10: (428, 280)}

# tư thế / hiệu ứng cũ chỉ đòn thường và liên kích cũ dùng (kết liễu KHÔNG dùng những khóa này)
OLD_POSE = re.compile(r'^(h1_\d\d|h2_\d\d|c\d\d|co\d|cp\d|ct\d|cr\d|n\d\d|l\d\d)$')
OLD_FX = re.compile(r'^(leaf\d|sl\d|seed\w*|tree\w+|vineWhip\d|wall\w+|rootLotus\w+|nx\d\d|lx\d\d)$')

src = open(DATA, encoding='utf8').read()
head, body_js = re.match(r'(.*?window\.AMD=)(.*);\s*$', src, re.S).groups()
d = json.loads(body_js)
for k in [k for k in d['pose'] if OLD_POSE.match(k)]:
    del d['pose'][k]; p = os.path.join(OUT, k + '.webp'); os.path.exists(p) and os.remove(p)
for k in [k for k in d['fx'] if OLD_FX.match(k)]:
    del d['fx'][k]; p = os.path.join(OUT, 'fx', k + '.webp'); os.path.exists(p) and os.remove(p)

for folder, stem, prefix, tips, anchors, count in (
        ('normal-v4', 'Amanzo-DT', 'n', N_TIP, N_FX, 12),
        ('combo-v4', 'Amanzo-LK', 'l', L_TIP, L_FX, 48)):
    base = os.path.join(RAW, folder)
    body = frames_of(os.path.join(base, stem + '-[0-9]*.webp'))
    fxf = frames_of(os.path.join(base, stem + '-FX-*.webp'))
    assert len(body) == count and len(fxf) == count, (folder, len(body), len(fxf))
    U = STAND / stand_height(body[1])
    d['pose'].update(cut_poses(body, U, prefix, OUT, tips))
    d['fx'].update(cut_fx(fxf, U, prefix + 'x', os.path.join(OUT, 'fx'), anchors))
    print(folder, 'U', round(U, 4))

m = dict(d['pose']['n01']); m.pop('tip', None)
shutil.copyfile(os.path.join(OUT, 'n01.webp'), os.path.join(OUT, 'idle.webp'))
shutil.copyfile(os.path.join(OUT, 'n01.webp'), os.path.join(OUT, 'nho.webp'))
d['pose']['idle'] = m
nho = Image.open(os.path.join(OUT, 'nho.webp'))
d['nho'] = {'w': nho.width, 'h': nho.height}
d['v'] = 'amanzo-v4'

open(DATA, 'w', encoding='utf8').write(head + json.dumps(d, separators=(',', ':')) + ';\n')
for n in ('idle', 'n01', 'l01', 'l20'): print(n, d['pose'][n])
for n in ('nx01', 'nx06', 'lx10', 'lx34'): print(n, d['fx'][n])
