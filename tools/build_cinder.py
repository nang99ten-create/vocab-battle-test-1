"""Cinder Magma – chiến binh dung nham (gói Chien-Binh-Dung-Nham.zip).

    python3 tools/build_cinder.py [--mids]

Nguồn: gemini_raw/cinder-magma/<chiêu>/{01-Dong-tac,02-Hieu-ung}/*.png
  bảng động tác 3x2 ô 512x384 (mốc chân 224,353), dải hiệu ứng 3x1 ô 512x512,
  riêng kết liễu 10–54 là ảnh hiệu ứng rời 1920x960 (mốc 960,766).
Ra:  sprites/cinder-magma/{pose,fx,mid,loop}/*.webp và public/cinder-data.js.

Mỗi khung chỉ cắt bỏ phần hoàn toàn trong suốt (alpha = 0), nên không mất quầng
sáng mờ hay tàn lửa ở rìa; độ lệch (ox, oy) so với góc trên trái ô gốc được giữ,
nên mọi tọa độ trong mô tả chiêu dùng thẳng được trong game. WebP lưu kênh alpha
không mất dữ liệu, ảnh hiệu ứng lớn 1920x960 giữ nguyên độ phân giải.

--mids: sinh khung giữa bằng RIFE (tools/setup-rife.sh) cho từng cặp khung động
tác liền nhau (n -> n+1); chỉ giữ khung đạt điểm >= 0.5 (tools/mid_lib.py). Game
hiện khung giữa ở nửa sau thời lượng mỗi khung, nên chiêu chạy gấp đôi số khung.
Không có --mids thì giữ nguyên khung giữa đã sinh trước (nếu ảnh nguồn không đổi).
"""
import argparse, hashlib, json, os, re, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'gemini_raw', 'cinder-magma')
OUT = os.path.join(ROOT, 'sprites', 'cinder-magma')
DATA = os.path.join(ROOT, 'public', 'cinder-data.js')
FOOT = (224, 353)
PAD = 4
# Khung giữa RIFE chỉ dùng khi hai khung đủ gần nhau (độ lệch mặt nạ <= MID_MAX_DIST):
# cú vung rìu quá nhanh thì RIFE làm mất lưỡi rìu hoặc nhân đôi đầu. MID_REJECT là các khung
# giữa đã soát bằng mắt thấy lỗi (vệt đen, mất rìu, bóng ma) dù điểm tự động vẫn đạt.
MID_MAX_DIST = 0.43
MID_REJECT = {'dt204', 'dt205', 'dt207', 'lk05', 'lk07', 'lk21', 'lk25', 'lk30', 'lk31', 'lk41',
              'kl01', 'kl07', 'kl08', 'kl22', 'kl30', 'kl31'}
MOVES = {  # khóa trong game: (thư mục, tên tệp, số khung)
    'dt1': ('01-Thuong-Dinh-Hoa-Tam', 'Dinh-Hoa-Tam', 12),
    'dt2': ('02-Thuong-Moc-Dung-Nham', 'Moc-Dung-Nham', 12),
    'lk': ('03-Lien-Kich-Xich-Luan-Doan-Toa', 'Xich-Luan-Doan-Toa', 48),
    'kl': ('04-Ket-Lieu-Lo-Ren-Thien-Thach', 'Lo-Ren-Thien-Thach', 60),
}


def frames_of(folder, stem, total, cell_h, sub):
    """-> list ảnh RGBA theo số khung 1..total (bảng nhiều ô hoặc ảnh rời)."""
    out = {}
    pat = re.compile(re.escape(stem) + r'(?:-FX)?-(\d+)(?:-(\d+))?\.png$')
    for name in os.listdir(os.path.join(RAW, folder, sub)):
        m = pat.match(name)
        if not m:
            continue
        a = int(m.group(1)); b = int(m.group(2) or a)
        img = Image.open(os.path.join(RAW, folder, sub, name)).convert('RGBA')
        if a == b:
            out[a] = img
            continue
        cols, rows = 3, img.height // cell_h
        cw, ch = img.width // cols, img.height // rows
        n = a
        for r in range(rows):
            for c in range(cols):
                out[n] = img.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)); n += 1
        assert n - 1 == b, (name, n)
    assert sorted(out) == list(range(1, total + 1)), (stem, sub, sorted(out))
    return [out[i] for i in range(1, total + 1)]


def save(im, path):
    im.save(path, 'WEBP', quality=95, method=6, alpha_quality=100)  # kênh alpha không mất dữ liệu
    return hashlib.sha1(open(path, 'rb').read()).hexdigest()[:10]


def bbox(a, threshold):
    ys, xs = np.where(a[..., 3] > threshold)
    if not len(xs):
        return None
    return (max(0, xs.min() - PAD), max(0, ys.min() - PAD),
            min(a.shape[1], xs.max() + 1 + PAD), min(a.shape[0], ys.max() + 1 + PAD))


