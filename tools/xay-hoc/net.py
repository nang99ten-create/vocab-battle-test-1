"""Nét mẫu để tập viết và chấm chữ vẽ (public/hoc/net-ja.json, net-zh.json).
Nhật: KanjiVG (CC BY-SA 3.0, Ulrich Apel), dáng chữ trong sách tập viết. Trung: hanzi-writer-data (Make Me a Hanzi, Arphic PL).
Cả hai được nắn thẳng: bỏ móc bút lông đầu nét, nét ngang ra ngang, nét sổ ra sổ, để dễ viết theo.
Cần giải nén sẵn /tmp/kvg/kanji/*.svg và /tmp/hw/hanzi-writer-data-2.0.1/package/*.json."""
import json, math, os, re, glob
from svgpathtools import parse_path
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../'); HAN = re.compile(r'[\u4e00-\u9fff]')
A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
d2 = lambda a, b: math.hypot(a[0] - b[0], a[1] - b[1])
def rdp(p, e):
    if len(p) < 3: return p
    (x1, y1), (x2, y2) = p[0], p[-1]; L = math.hypot(x2 - x1, y2 - y1); m = k = 0
    for i in range(1, len(p) - 1):
        d = abs((x2 - x1) * (y1 - p[i][1]) - (x1 - p[i][0]) * (y2 - y1)) / L if L > 1 else d2(p[i], p[0])
        if d > m: m, k = d, i
    return rdp(p[:k + 1], e)[:-1] + rdp(p[k:], e) if m > e else [p[0], p[-1]]
def goc(a, b, c): u = math.atan2(b[1] - a[1], b[0] - a[0]); v = math.atan2(c[1] - b[1], c[0] - b[0]); return abs((v - u + math.pi) % (2 * math.pi) - math.pi)
def nan(p, but):
    """p: các điểm (0..1024) của một nét. but: chữ bút lông, cần nắn mạnh hơn"""
    tong = sum(d2(a, b) for a, b in zip(p, p[1:]))
    q = rdp(p, 24 if but else 12)
    if but:                                             # móc ở đầu và cuối nét do bút lông để lại
        while len(q) > 2 and d2(q[0], q[1]) < min(95, tong * .2) and goc(q[0], q[1], q[2]) > .45: q = [q[1]] + q[2:]
        if len(q) == 3 and max(abs(q[1][1] - q[0][1]), abs(q[2][1] - q[0][1])) < tong * .16: q = [q[0], q[2]]      # nét ngang hơi võng
        if len(q) == 3 and max(abs(q[1][0] - q[0][0]), abs(q[2][0] - q[0][0])) < tong * .12: q = [q[0], q[2]]      # nét sổ hơi võng
    q = [list(x) for x in q]
    ng, so = (.27, .2) if but else (.2, .16)            # lệch ít hơn chừng này (rad) thì coi là ngang hoặc sổ
    for i in range(len(q) - 1):
        a, b = q[i], q[i + 1]; L = d2(a, b); g = math.atan2(b[1] - a[1], b[0] - a[0])
        if L < (70 if but else 60): continue
        tham = goc(q[i - 1], a, b) if i else 9; sau = goc(a, b, q[i + 2]) if i + 2 < len(q) else 9
        if min(tham, sau) < .6 and len(q) > 2: continue  # đang là một phần của nét cong
        if abs(g) < ng or abs(abs(g) - math.pi) < ng: y = (a[1] + b[1]) / 2; y = a[1] if i and tham > 9 else y; a[1] = b[1] = y
        elif abs(abs(g) - math.pi / 2) < so: x = (a[0] + b[0]) / 2; a[0] = b[0] = x
    return q
def ma(nets): return ' '.join(''.join(A[max(0, min(63, round(x / 1024 * 63)))] + A[max(0, min(63, round(y / 1024 * 63)))] for x, y in s) for s in nets)
def nhat(c):
    f = '/tmp/kvg/kanji/%05x.svg' % ord(c)
    if not os.path.exists(f): return None
    o = []
    for d in re.findall(r'<path id="kvg:[^"]*-s\d+"[^>]* d="([^"]+)"', open(f, encoding='utf8').read()):
        P = parse_path(d); p = []
        for s in P: p += [(s.point(t / 12).real, s.point(t / 12).imag) for t in range(0 if not p else 1, 13)]
        o.append([(x / 109 * 1024, y / 109 * 1024) for x, y in p])
    return [nan(s, 0) for s in o]
def trung(c):
    f = f'/tmp/hw/hanzi-writer-data-2.0.1/package/{c}.json'
    return [nan([(x, 900 - y) for x, y in s], 1) for s in json.load(open(f))['medians']] if os.path.exists(f) else None
if __name__ == '__main__':
    for l in ('ja', 'zh'):
        C = list(dict.fromkeys(c for f in sorted(glob.glob(R + f'data/hoc/{l}-*.txt')) for x in open(f, encoding='utf8') if x[0] != '#' for c in HAN.findall(x.split('\t')[0]))); o, thieu = {}, []
        for c in C:
            m = (nhat(c) or trung(c)) if l == 'ja' else trung(c)
            if m: o[c] = ma(m)
            else: thieu.append(c)
        f = R + f'public/hoc/net-{l}.json'; json.dump(o, open(f, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':')); print(l, len(C), 'thiếu', thieu, os.path.getsize(f))
