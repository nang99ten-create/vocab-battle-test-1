"""Vexor – Rạp rối mực (gói vexor.zip: mo_ta_chieu.md, frames.json, ảnh PNG rời).

    python3 tools/build_vexor.py --src <thư mục vexor đã giải nén>

Ra: sprites/vexor/<nhóm>/NN[s|t].webp, sprites/vexor/loop/{idle,portrait}.webp và public/vexor-data.js.
(s = lớp sau lưng đối thủ, t = lớp trước; nhóm không chia lớp thì không có đuôi.)

Ảnh được cắt sát phần có hình và thu nhỏ theo đúng cỡ lớn nhất sẽ hiện trong game, KHÔNG vẽ thêm gì.
Chỉ làm sạch: bỏ hạt mờ li ti của nền, xóa quầng trắng của nền cũ còn sót quanh người, khoét nền trắng trong lỗ kim.
Trong vexor-data.js:
  g[nhóm][khung] = [[w, h, ox, oy, mã], ...]  (px ảnh đã lưu; ox, oy = góc cắt trừ điểm neo, cũng theo px đã lưu)
  k[nhóm] = px đã lưu trên mỗi px ảnh gốc
  t[chiêu][khung] = {nhóm: [khung trong nhóm, x, y, sx, sy, góc]} – lịch ghép mẫu trên sân 960 x 540
"""
import argparse, hashlib, json, os, shutil
from concurrent.futures import ProcessPoolExecutor
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'sprites', 'vexor')
DATA = os.path.join(ROOT, 'public', 'vexor-data.js')
PAD = 3
# nhóm -> px lưu trên mỗi px gốc (cỡ hiện lớn nhất trên màn hình máy tính, tính cả phần phóng to trong game)
SCALE = {
    'v1': 1, 'v2': 1, 'v3': 1, 'v4': 1, 'an': .8, 'ast': .8, 'ab': .6, 'br': 1, 'bk': .6, 'ct': 1,
    'cf': .62, 'cw': .8, 'cu': .7, 'cp': 1, 'cd': .6, 'cb': .72, 'bg': 1, 'arch': 1, 'aud': 1,
    'mo': .76, 'dong': .76, 'he': .76, 'lit': 1, 'spot': .8,
    'down': .72, 'pluck': .72, 'grip': .72, 'out': .72,
    'tie': .75, 'swing': .75, 'pull': .75, 'cut': .75, 'double': .95,
    'trap': .5, 'pool': .6, 'flat': .8, 'drop': .55, 'face': .85,
}
BODY = {'v1', 'v2', 'v3', 'v4'}
JOINTS = ['co_tay_trai', 'khuyu_trai', 'goi_trai', 'vai_trai', 'goi_phai', 'vai_phai', 'khuyu_phai', 'co_tay_phai']


