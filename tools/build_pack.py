#!/usr/bin/env python3
"""Dựng ảnh và dữ liệu chiêu cho nhân vật từ gói ảnh có frames.json (12 khung/giây).

    python3 tools/build_pack.py volhaad <thư mục gói Volhaad>   (thư mục có frames.json, mo_ta_chieu.md)
    python3 tools/build_pack.py macda   <thư mục gói Mặc Dạ>

Hai kiểu gói:
  * volhaad: frames.json["chieu"][chiêu]["khung"][i]["lop"]: mỗi lớp có neo_px, dat_px, scale_xy, xoay_do, z,
    vai_tro "than" (đối thủ) / "hon" (linh hồn đối thủ) trên sân mẫu 960 x 540, mặt đất y = 458.
  * macda: frames.json["moves"][chiêu]["ticks"][j]["draw"]: src/dst trên khung mẫu 896 x 504, đối thủ chèn sau
    target_insert_index lớp, tại target_xywh, dáng target_pose.

Kết quả (dùng chung một bộ chạy public/pack-player.js):
  sprites/<tên>/*.webp      ảnh đã cắt đúng phần dùng, thu nhỏ vừa đủ nét
  public/<tên>-data.js      const <TÊN>_DATA = {files, idle, portrait, moves:{dt1,dt2,lk,kl}}
Mỗi nhịp: b = lớp sau đối thủ, F = lớp trước, d = khung đối thủ [dáng, gốc x, gốc y, trái, trên, phải, dưới],
h = khung linh hồn (nếu có), a = chân nhân vật [x, y], k = mặt nước cắt thân (y) nếu có.
Mỗi lớp: [ảnh, sx, sy, sw, sh, X, Y, W, H, lật, loại, góc°, tâm xoay x, tâm xoay y].
Tọa độ X, Y tính bằng px mẫu: gốc ở chân nhân vật lúc bắt đầu chiêu (X) và mặt đất (Y).
Loại: 0 sân (kéo giãn theo khoảng cách thật), 1 nhân vật, 2 bám nhân vật, 3 ôm đối thủ, 4 dán màn hình, 5 ôm linh hồn.
"""
import argparse, json, os, re, shutil, hashlib
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOVES = {'danh_thuong_1': 'dt1', 'danh_thuong_2': 'dt2', 'lien_kich': 'lk', 'ket_lieu': 'kl'}
SHARP = 1.7
IDLE_H = 560

# điểm neo của gói -> loại lớp
VH_CLS = {
    'chan_volhaad': 1, 'tay_trai': 2, 'can_vu_khi': 2, 'luoi_hai': 2, 'long_nguc': 2, 'den_long': 2, 'mieng': 2,
    'tay_trai_nguc_doi_thu': 0, 'giua_xich': 0, 'hon_vao_nguc': 0,
    'moc': 3, 'nguc_doi_thu': 3, 'than_doi_thu': 3, 'co_chan_doi_thu': 3, 'chan_doi_thu': 3, 'san_duoi_doi_thu': 3, 'mat_nuoc': 3,
    'hon': 5, 'than_hon': 5, 'man_hinh': 4,
}
MD_CLS = {
    'tay_ao': 0, 'mui_ung': 0, 'mat_dat': 0, 'san': 0,
    'vai_co': 2, 'mat_vai': 2, 'tran': 2, 'tren_cao': 2,
    'vai_dich': 3, 'mat_meo': 3, 'than': 3, 'chan': 3,
    'man_hinh': 4, 'screen_left': 4, 'screen_right': 4, 'screen_center': 4,
}


