"""Levi Hydrosmind – pháp sư nước tứ thức (gói Phap-Su-Nuoc-Tu-Thuc.zip).

    python3 tools/build_levi.py

Nguồn: gemini_raw/levi-hydrosmind/<chiêu>/01-Dong-tac (bảng động tác 3x2 ô
512x384, mốc chân 224,353) và 02-Hieu-ung (dải 3 ô 512x512, hoặc một ảnh
1920x960 mỗi khung), kèm Mo-ta-*.txt.
Ra:    sprites/levi-hydrosmind/pose/<chiêu>NN.webp, fx/<chiêu>NN.webp,
       loop/{idle,portrait}.webp và public/levi-data.js.

Mỗi khung chỉ được cắt sát phần có hình; độ lệch (ox, oy) so với góc trên trái
ô gốc và cỡ ô gốc (cw, ch) được giữ lại, nên trong game các điểm neo trong mô tả
(tính từ góc trên trái từng ô) vẫn dùng được nguyên. Không đổi tỉ lệ ảnh.
"""
import glob, hashlib, json, os, re
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'gemini_raw', 'levi-hydrosmind')
OUT = os.path.join(ROOT, 'sprites', 'levi-hydrosmind')
DATA = os.path.join(ROOT, 'public', 'levi-data.js')
PAD = 4
FOOT = (224, 353)
BIG_SCALE = 0.6
MOVES = {  # khóa trong game: (thư mục chiêu, số khung)
    'dt1': ('01-Thuong-Nhat-Diem-Xuyen-Tam', 12),
    'dt2': ('02-Thuong-Chiet-Lang', 12),
    'lk': ('03-Lien-Kich-Thien-Kinh-Hoi-Luu', 48),
    'kl': ('04-Ket-Lieu-Thien-Hai-Dao-Huyen', 48),
}


def frames_of(folder, rows):
    """Cắt mọi tệp trong thư mục theo khoảng khung trong tên (…-01-06.png, …-FX-10.png)."""
    cells = {}
    for path in glob.glob(os.path.join(folder, '*.png')):
        m = re.search(r'-(\d+)(?:-(\d+))?\.png$', path)
        start = int(m.group(1))
        end = int(m.group(2) or start)
        img = Image.open(path).convert('RGBA')
        count = end - start + 1
        cols = count // rows
        cw, ch = img.width // cols, img.height // rows
        for i in range(count):
            r, c = divmod(i, cols)
            cells[start + i] = img.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch))
    return [cells[i] for i in sorted(cells)]


def save(im, path):
    im.save(path, 'WEBP', quality=90, method=6, alpha_quality=95)
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:10]


def bbox(cell, threshold):
    ys, xs = np.where(np.array(cell)[..., 3] > threshold)
    if not len(xs):
        return None
    return (max(0, xs.min() - PAD), max(0, ys.min() - PAD),
            min(cell.width, xs.max() + 1 + PAD), min(cell.height, ys.max() + 1 + PAD))


def crop_entry(cell, path, threshold, with_cell=False):
    box = bbox(cell, threshold)
    if not box:
        return None
    x0, y0, x1, y1 = map(int, box)
    part = cell.crop(box)
    if cell.width > 1000:
        # Ảnh rộng 1920x960 của Kết Liễu: lưu 60% cỡ gốc cho nhẹ; game vẽ theo
        # cỡ gốc (w, h trong dữ liệu) nên vị trí và tỉ lệ không đổi.
        part = part.resize((round(part.width * BIG_SCALE), round(part.height * BIG_SCALE)), Image.LANCZOS)
    entry = [x0, y0, x1 - x0, y1 - y0, save(part, path)]
    return entry + [cell.width, cell.height] if with_cell else entry


def main():
    for sub in ('pose', 'fx', 'loop'):
        os.makedirs(os.path.join(OUT, sub), exist_ok=True)
        for name in os.listdir(os.path.join(OUT, sub)):
            os.remove(os.path.join(OUT, sub, name))

    data = {'cell': [512, 384], 'foot': list(FOOT), 'moves': {}}
    for key, (folder, total) in MOVES.items():
        poses = frames_of(os.path.join(RAW, folder, '01-Dong-tac'), 2)
        effects = frames_of(os.path.join(RAW, folder, '02-Hieu-ung'), 1)
        assert len(poses) == total and len(effects) == total, (key, len(poses), len(effects))
        data['moves'][key] = {
            'pose': [crop_entry(c, os.path.join(OUT, 'pose', f'{key}{i + 1:02d}.webp'), 8)
                     for i, c in enumerate(poses)],
            'fx': [crop_entry(c, os.path.join(OUT, 'fx', f'{key}{i + 1:02d}.webp'), 3, True)
                   for i, c in enumerate(effects)],
        }

    # Dáng đứng yên = khung 01 của Nhất Điểm Xuyên Tâm (thế trụ, trục dựng sát ngực),
    # cùng ngoại hình và tông màu với các khung ra đòn.
    guard = frames_of(os.path.join(RAW, MOVES['dt1'][0], '01-Dong-tac'), 2)[0]
    idle = crop_entry(guard, os.path.join(OUT, 'loop', 'idle.webp'), 8)
    x0, y0, x1, _ = bbox(guard, 8)
    head = guard.crop((x0, y0, x1, FOOT[1] + PAD))
    portrait = [head.width, head.height, save(head, os.path.join(OUT, 'loop', 'portrait.webp'))]
    data['idle'] = idle
    data['portrait'] = portrait
    with open(DATA, 'w', encoding='utf8') as f:
        f.write('const LH_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
    print('idle', idle, 'portrait', portrait)
    for key, m in data['moves'].items():
        print(key, len(m['pose']), 'pose', sum(e is None for e in m['fx']), 'fx trống')


if __name__ == '__main__':
    main()