def clean(a, group):
    """a: RGBA uint8. Bỏ hạt nền rất mờ, xóa quầng trắng xám còn sót quanh thân."""
    al = a[..., 3]
    if group not in ('bg', 'arch', 'face', 'spot'):
        # hạt nền: điểm mờ < 14 đứng xa mọi phần rõ nét
        solid = cv2.dilate((al > 60).astype(np.uint8), np.ones((15, 15), np.uint8))
        a[(al < 14) & (solid == 0)] = 0
    if group in BODY:
        # quầng trắng xám còn sót của nền cũ: nhạt, gần như không màu, nối liền với vùng trong suốt bên ngoài
        rgb = a[..., :3].astype(np.int16)
        mx, mn = rgb.max(2), rgb.min(2)
        free = al < 24
        pale = (mn > 105) & (mx - mn < 17) & (al < 254)
        n, lab = cv2.connectedComponents((pale | free).astype(np.uint8), connectivity=4)
        seeds = np.unique(lab[free])
        halo = np.isin(lab, seeds[seeds > 0]) & ~free
        a[halo, 3] = 0
        # viền còn lại sát quầng: làm mềm để không lởm chởm
        soft = cv2.GaussianBlur(a[..., 3], (3, 3), 0)
        rim = (cv2.dilate(halo.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~halo
        a[rim, 3] = np.minimum(a[rim, 3], soft[rim])
    if group == 'cp':
        white = ((a[..., :3].min(2) > 222) & (al > 200)).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(white)
        for i in range(1, n):
            if st[i, cv2.CC_STAT_AREA] > 260:
                hole = cv2.dilate((lab == i).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
                a[hole] = 0
    return a


def job(args):
    src, dst, group, neo, k, crop_to = args
    a = clean(np.array(Image.open(src).convert('RGBA')), group)
    ys, xs = np.where(a[..., 3] > 4)
    if not len(xs):
        return None
    x0, y0 = max(0, xs.min() - PAD), max(0, ys.min() - PAD)
    x1, y1 = min(a.shape[1], xs.max() + 1 + PAD), min(a.shape[0], ys.max() + 1 + PAD)
    im = Image.fromarray(a[y0:y1, x0:x1])
    if k != 1:
        im = im.convert('RGBa').resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS).convert('RGBA')
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if a[..., 3].min() > 250:
        im = im.convert('RGB')
    im.save(dst, 'WEBP', quality=84 if group not in BODY else 89, alpha_quality=88, method=5)
    v = hashlib.sha1(open(dst, 'rb').read()).hexdigest()[:8]
    return [im.width, im.height, round(float((x0 - neo[0]) * k), 1), round(float((y0 - neo[1]) * k), 1), v]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    src = ap.parse_args().src
    d = json.load(open(os.path.join(src, 'frames.json'), encoding='utf8'))
    shutil.rmtree(OUT, ignore_errors=True)
    jobs, where = [], []
    for g, k in SCALE.items():
        for f in d['nhom'][g]['khung']:
            two = len(f['tep']) == 2
            for i, t in enumerate(sorted(f['tep'], key=lambda t: t['z'])):
                name = f"{f['so']:02d}" + (('s', 't')[i] if two else '')
                jobs.append((os.path.join(src, t['ten']), os.path.join(OUT, g, name + '.webp'), g, f['neo_px'], k, None))
                where.append((g, f['so'] - 1))
    with ProcessPoolExecutor() as ex:
        res = list(ex.map(job, jobs, chunksize=4))
    groups = {g: [[] for _ in d['nhom'][g]['khung']] for g in SCALE}
    for (g, i), r in zip(where, res):
        groups[g][i].append(r or 0)

    # lịch ghép mẫu (bỏ hình nộm và nhóm kéo cận tùy chọn)
    time = {}
    for key, name in (('dt1', 'danh_thuong_1'), ('dt2', 'danh_thuong_2'), ('lk', 'lien_kich'), ('kl', 'ket_lieu')):
        rows = []
        for f in d['chieu'][name]['khung']:
            row = {}
            for l in f['lop']:
                if l['nhom'] in ('mold', 'sc'):
                    continue
                row[l['nhom']] = [l['so'], round(l['dat_px'][0]), round(l['dat_px'][1]), round(l['scale_xy'][0], 4), round(l['scale_xy'][1], 4), round(l['goc_do'], 1)]
            rows.append(row)
        time[key] = rows

    # khớp buộc dây của từng khung: {khớp: [x - trục giữa, y]} theo px đã lưu
    joints = {}
    for g in ('tie', 'swing', 'pull', 'cut'):
        k = SCALE[g]
        joints[g] = [{JOINTS.index(c['khop']): [round((c['toa_do'][0] - 576) * k), round(c['toa_do'][1] * k)] for c in f.get('cuc_ao', []) if c['khop'] in JOINTS}
                     for f in d['nhom'][g]['khung']]

    os.makedirs(os.path.join(OUT, 'loop'), exist_ok=True)
    guard = np.array(Image.open(os.path.join(src, 'dung_cho.png')).convert('RGBA'))
    guard = clean(guard, 'idle')
    neo = d['nhom']['idle']['khung'][0]['neo_px']
    ys, xs = np.where(guard[..., 3] > 4)
    x0, y0, x1, y1 = xs.min() - 4, ys.min() - 4, xs.max() + 5, ys.max() + 5
    body = Image.fromarray(guard[y0:y1, x0:x1]).convert('RGBa')

    def loop(name, h):
        k = h / body.height
        im = body.resize((round(body.width * k), h), Image.LANCZOS).convert('RGBA')
        p = os.path.join(OUT, 'loop', name + '.webp')
        im.save(p, 'WEBP', quality=90, alpha_quality=92, method=6)
        v = hashlib.sha1(open(p, 'rb').read()).hexdigest()[:8]
        return [im.width, im.height, round(float((neo[0] - x0) * k), 1), round(float((neo[1] - y0) * k), 1), v]

    data = {'k': SCALE, 'g': groups, 't': time, 'j': joints, 'idle': loop('idle', 700), 'portrait': loop('portrait', 420)}
    with open(DATA, 'w', encoding='utf8') as f:
        f.write('const VX_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
    total = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(OUT) for f in fs)
    print(len(jobs), 'ảnh', round(total / 1e6, 1), 'MB; thiếu', sum(r is None for r in res), '; idle', data['idle'])
    for g in SCALE:
        s = sum(os.path.getsize(os.path.join(OUT, g, f)) for f in os.listdir(os.path.join(OUT, g)))
        px = sum(r[0] * r[1] * 4 for fr in groups[g] for r in fr if r)
        print(g, round(s / 1e6, 2), 'MB,', round(px / 1e6), 'MB giải nén')


if __name__ == '__main__':
    main()
