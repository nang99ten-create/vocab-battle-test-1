"""Caelor – nữ thần cung tình yêu (gói Caelor.zip).

    bash tools/setup-rife.sh          # một lần, để có khung giữa
    python3 tools/build_caelor.py [--no-mids] [--qa qa/]

Nguồn: gemini_raw/caelor/ (01-Dong-tac: bảng 3x2 ô 512x384 của Caelor và Ma Nữ,
02-Hieu-ung: bảng 3x1 ô 512x512, mô tả Caelor-Mo-ta-4-chieu.txt).
Ra:    sprites/caelor/{pose,fx,manu}/<chiêu>NN.webp (khung gốc, 24 khung/giây),
       sprites/caelor/{pose,fx,manu}/<chiêu>NNm.webp (khung giữa NN -> NN+1 bằng RIFE),
       sprites/caelor/loop/{idle,portrait}.webp và public/caelor-data.js.

Ba lớp của một chiêu (Ma Nữ, Caelor, hiệu ứng) giữ đúng hình học trong mô tả: ô
Caelor là gốc, ô Ma Nữ ở (142, -82), ô hiệu ứng ở (156, -76) (riêng Bán Nguyệt
Hồng ở (100, -76)). Lớp hiệu ứng giữ nguyên ảnh gốc, không nội suy. Vì gốc ô đứng yên suốt chiêu, khung giữa được nội suy trên cả
ô (không cần căn neo) rồi chấm điểm bằng mid_lib.score; cặp nào điểm < 0.5 hoặc nhạt/đậm hơn hai
khung kề quá 8% thì bỏ (game giữ khung trước như bản 24 khung/giây). Mỗi ảnh chỉ cắt sát phần có hình và
giữ lại độ lệch (ox, oy) so với góc trên trái ô gốc; ảnh lưu webp lossless nên
màu và độ trong suốt giữ y như bảng gốc. Không đổi tỉ lệ ảnh.
"""
import argparse, hashlib, json, os, shutil, subprocess, sys, tempfile
import numpy as np
import cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from mid_lib import RIFE_BIN, RIFE_MODEL, GPU, _fill_edges, score  # noqa: E402

ROOT = os.path.dirname(HERE)
RAW = os.path.join(ROOT, 'gemini_raw', 'caelor')
OUT = os.path.join(ROOT, 'sprites', 'caelor')
DATA = os.path.join(ROOT, 'public', 'caelor-data.js')
PAD = 4
MOVES = {  # khóa trong game: (tên tệp nguồn, số khung, góc ô hiệu ứng, có lớp Ma Nữ)
    'dt1': ('DT1-Nu-Hon-Xuyen-Gio', 12, (156, -76), False),
    'dt2': ('DT2-Ban-Nguyet-Hong', 12, (100, -76), False),
    'lk': ('LK-Hong-Hoa-Tu-Tien', 48, (156, -76), False),
    'kl': ('KL-Se-Nham-Duyen', 96, (156, -76), True),
}
MANU_CELL = (142, -82)
HIP = (194, 210)       # neo hông lúc chờ trong ô Caelor
GROUND = 346           # mũi chân thấp nhất của dáng chờ
THRESH = 0            # cắt theo mọi điểm ảnh có alpha > 0: không bỏ chút ánh sáng mờ nào
MIN_SCORE = 0.5
MASS_BAND = (0.92, 1.08)
# Lớp hiệu ứng chỉ dùng ảnh gốc: khung nội suy làm ánh sáng mềm/nhạt đi. Thân Caelor và Ma Nữ có khung giữa.
MID_LAYERS = ('pose', 'manu')  # khung giữa phải giữ độ đặc/độ sáng như hai khung kề, nếu không bỏ


def sheet_cells(who, stem, total, per, cols, rows, sub):
    cells = []
    for start in range(1, total + 1, per):
        path = os.path.join(RAW, sub, f'{who}-{stem}-{start:02d}-{start + per - 1:02d}.png')
        img = np.array(Image.open(path).convert('RGBA'))
        ch, cw = img.shape[0] // rows, img.shape[1] // cols
        for r in range(rows):
            for c in range(cols):
                cells.append(img[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw].copy())
    assert len(cells) == total, (stem, len(cells))
    return cells


