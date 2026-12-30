'use strict';
const assert=require('node:assert/strict');
class Empty {}
const old={duong:'viet',kl2:{viet:83},xu:700,xe:'phong'};
global.window=global;
Object.assign(global,{
  T3:{Vector3:Empty,Quaternion:Empty,Euler:Empty,Matrix4:Empty},
  BSHinh:{giong:s=>()=>{s=Math.imul(s^s>>>15,2246822507)+0x6d2b79f5|0;return ((s^s>>>13)>>>0)/4294967296;}},
  Pho3D:{},Moto3D:{MOTO:{phong:{}}},__nha:{doc:()=>old}
});
for(const f of ['tuyen','duong','lai','moto']) require('../../public/dua-'+f+'.js');
const L=DuaLai,D=DuaDuong,T=DuaMoto._thu;
const bike=()=>L.xe({toc:1,ga:1,bam:1});
assert.deepEqual(D.IDD,['hanoi','que','nui']);
assert.equal(T.kho().duong,'hanoi');
assert.equal(T.kho().kl2.viet,83);
assert.equal(T.kho().xu,700);
for(const id of ['viet','neon','bien','samac','tuyet','hoa','constructor']) assert.equal(D.duong(id).id,'hanoi');
for(const id of D.IDD){
  const R=D.duong(id);
  assert.equal(R.DOC.length,10);
  assert(R.forks.length);
  const dist=s=>{const a=R.tai(s),b=R.right.tai(s);return Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);};
  for(const f of R.forks){
    assert(dist(f.a)<.01 && dist(f.b)<.01 && dist((f.a+f.b)/2)>25);
    for(const side of [-1,1]){
      const b=bike();b.s=f.a-3; L.choose(b,R,side);assert.equal(b.side,side);
      b.s=f.a+10;L.choose(b,R,-side);assert.equal(b.side,side);
    }
  }
  for(const day of [.55,1,1.45]){
    const {L:items}=T.xepVat(R,id,day);
    assert(items.length>0);
    for(const v of items){
      assert(!R.DOC.some(c=>v.s>c.a-62 && v.s<c.b+48));
      assert(!R.forks.some(c=>v.s>c.a-90&&v.s<c.b+75));
      assert.equal(R.k[R.moc(v.s)],0);
    }
  }
  for(const route of [R,R.right]){
    const b=bike(),bo={lan:0,kheo:.55};
    L.datCho(b,route,22,0);
    let n=0,questions=0;
    while(b.s<R.DICH && ++n<15000){
      const h=1/60;
      L.buoc(b,route,L.may(b,route,bo,h,0),h);
      if(b.viec==='bay') questions++;
      if(b.bay&&b.bay.t>1.6)b.bay.xong=1;
      assert(Math.abs(b.d)<=route.w[route.moc(b.s)]);
      assert(Number.isFinite(b.x+b.y+b.z));
    }
    assert(b.s>=R.DICH);assert.equal(questions,10);
    console.log(id,route===R?'trái':'phải',Math.round(n/60)+'s');
  }
}
const p=bike(),e=bike();
assert.equal(p.fx.energy,0);assert(!L.cast(p,e,0));
for(let i=0;i<8;i++) L.award(p,true);
assert.equal(p.fx.energy,5);
L.award(p,false);assert.equal(p.fx.energy,5);
assert(L.cast(p,e,1));assert(!L.cast(p,e,1));
assert(L.block(p,true));assert(!L.block(p,true));
assert(L.cast(p,e,0));L.tick(p,0);assert.equal(p.fx.boost,3);L.tick(p,3);assert(!p.fx.boost);
assert(L.cast(p,e,4));assert(L.block(p,true));L.tick(p,5);assert(!L.block(p,true));
p.fx.energy=5;e.fx.energy=3;
assert(L.cast(e,p,1));assert(L.cast(p,e,2));assert.equal(e.fx.slow,0);
assert(L.cast(p,e,3));assert.equal(p.fx.energy,2);assert.equal(e.fx.energy,1);
assert(L.cast(p,e,2));assert.equal(e.fx.slow,3);L.tick(e,3);assert.equal(e.fx.slow,0);
e.fx.energy=5;assert(L.cast(e,p,5));assert(L.block(e));L.tick(e,6);assert(!L.block(e));
p.finished=true; p.fx.energy=5;assert(!L.cast(p,e,0));assert.equal(bike().fx.energy,0);
const g={o:{race:101},chay:1,p:bike(),e:bike(),seen:0,nC:10,paid:new Set()};
const send=(seq,value,race=101)=>T.receive(g,{k:'skill',kind:'ok',seq,race,value});
send(1,0);send(1,0);send(2,0);send(3,1,100);assert.equal(g.e.fx.energy,1);
g.o.so=1;
const state={k:'state',seq:4,race:101,a:[2,0,1,0,0,0],b:[3,2,0,0,0,0]};
T.receive(g,state);T.receive(g,{...state,b:state.a});
assert.equal(g.p.fx.energy,3);assert.equal(g.e.fx.shield,1);
console.log('Đạt tuyến, nhánh, vật cản, kỹ năng, lưu cũ, gói tin lặp.');
