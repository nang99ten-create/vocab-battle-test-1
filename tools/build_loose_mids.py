#!/usr/bin/env python3
"""Sinh khung giữa (RIFE) cho các nhân vật dùng ảnh tư thế rời (Luffy, Duy, Lux, Yeti, Selina, bộ phát cũ...).

  python3 tools/build_loose_mids.py --pairs pairs_loose.json [--only /sprites/luffy/] [--qa-dir DIR]

pairs_loose.json: {"<ảnhA>><ảnhB>": {"a":{s,w,h,ax,gy?,k?,u?}, "b":{...}}}  – do window.__MIDLOG ghi lại khi chạy game
(thêm ?midlog=1 vào URL, hoặc tools/collect-pairs.js). Kết quả: public/middata.js + sprites/<nv>/mid/*.webp
"""
import os, sys, re, json, argparse, hashlib
import numpy as np
import cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mid_lib import Sprite, make_mids, pose_distance

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def policy(dist):
    if dist < 0.20: return None
    if dist < 0.50: return [(0.5,)]
    return [(0.34, 0.67), (0.5,)]


def load_pose(d):
    """-> (Sprite ở mật độ gốc, mật độ px/đơn vị) hoặc None"""
    path = os.path.join(ROOT, d['s'].lstrip('/'))
    if not os.path.exists(path): return None
    im = np.array(Image.open(path).convert('RGBA'))
    h, w = im.shape[:2]
    sx, sy = w / d['w'], h / d['h']
    if abs(sx - sy) / sx > 0.03: return None
    gy = d.get('gy', d['h'])
    return Sprite(im, d['ax'] * sx, gy * sy), sx


def resample(sp, dens, to):
    if abs(dens - to) / to < 0.01: return sp
    f = to / dens
    rgba = cv2.resize(sp.rgba, None, fx=f, fy=f, interpolation=cv2.INTER_CUBIC if f > 1 else cv2.INTER_AREA)
    # RGBA premult-safe: cắt viền do nội suy
    return Sprite(rgba, sp.ax * f, sp.ay * f)


