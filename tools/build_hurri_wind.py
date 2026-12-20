# Dựng ảnh Hurri Kaine (Sát Thủ Gió) từ gói sat_thu_gio.zip -> sprites/hurri-kaine + public/hurri-data.js
#   python3 tools/build_hurri_wind.py --src <thư mục đã giải nén sat_thu_gio.zip>
#
# Gói ảnh (xem mo_ta_chieu.md + frames.json trong gói):
#   - mỗi tư thế 704 x 640, người đứng cao 480 px, điểm trụ pivot_px theo từng khung
#   - ảnh đứng chờ dang_dung.png 1200 x 1522, trụ (600, 1446), hiển thị ở 34.68 % để khớp chiều cao
#   - hiệu ứng: độ rộng gợi ý theo chiều cao người đứng (riêng nét cắt màn hình theo bề rộng màn hình)
#   - vết cắt gió (vẽ riêng bằng ChatGPT): <src>/vet_cat/sheet1.png + sheet2.png, mỗi tờ 2 cột x 2 hàng ô 1024 x 256,
#     đọc trái sang phải, trên xuống dưới = 8 khung; đường cắt nằm ngang ở y = 128 của ô, từ x = 64 đến x = 960
# Mọi ảnh được cắt sát phần nhìn thấy; hiệu ứng lưu ở ~0.85 px cho mỗi px tư thế, tối đa 1600 px.
# Tọa độ trong hurri-data.js giữ nguyên theo khung tư thế 704 x 640 của gói.
import argparse, hashlib, json, os, shutil
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'sprites', 'hurri-kaine')
DATA = os.path.join(ROOT, 'public', 'hurri-data.js')
MOVES = {'danh_thuong_1': 'dt1', 'danh_thuong_2': 'dt2', 'lien_kich': 'lk', 'ket_lieu': 'kl'}
BODY = 480
FX_DENSITY = .85            # px ảnh hiệu ứng lưu trên mỗi px tư thế
FX_MAX = 2000
FX_GROW = 4                 # hiệu ứng gió hiển thị to gấp bốn gợi ý của gói (trừ lá và nét cắt màn hình)
FX_KEEP = {'la_dung', 'la_tach', 'nua_la'}
KNIFE_LEN = 280             # px chiều dài dao lưu trong ảnh (hiển thị ~0.26 thân người)


def ver(path):
    with open(path, 'rb') as f:
        return hashlib.sha1(f.read()).hexdigest()[:8]


def save(im, path, q):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=q, method=5)
    return ver(path)


def job_pose(args):
    src, dst = args
    im = Image.open(src).convert('RGBA')
    bb = im.getbbox()
    return [bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1], save(im.crop(bb), dst, 84)]


def job_fx(args):
    src, dst, rect, width_px = args
    im = Image.open(src).convert('RGBA').crop(tuple(rect))
    w, h = im.size
    k = min(1, width_px / w, FX_MAX / w)
    if k < 1:
        im = im.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
    return [im.size[0], im.size[1], save(im, dst, 80)]


