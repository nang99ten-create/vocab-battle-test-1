import json,os,re,glob
R='/home/claude/vocab-battle-test-1/';HAN=re.compile(r'[\u4e00-\u9fff]')
A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
def rdp(p,e):
    if len(p)<3:return p
    (x1,y1),(x2,y2)=p[0],p[-1];L=((x2-x1)**2+(y2-y1)**2)**.5 or 1;m,k=0,0
    for i in range(1,len(p)-1):
        d=abs((x2-x1)*(y1-p[i][1])-(x1-p[i][0])*(y2-y1))/L if L>1 else ((p[i][0]-x1)**2+(p[i][1]-y1)**2)**.5
        if d>m:m,k=d,i
    return rdp(p[:k+1],e)[:-1]+rdp(p[k:],e) if m>e else [p[0],p[-1]]
AC={}
for x in open('/tmp/hw/graphicsJa.txt',encoding='utf8'):
    if x.strip():
        j=json.loads(x);AC[j['character']]=j['medians']
def doc(ch,D):
    if 'jp' in D[0] and ch in AC:return AC[ch]
    for d in D:
        f=f'/tmp/hw/{d}/package/{ch}.json'
        if os.path.exists(f):return json.load(open(f))['medians']
for l,D in(('ja',['hanzi-writer-data-jp-0.0.2','hanzi-writer-data-2.0.1']),('zh',['hanzi-writer-data-2.0.1'])):
    C=[];
    for f in sorted(glob.glob(R+f'data/hoc/{l}-*.txt')):
        for x in open(f):
            if x[0]!='#':C+=HAN.findall(x.split('\t')[0])
    C=list(dict.fromkeys(C));o={};th=[]
    for c in C:
        m=doc(c,D)
        if not m:th.append(c);continue
        o[c]=' '.join(''.join(A[max(0,min(63,round(x/1024*63)))]+A[max(0,min(63,round((900-y)/1024*63)))] for x,y in rdp([tuple(p) for p in s],22)) for s in m)
    json.dump(o,open(R+f'public/hoc/net-{l}.json','w'),ensure_ascii=False,separators=(',',':'));print(l,len(C),'thiếu',th,os.path.getsize(R+f'public/hoc/net-{l}.json'))
