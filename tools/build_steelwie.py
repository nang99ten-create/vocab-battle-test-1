"""Steelwie – Hợp Kim Bách Biến, kẻ điều khiển kim loại (gói Steelwie-HopKimBachBien.zip).

    python3 tools/build_steelwie.py

Nguồn: gemini_raw/steelwie/
  01-Dong-tac/Steelwie-<T1|T2|LK|KL>-NV-AA-BB.png   bảng thân 3x2 ô 512x384, mốc chân (265, 352)
  02-Hieu-ung/Steelwie-<chiêu>-VK-NN.png             vũ khí kim loại, ảnh toàn cảnh 1920x960
  02-Hieu-ung/Steelwie-<chiêu>-FX-NN.png             vệt sáng, dây từ lực, ảnh toàn cảnh 1920x960
  02-Hieu-ung/Steelwie-<chiêu>-<VK|FX>-<K|R>-NN.png  khung mở đầu khi vũ khí đang là Kiếm / Rìu
  02-Hieu-ung/Steelwie-<chiêu>-TAM-AA-BB.png         hiệu ứng trúng đòn, dải ô 512x512 căn giữa điểm trúng

Gói không có tệp mô tả, nên các mốc dưới đây được đo trực tiếp trên ảnh:
  * Ảnh toàn cảnh cùng tỉ lệ với ô thân; góc trên trái ô thân nằm ở (297, 475) của ảnh
    toàn cảnh (khớp vầng sáng ở hai bàn tay với tay nhân vật), nên sàn ở y = 827 và mốc
    chân ở (562, 827).
  * Đối thủ trong gói đứng xa (ngực ở TARGET, cách chân ~800 px). Trong game đối thủ gần hơn,
    nên mỗi mảnh vũ khí/hiệu ứng được tách riêng (vùng liền nhau) và mang "độ khóa" L:
    0 = đứng yên theo Steelwie (vũ khí cắm cạnh người, vầng sáng ở tay), 1 = dời trọn theo đối
    thủ (vũ khí đâm trúng, quan tài, đĩa cưa). L tăng mượt theo vị trí của mảnh giữa NEAR và
    TARGET.x - 120. Mảnh rộng (dây từ lực nối tay với vũ khí) mang hai độ khóa ở hai đầu và
    được co ngang trong game, nên vẫn nối liền tay và vũ khí.

Giữ nguyên hiệu ứng gốc: mọi điểm có alpha > 0 đều được giữ (mỗi điểm thuộc đúng một mảnh,
ghép lại trùng khít ảnh gốc), vũ khí/hiệu ứng lưu WebP không nén mất dữ liệu; thân lưu alpha
nguyên vẹn + màu q95. Không hòa mờ hay nội suy lớp vũ khí/hiệu ứng.

Ra:    sprites/steelwie/{pose,fx,loop}/... và public/steelwie-data.js
"""
import glob, hashlib, json, os, re
import cv2
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'gemini_raw', 'steelwie')
OUT = os.path.join(ROOT, 'sprites', 'steelwie')
DATA = os.path.join(ROOT, 'public', 'steelwie-data.js')
FOOT = (265, 352)
BIG = (-297, -475)               # góc trên trái ảnh toàn cảnh, tính trong ô thân
FOOT_BIG = (FOOT[0] - BIG[0], FOOT[1] - BIG[1])   # (562, 827)
NEAR = FOOT_BIG[0] + 250         # mảnh ở trái mốc này đi theo Steelwie
WIDE = 360                       # mảnh rộng hơn: co giãn hai đầu thay vì dời nguyên khối
MOVES = {  # khóa game: (mã tệp, số khung, ngực đối thủ trong ảnh toàn cảnh, gốc ô TAM hoặc None = căn giữa ngực)
    'dt1': ('T1', 18, (1345, 680), None),
    'dt2': ('T2', 18, (1410, 670), None),
    'lk': ('LK', 48, (1360, 650), None),
    'kl': ('KL', 48, (1320, 640), (1162, 365)),   # TAM kết liễu: nắp quan tài, khớp với nửa quan tài ở VK-11
}


def raw(*parts):
    return os.path.join(RAW, *parts)


def poses(code):
    cells = {}
    for path in glob.glob(raw('01-Dong-tac', f'Steelwie-{code}-NV-*.png')):
        a, b = map(int, re.search(r'-(\d+)-(\d+)\.png$', path).groups())
        img = Image.open(path).convert('RGBA')
        cols = (b - a + 1) // 2
        for i in range(b - a + 1):
            r, c = divmod(i, cols)
            cells[a + i] = img.crop((c * 512, r * 384, (c + 1) * 512, (r + 1) * 384))
    return [cells[n] for n in sorted(cells)]


def big(code, layer, n, var=''):
    path = raw('02-Hieu-ung', f'Steelwie-{code}-{layer}-{var + "-" if var else ""}{n:02d}.png')
    return np.array(Image.open(path).convert('RGBA')) if os.path.exists(path) else None