def save(rgba, path):
    # Lossless: giữ nguyên từng điểm màu và độ trong suốt của ảnh gốc (hiệu ứng phát sáng không bị nén mờ).
    Image.fromarray(rgba).save(path, 'WEBP', lossless=True, quality=100, method=4)
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:10]


def bbox(cell, threshold):
    ys, xs = np.where(cell[..., 3] > threshold)
    if not len(xs):
        return None
    h, w = cell.shape[:2]
    return (max(0, xs.min() - PAD), max(0, ys.min() - PAD),
            min(w, xs.max() + 1 + PAD), min(h, ys.max() + 1 + PAD))


def crop_entry(cell, path, threshold):
    b = bbox(cell, threshold)
    if b is None:
        return None
    x0, y0, x1, y1 = b
    v = save(cell[y0:y1, x0:x1], path)
    return [int(x0), int(y0), int(x1 - x0), int(y1 - y0), v]


def rife_sequence(cells):
    """Khung giữa của mọi cặp liền kề (RIFE chế độ thư mục: màu đã nhân alpha + alpha riêng)."""
    tmp = tempfile.mkdtemp(prefix='caelor_')
    try:
        outs = {}
        for kind in ('c', 'a'):
            src, dst = os.path.join(tmp, kind + 'in'), os.path.join(tmp, kind + 'out')
            os.makedirs(src); os.makedirs(dst)
            for i, cell in enumerate(cells):
                a = cell[..., 3:4].astype(np.float32) / 255
                im = (cell[..., 2::-1] * a).astype(np.uint8) if kind == 'c' else np.repeat(cell[..., 3:4], 3, axis=2)
                cv2.imwrite(os.path.join(src, f'{i + 1:04d}.png'), im)
            subprocess.run([RIFE_BIN, '-i', src, '-o', dst, '-m', RIFE_MODEL, '-g', GPU,
                            '-n', str(2 * len(cells))], check=True, capture_output=True)
            outs[kind] = dst
        mids = []
        for i in range(len(cells) - 1):   # tệp 2i+2 là khung giữa i -> i+1
            name = f'{2 * i + 2:08d}.png'
            col = cv2.imread(os.path.join(outs['c'], name)).astype(np.float32)
            alp = cv2.imread(os.path.join(outs['a'], name)).astype(np.float32).mean(axis=2) / 255
            alp = np.clip((alp - 1 / 255) / (254 / 255), 0, 1)   # chỉ bỏ nhiễu 1/255 của nền
            rgb = (col / np.maximum(alp[..., None], 1 / 255))[..., ::-1]
            rgb = _fill_edges(np.clip(rgb, 0, 255), alp)
            rgb[alp < 0.01] = 0
            mids.append(np.dstack([rgb, alp * 255]).astype(np.uint8))
        return mids
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def mass_ratio(mid, a, b):
    """(tổng alpha, tổng độ sáng x alpha) của khung giữa so với trung bình hai khung kề."""
    def m(x):
        x = x.astype(np.float32)
        al = x[..., 3] / 255
        return al.sum(), (x[..., :3].mean(axis=2) * al).sum()
    (ma, ga), (mb, gb), (mm, gm) = m(a), m(b), m(mid)
    return mm / max((ma + mb) / 2, 1e-6), gm / max((ga + gb) / 2, 1e-6)


