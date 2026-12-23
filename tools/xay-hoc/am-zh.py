"""Dữ liệu cho mục Luyện phát âm tiếng Trung -> public/hoc/am-zh.json. Chạy: python3 tools/xay-hoc/am-zh.py (cần pypinyin, jieba)
am: { âm tiết không dấu: [chữ thanh 1, thanh 2, thanh 3, thanh 4] } mỗi chữ chỉ có MỘT cách đọc để máy đọc không nhầm. tu: [[từ 2 chữ, pinyin, nghĩa, '24' (thanh từng chữ, 5 là thanh nhẹ)]]"""
import json, os, re, sys, jieba
from pypinyin import pinyin, Style
from pypinyin.constants import PINYIN_DICT
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../'); jieba.initialize(); F = jieba.dt.FREQ
bac = {}; TU = []
for k in range(1, 7):
    for d in open(R + f'data/hoc/zh-{k}.txt', encoding='utf-8'):
        if d[0] == '#' or not d.strip(): continue
        w, r, n = d.rstrip('\n').split('\t')[:3]
        for c in w: bac.setdefault(c, k)
        if k <= 3 and len(w) == 2: TU.append((w, r, n, k))
# chữ có từ 2 cách đọc thường gặp: không dùng làm chữ mẫu
NHIEU = set('行长重乐着了得地还好便只种教觉少数发都分没会大石系调参差传转弹当倒干更几降角结解尽卷看空累量落难宁片强切曲散色舍盛似宿挑为相兴血咽应扎占涨折中朝正作背奔别薄藏称乘处待单担钉斗度恶佛服给冠号喝和横哄糊华划晃混济夹监见将劲据壳可露论模磨泥喷铺曝奇翘撒塞扇什省识遂踏提通同吐拓瓦王委鲜削吁要晕载择炸粘症挣殖轴钻琢不一他她它哪那这啊吧呢吗嘛啦呀哇哦喂嗯谁若说读食车区仇查单解尉万六陆红亲家景房合风女亡南阿熟率否识属悄圈凉闷蒙缝供观假间禁经据冲创答逮钩撮丁洞肚坊父哈汗核虹')
dau = {}
for c, k in bac.items(): dau[c] = k
for c in F:
    if len(c) == 1 and '\u4e00' <= c <= '\u9fff' and F[c] > 2000 and c not in dau: dau[c] = 9
am = {}
# âm tiết chỉ dùng làm thán từ hoặc quá hiếm: bỏ
for c, k in sorted(dau.items(), key=lambda x: (x[1], -F.get(x[0], 0))):
    doc = PINYIN_DICT.get(ord(c), '').split(',')
    if not doc[0] or c in NHIEU or (len(doc) > 1 and k == 9): continue
    t = pinyin(c, style=Style.TONE3, neutral_tone_with_five=True)[0][0]; m = re.fullmatch(r'([a-zü]+)([1-5])', t.replace('v', 'ü'))
    if not m or m[2] == '5': continue
    a = am.setdefault(m[1], ['', '', '', '']); i = int(m[2]) - 1
    if not a[i]: a[i] = c
def so(r):
    T = {'ā': 1, 'ē': 1, 'ī': 1, 'ō': 1, 'ū': 1, 'ǖ': 1, 'á': 2, 'é': 2, 'í': 2, 'ó': 2, 'ú': 2, 'ǘ': 2, 'ǎ': 3, 'ě': 3, 'ǐ': 3, 'ǒ': 3, 'ǔ': 3, 'ǚ': 3, 'à': 4, 'è': 4, 'ì': 4, 'ò': 4, 'ù': 4, 'ǜ': 4}
    return [T[x] for x in r if x in T]
tu = []
for w, r, n, k in TU:
    p = [x[0] for x in pinyin(w, style=Style.TONE3, neutral_tone_with_five=True)]; t = ''.join(x[-1] for x in p); s = so(r)
    if len(p) != 2 or 'ㄦ' in r or w[1] == '儿' or t[0] == '5' or t == '33' or w[0] in '不一' or s != [int(x) for x in t if x != '5']: continue   # 3+3, 不, 一 đổi thanh khi nói: học ở bài riêng
    tu.append([w, r, n.split(',')[0].split(';')[0].strip(), t])
json.dump({'am': am, 'tu': tu}, open(R + 'public/hoc/am-zh.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print(len(am), 'âm tiết, đủ 4 thanh', sum(all(a) for a in am.values()), '| từ', len(tu), sorted(Counter(x[3] for x in tu).items())); print({k: am.get(k) for k in ['ma', 'zhi', 'chi', 'zi', 'ci', 'lü', 'yu', 'qu', 'xi', 'shi']})
