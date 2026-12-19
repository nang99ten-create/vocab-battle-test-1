"""Levi Hydrosmind v2 – Thủy Quyển pháp sư (DT1 Thủy Tiên Trảm, DT2 Ấn Thủy Pháo,
LK Tam Quyển Triều Dâng, KL Vạn Hải Quy Quyển).

    python3 tools/build_levi.py --src <thư mục ảnh gốc> --frames <frames.json>

Ảnh gốc đặt tên theo mã: DT1-N1.png (6 tư thế, lưới 3x2), DT1-H01.png (3 khung hoặc 1 khung),
KL-N9.png (cận mắt), dung_cho.png (đứng chờ). Ảnh thô ~220 MB nên không đưa vào git.
Ra: sprites/levi-hydrosmind/{pose,fx,loop}/*.webp và public/levi-data.js (nhịp khung, mốc chân, điểm cầm trục).
Không sinh khung nội suy: game chiếu đúng các khung vẽ.
"""
import argparse, hashlib, json, os, shutil, sys
import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from levi_cut import bbox, clean, defringe, dehaze, split  # noqa: E402

ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'sprites', 'levi-hydrosmind')
DATA = os.path.join(ROOT, 'public', 'levi-data.js')
STAND = 490          # chiều cao dáng đứng trong bảng động tác (px)
MAX_FX = 1152         # cạnh dài nhất của hiệu ứng lớn (sân đấu rộng tối đa ~974 px)
FLOOR = {'DT1-H01': 95, 'DT1-H02': 45, 'LK-N3': 200}   # ảnh còn lớp sương mờ dày
HAZE = {'DT2-H01', 'DT2-H10', 'KL-H36'}                 # ảnh còn mảng trắng của nền cũ
CUTS = {'KL-H05': [420, 1030]}
KEYS = {'DT1': 'dt1', 'DT2': 'dt2', 'LK': 'lk', 'KL': 'kl'}
AIR = {'lk': {3, *range(16, 32)}}                       # khung lơ lửng: neo theo thân, không theo chân
# Điểm cầm quyển trục / tay ra chiêu, tọa độ trong bảng gốc.
HAND = {
    'dt1': [(193, 245), (654, 243), (1103, 250), (70, 697), (574, 681), (1103, 682), (165, 235), (752, 192), (1445, 187),
            (460, 678), (982, 705), (1457, 855), (465, 336), (950, 310), (1187, 203), (255, 703), (703, 748), (1212, 752)],
    'dt2': [(195, 245), (807, 147), (1325, 157), (335, 650), (843, 668), (1350, 665), (430, 130), (893, 140), (1430, 160),
            (415, 662), (947, 670), (1425, 660), (70, 145), (680, 185), (1295, 180), (285, 690), (688, 757), (1220, 757)],
    'lk': [(172, 252), (643, 130), (1130, 217), (115, 820), (780, 718), (1448, 555), (228, 18), (685, 33), (1475, 383),
           (291, 665), (790, 537), (1330, 890), (329, 375), (777, 390), (1168, 285), (224, 490), (693, 483), (1112, 590),
           (285, 160), (733, 170), (1080, 170), (442, 790), (822, 655), (1435, 775), (286, 175), (642, 93), (1218, 24),
           (363, 805), (942, 835), (1452, 830), (142, 205), (596, 231), (1084, 224), (90, 715), (665, 645), (1185, 750)],
    'kl': [(160, 240), (590, 330), (1392, 75), (350, 525), (835, 530), (1130, 650), (304, 80), (800, 97), (1365, 92),
           (425, 615), (965, 672), (1310, 610), (283, 125), (787, 130), (1280, 138), (440, 635), (935, 735), (1420, 690),
           (330, 170), (895, 75), (1380, 30), (410, 535), (720, 550), (1470, 555), (400, 430), (920, 205), (1460, 125),
           (455, 650), (703, 562), (1258, 525), (248, 25), (823, 372), (1305, 485), (298, 975), (890, 820), (1485, 735),
           (437, 200), (955, 207), (1230, 270), (135, 580), (788, 663), (1375, 660), (340, 125), (845, 125), (1350, 100),
           (325, 605), (828, 622), (1360, 785)],
}


def save(im, path, quality=88):
    Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGRA2RGBA if im.shape[2] == 4 else cv2.COLOR_BGR2RGB)).save(
        path, 'WEBP', quality=quality, method=6, alpha_quality=95)
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:8]


