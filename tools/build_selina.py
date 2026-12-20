# Dựng ảnh Selina ("Sức nặng của lông vũ") từ gói selina.zip (+ selina_bo_sung_20.zip) -> sprites/selina + public/sldata.js
#   python3 tools/build_selina.py --src <thư mục selina đã giải nén, đã chép thêm ảnh bổ sung>
#
# Gói ảnh (xem mo_ta_chieu.md + frames.json trong gói):
#   - 24 khung/giây, sân mẫu 1920 x 1080, mọi ảnh vẽ 1:1 trên sân mẫu (trừ bộ cán cân có `ti_le`).
#   - tư thế: ô 608 x 608, mốc `ban_chan` (px ảnh) đặt tại `chan_tren_san` (sân mẫu).
#   - hiệu ứng: TÂM ẢNH đặt tại `vi_tri` (mốc tính cả lề trong suốt). Kích thước lấy từ chính tệp ảnh
#     (ảnh bổ sung có thể khác kích thước ghi trong frames.json).
#   - kết liễu có thêm `can_can` (vị trí đòn cân từng khung), `khong_lo` (Selina khổng lồ, giữ tới `giu_den`),
#     `can_mat` (ảnh cận A/B/C) và `thoai`.
# Mọi ảnh được cắt sát phần nhìn thấy; sldata.js ghi [ox, oy, w, h, k, v]: góc cắt trong ảnh gốc, cỡ ảnh lưu,
# k = tỉ lệ đã thu nhỏ (px lưu / px gốc), v = mã phiên bản.
import argparse, hashlib, json, os, re, shutil
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'sprites', 'selina')
DATA = os.path.join(ROOT, 'public', 'sldata.js')
CHON = os.path.join(ROOT, 'sprites', 'chon', 'c8.webp')
INDEX = os.path.join(ROOT, 'public', 'index.html')
MOVES = {'danh_thuong_1': 'dt1', 'danh_thuong_2': 'dt2', 'lien_kich': 'lk', 'ket_lieu': 'kl'}
FX_MAX = 850
POSE_K = .75            # tư thế lưu ở 75% (vẫn nét gấp đôi cỡ hiển thị trên máy tính)


def ver(path):
    with open(path, 'rb') as f:
        return hashlib.sha1(f.read()).hexdigest()[:8]


def save(im, path, q):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, 'WEBP', quality=q, method=5)
    return ver(path)


def job(args):
    src, dst, limit, q = args
    im = Image.open(src).convert('RGBA')
    bb = im.getchannel('A').getbbox() or (0, 0, 1, 1)
    c = im.crop(bb)
    k = min(1, limit / max(c.size)) if limit > 0 else -limit
    if k < 1:
        c = c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS)
    return [bb[0], bb[1], c.width, c.height, round(k, 5), save(c, dst, q), im.width, im.height]


REF_BODY = 421          # hào quang -> bàn chân của tư thế thường (Nhất Vũ)