def rect_of(pts):
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def write_assets(key, src, use, cls_of, idle_path, idle_foot, idle_stand, portrait_box=None):
    out = os.path.join(ROOT, 'sprites', key)
    if os.path.isdir(out):
        shutil.rmtree(out)
    os.makedirs(out)
    files, fid, total = [], {}, 0
    for f in sorted(use):
        x0, y0, x1, y1, k = use[f]
        im = Image.open(os.path.join(src, f)).convert('RGBA')
        x0, y0 = max(0, int(x0)), max(0, int(y0))
        x1, y1 = min(im.width, int(round(x1 + .5))), min(im.height, int(round(y1 + .5)))
        bb = im.crop((x0, y0, x1, y1)).getbbox()      # bỏ viền trong suốt thừa
        if bb:
            x0, y0, x1, y1 = x0 + bb[0], y0 + bb[1], x0 + bb[2], y0 + bb[3]
        im = im.crop((x0, y0, x1, y1))
        c = cls_of(f)
        sc = min(1.0, k * SHARP * (1.2 if c == 1 else 1))
        w, h = max(1, round(im.width * sc)), max(1, round(im.height * sc))
        if (w, h) != im.size:
            im = im.resize((w, h), Image.LANCZOS)
        name = re.sub(r'[^a-z0-9]+', '_', f[:-4].lower()) + '.webp'
        path = os.path.join(out, name)
        im.save(path, 'WEBP', quality=80 if c != 4 else 76, method=5)
        total += os.path.getsize(path)
        fid[f] = len(files)
        files.append([name, w, h, x0, y0, round(w / max(1, x1 - x0), 5), hashlib.md5(open(path, 'rb').read()).hexdigest()[:8]])
    os.makedirs(os.path.join(out, 'loop'))
    im = Image.open(os.path.join(src, idle_path)).convert('RGBA')
    bb = im.getbbox()
    idle = im.crop(bb)
    sc = IDLE_H / idle.height
    idle = idle.resize((round(idle.width * sc), round(idle.height * sc)), Image.LANCZOS)
    idle.save(os.path.join(out, 'loop', 'idle.webp'), 'WEBP', quality=88, method=5)
    ih = hashlib.md5(open(os.path.join(out, 'loop', 'idle.webp'), 'rb').read()).hexdigest()[:8]
    fx, fy = idle_foot(im, bb)
    stand = idle_stand(im, bb)
    top = fy - stand
    head = im.crop((round(fx - stand * .3), round(top - stand * .03), round(fx + stand * .3), round(top + stand * .57)))
    head = head.resize((360, round(360 * head.height / head.width)), Image.LANCZOS)
    head.save(os.path.join(out, 'loop', 'portrait.webp'), 'WEBP', quality=88, method=5)
    ph = hashlib.md5(open(os.path.join(out, 'loop', 'portrait.webp'), 'rb').read()).hexdigest()[:8]
    idle_rec = [idle.width, idle.height, round((fx - bb[0]) * sc, 1), round((fy - bb[1]) * sc, 1), round(stand * sc, 1), ih]
    return files, fid, idle_rec, ph, total


def entry(files, fid, f, s, dst, cls, rot=0, piv=None, flip=0, keep_piv=False):
    """s = vùng trên ảnh gốc (x, y, w, h); dst = vùng trên sân (X, Y, W, H)."""
    i = fid[f]
    x0, y0, k = files[i][3], files[i][4], files[i][5]
    # vùng nguồn sau khi cắt viền: phần nằm ngoài ảnh đã cắt thì thu hẹp cả vùng đích tương ứng
    sx, sy, sw, sh = s
    X, Y, W, H = dst
    kx, ky = W / max(1e-6, sw), H / max(1e-6, sh)
    iw, ih = files[i][1] / k, files[i][2] / k
    l, t = max(sx, x0), max(sy, y0)
    r, b = min(sx + sw, x0 + iw), min(sy + sh, y0 + ih)
    if r <= l or b <= t:
        return None
    X, Y = X + (l - sx) * kx, Y + (t - sy) * ky
    W, H = (r - l) * kx, (b - t) * ky
    e = [i, round((l - x0) * k, 2), round((t - y0) * k, 2), round((r - l) * k, 2), round((b - t) * k, 2),
         round(X, 2), round(Y, 2), round(W, 2), round(H, 2), flip, cls]
    if rot or keep_piv:
        e += [round(rot, 2), round(piv[0], 2), round(piv[1], 2)]
    return e


