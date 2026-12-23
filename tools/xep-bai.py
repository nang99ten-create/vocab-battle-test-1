#!/usr/bin/env python3
"""Xếp bài từ dễ đến khó: viết lại thứ tự trong data/hoc/<cấp>.txt (từ vựng) và data/ngu-phap/<cấp>.txt (ngữ pháp).
   pip install wordfreq ; python3 tools/xep-bai.py
- Cấp có file data/thu-tu/<cấp>.txt: đi đúng theo thứ tự soạn tay trong đó, từ nào chưa có trong file thì xếp tự động ở phía sau.
- Cấp còn lại: chia mỗi chủ đề thành nhóm khoảng 20 từ theo độ hay gặp, rồi xếp mọi nhóm từ dễ đến khó. Chủ đề đời sống được đi sớm hơn một chút.
Chỉ đổi thứ tự và cách chia bài, không đổi từ, cách đọc hay nghĩa nên mã của từng từ giữ nguyên."""
import json, os, re
from wordfreq import get_frequency_dict
from math import log10
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
F = {'ja': get_frequency_dict('ja', 'best'), 'zh': get_frequency_dict('zh', 'best'), 'en': get_frequency_dict('en', 'best')}
CAP = ['ja-n5', 'ja-n4', 'ja-n3', 'ja-n2', 'ja-n1', 'zh-1', 'zh-2', 'zh-3', 'zh-4', 'zh-5', 'zh-6', 'en-t1', 'en-t2', 'en-t3', 'en-t4', 'en-t5', 'en-t6']
GAN = {'Con người và gia đình': -.45, 'Ăn uống': -.45, 'Nhà cửa và đồ dùng': -.4, 'Quần áo và ngoại hình': -.35, 'Thời gian': -.35, 'Cơ thể và sức khỏe': -.3, 'Đi lại và du lịch': -.3, 'Tiền bạc và mua bán': -.15, 'Trường học và học tập': -.2, 'Cảm xúc': -.15, 'Thiên nhiên và thời tiết': -.2, 'Động vật và cây cối': -.1, 'Nơi chốn và phương hướng': -.15,
       'Pháp luật và chính trị': .5, 'Khoa học và công nghệ': .25, 'Xã hội và văn hóa': .2, 'Suy nghĩ và ý kiến': .15, 'Công việc và công ty': .1, 'Tính chất và trạng thái': .1, 'Từ khác': .15}
