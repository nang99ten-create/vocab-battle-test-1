"""Levi Hydrosmind – khung giữa RIFE cho lớp động tác (nhân đôi số khung hình).

    bash tools/setup-rife.sh          # một lần
    python3 tools/build_levi_mids.py [--only dt1,lk] [--qa-dir qa/]

Với mỗi cặp khung liền nhau (NN -> NN+1) của từng chiêu, hai ô được căn trùng mốc
chân (224, 353) rồi RIFE sinh khung 50%. Khung giữa được chấm điểm (mid_lib.score);
chỉ cặp đạt --min-score mới được dùng. Cặp gần như giống nhau (không cần) và cặp đổi
tư thế quá lớn (--max-dist, RIFE làm mất tay hoặc quyển trục) thì giữ nguyên khung vẽ.
Ra: sprites/levi-hydrosmind/mid/<chiêu>NN.webp và public/levi-mid.js
    (LH_MID[chiêu][NN] = [ox, oy, w, h, v], độ lệch tính từ góc trên trái ô động tác).
Game chiếu khung giữa ở nửa sau mỗi nhịp; thiếu khung giữa thì chạy như cũ.
"""
import argparse, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from mid_lib import Sprite, make_mids, pose_distance  # noqa: E402
import build_levi as base  # noqa: E402

OUT = os.path.join(base.OUT, 'mid')
DATA = os.path.join(base.ROOT, 'public', 'levi-mid.js')
FX, FY = base.FOOT


def over(rgba, bg=(52, 64, 90)):
    im = Image.fromarray(rgba)
    canvas = Image.new('RGBA', im.size, bg + (255,))
    canvas.alpha_composite(im)
    return canvas.convert('RGB')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', default='')
    ap.add_argument('--min-score', type=float, default=0.75)
    ap.add_argument('--max-dist', type=float, default=0.35)  # đổi tư thế quá lớn: RIFE làm mất tay/trục
    ap.add_argument('--min-dist', type=float, default=0.06)
    ap.add_argument('--qa-dir', default='')
    args = ap.parse_args()
    only = set(filter(None, args.only.split(',')))
    os.makedirs(OUT, exist_ok=True)
    data = {}
    if os.path.exists(DATA) and only:
        data = json.loads(open(DATA, encoding='utf8').read().split('=', 1)[1].rstrip().rstrip(';'))
    if args.qa_dir:
        os.makedirs(args.qa_dir, exist_ok=True)

    for key, (folder, total) in base.MOVES.items():
        if only and key not in only:
            continue
        for name in os.listdir(OUT):
            if name.startswith(key) and name[len(key):len(key) + 2].isdigit():
                os.remove(os.path.join(OUT, name))
        cells = base.frames_of(os.path.join(base.RAW, folder, '01-Dong-tac'), 2)
        sprites = [Sprite(np.array(c), FX, FY) for c in cells]
        mids, kept = {}, 0
        for i in range(total - 1):
            a, b = sprites[i], sprites[i + 1]
            dist = pose_distance(a, b)
            if dist < args.min_dist or dist > args.max_dist:
                continue
            sp, sc, metrics = make_mids(a, b, (0.5,))[0]
            ok = sp is not None and sc >= args.min_score
            print(f'{key} {i + 1:02d}->{i + 2:02d} dist={dist:.2f} score={sc:.2f} {metrics}{"" if ok else "  LOẠI"}')
            if args.qa_dir and sp is not None:
                row = [over(a.rgba), over(sp.rgba), over(b.rgba)]
                sheet = Image.new('RGB', (sum(r.width for r in row), max(r.height for r in row)))
                x = 0
                for r in row:
                    sheet.paste(r, (x, 0))
                    x += r.width
                sheet.save(os.path.join(args.qa_dir, f'levi_{key}{i + 1:02d}{"_LOAI" if not ok else ""}.jpg'), quality=80)
            if not ok:
                continue
            ox, oy = int(round(FX - sp.ax)), int(round(FY - sp.ay))
            v = base.save(Image.fromarray(sp.rgba), os.path.join(OUT, f'{key}{i + 1:02d}.webp'))
            mids[i + 1] = [ox, oy, sp.w, sp.h, v]
            kept += 1
        data[key] = mids
        print(f'== {key}: {kept} khung giữa / {total - 1} cặp')

    with open(DATA, 'w', encoding='utf8') as f:
        f.write('const LH_MID = ' + json.dumps(data, separators=(',', ':')) + ';\n')


if __name__ == '__main__':
    main()
