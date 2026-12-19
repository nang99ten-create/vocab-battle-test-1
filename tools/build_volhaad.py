"""Volhaad – kẻ cai ngục linh hồn (gói Volhaad.zip).

    python3 tools/build_volhaad.py

Nguồn: gemini_raw/volhaad/01-Dong-tac (bảng động tác 3x2 ô 512x384, mốc giữa hai
chân 197,354), 02-Hieu-ung (dải 3 ô 512x512) và Volhaad-Mo-ta-4-chieu.txt.
Góc trên trái ô hiệu ứng nằm ở (106, -80) trong ô Volhaad.
Riêng kết liễu có thêm hai lớp ảnh rời 1920x960: Sau (khung 25-90: ngai, cổng, đao
phủ, nằm sau cả hai nhân vật) và Truoc (khung 61-87: bàn tay cầm kiếm, nằm trên
cùng). Mỗi ảnh hiển thị ở 960x480 trong hệ tọa độ ô Volhaad, góc trên trái
(-132, -90), nên được lưu ở nửa độ phân giải.

Ra:    sprites/volhaad/{pose,fx,back,front}/<chiêu>NN.webp, loop/{idle,portrait}.webp
       và public/volhaad-data.js.

Giữ nguyên hiệu ứng gốc: mỗi khung chỉ được cắt bỏ phần hoàn toàn trong suốt (mọi
điểm có alpha > 0 đều được giữ, kể cả quầng sáng mờ ở rìa) và lưu WebP không nén
mất dữ liệu (thân và ảnh rời: alpha giữ nguyên, màu q95). Độ lệch (ox, oy) so với góc ô gốc được ghi lại nên tọa độ trong mô tả
dùng nguyên được.
"""
import glob, hashlib, json, os, re
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'gemini_raw', 'volhaad')
OUT = os.path.join(ROOT, 'sprites', 'volhaad')
DATA = os.path.join(ROOT, 'public', 'volhaad-data.js')
FOOT = (197, 354)
FX_ORIGIN = (106, -80)
BIG_ORIGIN = (-132, -90)   # góc ảnh rời 1920x960 (hiển thị 960x480) trong ô Volhaad
MOVES = {  # khóa trong game: (tiền tố tệp, số khung)
    'dt1': ('Volhaad-DT1-Dinh-Hon', 12),
    'dt2': ('Volhaad-DT2-Lenh-Quy', 18),
    'lk': ('Volhaad-LK-Ba-Khoa-Nguc-Hon', 60),
    'kl': ('Volhaad-KL-Le-Dang-Quang-Cua-Ke-Chet', 108),
}
BIG_LAYERS = {'back': 'Volhaad-KL-Sau-FX', 'front': 'Volhaad-KL-Truoc-FX'}


def frames_of(folder, prefix, rows):
    """Cắt các tệp <prefix>-AA-BB.png theo khoảng khung trong tên."""
    cells = {}
    for path in glob.glob(os.path.join(folder, prefix + '-*.png')):
        m = re.search(re.escape(prefix) + r'-(\d+)-(\d+)\.png$', path)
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


def big_frames(layer):
    """{khung: ảnh 1920x960} của lớp Sau / Truoc."""
    out = {}
    for path in glob.glob(os.path.join(RAW, '02-Hieu-ung', BIG_LAYERS[layer] + '-*.png')):
        n = int(re.search(r'-(\d+)\.png$', path).group(1))
        out[n] = Image.open(path).convert('RGBA')
    return out


def save(im, path, big=False):
    # Ô hiệu ứng: không nén mất dữ liệu. Thân và ảnh rời lớn: kênh alpha vẫn giữ
    # nguyên tuyệt đối (alpha_quality=100, không làm hình trong hơn), chỉ màu nén q95
    # (sai lệch ~1/255) để nhẹ hơn 2-2,5 lần.
    if big:
        im.save(path, 'WEBP', quality=95, alpha_quality=100, method=4, exact=True)
    else:
        im.save(path, 'WEBP', lossless=True, quality=70, method=4, exact=True)
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:10]