# ------------------------------------------------------------------ Volhaad
def build_volhaad(src, key):
    d = json.load(open(os.path.join(src, 'frames.json')))
    nhom = d['nhom']
    GY = 458.0
    molds = {k['so']: k for k in nhom['mold']['khung']}
    gcls = {g: VH_CLS.get(v.get('neo_vao'), 0) for g, v in nhom.items()}
    cls_of = lambda f: 1 if '/nhan_vat/' in f else 4 if '/can_canh/' in f else fcls.get(f, 0)
    fcls = {}
    use = {}
    for ck, c in d['chieu'].items():
        for fr in c['khung']:
            for l in fr['lop']:
                if l.get('vai_tro'):
                    continue
                f = l['tep']
                fcls[f] = gcls.get(l['nhom'], 0)
                im = Image.open(os.path.join(src, f))
                u = use.setdefault(f, [0, 0, im.width, im.height, 0])
                u[4] = max(u[4], abs(l['scale_xy'][0]))
    U = 310 * 1.06
    files, fid, idle_rec, ph, total = write_assets(
        key, src, use, cls_of, d['anh_cho'],
        lambda im, bb: ((bb[0] + bb[2]) / 2, bb[3]), lambda im, bb: (bb[3] - bb[1]) * .97)
    moves = {}
    for ck, c in d['chieu'].items():
        mk = MOVES[ck]
        X0 = None
        ticks = []
        for fr in c['khung']:
            act = next(l for l in fr['lop'] if '/nhan_vat/' in l['tep'])
            if X0 is None:
                X0 = act['dat_px'][0]
            mx = lambda x: x - X0
            my = lambda y: y - GY
            b, F, dm, soul, clip = [], [], None, None, None
            body_z = next((l['z'] for l in fr['lop'] if l.get('vai_tro') == 'than'), 40)
            for l in sorted(fr['lop'], key=lambda l: l['z']):
                sxs, sys_ = l['scale_xy']
                nx, ny = l['neo_px']
                px, py = l['dat_px']
                if l.get('vai_tro') in ('than', 'hon'):
                    m = molds[l['so']]
                    cl, ct, cr, cb = m['noi_dung']
                    pts = [(px + (x - nx) * sxs, py + (y - ny) * sys_) for x, y in ((cl, ct), (cr, ct), (cl, cb), (cr, cb))]
                    L, T, R, B = rect_of(pts)
                    rec = [l['so'], round(mx(px), 2), round(my(py), 2), round(mx(L), 2), round(my(T), 2), round(mx(R), 2), round(my(B), 2)]
                    if l['vai_tro'] == 'than':
                        dm = rec
                        if l.get('gioi_han_y') is not None:
                            clip = round(my(l['gioi_han_y']), 2)
                    else:
                        soul = rec + [l.get('do_duc', 1)]
                    continue
                f = l['tep']
                im_w, im_h = Image.open(os.path.join(src, f)).size
                dst = [mx(px - nx * sxs), my(py - ny * sys_), im_w * sxs, im_h * sys_]
                cl = cls_of(f)
                if cl == 4:   # màn hình: giữ tọa độ khung mẫu
                    dst = [px - nx * sxs, py - ny * sys_, im_w * sxs, im_h * sys_]
                e = entry(files, fid, f, [0, 0, im_w, im_h], dst, cl, l.get('xoay_do', 0),
                          (mx(px), my(py)) if cl != 4 else (px, py), keep_piv=True)
                if e is None:
                    continue
                if l.get('do_duc', 1) < 1:
                    e += [0, 0, 0][len(e) - 11:] if len(e) == 11 else []
                    e.append(round(l['do_duc'], 3))
                (b if l['z'] < body_z else F).append(e)
            t = {'f': fr['so'], 'b': b, 'F': F, 'd': dm, 'a': [round(mx(act['dat_px'][0]), 2), round(my(act['dat_px'][1]), 2)]}
            if soul:
                t['h'] = soul
            if clip is not None:
                t['k'] = clip
            ticks.append(t)
        hits = c['trung_don']
        moves[mk] = {'name': c['ten'], 'U': round(U, 2), 'n': len(ticks), 'ticks': ticks,
                     'ev': [{'t': h - 1, 'k': 'hit'} for h in hits], 'hits': hits, 'scr': d['man_hinh'], 'refH': d['chieu_cao_doi_thu_px'],
                     'tx': round(713 - X0, 2)}
    return files, idle_rec, ph, moves, total


