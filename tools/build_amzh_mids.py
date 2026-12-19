"""Khung giữa RIFE (nội suy, gấp đôi số khung thân) cho 4 chiêu mới của Amanzo và Zhalech.

    bash tools/setup-rife.sh                                   # một lần
    python3 tools/build_amzh_mids.py --qa /tmp/qa              # sinh mọi cặp liền nhau + ảnh kiểm A | giữa | B
    python3 tools/build_amzh_mids.py                           # ghi các cặp trong KEEP vào sprites + dữ liệu

Mỗi cặp khung liền nhau (n -> n+1) được căn mốc chân rồi nội suy ở t = 0,5. Game hiện khung n trong nửa đầu
thời lượng và khung giữa `<n>m` trong nửa sau (amRun / zhRun), nên thân chạy ~40–48 khung/giây.
RIFE hay làm mất cánh tay / đũa / quạt khi vung nhanh nên điểm số tự động KHÔNG đủ: chỉ cặp đã xem bằng mắt
(danh sách KEEP) mới được dùng; cặp còn lại giữ nguyên chuyển khung cứng như ảnh gốc.
"""
import argparse, hashlib, json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mid_lib import Sprite, make_mids

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, 'tools', '.rife', 'cache-amzh')
CHARS = {
    'am': dict(data='public/amdata.js', var='AMD', dir='sprites/amanzo', moves=[('n', 12), ('l', 48)]),
    'zh': dict(data='public/zhdata.js', var='ZHD', dir='public/sprites/zhalech', moves=[('dc', 12), ('nl', 12)]),
}
# Cặp đã duyệt bằng mắt (khóa = khung đầu của cặp). Cặp bị loại: mất tay/đũa/quạt khi vung, vệt đen, chân nhoè
# (vd n05–n08, dc02, dc08, nl01–nl06, l23–l29, l41–l42).
KEEP = {
    'n': [1, 2, 3, 4, 9, 10, 11],
    'l': [1, 2, 3, 4, 5, 9, 12, 14, 18, 19, 20, 21, 22, 30, 31, 32, 33, 34, 36, 37, 39, 40, 43, 44, 46, 47],
    'dc': [1, 3, 4, 5, 6, 7, 9, 10, 11],
    'nl': [3, 7, 11],
}


def load(c):
    src = open(os.path.join(ROOT, c['data']), encoding='utf8').read()
    head, body = re.match(r'(.*?window\.' + c['var'] + r'=)(.*);\s*$', src, re.S).groups()
    return head, json.loads(body)


def sprite(c, meta, n):
    a = np.array(Image.open(os.path.join(ROOT, c['dir'], n + '.webp')).convert('RGBA'))
    return Sprite(a, meta[n]['ax'], meta[n]['gy'])


def mid(c, meta, a, b):
    key = hashlib.sha1((meta[a]['v'] + meta[b]['v']).encode()).hexdigest()[:12]
    p = os.path.join(CACHE, f'{a}-{key}.npz')
    if os.path.exists(p):
        z = np.load(p); return Sprite(z['rgba'], float(z['ax']), float(z['ay'])), float(z['score'])
    (s, score, _), = make_mids(sprite(c, meta, a), sprite(c, meta, b), (0.5,))
    os.makedirs(CACHE, exist_ok=True)
    np.savez_compressed(p, rgba=s.rgba, ax=s.ax, ay=s.ay, score=score)
    return s, score


def qa_sheet(rows, path):
    H = 220; out = []
    for imgs, label in rows:
        ws = [int(i.width * H / i.height) for i in imgs]
        im = Image.new('RGB', (sum(ws) + 40, H + 18), (128, 128, 128)); x = 0
        for i, w in zip(imgs, ws):
            im.paste(i.resize((w, H)).convert('RGB'), (x, 18), i.resize((w, H))); x += w + 20
        ImageDraw.Draw(im).text((4, 2), label, fill=(255, 255, 0)); out.append(im)
    W = max(i.width for i in out); sheet = Image.new('RGB', (W, sum(i.height for i in out)), (40, 40, 40)); y = 0
    for i in out: sheet.paste(i, (0, y)); y += i.height
    sheet.save(path, quality=80)


ap = argparse.ArgumentParser(); ap.add_argument('--qa'); ap.add_argument('--only')
args = ap.parse_args()
for cid, c in CHARS.items():
    head, d = load(c); meta = d['pose']
    for k in [k for k in meta if re.match(r'^(n|l|dc|nl)\d\dm$', k)]:
        del meta[k]; p = os.path.join(ROOT, c['dir'], k + '.webp'); os.path.exists(p) and os.remove(p)
    for prefix, count in c['moves']:
        if args.only and prefix not in args.only.split(','): continue
        rows = []
        for n in range(1, count):
            a, b = f'{prefix}{n:02d}', f'{prefix}{n + 1:02d}'
            keep = n in KEEP[prefix]
            if not args.qa and not keep: continue
            s, score = mid(c, meta, a, b)
            if args.qa:
                ims = [Image.open(os.path.join(ROOT, c['dir'], a + '.webp')).convert('RGBA'), Image.fromarray(s.rgba),
                       Image.open(os.path.join(ROOT, c['dir'], b + '.webp')).convert('RGBA')]
                rows.append((ims, f'{a} > {b}  score {score:.2f}'))
            if keep:
                name = a + 'm'; path = os.path.join(ROOT, c['dir'], name + '.webp')
                Image.fromarray(s.rgba).save(path, 'WEBP', quality=90, method=6, alpha_quality=95)
                meta[name] = {'ax': round(s.ax, 2), 'gy': round(s.ay, 2), 'w': s.w, 'h': s.h,
                              'v': hashlib.sha1(open(path, 'rb').read()).hexdigest()[:9]}
        if args.qa and rows:
            os.makedirs(args.qa, exist_ok=True)
            for i in range(0, len(rows), 12):
                qa_sheet(rows[i:i + 12], os.path.join(args.qa, f'{prefix}-{i // 12 + 1}.jpg'))
            print(prefix, len(rows), 'pairs ->', args.qa)
    if not args.qa:
        d['pose'] = dict(sorted(meta.items()))
        js = json.dumps(d, sort_keys=cid == 'zh', separators=(',', ':'), default=float)
        open(os.path.join(ROOT, c['data']), 'w', encoding='utf8').write(head + js + ';\n')
        print(cid, 'mids', sum(1 for k in meta if k.endswith('m') and re.match(r'^(n|l|dc|nl)\d\dm$', k)))