def bbox(cell, step=1):
    """Hộp bao mọi điểm có alpha > 0 (không bỏ quầng mờ), căn theo bội số `step`."""
    ys, xs = np.where(np.array(cell)[..., 3] > 0)
    if not len(xs):
        return None
    x0, y0 = xs.min() // step * step, ys.min() // step * step
    x1 = min(cell.width, -(-(xs.max() + 1) // step) * step)
    y1 = min(cell.height, -(-(ys.max() + 1) // step) * step)
    return int(x0), int(y0), int(x1), int(y1)


def crop_entry(cell, path, big=False):
    box = bbox(cell)
    if not box:
        return None
    x0, y0, x1, y1 = box
    return [x0, y0, x1 - x0, y1 - y0, save(cell.crop(box), path, big)]


def big_entry(img, path):
    """Ảnh rời: cắt sát, thu nửa (giữ alpha đúng nhờ nhân trước), tọa độ theo ô Volhaad."""
    box = bbox(img, 2)
    if not box:
        return None
    x0, y0, x1, y1 = box
    part = img.crop(box).convert('RGBa')
    part = part.resize((part.width // 2, part.height // 2), Image.LANCZOS).convert('RGBA')
    v = save(part, path, big=True)
    return [BIG_ORIGIN[0] + x0 // 2, BIG_ORIGIN[1] + y0 // 2, part.width, part.height, v]


def main():
    for sub in ('pose', 'fx', 'back', 'front', 'loop'):
        os.makedirs(os.path.join(OUT, sub), exist_ok=True)
        for name in os.listdir(os.path.join(OUT, sub)):
            os.remove(os.path.join(OUT, sub, name))

    data = {'cell': [512, 384], 'foot': list(FOOT), 'fxOrigin': list(FX_ORIGIN), 'moves': {}}
    for key, (_, total) in MOVES.items():
        body, fx = poses(key), effects(key)
        assert len(body) == total and len(fx) == total, (key, len(body), len(fx))
        data['moves'][key] = {
            'pose': [crop_entry(c, os.path.join(OUT, 'pose', f'{key}{i + 1:02d}.webp'), True)
                     for i, c in enumerate(body)],
            'fx': [crop_entry(c, os.path.join(OUT, 'fx', f'{key}{i + 1:02d}.webp'))
                   for i, c in enumerate(fx)],
        }
    kl = data['moves']['kl']
    for layer in BIG_LAYERS:
        frames = big_frames(layer)
        kl[layer] = [big_entry(frames[n], os.path.join(OUT, layer, f'kl{n:02d}.webp')) if n in frames else None
                     for n in range(1, MOVES['kl'][1] + 1)]

    # Dáng đứng yên = khung 01 của Đinh Hồn (cũng là thế chờ mở đầu mọi chiêu),
    # nên ngoại hình và tông màu khớp hẳn với lúc ra đòn.
    guard = poses('dt1')[0]
    data['idle'] = crop_entry(guard, os.path.join(OUT, 'loop', 'idle.webp'))
    x0, y0, x1, _ = bbox(guard)
    head = guard.crop((x0, y0, x1, FOOT[1] + 4))
    data['portrait'] = [head.width, head.height, save(head, os.path.join(OUT, 'loop', 'portrait.webp'))]
    with open(DATA, 'w', encoding='utf8') as f:
        f.write('const VH_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
    print('idle', data['idle'], 'portrait', data['portrait'])
    for key, m in data['moves'].items():
        print(key, len(m['pose']), 'pose', sum(e is None for e in m['fx']), 'fx trống',
              *(f'{layer} {sum(e is not None for e in m[layer])}' for layer in BIG_LAYERS if layer in m))


if __name__ == '__main__':
    main()