def crop_entry(cell, path, threshold, shrink=1.0):
    b = bbox(np.array(cell), threshold)
    if not b:
        return None
    x0, y0, x1, y1 = (int(v) for v in b)
    part = cell.crop((x0, y0, x1, y1))
    if shrink != 1.0:
        part = part.resize((max(1, round(part.width * shrink)), max(1, round(part.height * shrink))), Image.LANCZOS)
    return [x0, y0, x1 - x0, y1 - y0, save(part, path)]


def build_mids(key, cells, old):
    sys.path.insert(0, os.path.join(ROOT, 'tools'))
    from mid_lib import Sprite, make_mids, pose_distance
    mids = []
    for i in range(len(cells) - 1):
        A = Sprite(np.array(cells[i]), *FOOT)
        B = Sprite(np.array(cells[i + 1]), *FOOT)
        entry = None
        dist = pose_distance(A, B)
        if 0.04 < dist <= MID_MAX_DIST and f'{key}{i + 1:02d}' not in MID_REJECT:
            sp, score, metrics = make_mids(A, B, (0.5,))[0]
            if sp is not None and score >= 0.5:
                path = os.path.join(OUT, 'mid', f'{key}{i + 1:02d}.webp')
                ox, oy = round(FOOT[0] - sp.ax), round(FOOT[1] - sp.ay)
                entry = [ox, oy, sp.w, sp.h, save(Image.fromarray(sp.rgba), path)]
            print(key, i + 1, '->', i + 2, 'score', round(score, 2), metrics, 'OK' if entry else 'LOẠI', flush=True)
        mids.append(entry)
    return mids


def prune_mids(key, cells, mids):
    """Bỏ khung giữa vượt ngưỡng hoặc nằm trong MID_REJECT (không cần chạy lại RIFE)."""
    sys.path.insert(0, os.path.join(ROOT, 'tools'))
    from mid_lib import Sprite, pose_distance
    out = []
    for i, entry in enumerate(mids):
        name = f'{key}{i + 1:02d}'
        if entry and (name in MID_REJECT or pose_distance(Sprite(np.array(cells[i]), *FOOT),
                                                          Sprite(np.array(cells[i + 1]), *FOOT)) > MID_MAX_DIST):
            entry = None
            path = os.path.join(OUT, 'mid', name + '.webp')
            os.path.exists(path) and os.remove(path)
        out.append(entry)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--mids', action='store_true')
    ap.add_argument('--only', default='')
    args = ap.parse_args()
    for sub in ('pose', 'fx', 'mid', 'loop'):
        os.makedirs(os.path.join(OUT, sub), exist_ok=True)
    old = {}
    if os.path.exists(DATA):
        text = open(DATA, encoding='utf8').read()
        old = json.loads(text[text.index('{'):text.rindex('}') + 1])
    data = {'cell': [512, 384], 'foot': list(FOOT), 'moves': {}}
    for key, (folder, stem, total) in MOVES.items():
        poses = frames_of(folder, stem, total, 384, '01-Dong-tac')
        effects = frames_of(folder, stem, total, 512, '02-Hieu-ung')
        fx = []
        for i, c in enumerate(effects):
            big = c.size == (1920, 960)
            e = crop_entry(c, os.path.join(OUT, 'fx', f'{key}{i + 1:02d}.webp'), 0)
            fx.append(e and e + [1 if big else 0])
        move = {
            'pose': [crop_entry(c, os.path.join(OUT, 'pose', f'{key}{i + 1:02d}.webp'), 0)
                     for i, c in enumerate(poses)],
            'fx': fx,
        }
        if args.mids and (not args.only or key in args.only.split(',')):
            move['mid'] = build_mids(key, poses, old)
        else:
            move['mid'] = old.get('moves', {}).get(key, {}).get('mid', [None] * (total - 1))
            move['mid'] = prune_mids(key, poses, move['mid'])
        data['moves'][key] = move

    # Dáng đứng yên = khung 01 Đinh Hỏa Tâm (rìu dựng cạnh vai), cùng ngoại hình với khung ra đòn.
    guard = frames_of(*MOVES['dt1'], 384, '01-Dong-tac')[0]
    data['idle'] = crop_entry(guard, os.path.join(OUT, 'loop', 'idle.webp'), 0)
    a = np.array(guard)
    x0, y0, x1, _ = bbox(a, 0)
    head = guard.crop((x0, y0, x1, FOOT[1] + PAD))
    data['portrait'] = [head.width, head.height, save(head, os.path.join(OUT, 'loop', 'portrait.webp'))]
    with open(DATA, 'w', encoding='utf8') as f:
        f.write('const CM_DATA = ' + json.dumps(data, separators=(',', ':')) + ';\n')
    for key, m in data['moves'].items():
        print(key, len(m['pose']), 'khung,', sum(e is None for e in m['fx']), 'fx trống,',
              sum(e is not None for e in m['mid']), 'khung giữa')


if __name__ == '__main__':
    main()
