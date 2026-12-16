#!/usr/bin/env python3
"""Khung giữa cho Mặc Dạ (macda-engine.js). Mọi khung nhân vật cùng khổ 310x372, cùng điểm neo (pivot).
  python3 tools/build_macda_mids.py --pairs macda_pairs.json     (["a_cast_0>a_cast_1", ...] do window.__MACDALOG ghi)
Kết quả: sprites/macda/char/mid_*.webp + public/macda-mid.js (window.MACDAMID)."""
import os, sys, re, json, argparse, hashlib
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mid_lib import Sprite, make_mids, pose_distance
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def policy(d):
    if d < 0.20: return None
    if d < 0.50: return [(0.5,)]
    return [(0.34, 0.67), (0.5,)]

def over(rgba, bg=(52, 64, 90)):
    r = rgba.astype(np.float32); a = r[..., 3:4] / 255
    return (r[..., :3] * a + np.array(bg, np.float32) * (1 - a)).astype(np.uint8)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--pairs', required=True); ap.add_argument('--qa-dir', default=''); ap.add_argument('--min-score', type=float, default=.5)
    a = ap.parse_args()
    man = json.loads(re.search(r'window\.BATTLE_MANIFEST=(\{.*\});?', open(os.path.join(ROOT, 'public/macda-manifest.js'), encoding='utf8').read(), re.S).group(1))
    pv = man['char']['pivot']; fr = man['char']['frames']; W, H = man['char']['size']
    def load(n):
        return Sprite(np.array(Image.open(os.path.join(ROOT, f'sprites/macda/char/{n}.webp')).convert('RGBA')), pv[0], pv[1])
    out = {}; rows = []; seen = set()
    for k in json.load(open(a.pairs)):
        ka, kb = k.split('>')
        if (kb, ka) in seen or ka not in fr or kb not in fr: continue
        seen.add((ka, kb)); A, B = load(ka), load(kb)
        d = pose_distance(A, B); pol = policy(d)
        if pol is None: print(k, 'gần nhau', round(d, 2)); continue
        done = None
        for ts in pol:
            res = make_mids(A, B, ts); sc = min(r[1] for r in res)
            if sc >= a.min_score and all(r[0] is not None for r in res): done = (ts, res, sc); break
            last = (ts, res, sc)
        if not done: print(k, 'loại', round(last[2], 2)); rows.append((k + ' LOẠI', A, [r[0] for r in last[1]], B)); continue
        ts, res, sc = done; lst = []
        for t, r in zip(ts, res):
            sp = r[0]; can = np.zeros((H, W, 4), np.uint8)
            x0, y0 = int(round(pv[0] - sp.ax)), int(round(pv[1] - sp.ay))
            xs, ys = max(0, -x0), max(0, -y0); xe, ye = min(W, x0 + sp.w), min(H, y0 + sp.h)
            can[max(0, y0):ye, max(0, x0):xe] = sp.rgba[ys:ys + (ye - max(0, y0)), xs:xs + (xe - max(0, x0))]
            n = 'mid_' + hashlib.md5(f'{k}|{t}'.encode()).hexdigest()[:10]
            Image.fromarray(can).save(os.path.join(ROOT, f'sprites/macda/char/{n}.webp'), 'WEBP', quality=88, alpha_quality=100, method=6)
            ha, hb = fr[ka]['hand'], fr[kb]['hand']
            lst.append({'n': n, 'hand': [round(ha[0] + (hb[0] - ha[0]) * t, 1), round(ha[1] + (hb[1] - ha[1]) * t, 1)]})
        out[k] = lst; rows.append((k, A, [r[0] for r in res], B)); print(k, 'ok', len(lst), round(sc, 2), flush=True)
    open(os.path.join(ROOT, 'public/macda-mid.js'), 'w', encoding='utf8').write('/* Khung giữa RIFE cho Mặc Dạ (tools/build_macda_mids.py). Đừng sửa tay. */\nwindow.MACDAMID=' + json.dumps(out, separators=(',', ':')) + ';\n')
    if a.qa_dir and rows:
        import cv2; os.makedirs(a.qa_dir, exist_ok=True); rr = []
        for tag, A, mids, B in rows:
            imgs = [over(A.rgba)] + [over(m.rgba) for m in mids if m is not None] + [over(B.rgba)]
            Hh = max(i.shape[0] for i in imgs); Ww = sum(i.shape[1] for i in imgs) + 8 * len(imgs)
            row = np.full((Hh + 16, Ww, 3), (52, 64, 90), np.uint8); xx = 4
            for im in imgs: row[16:16 + im.shape[0], xx:xx + im.shape[1]] = im; xx += im.shape[1] + 8
            cv2.putText(row, tag, (4, 12), cv2.FONT_HERSHEY_SIMPLEX, .4, (255, 255, 255), 1); rr.append(row)
        for g in range(0, len(rr), 12):
            sub = rr[g:g + 12]; Wm = max(r.shape[1] for r in sub)
            Image.fromarray(np.vstack([np.pad(r, ((0, 0), (0, Wm - r.shape[1]), (0, 0)), constant_values=52) for r in sub])).save(os.path.join(a.qa_dir, f'macda_{g // 12:02d}.png'))
if __name__ == '__main__': main()
