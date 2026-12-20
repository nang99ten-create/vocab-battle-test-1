# Dựng ảnh Ariael (bộ "người giữ sách") từ gói ariael.zip -> sprites/ariael + public/ardata.js
#   python3 tools/build_ariael_book.py --src <thư mục đã giải nén ariael.zip>
#
# Gói ảnh (xem mo_ta_chieu.md + frames.json trong gói):
#   - 24 khung/giây; tư thế là ô 576 x 576, gốc chân `root` (288, 544), hiển thị trên sân mẫu 1920 x 1080 với `display_scale`
#     tại `root_stage`; người đứng chờ (khung 1 của Thánh Thư Trùy) cao ~462 px ảnh.
#   - hiệu ứng: `pivot` (px ảnh) đặt tại `anchor` (điểm trên tư thế, hoặc tên trong `anchors` = tọa độ sân mẫu).
#   - parts: sách, dấu câu, miếng cảnh giấy (có `fold` = hai đầu nếp gấp ở chân miếng dựng).
# Mọi ảnh được cắt sát phần nhìn thấy; tọa độ trong ardata.js vẫn theo ảnh gốc (kèm độ lệch cắt ox, oy).
import argparse, hashlib, json, os, shutil
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'sprites', 'ariael')
DATA = os.path.join(ROOT, 'public', 'ardata.js')
CHON = os.path.join(ROOT, 'sprites', 'chon', 'c13.webp')
MOVES = {'danh_thuong_1': 'dt1', 'danh_thuong_2': 'dt2', 'lien_kich': 'lk', 'ket_lieu': 'kl'}
FX_MAX = 1400           # cạnh dài nhất của ảnh hiệu ứng lưu lại (ảnh to hơn thì thu nhỏ, ghi lại tỉ lệ k)


def ver(path):
    with open(path, 'rb') as f:
        return hashlib.sha1(f.read()).hexdigest()[:8]


def save(im, path, q):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=q, method=5)
    return ver(path)


def job(args):
    """Cắt sát, thu nhỏ nếu quá lớn. Trả [ox, oy, w, h, k, v]: (ox, oy) là góc cắt trong ảnh gốc, k = tỉ lệ đã thu."""
    src, dst, limit, q = args
    im = Image.open(src).convert('RGBA')
    bb = im.getbbox() or (0, 0, 1, 1)
    c = im.crop(bb)
    k = min(1, limit / max(c.size))
    if k < 1:
        c = c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS)
    return [bb[0], bb[1], c.width, c.height, round(k, 5), save(c, dst, q)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    src = ap.parse_args().src
    fj = json.load(open(os.path.join(src, 'frames.json')))
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    pool = ProcessPoolExecutor(max(2, os.cpu_count() or 2))
    data = {'fps': fj['fps'], 'fighter_ground': fj['fighter_ground'], 'target_ground': fj['target_ground'],
            'anchors': fj['anchors'], 'moves': {}, 'parts': {}}

    # ----- đứng chờ = khung 1 của Thánh Thư Trùy (gốc chân 288, 544) -----
    r = job((os.path.join(src, 'danh_thuong_1/nhan_vat/001.png'), os.path.join(OUT, 'loop', 'idle.webp'), 9999, 86))
    data['idle'] = {'ox': r[0], 'oy': r[1], 'w': r[2], 'h': r[3], 'root': [288, 544], 'v': r[5]}
    ref = Image.open(os.path.join(src, 'anh_goc/ARIAEL.webp')).convert('RGBA')
    nho = ref.copy()
    nho.thumbnail((300, 400), Image.LANCZOS)
    data['nho'] = {'w': nho.width, 'h': nho.height, 'v': save(nho, os.path.join(OUT, 'loop', 'nho.webp'), 86)}
    if os.path.exists(CHON):
        old = Image.open(CHON)
        card = Image.open(os.path.join(OUT, 'loop', 'idle.webp')).convert('RGBA')        # thẻ chọn ngoài phòng chờ: dáng đứng không nền
        card = card.crop(card.getchannel('A').getbbox())
        kc = min(old.width / card.width, old.height * .97 / card.height)
        card = card.resize((round(card.width * kc), round(card.height * kc)), Image.LANCZOS)
        bg = Image.new('RGBA', old.size, (0, 0, 0, 0))
        bg.paste(card, ((old.width - card.width) // 2, old.height - card.height), card)
        bg.save(CHON, 'WEBP', quality=86, method=5)
        data['chon'] = ver(CHON)

    # ----- miếng rời: sách, dấu câu, cảnh giấy, ảnh cận -----
    jobs = {}
    for path, p in fj['parts'].items():
        name = os.path.splitext(path)[0].replace('/', '_')
        lim = 900 if 'can_mat' in path else 1200
        jobs[path] = (pool.submit(job, (os.path.join(src, path), os.path.join(OUT, 'part', name + '.webp'), lim, 86)), name, p)
    for path, (f, name, p) in jobs.items():
        data['parts'][name] = {**p, 'img': f.result()}

    # ----- từng chiêu -----
    for key, move in MOVES.items():
        mv = fj['moves'][key]
        poses = list(pool.map(job, [(os.path.join(src, fr['file']), os.path.join(OUT, 'pose', '%s%02d.webp' % (move, i + 1)), 9999, 84)
                                    for i, fr in enumerate(mv['frames'])]))
        frames = []
        for fr, img in zip(mv['frames'], poses):
            frames.append({k: fr[k] for k in ('frame', 'pen_tip', 'chain_wrist', 'book_center', 'stage_book_center', 'root', 'hit',
                                               'display_scale', 'root_stage') if k in fr} | {'img': img})
        fx_jobs = []
        for i, e in enumerate(mv['effects']):
            name = os.path.splitext(os.path.basename(e['file']))[0]
            fx_jobs.append((os.path.join(src, e['file']), os.path.join(OUT, 'fx', move + '_' + name + '.webp'), FX_MAX, 84))
        fx_img = list(pool.map(job, fx_jobs))
        effects = []
        for e, img in zip(mv['effects'], fx_img):
            name = os.path.splitext(os.path.basename(e['file']))[0]
            effects.append({k: v for k, v in e.items() if k != 'file'} | {'n': name, 'img': img})
        out = {'name': mv['name'], 'hits': mv['hits'], 'frames': frames, 'fx': effects}
        for k in ('target_at_hit', 'tail', 'fx_tail_until', 'paper_base', 'voice'):
            if k in mv:
                out[k] = mv[k]
        if 'cut_ins' in mv:
            out['cut_ins'] = [{'at': c['at'], 'hold_ms': c['hold_ms'], 'part': 'ket_lieu_can_mat_' + os.path.splitext(os.path.basename(c['file']))[0]}
                              for c in mv['cut_ins']]
        data['moves'][move] = out
        print(move, len(poses), 'tư thế,', len(effects), 'hiệu ứng')

    with open(DATA, 'w', encoding='utf-8') as f:
        f.write('// Sinh tự động bởi tools/build_ariael_book.py, đừng sửa tay.\nconst ARD = ')
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')
    total = sum(os.path.getsize(os.path.join(d, n)) for d, _, ns in os.walk(OUT) for n in ns)
    print('xong:', round(total / 1e6, 1), 'MB ảnh,', os.path.getsize(DATA), 'byte dữ liệu')


if __name__ == '__main__':
    main()
