"""Vexor – nữ độc sư hoa hồng đen (gói Vexor.zip).

    python3 tools/build_vexor.py

Nguồn: gemini_raw/vexor/01-Dong-tac (bảng động tác 3x2 ô 512x384, mốc chân giữa
hai gót 207,357) và 02-Hieu-ung (dải 3 ô 512x512), kèm Vexor-Mo-ta-4-chieu.txt.
Góc trên trái ô hiệu ứng nằm ở (114, -76) trong ô Vexor, nên một điểm (x, y) của ô
hiệu ứng là điểm (x + 114, y - 76) của ô Vexor.
Ra:    sprites/vexor/pose/<chiêu>NN.webp, fx/<chiêu>NN.webp,
       loop/{idle,portrait}.webp và public/vexor-data.js.

Mỗi khung chỉ được cắt sát phần có hình; độ lệch (ox, oy) so với góc trên trái ô
gốc được giữ lại nên các tọa độ trong mô tả vẫn dùng nguyên được. Không đổi tỉ lệ.
"""
import glob, hashlib, json, os, re
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'gemini_raw', 'vexor')
OUT = os.path.join(ROOT, 'sprites', 'vexor')
DATA = os.path.join(ROOT, 'public', 'vexor-data.js')
PAD = 4
FOOT = (207, 357)
FX_ORIGIN = (114, -76)
MOVES = {  # khóa trong game: (tiền tố tệp, số khung)
    'dt1': ('Vexor-DT1-Tram-Le-Den', 12),
    'dt2': ('Vexor-DT2-Ham-Dam-Lay', 18),
    'lk': ('Vexor-LK-Khe-Uoc-Song-Xa', 54),
    'kl': ('Vexor-KL-Gio-Tu-Diep', 84),
}


def frames_of(folder, prefix, rows):
    """Cắt các tệp <prefix>-AA-BB.png theo khoảng khung trong tên."""
    cells = {}
    for path in glob.glob(os.path.join(folder, prefix + '-*.png')):
        m = re.search(r'-(\d+)-(\d+)\.png$', path)
        start, end = int(m.group(1)), int(m.group(2))
        img = Image.open(path).convert('RGBA')
        count = end - start + 1
        cols = count // rows
        cw, ch = img.width // cols, img.height // rows
        for i in range(count):
            r, c = divmod(i, cols)
            cells[start + i] = img.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
    return [cells[i] for i in sorted(cells)]


def poses(key):
    return frames_of(os.path.join(RAW, '01-Dong-tac'), MOVES[key][0], 2)


def effects(key):
    return frames_of(os.path.join(RAW, '02-Hieu-ung'), MOVES[key][0] + '-FX', 1)


def save(im, path, lossless=False):
    # Hiệu ứng lưu không nén mất dữ liệu: giữ nguyên từng viền mờ, quầng sáng và độ trong.
    if lossless:
        im.save(path, 'WEBP', lossless=True, quality=100, method=6, exact=True)
    else:
        im.save(path, 'WEBP', quality=90, method=6, alpha_quality=95)
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:10]


def bbox(cell, threshold):
    ys, xs = np.where(np.array(cell)[..., 3] > threshold)
    if not len(xs):
        return None
    return (max(0, xs.min() - PAD), max(0, ys.min() - PAD),
            min(cell.width, xs.max() + 1 + PAD), min(cell.height, ys.max() + 1 + PAD))


def crop_entry(cell, path, threshold, lossless=False):
    box = bbox(cell, threshold)
    if not box:
        return None
    x0, y0, x1, y1 = map(int, box)
    return [x0, y0, x1 - x0, y1 - y0, save(cell.crop(box), path, lossless)]


def main():
    for sub in ('pose', 'fx', 'loop'):
        os.makedirs(os.path.join(OUT, sub), exist_ok=True)
        for name in os.listdir(os.path.join(OUT, sub)):
            os.remove(os.path.join(OUT, sub, name))

    data = {'cell': [512, 384], 'foot': list(FOOT), 'fxOrigin': list(FX_ORIGIN), 'moves': {}}
    for key, (_, total) in MOVES.items():
        body, fx = poses(key), effects(key)
        assert len(body) == total and len(fx) == total, (key, len(body), len(fx))
        data['moves'][key] = {
            'pose': [crop_entry(c, os.path.join(OUT, 'pose', f'{key}{i + 1:02d}.webp'), 8)
                     for i, c in enumerate(body)],
            # Ngưỡng 0: mọi điểm ảnh hiệu ứng có chút độ đục đều nằm trong khung cắt.
            'fx': [crop_entry(c, os.path.join(OUT, 'fx', f'{key}{i + 1:02d}.webp'), 0, True)
                   for i, c in enumerate(fx)],
        }

    # Dáng đứng yên = khung 01 của Trâm Lệ Đen (cũng là khung 01 của cả bốn chiêu),
    # nên ngoại hình và tông màu khớp hẳn với lúc ra đòn.
    guard = poses('dt1')[0]
    idle = crop_entry(guard, os.path.join(OUT, 'loop', 'idle.webp'), 8)
    x0, y0, x1, _ = bbox(guard, 8)
    head = guard.crop((x0, y0, x1, FOOT[1] + PAD))
    data['idle'] = idle
    data['portrait'] = [head.width, head.height, save(head, os.path.join(OUT, 'loop', 'portrait.webp'))]
    with open(DATA, 'w', encoding='utf8') as f:
        f.write('const VX_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
    print('idle', idle, 'portrait', data['portrait'])
    for key, m in data['moves'].items():
        print(key, len(m['pose']), 'pose', sum(e is None for e in m['fx']), 'fx trống')


if __name__ == '__main__':
    main()
