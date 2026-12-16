#!/usr/bin/env python3
"""Kiểm lại khung giữa đã sinh: loại những khung xuất hiện mảng ĐEN mới (lỗi RIFE hay gặp ở vùng tối) so với hai khung gốc.
  python3 tools/audit_mids.py [--fix]      (--fix: xoá cặp hỏng khỏi public/middata.js, sxmid.js, macda-mid.js)"""
import os, re, json, sys, argparse
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def dark_frac(rgba):
    a = rgba[..., 3] > 200
    if a.sum() < 40: return 0.0
    L = rgba[..., :3].astype(np.float32).mean(axis=2)
    return float((L[a] < 28).sum()) / float(a.sum())
def bad(mids, srcs, k=1.35, add=0.015):
    ref = max(dark_frac(s) for s in srcs)
    return [dark_frac(m) > ref * k + add for m in mids], ref, [round(dark_frac(m), 3) for m in mids]
def img(p): return np.array(Image.open(os.path.join(ROOT, p.split('?')[0].lstrip('/'))).convert('RGBA'))
def load_js(path, var):
    t = open(os.path.join(ROOT, path), encoding='utf8').read()
    return json.loads(re.search(r'window\.' + var + r'=(\{.*\});', t, re.S).group(1)), t
def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--fix', action='store_true'); a = ap.parse_args()
    removed = {'loose': [], 'sx': [], 'macda': []}
    # --- ảnh rời
    d, t = load_js('public/middata.js', 'MIDDATA')
    for k in list(d):
        ka, kb = k.split('>'); res, ref, fr = bad([img(f['s']) for f in d[k]], [img(ka), img(kb)])
        if any(res): removed['loose'].append((k, ref, fr)); del d[k]
    if a.fix: open(os.path.join(ROOT, 'public/middata.js'), 'w', encoding='utf8').write('/* Khung giữa sinh bằng RIFE (tools/build_loose_mids.py). Đừng sửa tay. */\nwindow.MIDDATA=' + json.dumps(d, separators=(',', ':')) + ';\n')
    # --- SX
    S, _ = load_js('public/sxmid.js', 'SXMID')
    t = open(os.path.join(ROOT, 'public/index.html'), encoding='utf8').read()
    SXP = json.loads(re.search(r'^const SXP=(\{.*\});\s*$', t, re.M).group(1))
    for sh, M in S.items():
        at = img(M['src']); sheet = img(SXP[sh]['src'])
        for k in list(M['f']):
            ka, kb = k.split('>'); crop = lambda im, r: im[r[1]:r[1] + r[3], r[0]:r[0] + r[2]]
            res, ref, fr = bad([crop(at, r) for r in M['f'][k]], [crop(sheet, SXP[sh]['f'][ka]), crop(sheet, SXP[sh]['f'][kb])])
            if any(res): removed['sx'].append((sh + ':' + k, ref, fr)); del M['f'][k]
    if a.fix: open(os.path.join(ROOT, 'public/sxmid.js'), 'w', encoding='utf8').write('/* Khung giữa sinh bằng RIFE (tools/build_sx_mids.py). Đừng sửa tay. */\nwindow.SXMID=' + json.dumps(S, separators=(',', ':')) + ';\n')
    # --- Mặc Dạ
    Mm, _ = load_js('public/macda-mid.js', 'MACDAMID')
    for k in list(Mm):
        ka, kb = k.split('>'); res, ref, fr = bad([img(f'sprites/macda/char/{m["n"]}.webp') for m in Mm[k]], [img(f'sprites/macda/char/{ka}.webp'), img(f'sprites/macda/char/{kb}.webp')])
        if any(res): removed['macda'].append((k, ref, fr)); del Mm[k]
    if a.fix: open(os.path.join(ROOT, 'public/macda-mid.js'), 'w', encoding='utf8').write('/* Khung giữa RIFE cho Mặc Dạ (tools/build_macda_mids.py). Đừng sửa tay. */\nwindow.MACDAMID=' + json.dumps(Mm, separators=(',', ':')) + ';\n')
    for g, l in removed.items():
        print(g, 'loại', len(l))
        for x in l: print('  ', x)
if __name__ == "__main__": main()
