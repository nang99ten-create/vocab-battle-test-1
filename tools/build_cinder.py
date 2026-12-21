#!/usr/bin/env python3
"""Dựng ảnh và dữ liệu cho Cinder Magma từ gói cinder_magma (hai phần giải nén chung một thư mục).

    python3 tools/build_cinder.py --src <thư mục gói>

Gói ghi sẵn cách ghép từng nhịp (ticks[j].draw) trên khung mẫu 864 x 486, camera đã tính vào.
Công cụ này:
  * cắt mỗi ảnh theo vùng thực dùng, thu nhỏ vừa đủ nét, ghi WebP vào sprites/cinder-magma/;
  * đổi mọi ô từ tọa độ màn hình mẫu về "tọa độ sân mẫu" (bỏ camera ngang và độ phóng),
    để game tự đặt camera của mình;
  * bỏ hình nộm xám, chỉ giữ khung của nó để đặt đối thủ thật;
  * xếp loại từng lớp: sân / Cinder / bám Cinder / ôm đối thủ / dán màn hình;
  * ghi public/cinder-data.js.
"""
import argparse, json, os, re, shutil, hashlib
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'sprites', 'cinder-magma')
DATA = os.path.join(ROOT, 'public', 'cinder-data.js')
MOVES = {'danh_thuong_1': 'dt1', 'danh_thuong_2': 'dt2', 'lien_kich': 'lk', 'ket_lieu': 'kl'}
XC = 432.0                       # tâm ngang của khung mẫu (camera)
GROUND = {'dt1': 393.0, 'dt2': 394.0, 'lk': 384.0, 'kl': 372.0}   # mặt đất trên khung mẫu (camera phóng quanh đường này)
SHARP = 1.6                      # độ nét dự phòng (màn hình mật độ cao, camera phóng)

# loại lớp: 0 sân, 1 Cinder, 2 bám Cinder, 3 ôm đối thủ, 4 dán màn hình
ANCHOR_CLS = {
    'axe': 2, 'axe_floor': 2, 'axe_arc': 2, 'shaft_floor': 2, 'palm_floor': 2, 'shoulder': 2, 'valve': 2,
    'target_mid': 3, 'target_floor': 3, 'target_center': 3, 'target_feet': 3,
    'camera': 4,
}


def interp(keys, t, i):
    if t <= keys[0][0]:
        return keys[0][i]
    for a, b in zip(keys, keys[1:]):
        if a[0] <= t <= b[0]:
            p = (t - a[0]) / (b[0] - a[0]) if b[0] > a[0] else 0
            return a[i] + (b[i] - a[i]) * p
    return keys[-1][i]


