# gom câu có nghĩa tiếng Việt: Tatoeba (CC BY 2.0) và TALPCo (CC BY 4.0). Câu Anh trùng nhau thì nối Nhật/Trung với bản dịch Việt
import re,json,unicodedata as u
D='/tmp/dl/';nz=lambda s:re.sub(r'\s+',' ',u.normalize('NFKC',s).strip().lower().rstrip('.!?'))
ev={};en=[];ja={};zh={}
def rd(p):
  for l in open(D+p,encoding='utf8'):
    x=l.rstrip('\n').split('\t')
    if len(x)>=4:yield x
bad=re.compile(r'tom\b.*mary.*mary|sex|chết tiệt|đéo|địt|cứt|mẹ kiếp|khốn|giết|tự tử|tự sát|hiếp|ma túy|kill|suicide|rape|drug|damn|shit|fuck|bitch|nude|naked|khỏa thân|porn|Hitler|Trump|Jesus|Chúa|Allah',re.I)
def ok(v):return not bad.search(v) and 4<len(v)<90
for s in('test','dev'):
  for a,b,e,v in rd(f'tc_{s}_eng-vie.txt'):
    v=u.normalize('NFC',v.strip())
    if ok(v) and ok(e):ev.setdefault(nz(e),v);en.append((e.strip(),v))
  for a,b,j,v in rd(f'tc_{s}_jpn-vie.txt'):
    if ok(v):ja.setdefault(j.strip(),(u.normalize('NFC',v.strip()),1))
  for a,b,v,z in rd(f'tc_{s}_vie-zho.txt'):
    if ok(v) and b=='cmn_Hans':zh.setdefault(z.strip(),(u.normalize('NFC',v.strip()),1))
V={}
for l in open(D+'TALPCo/vie/data_vie.txt',encoding='utf8'):
  a,b=l.rstrip('\n').split('\t')[:2];V[a]=u.normalize('NFC',b.strip())
for l in open(D+'TALPCo/jpn/data_jpn.txt',encoding='utf8'):
  a,b=l.rstrip('\n').split('\t')[:2]
  if a in V:ja[b.replace(' ','').strip()]=(V[a],0)
for s in('test','dev'):
  for a,b,e,j in rd(f'tc_{s}_eng-jpn.txt'):
    if nz(e) in ev:ja.setdefault(j.strip(),(ev[nz(e)],2))
  for a,b,e,z in rd(f'tc_{s}_eng-zho.txt'):
    if nz(e) in ev and b=='cmn_Hans':zh.setdefault(z.strip(),(ev[nz(e)],2))
for l in open(D+'chinese-example-sentences/Chinese Example Sentences/cmn_sen_db_2.tsv',encoding='utf8'):
  x=l.rstrip('\n').split('\t')
  if len(x)>=5 and nz(x[4]) in ev:zh.setdefault(x[1].strip(),(ev[nz(x[4])],2))
json.dump({'en':en,'ja':[[k,*v] for k,v in ja.items()],'zh':[[k,*v] for k,v in zh.items()]},open('pool.json','w'),ensure_ascii=False);print(len(en),len(ja),len(zh))
