# Dựng ảnh Amanzo (Pháp Sư Rừng) từ gói Phap_Su_Rung.zip -> sprites/amanzo + public/amanzo-data.js
#   python3 tools/build_amanzo_forest.py --src <thư mục Phap_Su_Rung> --portrait <ảnh chân dung.png>
#
# Gói ảnh: khung cảnh 1536 x 864, mặt sân y = 766, pháp sư neo ở (308, 766), điểm tác động mẫu x = 1080.
# Mọi tọa độ trong amanzo-data.js tính theo khung cảnh đó (pháp sư đứng bên trái).
# Mỗi ảnh được cắt sát, khung trùng nhau dùng chung một tệp.
#
# Cách ghim (mode) của từng mảnh hiệu ứng / cây:
#   m  đi theo pháp sư            g  đi theo chỗ đứng của địch (mặt đất)
#   c  bám ngực địch (đi theo cả lúc địch bị đẩy)
#   t  bay giữa hai người: dời theo tỉ lệ vị trí tâm ảnh giữa a và b
#   s  dải giữa của vệt bay: kéo giãn để mép trái dính pháp sư, mép phải dính địch
# Hiệu ứng vệt bay (cành, vệt cỏ, đường hạt) được chia 3 mảnh tại x = a và x = b.
import argparse, hashlib, json, os, shutil
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

STAGE = (1536, 864)
MAGE_AT = (-44, 206)          # góc trên trái ảnh pháp sư trong khung cảnh
UNIT = .95                    # đơn vị game trên mỗi px ảnh
MOVES = {'dt1': '01_Gieo_Hoa', 'dt2': '02_Nam_Bat', 'lk': '03_Mot_Doi_Cay', 'kl': '04_Vuon_Doi'}
PLANT_DIR = {'lk': 'Cay_bon_mua', 'kl': 'Cay_an_thit'}
SCALE = {'mage': 1, 'plant': .8, 'fx': .8}
QUALITY = {'mage': 84, 'plant': 80, 'fx': 78}
# Giữ hình lâu hơn ở tranh cận cảnh của kết liễu (gốc 13 nhịp).
HOLD = {'kl': {5: 10, 20: 10, 66: 13}}
CUT_SPAN = {'dt1': (600, 1000), 'dt2': (480, 860), 'lk': (480, 860), 'kl': (480, 790)}


def fx_mode(move, i):
    if move == 'dt1':
        return 'm' if i <= 8 else 'span:c' if i <= 10 else 'c'
    if move == 'dt2':
        return 'm' if i <= 13 else 'span:g'
    if move == 'lk':
        return 'm' if i <= 3 else 't' if i == 4 or i >= 73 else 'g'
    return 'm' if i <= 9 or i >= 91 else 'span:g' if i <= 17 else 'g'


def plant_mode(move, i):
    if move == 'lk':
        return 'm' if i <= 3 else 't' if i == 4 else 'g'
    return 't' if i >= 66 else 'g'


def fx_layer(move, i):
    if move == 'dt2' and i >= 14:
        return 'back'                       # nấm mọc sau lưng địch, địch đứng trên mũ nấm
    if move == 'lk' and 5 <= i <= 12:
        return 'back'                       # vầng sáng ở gốc cây
    if move == 'kl' and 25 <= i <= 35:
        return 'back'                       # vòng phép quanh gốc quái cây
    return 'front'


def bbox(im, thr=8):
    return im.split()[-1].point(lambda v: 255 if v > thr else 0).getbbox()


