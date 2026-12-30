from playwright.sync_api import sync_playwright
import os, tempfile
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[2]/'public')
dest=Path(tempfile.mkdtemp(prefix='dua-'))
print(dest,flush=True)
errors=[]
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--mute-audio'])
def setup(i=None):
 page=b.new_page(viewport=dict(width=1100,height=640))
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda m:print(m.text[:400]) if m.type=='error' else None)
 E=page.evaluate
 E("""()=>{
 window.__dxdung=1;window.__dxmuc=0;window.__bskhongam=1;
 window.docTu=()=>{};
 const w0=Array.from({length:50},(_,i)=>({m:'t'+i,w:'Word '+i,n:'Nghĩa '+i}));
 window.__nha={doc:()=>null,ghi:()=>{},hs:{cap:{en:'en-t1'}},ngonHoc:()=>['en'],NG:{en:'English'},cap:()=>({ten:'English'})};
 window.__th={moKho:()=>({lang:'en',W:new Map(w0.map(w=>[w.m,w])),w0:w0.map(w=>w.m)}),lay:()=>({m:{},loi:{}}),sk:()=>{}};
 window.TuHoc={SOBAI:{'en-t1':1},denHan:()=>[],dungNghia:()=>false};
 }""")
 page.add_style_tag(path='dua.css')
 if i is not None: E("me=>{window.sent=[];window.ChungMang={P:{me,ma:'abcde',p:[{so:0,on:true,ten:'A'},{so:1,on:true,ten:'B'}]},gui:d=>sent.push(d)}}",i)
 for f in 'ban-sung-3d ban-sung-hinh ban-sung-tu chung-mang dua-am dua-tuyen dua-lai xe-3d pho-3d moto-3d viet-3d dua-duong dua-cong dua-thien dua-moto'.split():
  if f!='chung-mang' or i is None: page.add_script_tag(path=f+'.js')
 E('async()=>{await DuaMoto.mo();window.test=DuaMoto._thu}')
 return page

page=setup()
E=page.evaluate
for id in ['hanoi','que','nui']:
 print(id,E('id=>test.batDau(id)',id),flush=True)
 E("""()=>{let g=test.G;g.chay=1;g.dem=0;
 const R=g.R9;
 const s=g.o.id==='nui'?R.K.find(q=>q.l==='H').s-55:g.o.id==='que'?R.forks[0].a+155:41;
 g.p.side=-1;DuaLai.datCho(g.p,R,s,0);g.p.v=30;test.buoc(.016);test.ve()}""")
 page.screenshot(path=dest/(id+'.jpg'),quality=90)
 print(E("""()=>{const g=test.G,t=test,R=g.R9;
 DuaLai.datCho(g.p,R,22,2);DuaLai.datCho(g.e,R,22,-2);
 const check=(v,msg)=>{if(!v)throw Error(msg)};
 check(g.p.fx.energy===0,'start');
 let n=0,paused=false,used=false,wrong,seen=[];
 while(!g.het&&n++<6500){
   if(g.q&&!g.q.xong&&g.q.t>1.25){
     const q=g.q,old=g.p.fx.energy;seen.push(q.v);
     if(q.i===1) wrong=q.m;
     if(q.i===2) check(wrong===q.m,'retry');
     t.traLoi(q.i===1?(q.dung+1)%3:q.dung);
     check(g.p.fx.energy===(q.i===1?old:Math.min(5,old+1)),'energy');
     check(!t.useSkill(0),'lock');
   }
   if(!used&&g.dung===1&&!g.p.bay&&!g.q&&g.t>=g.unlock){
      check(t.useSkill(0),'nitro');used=true;
      t.tamDung();t.buoc(.5);check(g.p.fx.boost===3,'pause');t.tiep();paused=true;
   }
   t.buoc(1/30)
 }
 check(g.het&&g.dung===9&&g.sai===1&&paused&&new Set(seen).size===3,'finish');
 check(!t.useSkill(0),'finished');
 return [g.tG,g.p.s,g.e.s,g.dung,g.sai,g.p.fx,g.VAT.length]}"""),flush=True)
 E('()=>{test.boDua();test.menu()}')

page.close()
pages=[setup(i).evaluate for i in range(2)]
A,B=pages
def drain():
 for _ in range(5):
  for x,y in [(A,B),(B,A)]:
   for d in x('sent.splice(0)'):
    y('d=>test.CH.tin(d)',d)
A("()=>test.CH.bam({})")
drain()
for e in pages:
 print(e("test.G.dem"),flush=True)
 assert e("test.G.dem===3.6")
for j in range(12):
 for e in pages:
  e("""()=>{const g=test.G; for(let i=0;i<30;i++){test.buoc(1/30); if(g.q&&!g.q.xong)test.traLoi(g.q.dung)} test.CH.nhip()}""")
 drain()
print(A('[test.G.p.fx,test.G.e.fx]'),B('[test.G.p.fx,test.G.e.fx]'),flush=True)
for e in pages:
 e("()=>{const g=test.G;g.p.bay=null;g.e.bay=null;g.q=null;g.unlock=0;DuaLai.datCho(g.p,g.R9,40,0)}")
A('()=>{test.G.p.fx.energy=4;test.G.e.fx.energy=3;test.CH.nhip()}')
drain()
assert B("test.useSkill(1)")
B('sent.push({...sent[0]})')
drain()
assert A("test.G.e.fx.energy===2 && test.G.e.fx.shield===1")
assert A("test.useSkill(2)")
A('test.CH.nhip()')
drain()
assert B("!test.G.p.fx.shield&&!test.G.p.fx.slow&&test.G.p.fx.energy===2")
B("()=>{for(let i=0;i<16;i++)test.buoc(1/60)}")
assert B("test.useSkill(3)")
drain()
A('test.CH.nhip()')
drain()
assert B("test.G.p.fx.energy===1 && test.G.e.fx.energy===1")
B("()=>{const g=test.G;g.p.side=1;g.p.s=g.R9.forks[0].a+100;test.CH.nhip()}")
drain()
assert A("test.G.e.side===1")
print('PvP mock OK')
assert not errors,errors
b.close()
p.stop()
