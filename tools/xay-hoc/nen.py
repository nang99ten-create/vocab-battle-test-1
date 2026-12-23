"""Tạo public/hoc/nen-{ja,en}.json (học đọc từ số 0; tiếng Trung nằm ở public/phat-am.js) và public/hoc/ht-{ja,zh,en}.json (hội thoại), tr-*.json (truyện ngắn)
từ data/nen-tang/*.txt, data/hoi-thoai/*.txt và data/truyen/*.txt. Sửa file .txt rồi chạy: python3 tools/xay-hoc/nen.py
Nét chữ Kana (public/hoc/net-kana.json) lấy từ KanjiVG. Chỉ tạo lại khi có tham số: python3 tools/xay-hoc/nen.py <thư mục dist/main của gói npm @madcat/kanjivg>"""
import json, re, sys, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
ghi = lambda ten, x: (R / 'public/hoc' / ten).write_text(json.dumps(x, ensure_ascii=False, separators=(',', ':')), encoding='utf8')
kana = set()
for l, cot in (('ja', 5), ('zh', 0), ('en', 3)):
    B = []
    for d in (R / f'data/nen-tang/{l}.txt').read_text(encoding='utf8').splitlines() if cot else []:
        if not d.strip(): continue
        if d[0] == '#': B.append({'t': d[1:].strip(), 'g': '', 'm': []}); continue
        if d[0] == '~': B[-1]['g'] = d[1:].strip(); continue
        p = d.split('|'); assert len(p) == cot, d
        if l == 'ja': x = {'k': p[0], 'r': p[1], 'g': p[2], 'v': [[p[3], '', p[4]]]}; len(p[0]) == 1 and kana.add(p[0])
        else: x = {'k': p[0], 'g': p[2], 'v': [[*w.strip().split(':')][:1] + ['', w.split(':')[1].strip()] for w in p[1].split(',')]}
        B[-1]['m'].append(x)
    if B: ghi(f'nen-{l}.json', B); print(l, len(B), 'bài', sum(len(b['m']) for b in B), 'mục')
    for thu, ra in (('hoi-thoai', 'ht'), ('truyen', 'tr')):   # truyện ngắn cùng định dạng hội thoại, mọi dòng do N (người kể) đọc
        H = []
        for d in (R / f'data/{thu}/{l}.txt').read_text(encoding='utf8').splitlines():
            if not d.strip(): continue
            p = d.split('|')
            if d[0] == '#': k, t, g = p; H.append({'k': f"{l}-{k[1:].strip()}", 't': t, 'g': g, 'c': [], 'h': []}); continue
            if p[0] == '?': assert len(p) == 5, d; H[-1]['h'].append(p[1:]); continue
            assert len(p) == 3 and p[0] in ('AB' if ra == 'ht' else 'N'), d
            if l != 'en':
                for w in p[1].split(' '): assert w and (not re.search('[\u4e00-\u9fff]', re.sub(r'\[.*?\]', '', w)) or w.endswith(']')), (w, d)
            H[-1]['c'].append(p)
        assert all(len(h['h']) == 3 and len(h['c']) > 5 for h in H); ghi(f'{ra}-{l}.json', H); print('  ', thu, len(H))
if len(sys.argv) > 1:
    from svgpathtools import parse_path
    A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'; o = {}
    m = lambda v: A[max(0, min(63, round(v / 109 * 63)))]
    for c in sorted(kana):
        s = (pathlib.Path(sys.argv[1]) / f'{ord(c):05x}.svg').read_text(encoding='utf8'); n = []
        for d in re.findall(r'<path[^>]*?\sd="([^"]+)"', s):
            P = parse_path(d); k = max(3, round(P.length() / 7)); n.append(''.join(m(z.real) + m(z.imag) for z in (P.point(i / k) for i in range(k + 1))))
        assert n, c; o[c] = ' '.join(n)
    ghi('net-kana.json', o); print('nét kana', len(o))