def tam_cells(code):
    """{khung: ô 512x512} từ các dải TAM (tên AA-BB hoặc A_B_C)."""
    out = {}
    for path in glob.glob(raw('02-Hieu-ung', f'Steelwie-{code}-TAM-*.png')):
        name = os.path.basename(path)[len(f'Steelwie-{code}-TAM-'):-4]
        if '_' in name:
            seq = [int(x) for x in name.split('_')]
        else:
            a, b = map(int, name.split('-'))
            seq = list(range(a, b + 1))
        img = np.array(Image.open(path).convert('RGBA'))
        for i, n in enumerate(seq):
            cell = img[:, i * 512:(i + 1) * 512]
            if cell[..., 3].any():
                out[n] = cell
    return out


def save(arr, path, lossless=True):
    im = Image.fromarray(arr)
    if lossless:
        im.save(path, 'WEBP', lossless=True, quality=70, method=4, exact=True)
    else:  # thân: alpha giữ nguyên tuyệt đối, màu q95
        im.save(path, 'WEBP', quality=95, alpha_quality=100, method=4, exact=True)
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:10]


def bbox(alpha):
    ys, xs = np.where(alpha > 0)
    if not len(xs):
        return None
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def lock_at(x, target_x):
    far = target_x - 120
    p = min(1.0, max(0.0, (x - NEAR) / (far - NEAR)))
    return p * p * (3 - 2 * p)


def components(alpha):
    """Nhãn vùng liền nhau cho mọi điểm alpha > 0 (nở 6 px để tia lửa dính vào vật mẹ)."""
    mask = (alpha > 0).astype(np.uint8)
    grown = cv2.dilate(mask, np.ones((13, 13), np.uint8))
    n, labels = cv2.connectedComponents(grown, connectivity=8)
    labels = np.where(mask > 0, labels, 0)
    return n, labels


def split_layers(layers, target_x):
    """layers: {'vk': mảng|None, 'fx': mảng|None} của một khung.
    Trả {'vk': [(arr, box, Ll, Lr)], 'fx': [...]}: các mảnh gom theo độ khóa."""
    info = {}
    for name, arr in layers.items():
        if arr is None:
            continue
        n, labels = components(arr[..., 3])
        parts = []
        for lab in range(1, n):
            ys, xs = np.where(labels == lab)
            if not len(xs):
                continue
            x0, x1 = int(xs.min()), int(xs.max()) + 1
            w = arr[ys, xs, 3].astype(np.float64)
            cx = float((xs * w).sum() / max(w.sum(), 1))
            parts.append({'lab': lab, 'x0': x0, 'x1': x1, 'y0': int(ys.min()), 'y1': int(ys.max()) + 1, 'cx': cx})
        info[name] = (labels, parts)
    # Mảnh hiệu ứng chồng lên một mảnh vũ khí thì theo đúng độ khóa của vũ khí đó.
    vk_parts = info.get('vk', (None, []))[1]
    for name, (labels, parts) in info.items():
        for p in parts:
            if p['x1'] - p['x0'] > WIDE:
                p['L'] = (round(lock_at(p['x0'], target_x), 2), round(lock_at(p['x1'], target_x), 2))
                continue
            L = lock_at(p['cx'], target_x)
            if name == 'fx':
                best = 0
                for q in vk_parts:
                    if q['x1'] - q['x0'] > WIDE:
                        continue
                    ox = min(p['x1'], q['x1']) - max(p['x0'], q['x0'])
                    oy = min(p['y1'], q['y1']) - max(p['y0'], q['y0'])
                    if ox > 0 and oy > 0 and ox * oy > best:
                        best, L = ox * oy, lock_at(q['cx'], target_x)
            L = round(L * 20) / 20
            p['L'] = (L, L)
    out = {}
    for name, arr in layers.items():
        if arr is None:
            out[name] = []
            continue
        labels, parts = info[name]
        groups = {}
        for p in parts:
            key = p['L'] if p['L'][0] == p['L'][1] else (p['L'], p['lab'])
            groups.setdefault(key, []).append(p['lab'])
        pieces = []
        for key, labs in groups.items():
            keep = np.isin(labels, labs)
            piece = np.where(keep[..., None], arr, 0).astype(np.uint8)
            box = bbox(piece[..., 3])
            L = key if isinstance(key[0], float) else key[0]
            pieces.append((piece, box, L))
        out[name] = pieces
    return out


def write_pieces(pieces, stem):
    entries = []
    for j, (arr, (x0, y0, x1, y1), (ll, lr)) in enumerate(sorted(pieces, key=lambda p: p[2])):
        path = os.path.join(OUT, 'fx', f'{stem}{j}.webp')
        v = save(np.ascontiguousarray(arr[y0:y1, x0:x1]), path)
        entries.append([x0, y0, x1 - x0, y1 - y0, v, ll, lr])
    return entries