def over(rgba, bg=(52, 64, 90)):
    r = rgba.astype(np.float32); a = r[..., 3:4] / 255
    return (r[..., :3] * a + np.array(bg, np.float32) * (1 - a)).astype(np.uint8)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--pairs', required=True)
    ap.add_argument('--only', default='')
    ap.add_argument('--qa-dir', default='')
    ap.add_argument('--min-score', type=float, default=0.5)
    ap.add_argument('--max-side', type=int, default=640, help='thu nhỏ khi tính RIFE nếu ảnh quá lớn (chỉ để tăng tốc)')
    a = ap.parse_args()
    raw = json.load(open(a.pairs))
    seen = set(); items = []
    for k, v in raw.items():
        ka, kb = v['a']['s'], v['b']['s']
        if a.only and not (ka.startswith(a.only) and kb.startswith(a.only)): continue
        if (kb, ka) in seen: continue
        seen.add((ka, kb)); items.append((ka, kb, v))
    path = os.path.join(ROOT, 'public/middata.js')
    data = {}
    if os.path.exists(path):
        t = open(path, encoding='utf8').read(); m = re.search(r'window\.MIDDATA=(\{.*\});', t, re.S)
        if m: data = json.loads(m.group(1))
    rows = []; report = []
    for n, (ka, kb, v) in enumerate(items):
        A, B = v['a'], v['b']; tag = f'{ka}>{kb}'
        if f'{ka}>{kb}' in data or f'{kb}>{ka}' in data: continue
        if A.get('k') != B.get('k') or A.get('u') != B.get('u'):
            report.append((tag, 'khác tỉ lệ k/u, bỏ')); continue
        la, lb = load_pose(A), load_pose(B)
        if not la or not lb: report.append((tag, 'không đọc được ảnh/đơn vị, bỏ')); continue
        (SA, da), (SB, db) = la, lb
        D = max(da, db)
        SA, SB = resample(SA, da, D), resample(SB, db, D)
        # giảm kích thước chỉ để chạy nhanh nếu quá lớn
        big = max(SA.w, SA.h, SB.w, SB.h); scale = min(1.0, a.max_side / big)
        dist = pose_distance(SA, SB); pol = policy(dist)
        if pol is None: report.append((tag, round(dist, 2), 'gần nhau, bỏ')); continue
        done = None
        for ts in pol:
            res = make_mids(SA, SB, ts, scale=scale)
            sc = min(r[1] for r in res)
            if sc >= a.min_score and all(r[0] is not None for r in res): done = (ts, res, sc); break
            last = (ts, res, sc)
        if not done:
            report.append((tag, round(dist, 2), f'loại (điểm {last[2]:.2f})'))
            if a.qa_dir: rows.append((tag + ' LOẠI', SA, [r[0] for r in last[1]], SB))
            print(report[-1], flush=True); continue
        ts, res, sc = done
        folder = ka.split('/')[2]
        os.makedirs(os.path.join(ROOT, 'sprites', folder, 'mid'), exist_ok=True)
        lst = []
        for j, r in enumerate(res):
            sp = r[0]
            name = hashlib.md5(f'{tag}|{j}'.encode()).hexdigest()[:10]
            rel = f'sprites/{folder}/mid/{name}.webp'
            Image.fromarray(sp.rgba).save(os.path.join(ROOT, rel), 'WEBP', quality=88, alpha_quality=100, method=6)
            ver = hashlib.md5(open(os.path.join(ROOT, rel), 'rb').read()).hexdigest()[:8]
            u = f'/{rel}?v={ver}'
            d = {'s': u, 'src': u, 'w': round(sp.w / D, 2), 'h': round(sp.h / D, 2), 'ax': round(sp.ax / D, 2), 'gy': round(sp.ay / D, 2)}
            for kk in ('k', 'u'):
                if A.get(kk) is not None: d[kk] = A[kk]
            lst.append(d)
        data[f'{ka}>{kb}'] = lst
        report.append((tag, round(dist, 2), f'ok {len(res)} khung, điểm {sc:.2f}'))
        rows.append((tag, SA, [r[0] for r in res], SB))
        print(report[-1], flush=True)
        if n % 10 == 0:
            open(path, 'w', encoding='utf8').write('/* Khung giữa sinh bằng RIFE (tools/build_loose_mids.py). Đừng sửa tay. */\nwindow.MIDDATA=' + json.dumps(data, separators=(',', ':')) + ';\n')
    open(path, 'w', encoding='utf8').write('/* Khung giữa sinh bằng RIFE (tools/build_loose_mids.py). Đừng sửa tay. */\nwindow.MIDDATA=' + json.dumps(data, separators=(',', ':')) + ';\n')
    print('wrote', path, len(data), 'cặp')
    if a.qa_dir and rows:
        os.makedirs(a.qa_dir, exist_ok=True)
        for g in range(0, len(rows), 14):
            imgs_rows = []
            for tag, SA, mids, SB in rows[g:g + 14]:
                imgs = [over(SA.rgba)] + [over(m.rgba) for m in mids if m is not None] + [over(SB.rgba)]
                imgs = [cv2.resize(i, None, fx=min(1, 260 / max(i.shape[:2])), fy=min(1, 260 / max(i.shape[:2]))) for i in imgs]
                Hh = max(i.shape[0] for i in imgs); Ww = sum(i.shape[1] for i in imgs) + 8 * len(imgs)
                row = np.full((Hh + 16, Ww, 3), (52, 64, 90), np.uint8); xx = 4
                for im in imgs: row[16:16 + im.shape[0], xx:xx + im.shape[1]] = im; xx += im.shape[1] + 8
                cv2.putText(row, tag[-90:], (4, 12), cv2.FONT_HERSHEY_SIMPLEX, .4, (255, 255, 255), 1)
                imgs_rows.append(row)
            W = max(r.shape[1] for r in imgs_rows)
            sheet = np.vstack([np.pad(r, ((0, 0), (0, W - r.shape[1]), (0, 0)), constant_values=52) for r in imgs_rows])
            Image.fromarray(sheet).save(os.path.join(a.qa_dir, f'loose_{g // 14:02d}.png'))
    json.dump(report, open(os.path.join(os.path.dirname(a.pairs), 'loose_report.json'), 'w'), ensure_ascii=False)


if __name__ == '__main__':
    main()
