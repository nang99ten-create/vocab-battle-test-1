#!/usr/bin/env python3
"""Sinh khung giữa (RIFE) cho các bảng sprite SX (SXP trong public/index.html).

  python3 tools/build_sx_mids.py --pairs pairs.json [--only e1H,e1F] [--qa-dir DIR]

pairs.json: danh sách "bảng:a>b" mà game thực sự chuyển (ghi bằng window.__SXLOG, xem tools/README-ANIM.md).
Kết quả:
  sprites/<thư mục>/mid_<bảng>.webp   atlas các khung giữa
  public/sxmid.js                     window.SXMID = {bảng:{src, f:{"a>b":[[x,y,w,h,ax,ay,H],...]}}}
"""
import os, sys, re, json, argparse, time
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import mid_lib
from mid_lib import Sprite, make_mids, pose_distance

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def load_sxp():
    s = open(os.path.join(ROOT, 'public/index.html'), encoding='utf8').read()
    m = re.search(r'^const SXP=(\{.*\});\s*$', s, re.M)
    return json.loads(m.group(1))


def policy(dist):
    if dist < 0.20: return None            # hai khung đã gần nhau
    if dist < 0.50: return [(0.5,)]
    return [(0.34, 0.67), (0.5,)]          # ưu tiên 2 khung giữa; nếu hỏng thì thử 1


def pack(frames, maxw=2048, pad=2):
    """frames: list[Sprite] -> (atlas RGBA, rects[(x,y)])."""
    x = y = rowh = 0; pos = []
    for f in frames:
        if x + f.w + pad > maxw: x = 0; y += rowh + pad; rowh = 0
        pos.append((x, y)); x += f.w + pad; rowh = max(rowh, f.h)
    H = y + rowh
    atlas = np.zeros((H, maxw, 4), np.uint8)
    for f, (px, py) in zip(frames, pos): atlas[py:py + f.h, px:px + f.w] = f.rgba
    return atlas, pos


def over(rgba, bg=(52, 64, 90)):
    r = rgba.astype(np.float32); a = r[..., 3:4] / 255
    return (r[..., :3] * a + np.array(bg, np.float32) * (1 - a)).astype(np.uint8)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--pairs', required=True)
    ap.add_argument('--only', default='')
    ap.add_argument('--qa-dir', default='')
    ap.add_argument('--min-score', type=float, default=0.5)
    a = ap.parse_args()
    SXP = load_sxp()
    raw = json.load(open(a.pairs))
    want = {}
    for k in raw:
        sh, ab = k.split(':', 1); x, y = ab.split('>')
        want.setdefault(sh, {})
        key = (x, y) if (y, x) not in want[sh] else (y, x)
        want[sh][key] = 1
    only = set(filter(None, a.only.split(',')))
    out = {}; report = []
    for sh, pairs in want.items():
        if only and sh not in only: continue
        if sh not in SXP: continue
        src = SXP[sh]['src'].split('?')[0]
        sheet = np.array(Image.open(os.path.join(ROOT, src.lstrip('/'))).convert('RGBA'))
        F = SXP[sh]['f']
        def sp(k):
            x, y, w, h, ax, ay, H = F[k]; return Sprite(sheet[y:y + h, x:x + w].copy(), ax, ay)
        atlas_frames = []; entries = {}; qa_rows = []
        for (ka, kb) in pairs:
            if ka not in F or kb not in F or F[ka][6] != F[kb][6]: continue
            A, B = sp(ka), sp(kb)
            dist = pose_distance(A, B); pol = policy(dist)
            tag = f'{sh}:{ka}>{kb}'
            if pol is None: report.append((tag, round(dist, 2), 'gần nhau, bỏ')); continue
            done = None
            for ts in pol:
                res = make_mids(A, B, ts)
                sc = min(r[1] for r in res)
                if sc >= a.min_score and all(r[0] is not None for r in res):
                    done = (ts, res, sc); break
                last = (ts, res, sc)
            if not done:
                report.append((tag, round(dist, 2), f'loại (điểm {last[2]:.2f})'));
                if a.qa_dir: qa_rows.append((tag + ' LOẠI', A, [r[0] for r in last[1]], B))
                continue
            ts, res, sc = done
            lst = []
            for r in res:
                atlas_frames.append(r[0]); lst.append(len(atlas_frames) - 1)
            entries[f'{ka}>{kb}'] = (lst, F[ka][6])
            report.append((tag, round(dist, 2), f'ok {len(res)} khung, điểm {sc:.2f}'))
            qa_rows.append((tag, A, [r[0] for r in res], B))
            print(report[-1], flush=True)
        if not atlas_frames: continue
        atlas, pos = pack(atlas_frames)
        dst = f'sprites/{src.split("/")[2]}/mid_{sh.lower()}.webp'
        Image.fromarray(atlas).save(os.path.join(ROOT, dst), 'WEBP', quality=86, alpha_quality=100, method=6)
        v = __import__('hashlib').md5(open(os.path.join(ROOT, dst), 'rb').read()).hexdigest()[:8]
        f = {}
        for k, (lst, H) in entries.items():
            f[k] = [[pos[i][0], pos[i][1], atlas_frames[i].w, atlas_frames[i].h,
                     round(atlas_frames[i].ax, 1), round(atlas_frames[i].ay, 1), H] for i in lst]
        out[sh] = {'src': f'/{dst}?v={v}', 'f': f}
        if a.qa_dir and qa_rows:
            os.makedirs(a.qa_dir, exist_ok=True)
            rows = []
            for tag, A, mids, B in qa_rows:
                imgs = [over(A.rgba)] + [over(m.rgba) for m in mids if m is not None] + [over(B.rgba)]
                Hh = max(i.shape[0] for i in imgs); Ww = sum(i.shape[1] for i in imgs) + 8 * len(imgs)
                row = np.full((Hh + 16, Ww, 3), (52, 64, 90), np.uint8); xx = 4
                for im in imgs: row[16:16 + im.shape[0], xx:xx + im.shape[1]] = im; xx += im.shape[1] + 8
                import cv2; cv2.putText(row, tag, (4, 12), cv2.FONT_HERSHEY_SIMPLEX, .4, (255, 255, 255), 1)
                rows.append(row)
            W = max(r.shape[1] for r in rows)
            sheetimg = np.vstack([np.pad(r, ((0, 0), (0, W - r.shape[1]), (0, 0)), constant_values=52) for r in rows])
            Image.fromarray(sheetimg).save(os.path.join(a.qa_dir, f'qa_{sh}.png'))
    path = os.path.join(ROOT, 'public/sxmid.js')
    old = {}
    if os.path.exists(path):
        t = open(path, encoding='utf8').read()
        m = re.search(r'window\.SXMID=(\{.*\});', t, re.S)
        if m: old = json.loads(m.group(1))
    old.update(out)
    open(path, 'w', encoding='utf8').write('/* Khung giữa sinh bằng RIFE (tools/build_sx_mids.py). Đừng sửa tay. */\nwindow.SXMID=' + json.dumps(old, separators=(',', ':')) + ';\n')
    print('wrote', path, {k: len(v['f']) for k, v in old.items()})
    json.dump(report, open(os.path.join(os.path.dirname(a.pairs), 'sx_report.json'), 'w'), ensure_ascii=False, indent=0)


if __name__ == '__main__':
    main()