HAN = re.compile('[\u4e00-\u9fff]')
# thứ tự ngữ pháp: số thứ tự của mẫu trong file cũ, đi theo trình tự hay gặp ở các giáo trình sơ cấp đến cao cấp
NP = {
 'ja-n5': [20,21,1,9,11,10,62,63,22,23,24,25,26,5,6,7,3,4,12,13,8,50,2,14,15,47,48,49,32,31,30,29,27,28,64,65,56,57,58,60,61,16,17,18,19,33,40,41,39,35,36,34,37,38,42,43,44,45,46,55,54,52,53,59,51,66],
 'ja-n4': [57,58,14,37,39,40,41,43,45,44,1,2,3,4,5,6,55,85,7,26,27,59,12,10,11,13,31,32,22,23,79,78,52,71,33,34,35,36,38,47,49,48,86,28,76,56,21,65,66,67,46,16,9,8,20,63,64,82,60,61,62,42,53,54,17,18,19,50,51,24,25,72,70,69,80,81,83,87,84,15,68,77,29,73,30,74,75],
 'ja-n3': [18,17,19,39,38,25,24,22,34,30,31,29,51,52,47,44,88,90,60,32,13,12,10,11,72,64,65,66,67,20,63,21,42,43,45,46,48,49,50,16,15,33,37,35,36,87,84,85,61,62,53,58,59,70,71,14,26,27,28,1,2,3,4,8,9,5,6,7,40,41,68,69,73,74,23,75,76,77,78,79,80,81,82,83,56,57,55,86,54,89,91],
 'ja-n2': [71,10,8,79,78,81,80,11,1,2,3,5,4,6,7,9,12,65,66,74,75,45,32,33,43,44,34,35,99,98,59,57,58,28,27,20,47,48,92,93,89,90,91,87,88,64,61,62,63,60,70,72,73,69,67,68,38,39,41,42,40,30,31,84,51,85,83,82,100,101,17,16,18,94,55,53,54,15,14,97,49,50,52,56,13,23,24,25,26,29,21,22,19,36,37,46,76,77,95,96,86,102],
 'ja-n1': [91,89,88,90,86,101,74,71,80,81,15,18,17,13,14,45,46,51,53,49,7,75,62,63,41,22,23,24,1,2,3,4,5,6,12,10,9,68,108,65,19,33,34,8,82,44,20,21,26,27,25,48,50,47,29,28,30,31,32,36,35,37,38,39,42,43,40,52,54,55,56,57,58,59,60,61,64,66,67,69,70,72,73,76,77,78,79,83,84,85,87,92,93,94,95,96,97,98,99,100,102,103,104,105,106,107,109,11,16],
 'zh-1': [1,9,5,4,17,18,6,28,27,32,2,10,3,19,37,20,23,34,36,41,35,25,22,26,15,16,12,13,14,39,21,31,8,7,29,30,33,40,24,38,11],
 'zh-2': [30,16,7,5,6,1,19,20,21,23,24,28,29,13,14,26,12,10,9,11,8,36,35,25,27,31,34,32,33,3,4,2,18,15,17,37,22,38,39,40,41],
 'zh-3': [24,20,28,10,6,7,1,2,11,12,22,23,25,26,27,32,33,34,35,36,19,17,9,40,41,42,13,15,16,29,30,31,37,38,39,43,49,44,46,45,48,50,51,14,8,4,5,21,3,47,18],
 'zh-4': [12,16,18,8,3,4,1,2,5,13,19,20,11,10,15,17,14,36,37,38,34,46,33,32,31,30,35,39,40,41,42,26,25,24,23,22,21,6,7,9,27,28,29,43,44,45,47,48,49,50,51,52,53],
 'zh-5': [2,3,4,5,1,12,13,14,15,16,17,18,19,27,28,29,32,33,24,22,23,21,20,25,26,11,6,7,31,9,8,10,30,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50],
 'zh-6': [42,51,8,45,43,44,2,3,1,4,6,53,5,9,10,55,56,57,58,59,64,54,12,13,14,15,16,17,18,11,49,47,48,50,46,20,21,19,22,23,24,25,26,29,30,31,27,28,32,33,34,35,36,37,38,39,40,41,52,7,60,61,62,63],
 'en-t1': [4,2,22,28,23,15,1,3,16,17,5,6,27,12,26,19,18,20,21,24,25,7,29,30,9,8,11,10,14,13],
 'en-t2': [22,23,24,25,7,8,9,10,33,17,16,5,18,19,20,21,11,13,12,1,3,2,4,6,15,14,27,26,36,28,29,30,31,34,35,32],
 'en-t3': [37,38,7,9,10,11,8,12,36,34,35,14,13,15,20,19,21,1,2,3,4,23,22,5,6,33,32,26,18,27,28,16,17,24,25,29,30,31],
 'en-t4': [30,31,34,35,33,9,10,8,7,18,19,20,17,26,25,27,24,23,22,4,5,6,28,29,32,16,21,1,2,3,11,12,13,14,15,36],
 'en-t5': [17,18,15,16,19,21,20,22,27,28,25,26,24,23,29,31,32,30,33,35,34,14,13,12,11,10,8,9,6,7,1,2,3,4,5,36],
 'en-t6': [2,1,37,4,3,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,27,28,25,26,23,24,29,30,31,32,33,34,35,36],
}
HSKCU = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hsk-cu.json'), encoding='utf8'))   # cấp HSK bản cũ (giáo trình HSK Standard Course đi theo): complete-hsk-vocabulary, MIT
biet = {'ja': set(), 'zh': set()}                        # chữ Hán đã gặp ở cấp thấp hơn
def tan_suat(w, l):
    g = w.lower().strip('〜～~'); f = F[l].get(g)
    if not f:                                            # từ ghép chưa có trong bảng: lấy phần hiếm nhất, trừ thêm một chút
        P = re.split(r"[\s'-]+", g) if l == 'en' else ([g[i:j] for i, j in ((0, len(g) // 2), (len(g) // 2, len(g)))] if len(g) > 1 else [])
        if l == 'ja' and g.endswith('する'): f = F[l].get(g[:-2])
        f = f or min([F[l].get(p, 1e-8) for p in P] or [1e-8]) / 3
    return log10(max(f, 1e-9)) + 9                       # thang Zipf: 7 là cực hay gặp, 1 là rất hiếm
def kho(w, l):
    d = -tan_suat(w[0], l)
    if l == 'en': return d + max(0, len(w[0]) - 5) * .07
    H = set(HAN.findall(w[0])); d += .9 if len(w[0]) == 1 and l == 'zh' or l == 'ja' and len(w[0]) == 1 and H else 0   # chữ đơn hay bị đếm lẫn trong từ ghép
    if l == 'zh': d += (HSKCU.get(w[0], 6.5) - 4) * .3
    return d + sum(.22 for c in H if c not in biet[l]) + max(0, len(w[0]) - 2) * .1
goc_np = os.path.join(R, 'ngu-phap')
for k in CAP:
    l = k[:2]; B = []
    for d in open(f'{R}/hoc/{k}.txt', encoding='utf8').read().split('\n'):
        if d.startswith('#'): B.append((re.sub(r'^# (Bài \d+: )?| \(\d+\)$', '', d), []))
        elif d.strip(): B[-1][1].append(d.split('\t'))
    W = [w for _, b in B for w in b]; truoc = sorted('\t'.join(w) for w in W); bai, da = [], set()
    p = f'{R}/thu-tu/{k}.txt'
    if os.path.exists(p):
        t = ''; nhom = []
        for d in open(p, encoding='utf8').read().split('\n'):
            if d.startswith('#'): t = d[2:].strip(); nhom = []; bai.append((t, nhom))
            else:
                for x in d.split():
                    for w in W:
                        if w[0] == x and id(w) not in da: da.add(id(w)); nhom.append(w)
        bai = [b for b in bai if b[1]]
    N = {}
    for t, b in B:
        for w in b:
            if id(w) not in da: N.setdefault(t, []).append(w)
    C = []
    for t, b in N.items():
        b.sort(key=lambda w: kho(w, l)); n = max(1, round(len(b) / 20))
        for i in range(n):
            x = b[i * len(b) // n:(i + 1) * len(b) // n]; C.append((sum(kho(w, l) for w in x) / len(x) + GAN.get(t, 0) * 2.2, t, x))
    C.sort(key=lambda c: c[0]); bai += [(t, x) for _, t, x in C]
    # cả bài quá dài thì cắt đôi; đánh số (1), (2) khi chủ đề lặp lại
    ra = []
    for t, b in bai: n = max(1, -(-len(b) // 27)); ra += [(t, b[i * len(b) // n:(i + 1) * len(b) // n]) for i in range(n)]
    dem, tong = {}, {}
    for t, _ in ra: tong[t] = tong.get(t, 0) + 1
    o = []
    for i, (t, b) in enumerate(ra, 1):
        dem[t] = dem.get(t, 0) + 1; o.append(f'# Bài {i}: {t}' + (f' ({dem[t]})' if tong[t] > 1 else '')); o += ['\t'.join(w) for w in b]
    assert sorted(x for x in o if x[0] != '#') == truoc, k
    open(f'{R}/hoc/{k}.txt', 'w', encoding='utf8').write('\n'.join(o) + '\n')
    if l != 'en': biet[l] |= {c for w in W for c in HAN.findall(w[0])}
    print(k, len(W), 'từ', len(ra), 'bài |', ', '.join(f"{t}: {' '.join(w[0] for w in b[:4])}" for t, b in ra[:3]), '| cuối:', ra[-1][0], ' '.join(w[0] for w in ra[-1][1][-5:]))
    # ngữ pháp: thứ tự gốc ghi ở data/thu-tu/np-<cấp>.txt lần đầu chạy, để chạy lại vẫn ra kết quả cũ
    f, g = f'{goc_np}/{k}.txt', f'{R}/thu-tu/np-{k}.txt'; s = open(f, encoding='utf8').read(); K = [x for x in re.split(r'(?m)^(?=# )', s) if x.strip()]; dau = [x for x in K if not x.startswith('# ')]; K = [x.rstrip('\n') + '\n' for x in K if x.startswith('# ')]; ten = lambda x: x.split('\n')[0][2:]
    if not os.path.exists(g):
        assert sorted(NP[k]) == list(range(1, len(K) + 1)), (k, len(K), len(NP[k]), set(range(1, len(K) + 1)) ^ set(NP[k]), [x for x in NP[k] if NP[k].count(x) > 1])
        open(g, 'w', encoding='utf8').write('\n'.join(ten(K[i - 1]) for i in NP[k]) + '\n')
    T = open(g, encoding='utf8').read().split('\n'); K.sort(key=lambda x: T.index(ten(x)) if ten(x) in T else 999); open(f, 'w', encoding='utf8').write(''.join(dau) + ''.join(K))