def encode(job):
    src, box, out, scale, quality = job
    im = Image.open(src).convert('RGBA').crop(box)
    if scale != 1:
        im = im.resize((max(1, round(im.width * scale)), max(1, round(im.height * scale))), Image.LANCZOS)
    im.save(out, 'WEBP', quality=quality, method=4, alpha_quality=90)
    return out, hashlib.md5(open(out, 'rb').read()).hexdigest()[:8]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    ap.add_argument('--portrait', required=True)
    ap.add_argument('--root', default=os.path.join(os.path.dirname(__file__), '..'))
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    out = os.path.join(root, 'sprites', 'amanzo')
    shutil.rmtree(out, ignore_errors=True)
    for d in ('mage', 'plant', 'fx', 'cut', 'part', 'loop'):
        os.makedirs(os.path.join(out, d), exist_ok=True)

    jobs, img, seen, time = [], {}, {}, {}

    def add(kind, path, box, scene_xy, mode='m', layer='back', span=None):
        """Đăng ký một mảnh ảnh; trả về tên dùng trong timeline (mảnh trùng pixel dùng chung tên)."""
        im = Image.open(path).convert('RGBA').crop(box)
        key = hashlib.md5(im.tobytes() + repr((kind, mode, layer, span, scene_xy)).encode()).hexdigest()
        if key in seen:
            return seen[key]
        name = f'{kind[0]}{len([n for n in img if n[0] == kind[0]]) + 1:03d}'
        seen[key] = name
        file = os.path.join(out, kind, name + '.webp')
        jobs.append((path, box, file, SCALE[kind], QUALITY[kind]))
        img[name] = {'k': kind, 'x': scene_xy[0], 'y': scene_xy[1], 'w': box[2] - box[0], 'h': box[3] - box[1],
                     'm': mode, 'z': layer, **({'ab': span} if span else {})}
        return name

    for move, folder in MOVES.items():
        base = os.path.join(a.src, folder)
        tl = json.load(open(os.path.join(base, 'timeline.json')))['timeline']
        rows = []
        for e in tl:
            mage = plant = None
            fx = []
            if e.get('mage'):
                p = os.path.join(base, 'Phap_su', f"{e['mage']:03d}.png")
                b = bbox(Image.open(p))
                mage = add('mage', p, b, (b[0] + MAGE_AT[0], b[1] + MAGE_AT[1]))
            if e.get('plant'):
                p = os.path.join(base, PLANT_DIR[move], f"{e['plant']:03d}.png")
                b = bbox(Image.open(p))
                plant = add('plant', p, b, b[:2], plant_mode(move, e['plant']), 'back')
            if e.get('fx'):
                i = e['fx']
                p = os.path.join(base, 'Hieu_ung', f'{i:03d}.png')
                b = bbox(Image.open(p))
                mode, layer = fx_mode(move, i), fx_layer(move, i)
                if b and mode.startswith('span:'):
                    end = mode[5:]
                    lo, hi = CUT_SPAN[move]
                    # dải trái theo pháp sư, dải giữa kéo giãn, dải phải theo địch
                    parts = [(b[0], min(b[2], lo), 'm', None), (max(b[0], lo), min(b[2], hi), 's', (lo, hi)), (max(b[0], hi), b[2], end, None)]
                    for x0, x1, m, span in parts:
                        if x1 - x0 < 4:
                            continue
                        q = Image.open(p).crop((x0, b[1], x1, b[3]))
                        qb = bbox(q)
                        if not qb:
                            continue
                        if m == 's':          # dải giữa giữ nguyên bề ngang để phép kéo giãn khớp hai mép
                            box = (x0, b[1] + qb[1], x1, b[1] + qb[3])
                        else:
                            box = (x0 + qb[0], b[1] + qb[1], x0 + qb[2], b[1] + qb[3])
                        fx.append(add('fx', p, box, box[:2], m, layer, span))
                elif b:
                    fx.append(add('fx', p, b, b[:2], mode, layer))
            hold = HOLD.get(move, {}).get(e['tick'], e.get('hold', 1))
            rows.append([e['tick'], hold, mage, plant, fx, e.get('cutin')])
        time[move] = rows

    # Tranh cận cảnh của kết liễu
    cut = {}
    for c in 'ABC':
        p = os.path.join(a.src, MOVES['kl'], 'Can_canh', c + '.png')
        im = Image.open(p).convert('RGB').resize((560, 840), Image.LANCZOS)
        f = os.path.join(out, 'cut', c + '.webp')
        im.save(f, 'WEBP', quality=80, method=4)
        cut[c] = [560, 840, hashlib.md5(open(f, 'rb').read()).hexdigest()[:8]]

    # Hạt rời: cánh hoa, quả, lá thu, tuyết (12 khung xoay vòng, tâm ở giữa)
    part = {}
    for name, folder in (('petal', 'Canh_hoa'), ('fruit', 'Qua_chin'), ('leaf', 'La_thu'), ('snow', 'Tuyet')):
        part[name] = []
        for i in range(1, 13):
            p = os.path.join(a.src, MOVES['lk'], 'Hat_roi', folder, f'{i:03d}.png')
            im = Image.open(p).convert('RGBA').resize((96, 96), Image.LANCZOS)
            f = os.path.join(out, 'part', f'{name}{i:02d}.webp')
            im.save(f, 'WEBP', quality=80, method=4)
            part[name].append(hashlib.md5(open(f, 'rb').read()).hexdigest()[:8])

    # Dáng đứng = khung 1 của đòn thường; chân dung = ảnh nhân vật đầy đủ
    p = os.path.join(a.src, MOVES['dt1'], 'Phap_su', '001.png')
    im = Image.open(p).convert('RGBA')
    b = bbox(im, 20)
    idle = im.crop(b)
    f = os.path.join(out, 'loop', 'idle.webp')
    idle.save(f, 'WEBP', quality=88, method=6)
    idle_meta = [idle.width, idle.height, 352 - b[0], 560 - b[1], hashlib.md5(open(f, 'rb').read()).hexdigest()[:8]]
    im = Image.open(a.portrait).convert('RGBA')
    im = im.crop(bbox(im, 20))
    im = im.resize((round(im.width * 640 / im.height), 640), Image.LANCZOS)
    f = os.path.join(out, 'loop', 'portrait.webp')
    im.save(f, 'WEBP', quality=86, method=6)
    portrait = [im.width, im.height, hashlib.md5(open(f, 'rb').read()).hexdigest()[:8]]
    shutil.copy(f, os.path.join(out, 'nho.webp'))      # bảng chọn nhân vật đọc ảnh này

    with ProcessPoolExecutor(2) as pool:
        for file, v in pool.map(encode, jobs, chunksize=8):
            img[os.path.basename(file)[:-5]]['v'] = v

    data = {
        'stage': STAGE, 'ground': 766, 'anchor': [308, 766], 'impact': 1080, 'stand': 420, 'unit': UNIT,
        'scale': SCALE, 'idle': idle_meta, 'portrait': portrait, 'cut': cut, 'part': part,
        'img': {n: [d['k'][0], d['x'], d['y'], d['w'], d['h'], d['m'], d['z'], d['v']] + ([d['ab']] if 'ab' in d else []) for n, d in img.items()},
        'time': time
    }
    js = '/* Amanzo – Pháp Sư Rừng: số đo ảnh, sinh bởi tools/build_amanzo_forest.py. Không sửa tay. */\n'
    js += 'window.AMZ_DATA=' + json.dumps(data, separators=(',', ':'), ensure_ascii=False) + ';\n'
    open(os.path.join(root, 'public', 'amanzo-data.js'), 'w').write(js)
    total = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(out) for f in fs)
    print(len(img), 'mảnh ảnh,', round(total / 1e6, 1), 'MB')


if __name__ == '__main__':
    main()