def frame_layers(code, n, target_x, stem):
    split = split_layers({'vk': big(code, 'VK', n), 'fx': big(code, 'FX', n)}, target_x)
    return (write_pieces(split['vk'], stem + 'v'), write_pieces(split['fx'], stem + 'f'))


def crop_entry(cell, path, lossless=False):
    arr = np.array(cell)
    box = bbox(arr[..., 3])
    if not box:
        return None
    x0, y0, x1, y1 = box
    return [x0, y0, x1 - x0, y1 - y0, save(np.ascontiguousarray(arr[y0:y1, x0:x1]), path, lossless)]


def idle_image(weapon_code, weapon_frame):
    """Thế đứng = khung 01 của thân + vũ khí đang lơ lửng cạnh người (vẽ trong ô thân)."""
    body = np.array(poses('T1')[0])
    canvas = np.zeros((960 + 64, 1920 + 64, 4), np.uint8)   # đủ chỗ cho ô thân trong hệ toàn cảnh
    out = Image.fromarray(canvas)
    out.alpha_composite(Image.fromarray(body), (-BIG[0], -BIG[1]))
    out.alpha_composite(Image.fromarray(big(weapon_code, 'VK', weapon_frame)))
    return np.array(out)


def main():
    for sub in ('pose', 'fx', 'loop'):
        os.makedirs(os.path.join(OUT, sub), exist_ok=True)
        for name in os.listdir(os.path.join(OUT, sub)):
            os.remove(os.path.join(OUT, sub, name))

    data = {'cell': [512, 384], 'foot': list(FOOT), 'big': list(BIG), 'moves': {}}
    for key, (code, total, target, tam_origin) in MOVES.items():
        body = poses(code)
        assert len(body) == total, (key, len(body))
        move = {'target': list(target), 'pose': [], 'vk': [], 'fx': [], 'tam': [], 'var': {}}
        for i, cell in enumerate(body):
            n = i + 1
            move['pose'].append(crop_entry(cell, os.path.join(OUT, 'pose', f'{key}{n:02d}.webp')))
            vk, fx = frame_layers(code, n, target[0], f'{key}{n:02d}')
            move['vk'].append(vk)
            move['fx'].append(fx)
            for var in ('K', 'R'):
                if big(code, 'VK', n, var) is None and big(code, 'FX', n, var) is None:
                    continue
                split = split_layers({'vk': big(code, 'VK', n, var), 'fx': big(code, 'FX', n, var)}, target[0])
                stem = f'{key}{n:02d}{var.lower()}'
                move['var'].setdefault(var, {})[n] = [write_pieces(split['vk'], stem + 'v'),
                                                      write_pieces(split['fx'], stem + 'f')]
        tams = tam_cells(code)
        ox, oy = tam_origin or (target[0] - 256, target[1] - 256)
        for n in range(1, total + 1):
            if n not in tams:
                move['tam'].append(None)
                continue
            x0, y0, x1, y1 = bbox(tams[n][..., 3])
            v = save(np.ascontiguousarray(tams[n][y0:y1, x0:x1]), os.path.join(OUT, 'fx', f'{key}{n:02d}t.webp'))
            move['tam'].append([ox + x0, oy + y0, x1 - x0, y1 - y0, v, 1, 1])
        data['moves'][key] = move
        parts = sum(len(f) for f in move['vk'] + move['fx'])
        print(key, total, 'khung,', parts, 'mảnh vk/fx,', sum(t is not None for t in move['tam']), 'tam,',
              {k: len(v) for k, v in move['var'].items()}, 'khung biến thể')

    # Thế đứng (cùng một khung ảnh cho cả hai dạng vũ khí, chỉ đổi ảnh): kiếm = T1-VK-01, rìu = T2-VK-01.
    idles = {'K': idle_image('T1', 1), 'R': idle_image('T2', 1)}
    boxes = [bbox(a[..., 3]) for a in idles.values()]
    x0, y0 = min(b[0] for b in boxes), min(b[1] for b in boxes)
    x1, y1 = max(b[2] for b in boxes), max(b[3] for b in boxes)
    data['idle'] = {}
    for var, arr in idles.items():
        v = save(np.ascontiguousarray(arr[y0:y1, x0:x1]), os.path.join(OUT, 'loop', f'idle-{var.lower()}.webp'), False)
        data['idle'][var] = [x0 + BIG[0], y0 + BIG[1], x1 - x0, y1 - y0, v]
    body = np.array(poses('T1')[0])
    bx0, by0, bx1, _ = bbox(body[..., 3])
    head = np.ascontiguousarray(body[by0:FOOT[1] + 4, bx0:bx1])
    data['portrait'] = [head.shape[1], head.shape[0], save(head, os.path.join(OUT, 'loop', 'portrait.webp'), False)]
    with open(DATA, 'w', encoding='utf8') as f:
        f.write('const SW_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
    print('idle', data['idle'], 'portrait', data['portrait'])


if __name__ == '__main__':
    main()
