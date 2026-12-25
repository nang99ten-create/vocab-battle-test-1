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
TACH = {'没变': 1, '没来': 1, '没好': 1, '没写': 1, '没处': 1, '积了': 1, '天塌': 1, '一盒': 1, '熬过': 1, '遇事': 1, '我持': 1, '我情': 1, '长一智': 1, '送君': 1, '终须': 1, '今日毕': 2, '盏灯': 1, '不着': 0, '有话直说': 2, '欺软怕硬': 0}      # cụm phải tách sau chữ thứ mấy
RIENG.update({'不着': 'bùzháo', '过得': 'guòde', '长得': 'zhǎngde', '没劲儿': 'méijìnr', '优缺点': 'yōuquēdiǎn', '人不可貌相': 'rénbùkěmàoxiàng', '有话直说': 'yǒuhuàzhíshuō', '欺软怕硬': 'qīruǎnpàyìng', '情何以堪': 'qínghéyǐkān', '吃一堑': 'chīyíqiàn', '八字还没一撇': 'bāzìháiméiyīpiě', '何足挂齿': 'hézúguàchǐ', '色香味': 'sèxiāngwèi', '学无止境': 'xuéwúzhǐjìng', '瑞雪兆丰年': 'ruìxuězhàofēngnián', '此话怎讲': 'cǐhuàzěnjiǎng', '仁者见仁': 'rénzhějiànrén', '智者见智': 'zhìzhějiànzhì', '祸从口出': 'huòcóngkǒuchū', '病从口入': 'bìngcóngkǒurù', '不入虎穴': 'bùrùhǔxué', '焉得虎子': 'yāndéhǔzǐ', '冤有头': 'yuānyǒutóu', '债有主': 'zhàiyǒuzhǔ', '一寸光阴一寸金': 'yícùnguāngyīnyícùnjīn', '入口即化': 'rùkǒujíhuà', '肥而不腻': 'féiérbúnì', '手把手': 'shǒubǎshǒu'})
RIENG.update({'沃尔哈德': 'Wòěrhādé', '利维': 'Lìwéi', '辛德': 'Xīndé', '艾瑞尔': 'Àiruìěr', '阿曼佐': 'Āmànzuǒ', '维克索': 'Wéikèsuǒ', '塞琳娜': 'Sàilínnà', '尼克萨莉亚': 'Níkèsàlìyà', '里希特': 'Lǐxītè', '凯洛': 'Kǎiluò', '墨夜': 'Mòyè', '小王': 'Xiǎo Wáng', '小李': 'Xiǎo Lǐ', '小张': 'Xiǎo Zhāng', '早点儿': 'zǎodiǎnr', '玩儿': 'wánr', '讲道理': 'jiǎngdàoli', '学生': 'xuésheng', '变得': 'biànde', '落到实处': 'luòdàoshíchù', '熬过来': 'áoguòlái', '瞒': 'mán', '去': 'qù'})
RIENG.update({'阿兰': 'Ālán', '阿明': 'Āmíng', '小花': 'Xiǎohuā', '小梅': 'Xiǎoméi', '阿俊': 'Ājùn', '小玲': 'Xiǎolíng', '阿海': 'Āhǎi'})
RIENG.update({'一杯': 'yìbēi', '一家': 'yìjiā', '一对': 'yíduì', '一次': 'yícì', '一家人': 'yìjiārén', '一轮': 'yìlún', '一部分': 'yíbùfèn', '一无所知': 'yìwúsuǒzhī', '不自在': 'búzìzài', '不太好': 'bútàihǎo', '不再': 'búzài'})
TACH.update({'重五': 1, '在后': 1, '人中': 1, '就学': 1, '五六杯': 2, '喝一杯': 1, '我妈教': 2, '稿发': 1, '发声明': 1, '一枚': 1, '五箱': 1, '一箱': 1, '两箱': 1, '六箱': 1, '三箱': 1, '四箱': 1})
RIENG.update({'小明': 'Xiǎo Míng', '安娜': 'Ānnà', '小林': 'Xiǎo Lín', '小赵': 'Xiǎo Zhào', '老刘': 'Lǎo Liú', '老周': 'Lǎo Zhōu', '老张': 'Lǎo Zhāng', '余师傅': 'Yú shīfu', '迪克森': 'Díkèsēn', '艾宾浩斯': 'Àibīnhàosī', '展览馆': 'zhǎnlǎnguǎn', '一遍遍': 'yíbiànbiàn', '抹平': 'mǒpíng', '庄子': 'Zhuāngzǐ', '栎树': 'lìshù', '守塔人': 'shǒutǎrén', '灯塔': 'dēngtǎ', '面馆': 'miànguǎn', '留白': 'liúbái', '童子军': 'tóngzǐjūn', '无人机': 'wúrénjī', '一言不发': 'yìyánbùfā', '一视同仁': 'yíshìtóngrén', '一无是处': 'yìwúshìchù', '微不足道': 'wēibùzúdào', '万无一失': 'wànwúyìshī', '被遗忘权': 'bèi yíwàng quán', '清清楚楚': 'qīngqīngchǔchǔ'})
TACH.update({'本书': 1, '我去': 1, '去过': 1, '到手': 1, '谁错': 1, '没见': 1, '美的': 1, '过话': 1, '钟坏': 1, '会裂': 1, '若罚': 1, '而应': 1, '选竹': 1, '很稳': 1, '谈判桌上': 2, '四秒钟': 1, '坦白说': 2, '二十分钟': 2, '临别时': 2, '表示歉意': 2, '有违良心': 2, '一盏': 1, '一桩': 1, '木屋家具': 2, '百余年': 0})
for w in RIENG: jieba.add_word(w, 900000)
TU_DIEN = json.load(open(R + '../public/hoc/nghia-zh.json', encoding='utf8'))      # từ đã có nghĩa trong app thì coi là một từ
CV = {x['s'] for x in json.load(open('/tmp/dl/xue-hanzi/public/data/dictionary.json', encoding='utf8')) if x.get('vi')}      # CVDICT
BIET = set(V) | set(THEM) | set(RIENG) | {x for x in CV if len(x) > 1} | {x for x in TU_DIEN if len(x) > 1}
def che(t):                                              # cụm chưa có trong kho: chẻ thành các từ có trong kho, từ dài trước
    if TACH.get(t): return che(t[:TACH[t]]) + che(t[TACH[t]:])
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
        if t == '长' and ('长痛' in s): r = 'cháng'
        if t == '长' and '长一智' in s: r = 'zhǎng'
        if t == '没': r = 'méi'
        if t == '都': r = 'dōu'
        if t == '教' and '教' in s: r = 'jiāo'
        if t == '弹': r = 'tán'
        if t == '干' and '先干' in s: r = 'gān'
        if t == '倒' and '就倒' in s: r = 'dǎo'
        if t == '尽' and '尽最大' in s: r = 'jìn'
        o.append([t, r.replace(' ', '')])
    return o
json.dump([cat(s) for s in json.load(open('/tmp/cau-zh.json', encoding='utf8'))], open('/tmp/cau-zh-ra.json', 'w'), ensure_ascii=False)
