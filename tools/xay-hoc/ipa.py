#!/usr/bin/env python3
"""Đổi phiên âm tiếng Anh về kiểu quốc tế (IPA) giống từ điển Cambridge giọng Mỹ: /ˈkæt/ -> /kæt/, /ˈbi/ -> /biː/, ɝ -> ɜːr, ɛ -> e. Chạy lại nhiều lần vẫn ra một kết quả.
Từ nào chưa có phiên âm thì lấy từ CMU (pip install eng_to_ipa). Sửa data/hoc/en-*.txt và public/hoc/nghia-en.json."""
import glob, json, os, re
import eng_to_ipa as E
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
NG = re.compile('eɪ|aɪ|ɔɪ|aʊ|oʊ|əʊ|[aeiouæɑɒɔəɛɚɜɝɪʊʌ]ː?')
def doi(r):
    if not r or not re.search('[a-zæɑɔəɛɚɝɪʊʌ]', r): return r
    r = r.replace('ɹ', 'r').replace('ʧ', 'tʃ').replace('ʤ', 'dʒ').replace('g', 'ɡ').strip('/ ')
    if ' ' in r: return ' '.join(doi(x) for x in r.split(' '))
    n = len(NG.findall(r))
    if n <= 1: r = r.replace('ˈ', '').replace('ˌ', '')
    o, i, nhan = '', 0, n <= 1
    while i < len(r):
        c = r[i]
        if c in 'ˈˌ': nhan = True; o += c; i += 1; continue
        m = NG.match(r, i)
        if not m: o += c; i += 1; continue
        v = m[0]; i = m.end()
        if len(v) == 2 and v[1] != 'ː': o += v
        elif v[-1] == 'ː': o += v
        else: o += {'i': 'iː' if nhan else 'i', 'u': 'uː', 'ɔ': 'ɔː', 'ɑ': 'ɑː', 'ɛ': 'e', 'ɝ': 'ɜːr', 'ɚ': 'ər', 'ɜ': 'ɜː'}.get(v, v)
        nhan = False
    return o.replace('rr', 'r')
RIENG = {'shortlist': 'ˈʃɔːrtlɪst', 'résumé': 'ˈrezəˌmeɪ', 'distractor': 'dɪˈstræktər', 'entrée': 'ˈɑːntreɪ', 'repairperson': 'rɪˈperˌpɜːrsən', 'subprime': 'ˈsʌbˌpraɪm', 'fundraise': 'ˈfʌndˌreɪz', 'vend': 'vend', 'housekeep': 'ˈhaʊsˌkiːp', 'carry-on': 'ˈkæriˌɑːn', 'first-come': 'ˌfɜːrstˈkʌm', 'first-served': 'ˌfɜːrstˈsɜːrvd', 'don’t': 'doʊnt', 'didn’t': 'ˈdɪdənt', 'meeting': 'ˈmiːtɪŋ', 'born': 'bɔːrn', 'café': 'kæˈfeɪ', 'behavioral': 'bɪˈheɪvjərəl', 'marketplace': 'ˈmɑːrkɪtpleɪs', 'payout': 'ˈpeɪaʊt', "o'clock": 'əˈklɑːk', 'tv': 'ˌtiːˈviː', 'mr': 'ˈmɪstər', 'mrs': 'ˈmɪsɪz', 'ms': 'mɪz'}
def lay(w):
    if w.lower() in RIENG: return RIENG[w.lower()]
    x = E.convert(w, stress_marks='both')
    return '' if '*' in x else doi(x)
if __name__ == '__main__':
    n = thieu = 0
    for f in sorted(glob.glob(R + '/data/hoc/en-*.txt')):
        o = []
        for d in open(f, encoding='utf8').read().split('\n'):
            p = d.split('\t')
            if d and d[0] != '#' and len(p) > 2: p[1] = doi(p[1]) or lay(p[0]); n += 1; thieu += not p[1]; not p[1] and print('thiếu', p[0]); d = '\t'.join(p)
            o.append(d)
        open(f, 'w', encoding='utf8').write('\n'.join(o))
    f = R + '/public/hoc/nghia-en.json'; D = json.load(open(f, encoding='utf8'))
    for k, v in D.items():
        x = [y.split('|') for y in v.split('~')]
        for y in x: y[1] = doi(y[1]) or lay(y[0])
        D[k] = '~'.join('|'.join(y) for y in x)
    json.dump(D, open(f, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':')); print(n, 'từ, thiếu', thieu, '; bảng nghĩa thiếu', [k for k, v in D.items() if not v.split('|')[1]][:60])