def job_gray(args):
    src, dst, size = args
    im = Image.open(src).convert('RGBA')
    im = im.crop(im.getbbox())
    im.thumbnail((size, size), Image.LANCZOS)
    a = im.getchannel('A')
    g = im.convert('L').point(lambda v: int(v * .86 + 18)).convert('RGBA')
    g.putalpha(a)
    v1 = save(im, dst + '.webp', 82)
    v2 = save(g, dst + '_x.webp', 82)
    return [im.size[0], im.size[1], v1, v2]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    src = ap.parse_args().src
    fj = json.load(open(os.path.join(src, 'frames.json')))
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    pool = ProcessPoolExecutor(max(2, os.cpu_count() or 2))
    data = {'body': BODY, 'canvas': fj['actor_canvas_px'], 'moves': {}}

    # ----- ảnh đứng chờ: thu về tỉ lệ tư thế, cắt sát -----
    idle = fj['idle']
    im = Image.open(os.path.join(src, idle['path'])).convert('RGBA')
    k = idle['relative_scale']
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    bb = im.getbbox()
    piv = (idle['pivot_px'][0] * k - bb[0], idle['pivot_px'][1] * k - bb[1])
    cut = im.crop(bb)
    data['idle'] = [cut.width, cut.height, round(piv[0], 1), round(piv[1], 1), save(cut, os.path.join(OUT, 'loop', 'idle.webp'), 86)]
    por = cut.copy()
    por.thumbnail((300, 360), Image.LANCZOS)
    data['portrait'] = [por.width, por.height, save(por, os.path.join(OUT, 'loop', 'portrait.webp'), 86)]

    # ----- dao: 8 hướng, chuẩn hóa chiều dài -----
    knives = []
    for i, kn in enumerate(fj['knives']):
        im = Image.open(os.path.join(src, kn['path'])).convert('RGBA')
        bb = im.getbbox()
        s = kn['scale_to_100px'] * KNIFE_LEN / 100
        c = im.crop(bb)
        c = c.resize((max(1, round(c.width * s)), max(1, round(c.height * s))), Image.LANCZOS)
        ring = ((kn['ring_px'][0] - bb[0]) * s, (kn['ring_px'][1] - bb[1]) * s)
        tip = ((kn['tip_px'][0] - bb[0]) * s, (kn['tip_px'][1] - bb[1]) * s)
        knives.append([kn['angle_deg'], c.width, c.height, round(ring[0], 1), round(ring[1], 1), round(tip[0], 1), round(tip[1], 1),
                       save(c, os.path.join(OUT, 'knife', '%d.webp' % (i + 1)), 86)])
    data['knives'] = knives

    # ----- lá và bụi rời (bản màu + bản xám cho thế giới ngừng thở) -----
    loose = {}
    futs = {}
    for p in fj['loose']:
        name = os.path.splitext(os.path.basename(p))[0]
        futs[name] = pool.submit(job_gray, (os.path.join(src, p), os.path.join(OUT, 'part', name), 128))
    for name, f in futs.items():
        loose[name] = f.result()
    data['loose'] = loose

    # ----- từng chiêu -----
    for key, move in MOVES.items():
        mv = fj['moves'][key]
        poses = list(pool.map(job_pose, [(os.path.join(src, f), os.path.join(OUT, 'pose', '%s%02d.webp' % (move, i + 1)))
                                          for i, f in enumerate(mv['actor_files'])]))
        pb = mv['playback']
        out = {
            'name': mv['name'], 'dur': mv['duration_ms'], 'poses': poses,
            # [khung, tư thế, bắt đầu ms, kéo dài ms]
            'frames': [[p['frame'], p['pose'], round(p['start_ms'], 3), round(p['duration_ms'], 3)] for p in pb],
            'pivot': [p['pivot_px'] for p in pb], 'hand': [p.get('hand_px') for p in pb], 'toe': [p.get('toe_px') for p in pb],
            'motion': mv['motion'], 'hits': mv['hit_frames'], 'cuts': mv['cut_pairs'],
        }
        heel = {p['frame']: p['heel_px'] for p in pb if 'heel_px' in p}
        if heel:
            out['heel'] = heel
        ring = {p['frame']: p.get('ring_socket_px') or p.get('ring_sockets_px') for p in pb if 'ring_socket_px' in p or 'ring_sockets_px' in p}
        if ring:
            out['ring'] = ring
        for k2 in ('step_events', 'air_steps', 'catch_frames', 'sheath', 'place_events', 'engine_actions', 'heel_hit'):
            if k2 in mv:
                out[k2] = mv[k2]
        if mv.get('cutins'):
            cuts = []
            for c in mv['cutins']:
                im = Image.open(os.path.join(src, c['path'])).convert('RGBA')
                im = im.crop(im.getbbox())
                im.thumbnail((640, 900), Image.LANCZOS)
                name = os.path.splitext(os.path.basename(c['path']))[0]
                cuts.append([c['start'], c['end'], im.width, im.height, save(im, os.path.join(OUT, 'cut', move + name + '.webp'), 84)])
            out['cutins'] = cuts
        fx = []
        for e in mv['effects']:
            screen = e.get('width_units') == 'screen'
            jobs = []
            for i, f in enumerate(e['files']):
                w = (1400 if screen else e['width'][i] * BODY * FX_DENSITY * (1 if e['name'] in FX_KEEP else FX_GROW))
                jobs.append((os.path.join(src, f), os.path.join(OUT, 'fx', '%s_%s%d.webp' % (move, e['name'], i + 1)), e['visible_rects_px'][i], w))
            files = list(pool.map(job_fx, jobs))
            item = {'n': e['name'], 'layer': e['layer'], 'w': e['width'], 'screen': screen, 'f': e['frames'],
                    't': [round(t, 3) for t in e['trigger_ms']], 'end': round(e['end_exclusive_ms'], 3), 'files': files}
            for k2 in ('pivot', 'hold_until', 'sockets', 'follow', 'offset_above_hand', 'freeze_toe_at', 'height_in_body_heights'):
                if k2 in e:
                    item[k2] = e[k2]
            fx.append(item)
        out['fx'] = fx
        data['moves'][move] = out
        print(move, len(poses), 'tư thế,', sum(len(e['files']) for e in fx), 'ảnh hiệu ứng')

    # ----- vết chém gió lưỡi liềm (vẽ bằng ChatGPT): <src>/vet_cat2/a1.png + a2.png = bộ A, b1.png + b2.png = bộ B.
    # Mỗi tờ 1408 x 704, chia 2 x 2 ô 704 x 352 = 4 khung; mỗi bộ 8 khung. Đo ở khung 2: lưỡi liềm chạy từ x 42 tới 662,
    # hai đầu ở y ~120, giữa cung ở y ~212; mốc neo đường cắt đặt ở y 175 (giữa dây cung và đáy cung).
    cut_dir = os.path.join(src, 'vet_cat2')
    if os.path.isdir(cut_dir):
        sets = []
        for name in ('a', 'b'):
            frames = []
            for sheet in (name + '1.png', name + '2.png'):
                im = Image.open(os.path.join(cut_dir, sheet)).convert('RGBA')
                cw, chh = im.width // 2, im.height // 2
                for r in range(2):
                    for c in range(2):
                        cell = im.crop((c * cw, r * chh, c * cw + cw, r * chh + chh))
                        frames.append(save(cell, os.path.join(OUT, 'fx', 'chem_%s%d.webp' % (name, len(frames) + 1)), 86))
            sets.append(frames)
        data['slash'] = {'cell': [704, 352], 'line': [42, 662, 175], 'sets': sets, 'names': ['a', 'b']}
    # ----- vết chém kết liễu mở toang trên thân (ChatGPT): <src>/vet_cat3/k1.png + k2.png, 2 x 2 ô 704 x 352, 8 khung.
    # Đường chém thẳng ngang: x 45 -> 660, y 176 (đo trên cả 8 khung).
    kl_dir = os.path.join(src, 'vet_cat3')
    if os.path.isdir(kl_dir):
        frames = []
        for sheet in ('k1.png', 'k2.png'):
            im = Image.open(os.path.join(kl_dir, sheet)).convert('RGBA')
            cw, chh = im.width // 2, im.height // 2
            for r in range(2):
                for c in range(2):
                    cell = im.crop((c * cw, r * chh, c * cw + cw, r * chh + chh))
                    frames.append(save(cell, os.path.join(OUT, 'fx', 'chem_k%d.webp' % (len(frames) + 1)), 86))
        data['slash_kl'] = {'cell': [704, 352], 'line': [45, 660, 176], 'v': frames}

    with open(DATA, 'w', encoding='utf-8') as f:
        f.write('// Sinh tự động bởi tools/build_hurri_wind.py, đừng sửa tay.\nconst HK_DATA = ')
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')
    total = sum(os.path.getsize(os.path.join(d, n)) for d, _, ns in os.walk(OUT) for n in ns)
    print('xong:', round(total / 1e6, 1), 'MB ảnh,', os.path.getsize(DATA), 'byte dữ liệu')


if __name__ == '__main__':
    main()