def alpha_foot(path):
    """Mốc bàn chân ước lượng từ ảnh (cho các khung bổ sung chưa có mốc): giữa hàng điểm thấp nhất."""
    im = Image.open(path).getchannel('A')
    w, h = im.size
    px = im.load()
    bot = max((y for y in range(h - 1, -1, -1) for x in range(0, w, 4) if px[x, y] > 160), default=h - 1)
    xs = [x for y in range(max(0, bot - 25), bot + 1) for x in range(0, w, 2) if px[x, y] > 160]
    xs.sort()
    return [(xs[len(xs) // 2] + 33) if xs else w // 2, bot - 2]


def set_chon(name, path):
    """Đổi mã phiên bản ảnh thẻ chọn trong index.html để máy người chơi tải ảnh mới."""
    s = open(INDEX, encoding='utf-8').read()
    rel = '/sprites/chon/' + os.path.basename(path)
    s2 = re.sub(r'"%s": "%s\?v=[0-9a-f]+"' % (re.escape(name), re.escape(rel)), '"%s": "%s?v=%s"' % (name, rel, ver(path)), s)
    if s2 != s:
        open(INDEX, 'w', encoding='utf-8').write(s2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True)
    src = ap.parse_args().src
    fj = json.load(open(os.path.join(src, 'frames.json')))
    if os.path.isdir(OUT):
        shutil.rmtree(OUT)
    os.makedirs(OUT)
    pool = ProcessPoolExecutor(max(2, os.cpu_count() or 2))
    have = lambda p: os.path.exists(os.path.join(src, p))
    data = {'fps': fj['fps'], 'target': fj['toa_do']['muc_tieu_mac_dinh'], 'moves': {}, 'parts': {}}

    # ----- đứng chờ: ảnh riêng dung_cho.png, canh cao bằng tư thế đầu của Nhất Vũ -----
    d0 = fj['chieu']['danh_thuong_1']['khung'][0]
    body0 = d0['nhan_vat']['khung_noi_dung'][3] - d0['nhan_vat']['khung_noi_dung'][1]
    r = job((os.path.join(src, 'dung_cho.png'), os.path.join(OUT, 'loop', 'idle.webp'), 9999, 86))
    data['idle'] = {'img': r[:6], 'foot': fj['dang_dung']['moc_chan'], 'halo': fj['dang_dung']['tam_hao_quang'],
                    'k1': round(body0 / r[3], 5)}       # px tư thế / px ảnh đứng chờ
    ref = Image.open(os.path.join(src, 'anh_goc/Selina.webp')).convert('RGBA')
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
        set_chon('Selina', CHON)
    c13 = os.path.join(ROOT, 'sprites', 'chon', 'c13.webp')
    if os.path.exists(c13):
        set_chon('Ariael', c13)

    # ----- miếng rời: lông vũ, cán cân, mây -----
    jobs = {}
    for b in fj['bo_phan']:
        p = b['tep']
        if p == 'dung_cho.png' or not have(p):
            continue
        name = os.path.splitext(p)[0].replace('/', '_')
        jobs[name] = pool.submit(job, (os.path.join(src, p), os.path.join(OUT, 'part', name + '.webp'), 1600 if 'can_can' in p or 'dai' in p else 700, 86))
    for name, f in jobs.items():
        data['parts'][name] = f.result()
    data['scale'] = {**fj['can_can']['toa_do_anh_px'], 'order': fj['can_can']['thu_tu']}

    # ----- chiêu -----
    for mk, m in MOVES.items():
        c = fj['chieu'][mk]
        frames, fxjobs, pjobs, extra = [], {}, [], {}
        for f in c['khung']:
            n = f['khung']
            nv = f['nhan_vat']['tep']
            pj = pool.submit(job, (os.path.join(src, nv), os.path.join(OUT, 'pose', '%s%02d.webp' % (m, n)), -POSE_K, 80)) if have(nv) else None
            fx = []
            for e in f['hieu_ung']:
                p = e['tep']
                if not have(p):
                    continue
                name = os.path.splitext(os.path.basename(p))[0]
                if name not in fxjobs:
                    fxjobs[name] = pool.submit(job, (os.path.join(src, p), os.path.join(OUT, 'fx', m + '_' + name + '.webp'), FX_MAX, 78))
                fx.append({'n': name, 'pos': e['vi_tri']})
            mo = f.get('moc_anh') or (frames[-1] if frames else {})      # khung bổ sung chưa có mốc: dùng mốc khung trước
            if not f.get('moc_anh') and have(f['nhan_vat']['tep']):
                mo = {**mo, 'ban_chan': alpha_foot(os.path.join(src, f['nhan_vat']['tep']))}
            mo = {'ban_chan': mo.get('ban_chan', mo.get('foot')), 'dau_ngon_tay': mo.get('dau_ngon_tay', mo.get('finger')),
                  'tam_hao_quang': mo.get('tam_hao_quang', mo.get('halo'))}
            fr = {'foot': mo['ban_chan'], 'stage': f['chan_tren_san'], 'finger': mo['dau_ngon_tay'],
                  'halo': mo['tam_hao_quang'], 'hit': f['trung_don'], 'fx': fx}
            for key in ('can_can', 'thoai'):
                if key in f:
                    fr[key] = f[key]
            for key, lim in (('khong_lo', 1400), ('can_mat', 900)):
                if key in f and have(f[key]['tep']):
                    p = f[key]['tep']
                    name = key + '_' + os.path.splitext(os.path.basename(p))[0]
                    if name not in extra:
                        extra[name] = pool.submit(job, (os.path.join(src, p), os.path.join(OUT, 'fx', m + '_' + name + '.webp'), lim, 86))
                    fr[key] = {'n': name, **{k: v for k, v in f[key].items() if k in ('dau_ngon_tay', 'tam_hao_quang', 'giu_den')}}
            frames.append(fr)
            pjobs.append(pj)
        for fr, pj in zip(frames, pjobs):
            fr['img'] = pj.result() if pj else None
        # Gói vẽ một số tư thế (ô 1128 px) to hơn tư thế thường ~1,38 lần: chuẩn hóa theo chiều cao
        # hào quang -> bàn chân để Selina không đột ngột to ra giữa chiêu.
        prev = None
        for fr in frames:
            body = fr['foot'][1] - fr['halo'][1] if fr['foot'] and fr['halo'] else prev
            prev = body or prev
            fr['n'] = round(min(1.2, max(.6, REF_BODY / body)), 4) if body else 1
        mv = {'name': c['ten'], 'hits': c['khung_trung_don'], 'frames': frames,
              'fx': {k: v.result() for k, v in fxjobs.items()}, 'extra': {k: v.result() for k, v in extra.items()}}
        if 'bac_thang' in c:
            mv['steps'] = c['bac_thang']
        data['moves'][m] = mv
        miss = [i + 1 for i, fr in enumerate(frames) if not fr['img']]
        print(m, len(frames), 'khung', len(mv['fx']), 'hiệu ứng', 'thiếu tư thế:', miss)

    with open(DATA, 'w', encoding='utf-8') as fo:
        fo.write('/* SINH RA bởi tools/build_selina.py từ gói selina.zip - đừng sửa tay. */\nconst SLD = ')
        json.dump(data, fo, ensure_ascii=False, separators=(',', ':'))
        fo.write(';\n')
    tot = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(OUT) for f in fs)
    print('ảnh %.1f MB, dữ liệu %.0f KB' % (tot / 1e6, os.path.getsize(DATA) / 1e3))


if __name__ == '__main__':
    main()