def kl_ending(ticks, name):
    """Kết liễu, đoạn cuối: đối thủ đứng trên đỉnh cột trong lúc Cinder bật nhảy, xoay rìu, lao xuống bổ.
    Cột chỉ nứt đôi sau cú bổ (khung 70), vách tách dần, rồi đối thủ mới rơi giữa hai vách xuống đất.
    (Bản gốc đổi sang vách chẻ từ khung 66 và cho đối thủ rơi trước cú bổ.)"""
    col = lambda e: '_than_cot_' in name(e) or '_dinh_cot_' in name(e)
    che = lambda e: '_hieu_ung_che_' in name(e)
    wave = lambda e: '_hieu_ung_song_' in name(e)
    first = {}
    for t in ticks:
        for e in t['b']:
            if che(e):
                first.setdefault(name(e), e)
    ches = [first[k] for k in sorted(first)]
    # 1) khung 61-65: đứng trên đỉnh cột
    for k in range(86, 92):
        ticks[k]['d'][0] = 1
    # 2) khung 66-69: cột còn nguyên (lặp ảnh thân cột, đỉnh sôi), vẫn đứng trên đỉnh
    for k in range(92, 99):
        src = ticks[86 + (k - 86) % 6]
        ticks[k]['b'] = [e for e in src['b'] if col(e)] + [e for e in ticks[k]['b'] if not che(e) and not wave(e)]
        ticks[k]['F'] = [e for e in src['F'] if col(e)] + [e for e in ticks[k]['F'] if not che(e) and not wave(e)]
        ticks[k]['d'] = [1] + ticks[91]['d'][1:]
    # 3) bổ trúng ở nhịp 99: cắt sang toàn cảnh cột, vách tách dần từng ảnh
    seq = [0, 1, 2, 3, 4, 5, 6, 6, 7]
    for j, k in enumerate(range(99, 108)):
        ticks[k]['b'] = [ches[seq[j]] if che(e) else e for e in ticks[k]['b']]
    ticks[99]['c'] = 1                                # nhịp cắt cảnh: không nội suy đối thủ qua nhịp này
    # 4) đối thủ rơi giữa hai vách (nhịp 99 -> 104), lớp vỏ nham bám theo người
    land = ticks[104]['d']
    gap = ches[2][5] + ches[2][7] / 2                 # giữa khe hai vách
    top = -470.0                                      # gần mép trên khung hình
    poses = [1, 2, 3, 3, 2]
    for j, k in enumerate(range(99, 104)):
        p = (j / 5) ** 2
        cx = gap + ((land[3] + land[5]) / 2 - gap) * min(1, j / 4)
        b = top + (land[6] - top) * p
        old = ticks[k]['d']
        dx, dy = cx - (old[3] + old[5]) / 2, b - old[6]
        ticks[k]['d'] = [poses[j], cx, b, cx, b - 200, cx, b]
        for lst in (ticks[k]['b'], ticks[k]['F']):
            for e in lst:
                if e[10] == 3:
                    e[5] = round(e[5] + dx, 2); e[6] = round(e[6] + dy, 2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    src = ap.parse_args().src
    d = json.load(open(os.path.join(src, 'frames.json')))

    # thư mục -> loại lớp, theo điểm neo khai trong effects / added_effects
    dir_cls = {}
    for m in d['moves'].values():
        for e in m['effects']:
            for f in e['files']:
                dir_cls[os.path.dirname(f)] = ANCHOR_CLS.get(e.get('anchor'), 0)
        for e in m['added_effects']:
            for fr in e['frames']:
                for layer in fr['layers'].values():
                    dir_cls[os.path.dirname(layer['file'])] = ANCHOR_CLS.get(e.get('anchor'), 0)

    def cls_of(path):
        if '/nhan_vat/' in path:
            return 1
        if path.startswith('long_dat/') or '/can_mat/' in path:
            return 4
        return dir_cls.get(os.path.dirname(path), 0)

    # ----- lượt 1: vùng dùng và độ phóng lớn nhất của từng ảnh -----
    use = {}
    for mk, m in d['moves'].items():
        cam = m['display_tracks']['camera_tick_x_zoom']
        for t in m['ticks']:
            z = interp(cam, t['tick'], 2)
            for e in t['draw']:
                f = e['file']
                if f.startswith('khuon_hinh_nom/'):
                    continue
                sx, sy, sw, sh = e['source_xywh']
                k = e['screen_xywh'][2] / max(1, sw)
                if cls_of(f) != 4:
                    k /= z
                u = use.setdefault(f, [sx, sy, sx + sw, sy + sh, 0])
                u[0] = min(u[0], sx); u[1] = min(u[1], sy); u[2] = max(u[2], sx + sw); u[3] = max(u[3], sy + sh)
                u[4] = max(u[4], k)

    # ----- lượt 2: cắt, thu nhỏ, ghi WebP -----
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    files, fid = [], {}
    total = 0
    for f in sorted(use):
        x0, y0, x1, y1, k = use[f]
        im = Image.open(os.path.join(src, f)).convert('RGBA')
        x0, y0 = max(0, x0), max(0, y0)
        x1, y1 = min(im.width, x1), min(im.height, y1)
        im = im.crop((x0, y0, x1, y1))
        sc = min(1.0, k * SHARP * (1.25 if cls_of(f) == 1 else 1))
        w, h = max(1, round(im.width * sc)), max(1, round(im.height * sc))
        if (w, h) != im.size:
            im = im.resize((w, h), Image.LANCZOS)
        name = re.sub(r'[^a-z0-9]+', '_', f[:-4].lower()) + '.webp'
        path = os.path.join(OUT, name)
        im.save(path, 'WEBP', quality=82 if cls_of(f) != 4 else 78, method=5)
        total += os.path.getsize(path)
        hsh = hashlib.md5(open(path, 'rb').read()).hexdigest()[:8]
        fid[f] = len(files)
        # [tên, cỡ ảnh, gốc cắt (px gói), tỉ lệ ảnh / px gói, mã phiên bản]
        files.append([name, w, h, x0, y0, round(w / (x1 - x0), 5), hsh])

    # ảnh đứng và chân dung
    idle_src = Image.open(os.path.join(src, 'dang_dung.png')).convert('RGBA')
    bb = idle_src.getbbox()
    idle = idle_src.crop(bb)
    piv = d['idle']['pivot_px']
    sc = 520 / idle.height
    idle = idle.resize((round(idle.width * sc), round(idle.height * sc)), Image.LANCZOS)
    os.makedirs(os.path.join(OUT, 'loop'))
    idle.save(os.path.join(OUT, 'loop', 'idle.webp'), 'WEBP', quality=88, method=5)
    ih = hashlib.md5(idle.tobytes()).hexdigest()[:8]
    # chân dung: phần đầu, vai của ảnh đứng
    stand_h = 440 / d['idle']['scale']                    # chiều cao đứng (px ảnh gốc)
    top = piv[1] - stand_h
    head = idle_src.crop((round(piv[0] - stand_h * .3), round(top - stand_h * .04), round(piv[0] + stand_h * .3), round(top + stand_h * .56)))
    head = head.resize((360, round(360 * head.height / head.width)), Image.LANCZOS)
    head.save(os.path.join(OUT, 'loop', 'portrait.webp'), 'WEBP', quality=88, method=5)
    ph = hashlib.md5(head.tobytes()).hexdigest()[:8]
    idle_rec = [idle.width, idle.height, round((piv[0] - bb[0]) * sc, 1), round((piv[1] - bb[1]) * sc, 1), round(stand_h * sc, 1), ih]

    # ----- lượt 3: nhịp -> lớp (tọa độ sân mẫu) -----
    dummy = {p['id']: p for p in d['dummy_poses']}
    out_moves, sounds = {}, set()
    for mk, m in d['moves'].items():
        key = MOVES[mk]
        cam, root = m['display_tracks']['camera_tick_x_zoom'], m['display_tracks']['root_tick_x_up']
        pb = {p['frame']: p for p in m['playback']}
        # đơn vị (px mẫu ở độ phóng 1 cho một chiều cao đứng) suy từ tỉ lệ ảnh Cinder
        units = []
        for t in m['ticks']:
            for e in t['draw']:
                if '/nhan_vat/' in e['file']:
                    units.append(440 * e['screen_xywh'][2] / e['source_xywh'][2] / interp(cam, t['tick'], 2))
        U = sorted(units)[len(units) // 2]
        Y0 = GROUND[key]
        ticks = []
        for t in m['ticks']:
            tk = t['tick']
            cx, z = interp(cam, tk, 1), interp(cam, tk, 2)
            back, front, dm, actor = [], [], None, None
            side = back
            for e in t['draw']:
                f = e['file']
                sx, sy, sw, sh = e['source_xywh']
                X, Y, Wd, Hd = e['screen_xywh']
                if f.startswith('khuon_hinh_nom/'):
                    p = dummy[int(f[15:18])]
                    k = Wd / sw
                    l, tp, r, b = p['rect_px']
                    bx, by = p['base_px']
                    w2 = lambda px, py: [round((X + (px - sx) * k - XC) / z + cx * U, 2), round((Y + (py - sy) * k - Y0) / z, 2)]
                    dm = [p['id'], *w2(bx, by), *w2(l, tp), *w2(r, b)]   # [dáng, gốc x, y, trái, trên, phải, dưới]
                    side = front
                    continue
                c = cls_of(f)
                i = fid[f]
                fx0, fy0, fk = files[i][3], files[i][4], files[i][5]
                srect = [round((sx - fx0) * fk, 2), round((sy - fy0) * fk, 2), round(sw * fk, 2), round(sh * fk, 2)]
                if c == 4:
                    dst = [X, Y, Wd, Hd]
                else:
                    dst = [round((X - XC) / z + cx * U, 2), round((Y - Y0) / z, 2), round(Wd / z, 2), round(Hd / z, 2)]
                side.append([i, *srect, *dst, 1 if e.get('flip_y') else 0, c])
                if c == 1:
                    piv = pb[t['frame']]['pivot_px']
                    k = Wd / sw
                    actor = [round((X + (piv[0] - sx) * k - XC) / z + cx * U, 2), round((Y + (piv[1] - sy) * k - Y0) / z, 2)]
            ticks.append({'f': t['frame'], 'b': back, 'F': front, 'd': dm, 'a': actor})
        if key == 'kl':
            kl_ending(ticks, lambda e: files[e[0]][0])
        events = []
        for ev in m['events']:
            sounds.add(ev.get('sound'))
            rec = {'t': ev['start_tick'], 'k': ev['kind'], 's': ev.get('sound')}
            if ev['kind'] == 'hit':
                rec['sh'] = ev.get('shake', {}).get('px_at_440', 5)
                rec['hold'] = ev.get('hold_ms', 166)
                rec['ax'] = ev.get('contact_anchor')
                rec['name'] = ev.get('description')
            events.append(rec)
        cut = [[c['start'], c['end']] for c in m.get('cutins', [])]
        out_moves[key] = {
            'name': m['name'], 'U': round(U, 2), 'n': len(ticks), 'ticks': ticks, 'ev': events,
            'cam': [[k[0], k[1], k[2]] for k in cam], 'root': [[k[0], k[1], k[2]] for k in root],
            'hits': m['hit_frames'], 'cut': cut,
        }
    data = {'files': files, 'idle': idle_rec, 'portrait': ph, 'moves': out_moves, 'sounds': sorted(s for s in sounds if s)}
    with open(DATA, 'w') as fh:
        fh.write('/* Sinh bởi tools/build_cinder.py từ gói cinder_magma. Đừng sửa tay. */\n')
        fh.write('const CM_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(len(files), 'ảnh,', round(total / 1e6, 1), 'MB; dữ liệu', round(os.path.getsize(DATA) / 1e3), 'KB')
    print('âm thanh:', ' '.join(data['sounds']))
    for k, v in out_moves.items():
        print(k, v['name'], 'U', v['U'], 'nhịp', v['n'])


if __name__ == '__main__':
    main()
