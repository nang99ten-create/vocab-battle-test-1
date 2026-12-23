import json, re, logging, glob, os
import jieba; jieba.setLogLevel(logging.ERROR)
from pypinyin import pinyin, Style
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../data/'); V = {}; H = re.compile(r'[\u4e00-\u9fff]')
for f in sorted(glob.glob(R + 'hoc/zh-*.txt')):
    for l in open(f, encoding='utf8'):
        p = l.rstrip('\n').split('\t')
        if len(p) > 2 and l[0] != '#': V.setdefault(p[0], p[1])
for w in V: jieba.add_word(w, 200000 if len(w) > 1 else None)
THEM = ['阿南', '越南', '要不要', '网速', '不胜感激', '恕我直言', '多多指教', '深表歉意', '此一时', '彼一时', '刀子嘴', '豆腐心', '千里之行', '始于足下', '己所不欲', '勿施于人', '塞翁失马', '焉知非福', '慢工', '细活', '活到老', '学到老', '之母', '想不起来', '说得对', '想一想', '没想到', '没关系', '不客气']
RIENG = {'要不要': 'yàobuyào', '想不起来': 'xiǎngbuqǐlái', '说得对': 'shuōdeduì', '想一想': 'xiǎngyixiǎng', '阿南': 'Ānán', '越南': 'Yuènán', '不胜感激': 'búshènggǎnjī', '己所不欲': 'jǐsuǒbúyù', '事儿': 'shìr', '点儿': 'diǎnr', '空儿': 'kòngr'}
for w in THEM: jieba.add_word(w, 900000)
RIENG.update({'看看': 'kànkan', '试试': 'shìshi', '想想': 'xiǎngxiang', '慢慢': 'mànmàn', '恨不得': 'hènbude', '归根到底': 'guīgēndàodǐ', '多此一举': 'duōcǐyìjǔ', '忍不住': 'rěnbuzhù', '此一时': 'cǐyìshí', '彼一时': 'bǐyìshí', '豆腐心': 'dòufuxīn', '这话': 'zhèhuà', '卖关子': 'màiguānzi'})
CV = {x['s'] for x in json.load(open('/tmp/dl/xue-hanzi/public/data/dictionary.json', encoding='utf8')) if x.get('vi')}      # CVDICT
BIET = set(V) | set(THEM) | set(RIENG) | {x for x in CV if len(x) > 1}
def che(t):                                              # cụm chưa có trong kho: chẻ thành các từ có trong kho, từ dài trước
    if len(t) == 1 or t in BIET: return [t]
    o, i = [], 0
    while i < len(t):
        for j in range(min(len(t), i + 4), i, -1):
            if t[i:j] in BIET and j - i < len(t): break
        else: return [t]
        o.append(t[i:j]); i = j
    return o
def cat(s):
    ca = [x[0] for x in pinyin(s, style=Style.TONE, errors=lambda x: list(x))]; o, i = [], 0      # pinyin theo cả câu để đúng chữ nhiều âm
    for t in [y for x in jieba.cut(s) for y in che(x)]:
        r = ''.join(ca[i:i + len(t)]) if H.search(t) else ''; i += len(t)
        r = RIENG.get(t) or (V[t] if t in V and len(t) > 1 else r)
        if t == '得': r = 'de'
        if t == '长' and '多长' in s: r = 'cháng'
        if t == '尽' and '尽最大' in s: r = 'jìn'
        o.append([t, r.replace(' ', '')])
    return o
json.dump([cat(s) for s in json.load(open('/tmp/cau-zh.json', encoding='utf8'))], open('/tmp/cau-zh-ra.json', 'w'), ensure_ascii=False)
