#!/usr/bin/env python3
"""Dựng bộ "rối khớp" (phần rời) cho nhân vật: python3 tools/build_rig.py --src <thư mục Bo-13-nhan-vat> [tên...]

Mỗi nhân vật có một tệp tools/rig/<tên>.json (bạn sửa tay khi lắp): ảnh từng phần, tâm xoay (pivot, px ảnh gốc),
điểm gắn lên phần cha (at, px ảnh gốc của cha), tỉ lệ s (px ảnh đứng / px ảnh phần), cut (xoá phần dưới hàng này,
để bỏ khớp tròn thừa ở đầu dưới bắp tay, đùi), dark (làm tối tay chân phía xa), thứ tự vẽ, dáng đứng.
Công cụ cắt sát, thu nhỏ một nửa, ghi sprites/rig/<tên>/*.webp và public/rig-data.js (đổi số đo theo ảnh đã cắt)."""
import argparse, glob, hashlib, json, os
from PIL import Image
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
Q = 0.5      # thu nhỏ ảnh phần (vẫn nét hơn ảnh đứng trong game)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--src', required=True); ap.add_argument('names', nargs='*')
    o = ap.parse_args()
    files = sorted(glob.glob(os.path.join(ROOT, 'tools/rig/*.json')))
    data = {}
    for jf in files:
        key = os.path.basename(jf)[:-5]
        R = json.load(open(jf))
        out = os.path.join(ROOT, 'sprites/rig', key); os.makedirs(out, exist_ok=True)
        spr = Image.open(os.path.join(ROOT, R['sprite']['file']))
        parts, geo = {}, {}
        for name, p in R['parts'].items():
            im = Image.open(os.path.join(o.src, R['src'], p['file'])).convert('RGBA')
            a = np.array(im)
            if p.get('cut'): a[int(p['cut']):, :, 3] = 0
            im = Image.fromarray(a)
            x0, y0, x1, y1 = im.getbbox()
            im = im.crop((x0, y0, x1, y1)); w, h = round(im.width * Q), round(im.height * Q)
            im = im.resize((w, h), Image.LANCZOS)
            path = os.path.join(out, name + '.webp'); im.save(path, 'WEBP', quality=86, method=5)
            geo[name] = (x0, y0)
            parts[name] = {'src': f'/sprites/rig/{key}/{name}.webp?v=' + hashlib.md5(open(path, 'rb').read()).hexdigest()[:8], 'w': w, 'h': h}
        for name, p in R['parts'].items():
            x0, y0 = geo[name]
            d = parts[name]
            d['pv'] = [round((p['pivot'][0] - x0) * Q, 2), round((p['pivot'][1] - y0) * Q, 2)]
            d['s'] = round(p['s'] / Q, 5)
            if p.get('parent'):
                px0, py0 = geo[p['parent']]
                d['par'] = p['parent']; d['at'] = [round((p['at'][0] - px0) * Q, 2), round((p['at'][1] - py0) * Q, 2)]
            for k in ('r0', 'dark', 'limb'):
                if p.get(k) is not None: d[k] = p[k]
        data[key] = {'name': R['name'], 'match': R['match'], 'sw': spr.width, 'sh': spr.height, 'root': R['sprite']['root'],
                     'ground': R['sprite']['ground'], 'rootPart': R['root'], 'order': R['order'], 'stand': R['stand'], 'parts': parts}
        print(key, len(parts), 'phần')
    with open(os.path.join(ROOT, 'public/rig-data.js'), 'w') as f:
        f.write('/* Sinh bởi tools/build_rig.py từ tools/rig/*.json. Đừng sửa tay. */\nconst RIG_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')

if __name__ == '__main__':
    main()