def build_layer(key, layer, cells, use_mids, qa):
    folder = os.path.join(OUT, layer)
    th = THRESH
    frames = [crop_entry(c, os.path.join(folder, f'{key}{i + 1:02d}.webp'), th) for i, c in enumerate(cells)]
    mids = [None] * (len(cells) - 1)
    if use_mids and layer in MID_LAYERS:
        raw = rife_sequence(cells)
        for i, mid in enumerate(raw):
            a, b = cells[i], cells[i + 1]
            if bbox(a, th) is None or bbox(b, th) is None:
                continue                      # hình xuất hiện/biến mất: đổi khung thẳng
            if np.abs(a.astype(np.int16) - b.astype(np.int16)).max() <= 2:
                continue                      # hai khung như nhau
            s, m = score(mid, a, b)
            mass, glow = mass_ratio(mid, a, b)
            if not (MASS_BAND[0] <= mass <= MASS_BAND[1] and MASS_BAND[0] <= glow <= MASS_BAND[1]):
                s = 0.0               # khung giữa nhạt/đậm hơn hai khung kề: hiệu ứng sẽ nhấp nháy
            if qa:
                strip = np.concatenate([a, mid, b], axis=1)
                bg = np.full(strip.shape[:2] + (3,), 60, np.uint8)
                al = strip[..., 3:4] / 255
                img = (strip[..., :3] * al + bg * (1 - al)).astype(np.uint8)
                Image.fromarray(img).save(os.path.join(qa, f'{key}-{layer}-{i + 1:02d}{"" if s >= MIN_SCORE else "-LOAI"}.jpg'), quality=80)
            if s >= MIN_SCORE:
                mids[i] = crop_entry(mid, os.path.join(folder, f'{key}{i + 1:02d}m.webp'), th)
    return frames, mids


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--no-mids', action='store_true')
    ap.add_argument('--qa')
    ap.add_argument('--only', help='chỉ dựng các chiêu này, vd dt1,lk')
    args = ap.parse_args()
    use_mids = not args.no_mids and os.path.exists(RIFE_BIN)
    if not use_mids:
        print('(không có RIFE: bỏ khung giữa)')
    if args.qa:
        os.makedirs(args.qa, exist_ok=True)
    only = set(args.only.split(',')) if args.only else set(MOVES)
    for sub in ('pose', 'fx', 'manu', 'loop'):
        os.makedirs(os.path.join(OUT, sub), exist_ok=True)

    data = {'cell': [512, 384], 'hip': list(HIP), 'ground': GROUND, 'manuCell': list(MANU_CELL), 'moves': {}}
    if os.path.exists(DATA) and only != set(MOVES):
        old = json.loads(open(DATA, encoding='utf8').read().split('=', 1)[1].rstrip().rstrip(';'))
        data['moves'] = old['moves']
    for key, (stem, total, fx_cell, manu) in MOVES.items():
        if key not in only:
            continue
        for sub in ('pose', 'fx', 'manu'):
            for name in os.listdir(os.path.join(OUT, sub)):
                if name.startswith(key) and name[len(key)].isdigit():
                    os.remove(os.path.join(OUT, sub, name))
        layers = {
            'pose': sheet_cells('Caelor', stem, total, 6, 3, 2, '01-Dong-tac'),
            'fx': sheet_cells('Caelor', stem + '-FX', total, 3, 3, 1, '02-Hieu-ung'),
        }
        if manu:
            layers['manu'] = sheet_cells('MaNu', stem, total, 6, 3, 2, '01-Dong-tac')
        entry = {'fxCell': list(fx_cell)}
        for layer, cells in layers.items():
            frames, mids = build_layer(key, layer, cells, use_mids, args.qa)
            entry[layer] = frames
            entry[layer + 'Mid'] = mids
            print(key, layer, len(frames), 'khung,', sum(m is not None for m in mids), '/', len(mids), 'khung giữa', flush=True)
        data['moves'][key] = entry

    # Dáng đứng yên = khung 01 (thế chờ) của Nụ Hôn Xuyên Gió, cùng ngoại hình với khung ra đòn.
    guard = sheet_cells('Caelor', MOVES['dt1'][0], 12, 6, 3, 2, '01-Dong-tac')[0]
    data['idle'] = crop_entry(guard, os.path.join(OUT, 'loop', 'idle.webp'), THRESH)
    x0, y0, x1, _ = bbox(guard, THRESH)
    head = guard[y0:min(384, GROUND + PAD), x0:x1]
    data['portrait'] = [int(head.shape[1]), int(head.shape[0]), save(head, os.path.join(OUT, 'loop', 'portrait.webp'))]
    with open(DATA, 'w', encoding='utf8') as f:
        f.write('const CE_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
    print('idle', data['idle'], 'portrait', data['portrait'])


if __name__ == '__main__':
    main()
