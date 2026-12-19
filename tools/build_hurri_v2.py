"""Hurri Kaine – ngoại hình và bộ chiêu mới (gói Hurri-Kaine.zip).

    python3 tools/build_hurri_v2.py

Nguồn: gemini_raw/hurri-kaine/v2/ (bảng động tác 3x2 ô 512x384, bảng hiệu ứng
3x1 ô 512x512, mô tả chiêu HurriKaine-Mo-ta-4-chieu.txt).
Ra:    sprites/hurri-kaine/pose/<chiêu>NN.webp, sprites/hurri-kaine/fx/<chiêu>NN.webp,
       sprites/hurri-kaine/loop/{idle,portrait}.webp và public/hurri-data.js.

Mỗi khung chỉ được cắt sát phần có hình (mọi điểm có alpha > 0, lưu WebP không
nén mất dữ liệu, nên quầng sáng mờ của hiệu ứng không bị mất); độ lệch (ox, oy) của phần cắt so với
góc trên trái ô gốc được giữ lại, nên trong game ô động tác và ô hiệu ứng vẫn
đứng đúng chỗ như trong mô tả: mốc đứng (208, 351) của ô động tác, góc trên trái
ô hiệu ứng tại (122, -64) của ô động tác. Không phóng to/thu nhỏ ảnh: mọi khung
cùng tỉ lệ nên nhân vật không đổi cỡ giữa các khung.
"""
import hashlib, json, os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'gemini_raw', 'hurri-kaine', 'v2')
OUT = os.path.join(ROOT, 'sprites', 'hurri-kaine')
DATA = os.path.join(ROOT, 'public', 'hurri-data.js')
PAD = 4
MOVES = {  # khóa trong game: (tên tệp nguồn, số khung)
    'dt1': ('DT1-Phong-Cham', 12),
    'dt2': ('DT2-Liem-Nguoc', 12),
    'lk': ('LK-Luc-Nhan-Det-Khong', 48),
    'kl': ('KL-Tinh-Nhan-Cuong-Phong', 48),
}


def sheet_cells(stem, total, per, cols, rows):
    cells = []
    for start in range(1, total + 1, per):
        path = os.path.join(RAW, f'HurriKaine-{stem}-{start:02d}-{start + per - 1:02d}.png')
        img = Image.open(path).convert('RGBA')
        cw, ch = img.width // cols, img.height // rows
        for r in range(rows):
            for c in range(cols):
                cells.append(img.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)))
    assert len(cells) == total, (stem, len(cells))
    return cells


def save(im, path):
    # Lossless: the glow and soft edges of the artwork stay exactly as drawn.
    im.save(path, 'WEBP', lossless=True, quality=100, method=6, exact=True)
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:10]


def crop_entry(cell, path, threshold):
    a = np.array(cell)
    ys, xs = np.where(a[..., 3] > threshold)
    if not len(xs):
        return None
    x0, y0 = max(0, xs.min() - PAD), max(0, ys.min() - PAD)
    x1, y1 = min(cell.width, xs.max() + 1 + PAD), min(cell.height, ys.max() + 1 + PAD)
    v = save(cell.crop((x0, y0, x1, y1)), path)
    return [int(x0), int(y0), int(x1 - x0), int(y1 - y0), v]


def main():
    for sub in ('pose', 'fx', 'loop'):
        os.makedirs(os.path.join(OUT, sub), exist_ok=True)
    # Xóa ảnh của bộ chiêu cũ (palm/heel/combo/fin) và vòng gió dưới chân.
    for sub in ('pose', 'fx'):
        for name in os.listdir(os.path.join(OUT, sub)):
            os.remove(os.path.join(OUT, sub, name))
    wind = os.path.join(OUT, 'loop', 'wind.webp')
    os.path.exists(wind) and os.remove(wind)

    data = {'cell': [512, 384], 'foot': [208, 351], 'fxCell': [122, -64], 'moves': {}}
    for key, (stem, total) in MOVES.items():
        poses = sheet_cells(stem, total, 6, 3, 2)
        effects = sheet_cells(stem + '-FX', total, 3, 3, 1)
        data['moves'][key] = {
            'pose': [crop_entry(c, os.path.join(OUT, 'pose', f'{key}{i + 1:02d}.webp'), 0)
                     for i, c in enumerate(poses)],
            'fx': [crop_entry(c, os.path.join(OUT, 'fx', f'{key}{i + 1:02d}.webp'), 0)
                   for i, c in enumerate(effects)],
        }

    # Dáng đứng yên = khung 01 (thế thủ) của Phong Châm, cùng ngoại hình với khung ra đòn.
    guard = sheet_cells(MOVES['dt1'][0], 12, 6, 3, 2)[0]
    idle = crop_entry(guard, os.path.join(OUT, 'loop', 'idle.webp'), 8)
    a = np.array(guard)
    ys, xs = np.where(a[..., 3] > 8)
    head = guard.crop((max(0, xs.min() - PAD), max(0, ys.min() - PAD), min(512, xs.max() + PAD), 351 + PAD))
    portrait = [head.width, head.height, save(head, os.path.join(OUT, 'loop', 'portrait.webp'))]
    data['idle'] = idle
    data['portrait'] = portrait
    with open(DATA, 'w', encoding='utf8') as f:
        f.write('const HK_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
    print('idle', idle, 'portrait', portrait)
    for key, m in data['moves'].items():
        print(key, len(m['pose']), 'pose', sum(e is None for e in m['fx']), 'fx trống')


if __name__ == '__main__':
    main()
