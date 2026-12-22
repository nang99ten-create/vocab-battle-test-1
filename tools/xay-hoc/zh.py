import json,re,glob,sys
import jieba,logging;jieba.setLogLevel(logging.ERROR)
from pypinyin import pinyin,Style
R='/home/claude/vocab-battle-test-1/data/'
V={}
for i in range(1,7):
    for l in open(R+f'hoc/zh-{i}.txt',encoding='utf8'):
        p=l.rstrip('\n').split('\t')
        if len(p)>2 and l[0]!='#':V.setdefault(p[0],(p[1],p[2],i))
for w in V:jieba.add_word(w,200000 if len(w)>1 else None)
P=json.load(open('/tmp/vd/pool.json'))['zh']
S=[(l.rstrip('\n').split('|')[1],l.rstrip('\n').split('|')[2],-2,l.split('|')[0]) for l in open('/tmp/vd/tay/zh.txt',encoding='utf8') if l.count('|')==2]
S+=[(x[0],x[1],x[2],'') for x in P if len(x[0])<=26]
H=re.compile(r'[\u4e00-\u9fff]')
def cat(s):
    o=[]
    T=list(jieba.cut(s));py=[x[0] for x in pinyin(T,style=Style.TONE,errors=lambda x:[c for c in x])]
    # pinyin theo cụm: gọi từng câu để nhận đúng âm đa âm
    i=0;out=[]
    for t in T:
        n=len(t) if H.search(t) else 0
        if H.search(t):
            r=V[t][0] if t in V else ''.join(x[0] for x in pinyin(t,style=Style.TONE))
            if len(t)==1 and t in V:r=V[t][0]
            out.append([t,r])
        elif t.strip():out.append([t,''])
    return out
json.dump([{'t':s,'m':m,'q':q,'w':w,'k':cat(s)} for s,m,q,w in S],open('/tmp/vd/zh-tok.json','w'),ensure_ascii=False)
G=set()
for f in glob.glob(R+'on-tap/zh*')+glob.glob(R+'ngu-phap/zh*'):
    for l in open(f,encoding='utf8'):
        if l[0]=='#':continue
        p=l.rstrip('\n').split('|');x=p[0] if 'on-tap' in f else (p[1] if len(p)==6 else '')
        for t in x.split(' '):
            t=re.sub(r'\[.*\]$','',t)
            if H.search(t):G.add(t)
json.dump({t:list(jieba.cut(t)) for t in G},open('/tmp/vd/zh-game.json','w'),ensure_ascii=False)
D=json.load(open('/tmp/dl/xue-hanzi/public/data/dictionary.json'));print(type(D),len(D));print(str(D[:2] if isinstance(D,list) else list(D.items())[:3])[:700])