# ------------------------------------------------------------------ Mặc Dạ
def build_macda(src, key):
    d = json.load(open(os.path.join(src, 'frames.json')))
    GY = None
    anchor_of, foot_of = {}, {}
    for mk, m in d['moves'].items():
        for g in m['groups']:
            for fr in g['frames']:
                for f in fr['files']:
                    anchor_of[f] = g['anchor']
        for p in m.get('portraits', []):
            anchor_of[p['file']] = p.get('anchor', 'man_hinh')
        for fr in m['actor']['frames']:
            for f in fr['files']:
                foot_of[f] = fr['anchor_px']

    def cls_of(f):
        if '/nhan_vat/' in f:
            return 1
        if '/can_canh/' in f:
            return 4
        return MD_CLS.get(anchor_of.get(f), 0)
    use = {}
    for mk, m in d['moves'].items():
        for t in m['ticks']:
            for e in t['draw']:
                f = e['file']
                sx, sy, sw, sh = e['src']
                u = use.setdefault(f, [sx, sy, sx + sw, sy + sh, 0])
                u[0] = min(u[0], sx); u[1] = min(u[1], sy); u[2] = max(u[2], sx + sw); u[3] = max(u[3], sy + sh)
                u[4] = max(u[4], e['dst'][2] / max(1, sw))
            if GY is None and t.get('target_pose') == 1 and t.get('target_xywh'):
                GY = t['target_xywh'][1] + t['target_xywh'][3]
                REFH = t['target_xywh'][3]
    files, fid, idle_rec, ph, total = write_assets(
        key, src, use, cls_of, d['idle'],
        lambda im, bb: ((bb[0] + bb[2]) / 2, bb[3]), lambda im, bb: (bb[3] - bb[1]) * .97)
    # Bản ghép của gói có camera phóng / lùi (cao đối thủ đứng đổi từ 286 xuống 196 px). Gỡ camera ra:
    # độ phóng z = cỡ vẽ của Mặc Dạ so với dt1; mặt đất (y = GY) đứng yên khi phóng; vị trí ngang lấy đối thủ
    # đứng làm mốc cố định (cộng độ xô offset_H), nhịp đối thủ không đứng thì nội suy camera giữa hai nhịp gần nhất.
    KREF = None
    for t in d['moves']['danh_thuong_1']['ticks']:
        for e in t['draw']:
            if '/nhan_vat/' in e['file'] and KREF is None:
                KREF = e['dst'][2] / e['src'][2]
    moves = {}
    for mk, m in d['moves'].items():
        key2 = MOVES[mk]
        X0 = None
        ticks = []
        zs, os_ = [], []
        z = 1
        for t in m['ticks']:
            for e in t['draw']:
                if '/nhan_vat/' in e['file']:
                    z = e['dst'][2] / e['src'][2] / KREF
            zs.append(z)
        TW = 700.0
        for j, t in enumerate(m['ticks']):
            if t.get('target_pose') == 1 and t.get('target_xywh'):
                x, y, w, h = t['target_xywh']
                os_.append((j, x + w / 2 - (TW + t['offset_H'][0] * REFH) * zs[j]))
        def cam_o(j):
            if not os_:
                return 0
            if j <= os_[0][0]:
                return os_[0][1]
            for (j0, o0), (j1, o1) in zip(os_, os_[1:]):
                if j0 <= j <= j1:
                    return o0 + (o1 - o0) * (j - j0) / max(1, j1 - j0)
            return os_[-1][1]
        for j, t in enumerate(m['ticks']):
            zj, oj = zs[j], cam_o(j)
            wx = lambda x: (x - oj) / zj
            wy = lambda y: (y - GY) / zj + GY
            draws = t['draw']
            act = None
            for e in draws:
                if '/nhan_vat/' in e['file']:
                    sx, sy, sw, sh = e['src']; X, Y, W, H = e['dst']
                    ax, ay = foot_of.get(e['file'], (sx + sw / 2, sy + sh))
                    act = (wx(X + (ax - sx) * W / sw), wy(Y + (ay - sy) * H / sh))
            if X0 is None:
                X0 = act[0] if act else 0
            mx = lambda x: wx(x) - X0
            my = lambda y: wy(y) - GY
            ins = t.get('target_insert_index', len(draws))
            b, F = [], []
            for j, e in enumerate(draws):
                f = e['file']
                cl = cls_of(f)
                X, Y, W, H = e['dst']
                dst = [X, Y, W, H] if cl == 4 else [mx(X), my(Y), W / zj, H / zj]
                en = entry(files, fid, f, e['src'], dst, cl)
                if en:
                    (b if j < ins else F).append(en)
            dm = None
            if t.get('target_xywh'):
                x, y, w, h = t['target_xywh']
                dm = [t.get('target_pose', 1), round(mx(x + w / 2), 2), round(my(y + h), 2), round(mx(x), 2), round(my(y), 2), round(mx(x + w), 2), round(my(y + h), 2)]
            ticks.append({'f': t['frame'], 'b': b, 'F': F, 'd': dm, 'a': [round(mx(act[0]), 2), round(my(act[1]), 2)] if act else None})
        ev = []
        for e in m['events']:
            ev.append({'t': e['tick'], 'k': 'hit', 'hold': e.get('hold_ticks', 3), 's': e.get('audio') or e['name']})
        tx = TW - X0
        moves[key2] = {'name': m['name'], 'U': round(REFH, 2), 'n': len(ticks), 'ticks': ticks, 'ev': ev, 'hits': m['hit_frames'],
                       'scr': d['display']['reference_px'], 'refH': REFH, 'tx': round(tx, 2)}
    return files, idle_rec, ph, moves, total


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('kind', choices=['volhaad', 'macda'])
    ap.add_argument('src')
    a = ap.parse_args()
    build = build_volhaad if a.kind == 'volhaad' else build_macda
    files, idle, ph, moves, total = build(os.path.abspath(a.src), a.kind)
    const = {'volhaad': 'VH_DATA', 'macda': 'MD_DATA'}[a.kind]
    data = {'files': files, 'idle': idle, 'portrait': ph, 'moves': moves}
    path = os.path.join(ROOT, 'public', a.kind + '-data.js')
    with open(path, 'w') as fh:
        fh.write('/* Sinh bởi tools/build_pack.py từ gói ảnh ' + a.kind + '. Đừng sửa tay. */\n')
        fh.write('const ' + const + ' = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(len(files), 'ảnh,', round(total / 1e6, 1), 'MB; dữ liệu', round(os.path.getsize(path) / 1e3), 'KB')
    for k, v in moves.items():
        print(k, v['name'], 'nhịp', v['n'], 'trúng', v['hits'], 'U', v['U'], 'đối thủ cách', v['tx'])


if __name__ == '__main__':
    main()
