"""Hurri Kaine – khung giữa RIFE cho bộ chiêu v2 (24 fps -> 48 fps).

    bash tools/setup-rife.sh             # một lần
    python3 tools/build_hurri_v2.py      # trước, nếu đổi ảnh gốc
    python3 tools/build_hurri_mids.py [--qa-dir qa/]

Mỗi cặp khung liền nhau (NN -> NN+1) của lớp thân và lớp hiệu ứng được nội suy ở
t = 0.5. Các khung trong một chiêu dùng chung toạ độ ô nên không cần căn lại:
lớp thân neo ở mốc đứng (208, 351), lớp hiệu ứng neo ở tâm ô (256, 256).
Khung giữa chỉ được giữ khi điểm chấm của mid_lib đạt ngưỡng (thân 0.8, hiệu ứng
0.5 và không được mờ/trong hơn hai khung bên cạnh). Cặp bị loại thì game giữ
nguyên khung trước, không hoà mờ, để hiệu ứng luôn đậm như ảnh gốc.
Ra: sprites/hurri-kaine/{pose,fx}/<chiêu>NNm.webp và khóa poseMid/fxMid trong
public/hurri-data.js.
"""
import argparse, hashlib, json, os, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mid_lib import Sprite, make_mids, pose_distance  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPR = os.path.join(ROOT, 'sprites', 'hurri-kaine')
DATA = os.path.join(ROOT, 'public', 'hurri-data.js')
MIN_SCORE = {'pose': 0.8, 'fx': 0.5}   # thân dưới 0.8 có bóng ma ở cánh tay (đã xem ảnh QA)
SAME = 0.04          # hai khung gần như trùng nhau: không cần khung giữa


def load():
    src = open(DATA, encoding='utf8').read()
    return json.loads(src[src.index('{'):src.rindex('}') + 1])


def sprite(layer, key, i, entry, anchor):
    ox, oy = entry[0], entry[1]
    rgba = np.array(Image.open(os.path.join(SPR, layer, f'{key}{i + 1:02d}.webp')).convert('RGBA'))
    return Sprite(rgba, anchor[0] - ox, anchor[1] - oy)


def save(rgba, path):
    Image.fromarray(rgba).save(path, 'WEBP', lossless=True, quality=100, method=6, exact=True)


def keeps_glow(A, B, mid):
    """Effect in-betweens must not wash out: RIFE tends to soften a glowing core
    into a see-through haze. Keep one only if it holds as much light (alpha sum)
    and as much solid core (alpha > 0.9) as its two neighbours."""
    def stats(s):
        al = s.rgba[..., 3] / 255.0
        return al.sum(), (al > .9).sum()
    (a0, a1), (b0, b1), (m0, m1) = stats(A), stats(B), stats(mid)
    return m0 >= .93 * (a0 + b0) / 2 and m1 >= .85 * max(1, (a1 + b1) / 2)
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:10]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--qa-dir')
    ap.add_argument('--only', help='chỉ chạy các chiêu này, ví dụ dt1,lk')
    args = ap.parse_args()
    data = load()
    keys = args.only.split(',') if args.only else list(data['moves'])
    if args.qa_dir:
        os.makedirs(args.qa_dir, exist_ok=True)
    for key in keys:
        move = data['moves'][key]
        for layer, anchor in (('pose', data['foot']), ('fx', (256, 256))):
            entries = move[layer]
            mids = []
            for i in range(len(entries) - 1):
                a, b = entries[i], entries[i + 1]
                path = os.path.join(SPR, layer, f'{key}{i + 1:02d}m.webp')
                os.path.exists(path) and os.remove(path)
                if not a or not b:
                    mids.append(None)
                    continue
                A, B = sprite(layer, key, i, a, anchor), sprite(layer, key, i + 1, b, anchor)
                if pose_distance(A, B) < SAME:
                    mids.append(None)
                    continue
                mid, sc, metrics = make_mids(A, B)[0]
                ok = mid is not None and sc >= MIN_SCORE[layer] and (layer == 'pose' or keeps_glow(A, B, mid))
                print(f'{key} {layer} {i + 1:02d}>{i + 2:02d} score={sc:.2f} {metrics} {"" if ok else "LOẠI"}')
                if args.qa_dir and mid is not None:
                    hh = max(A.h, B.h, mid.h)
                    qa = Image.new('RGBA', (A.w + mid.w + B.w + 20, hh), (40, 40, 50, 255))
                    for x, s in ((0, A), (A.w + 10, mid), (A.w + mid.w + 20, B)):
                        qa.alpha_composite(Image.fromarray(s.rgba), (x, 0))
                    qa.save(os.path.join(args.qa_dir, f'hk-{key}-{layer}-{i + 1:02d}{"" if ok else "-LOAI"}.png'))
                if not ok:
                    mids.append(None)
                    continue
                v = save(mid.rgba, path)
                ox, oy = anchor[0] - mid.ax, anchor[1] - mid.ay
                mids.append([round(ox, 2), round(oy, 2), mid.w, mid.h, v])
            move[layer + 'Mid'] = mids
    with open(DATA, 'w', encoding='utf8') as f:
        f.write('const HK_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
    for key in keys:
        m = data['moves'][key]
        print(key, 'pose mids', sum(x is not None for x in m['poseMid']), '/', len(m['poseMid']),
              'fx mids', sum(x is not None for x in m['fxMid']), '/', len(m['fxMid']))


if __name__ == '__main__':
    main()
