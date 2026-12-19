"""Lux Slight – pháp sư ánh sáng, bộ chiêu mới từ gói Lior.zip.

    python3 tools/build_lux.py

Nguồn: gemini_raw/lux-slight/01-Dong-tac (bảng động tác 3x2 ô 512x384, mốc chân giữa
hai gót 196,354), 02-Hieu-ung (dải 3 ô 512x512, góc trên trái ô hiệu ứng ở (116, -80)
của ô Lux) và hai lớp rộng của kết liễu: KL-Sau (khung 17–76, sau cả hai nhân vật) và
KL-Truoc (khung 58–73, trên cùng), mỗi ảnh 1920x960 hiển thị 960x480 với góc trên
trái (-132, -90) trong hệ tọa độ ô Lux. Mô tả: Lior-Mo-ta-4-chieu.txt.
Ảnh gốc nằm trong Lior.zip của dự án (không đưa vào git vì quá nặng); giải nén vào
gemini_raw/lux-slight/ rồi chạy lại.

Ra:    sprites/lux-slight/pose/<chiêu>NN.webp, fx/<chiêu>NN.webp, back/klNN.webp,
       front/klNN.webp, loop/{idle,portrait}.webp và public/lux-data.js.

Mỗi khung chỉ được cắt sát phần có hình, độ lệch (ox, oy) so với góc trên trái ô gốc
được giữ lại nên tọa độ trong mô tả dùng nguyên được. Không đổi tỉ lệ.
Hiệu ứng cắt ở ngưỡng alpha 0 (giữ cả điểm ảnh mờ nhất ở rìa quầng sáng). Lớp hiệu
ứng thường lưu WebP không mất dữ liệu. Hai lớp rộng (mặt đồng hồ, kiếm) lưu kênh alpha
không mất dữ liệu và màu ở chất lượng 92 với exact: độ trong và quầng mờ giữ đúng
từng điểm, còn dung lượng giảm ~3 lần (không nén thì ~55 MB cho 76 ảnh).
"""
import glob, hashlib, json, os, re
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'gemini_raw', 'lux-slight')
OUT = os.path.join(ROOT, 'sprites', 'lux-slight')
DATA = os.path.join(ROOT, 'public', 'lux-data.js')
PAD = 4
FOOT = (196, 354)
FX_ORIGIN = (116, -80)
WIDE_ORIGIN = (-132, -90)   # lớp rộng: góc trên trái trong hệ ô Lux
WIDE_SCALE = 0.5            # 1920x960 -> 960x480 đơn vị ô Lux
MOVES = {  # khóa trong game: (tiền tố tệp, số khung)
    'dt1': ('Lior-DT1-Xuyen-Tinh', 12),
    'dt2': ('Lior-DT2-Nang-Nguoc', 12),
    'lk': ('Lior-LK-Hanh-Lang-Van-Kinh', 48),
    'kl': ('Lior-KL-Gio-Thu-Muoi-Ba', 84),
}
WIDE = {'back': 'Lior-KL-Sau-FX', 'front': 'Lior-KL-Truoc-FX'}


def frames_of(folder, prefix, rows):
    """Cắt các tệp <prefix>-AA-BB.png theo khoảng khung trong tên."""
    cells = {}
    for path in glob.glob(os.path.join(folder, prefix + '-*.png')):
        m = re.search(r'-(\d+)-(\d+)\.png$', path)
        if not m:
            continue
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


def wide(layer):
    """Ảnh rời <prefix>-NN.png -> {NN: ảnh}."""
    out = {}
    for path in glob.glob(os.path.join(RAW, '02-Hieu-ung', WIDE[layer] + '-*.png')):
        m = re.search(r'-(\d+)\.png$', path)
        out[int(m.group(1))] = Image.open(path).convert('RGBA')
    return out


def save(im, path, mode='lossy'):
    if mode == 'lossless':
        im.save(path, 'WEBP', lossless=True, quality=100, method=6, exact=True)
    elif mode == 'wide':
        im.save(path, 'WEBP', quality=92, method=6, alpha_quality=100, exact=True)
    else:
        im.save(path, 'WEBP', quality=90, method=6, alpha_quality=95)
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:10]


def bbox(cell, threshold):
    ys, xs = np.where(np.array(cell)[..., 3] > threshold)
    if not len(xs):
        return None
    return (max(0, xs.min() - PAD), max(0, ys.min() - PAD),
            min(cell.width, xs.max() + 1 + PAD), min(cell.height, ys.max() + 1 + PAD))


def crop_entry(cell, path, threshold, mode='lossy'):
    box = bbox(cell, threshold)
    if not box:
        return None
    x0, y0, x1, y1 = map(int, box)
    return [x0, y0, x1 - x0, y1 - y0, save(cell.crop(box), path, mode)]


def main():
    for sub in ('pose', 'fx', 'back', 'front', 'loop'):
        os.makedirs(os.path.join(OUT, sub), exist_ok=True)
        for name in os.listdir(os.path.join(OUT, sub)):
            os.remove(os.path.join(OUT, sub, name))

    data = {'cell': [512, 384], 'foot': list(FOOT), 'fxOrigin': list(FX_ORIGIN),
            'wideOrigin': list(WIDE_ORIGIN), 'wideScale': WIDE_SCALE, 'moves': {}}
    for key, (_, total) in MOVES.items():
        body, fx = poses(key), effects(key)
        assert len(body) == total and len(fx) == total, (key, len(body), len(fx))
        data['moves'][key] = {
            'pose': [crop_entry(c, os.path.join(OUT, 'pose', f'{key}{i + 1:02d}.webp'), 8)
                     for i, c in enumerate(body)],
            # Ngưỡng 0: mọi điểm ảnh hiệu ứng có chút độ đục đều nằm trong khung cắt.
            'fx': [crop_entry(c, os.path.join(OUT, 'fx', f'{key}{i + 1:02d}.webp'), 0, 'lossless')
                   for i, c in enumerate(fx)],
        }
    # Lớp rộng của kết liễu, độ lệch tính bằng điểm ảnh gốc (1920x960).
    for layer in WIDE:
        frames = wide(layer)
        data['moves']['kl'][layer] = {
            n: crop_entry(im, os.path.join(OUT, layer, f'kl{n:02d}.webp'), 0, 'wide')
            for n, im in sorted(frames.items())
        }

    # Dáng đứng yên = khung 01 của Xuyên Tinh (cũng là khung 01 của cả bốn chiêu),
    # nên ngoại hình và tông màu khớp hẳn với lúc ra đòn.
    guard = poses('dt1')[0]
    idle = crop_entry(guard, os.path.join(OUT, 'loop', 'idle.webp'), 8)
    x0, y0, x1, _ = bbox(guard, 8)
    head = guard.crop((x0, y0, x1, FOOT[1] + PAD))
    data['idle'] = idle
    data['portrait'] = [head.width, head.height, save(head, os.path.join(OUT, 'loop', 'portrait.webp'))]
    with open(DATA, 'w', encoding='utf8') as f:
        f.write('const LUX_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
    print('idle', idle, 'portrait', data['portrait'])
    for key, m in data['moves'].items():
        print(key, len(m['pose']), 'pose', sum(e is None for e in m['fx']), 'fx trống',
              *(f'{layer} {len(m[layer])}' for layer in WIDE if layer in m))


if __name__ == '__main__':
    main()