def shrink(im, scale):
    """Thu nhỏ với màu đã nhân alpha, để viền không bị ám đen."""
    if scale >= 1:
        return im
    f = im.astype(np.float32)
    a = f[..., 3:] / 255
    f[..., :3] *= a
    f = cv2.resize(f, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    f[..., :3] /= np.maximum(f[..., 3:] / 255, 1e-3)
    return np.clip(f, 0, 255).astype(np.uint8)


def foot_x(im, airborne):
    """Mốc ngang: giữa hai bàn chân (dải sát đất), hoặc tâm thân khi lơ lửng."""
    x0, y0, x1, y1 = bbox(im, 60)
    a = im[..., 3].astype(np.float32)
    if airborne:
        band = a[y0 + int((y1 - y0) * .25):y0 + int((y1 - y0) * .6)].sum(0)
        return float((band * np.arange(len(band))).sum() / band.sum())
    xs = np.where((a[y1 - 45:y1] > 60).any(0))[0]
    return (xs.min() + xs.max()) / 2


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    ap.add_argument('--frames', required=True)
    args = ap.parse_args()
    frames = json.load(open(args.frames, encoding='utf8'))
    for sub in ('pose', 'fx', 'mid', 'loop'):
        shutil.rmtree(os.path.join(OUT, sub), ignore_errors=True)
    for sub in ('pose', 'fx', 'loop'):
        os.makedirs(os.path.join(OUT, sub))

    def load(code):
        im = cv2.imread(os.path.join(args.src, code + '.png'), cv2.IMREAD_UNCHANGED)
        im = clean(im, FLOOR.get(code, 8))
        return dehaze(im) if code in HAZE else im

    data = {'stand': STAND, 'pose': {}, 'fx': {}, 'time': {}}
    by_source = {}
    for key, item in frames['assets'].items():
        by_source.setdefault(os.path.basename(item['source'])[:-4], []).append(key)

    for code, keys in sorted(by_source.items()):
        keys.sort()
        move = KEYS[code.split('-')[0]]
        kind = code.split('-')[1]
        if kind == 'N9':
            continue
        im = load(code)
        if kind[0] == 'N':
            for cell, key in zip(split(im, 3, 2), keys):
                n = int(os.path.basename(key)[:3])
                if code == 'LK-N3':
                    cell = defringe(cell)
                x0, y0, x1, y1 = map(int, bbox(cell, 6, 3))
                ground = bbox(cell, 60)[3]
                fx = foot_x(cell, n in AIR.get(move, ()))
                hx, hy = HAND[move][n - 1]
                v = save(cell[y0:y1, x0:x1], os.path.join(OUT, 'pose', f'{move}{n:02d}.webp'), 88)
                data['pose'].setdefault(move, {})[n] = [x1 - x0, y1 - y0, round(fx - x0, 1), int(ground - y0),
                                                        round(hx - fx, 1), int(hy - ground), v]
        else:
            parts = split(im, 3, 1, CUTS.get(code)) if len(keys) == 3 else [im]
            for cell, key in zip(parts, keys):
                name = os.path.basename(key)[:-4]
                if len(keys) == 3:
                    x0, y0, x1, y1 = map(int, bbox(cell, 12, 6))
                    cell = cell[y0:y1, x0:x1]
                cell = shrink(cell, MAX_FX / max(cell.shape[:2]))
                data['fx'][name] = [cell.shape[1], cell.shape[0], save(cell, os.path.join(OUT, 'fx', name + '.webp'), 78)]
        print(code, flush=True)

    for code, move in KEYS.items():
        data['pose'][move] = [data['pose'][move][i + 1] for i in range(len(data['pose'][move]))]
        src = frames['moves'][code]
        scale = {'dt1': 507, 'dt2': 507, 'lk': 458, 'kl': 455}[move] / 576 * STAND
        ticks, x_home = [], None
        for t in src['timeline']:
            body = next(l for l in t['layers'] if '/nhan_vat/' in l['file'])
            mid = body['x'] + body['w'] / 2
            x_home = mid if x_home is None else x_home
            lift = frames['stage']['ground'] - (body['y'] + body['h'] * 548 / 576)
            fx = [os.path.basename(l['file'])[:-4] for l in t['layers'] if '/hieu_ung/' in l['file'] or 'can_mat' in l['file']]
            ticks.append([t['beat'], t['pose'], t['startMs'], round((mid - x_home) / scale, 3), round(max(0, lift) / scale, 3), fx])
        data['time'][move] = {'ms': src['durationMs'], 'hits': [h['pose'] for h in src['hits']], 'ticks': ticks}

    eye = cv2.imread(os.path.join(args.src, 'KL-N9.png'), cv2.IMREAD_UNCHANGED)[..., :3]
    eye = cv2.resize(eye, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA)
    data['fx']['can_mat'] = [eye.shape[1], eye.shape[0], save(eye, os.path.join(OUT, 'fx', 'can_mat.webp'), 88)]

    idle = load('dung_cho')
    x0, y0, x1, y1 = bbox(idle, 60)
    idle = shrink(idle, STAND / (y1 - y0))
    x0, y0, x1, y1 = map(int, bbox(idle, 10, 3))
    ax = foot_x(idle, False) - x0
    idle = idle[y0:y1, x0:x1]
    data['idle'] = [idle.shape[1], idle.shape[0], round(ax, 1), int(bbox(idle, 60)[3]), save(idle, os.path.join(OUT, 'loop', 'idle.webp'), 92)]
    data['portrait'] = [idle.shape[1], idle.shape[0], save(idle, os.path.join(OUT, 'loop', 'portrait.webp'), 92)]
    with open(DATA, 'w', encoding='utf8') as f:
        f.write('const LH_DATA = ' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n')
    print('idle', data['idle'], 'khung', {k: len(v) for k, v in data['pose'].items()}, 'hiệu ứng', len(data['fx']))


if __name__ == '__main__':
    main()
