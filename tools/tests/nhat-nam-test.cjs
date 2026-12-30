'use strict';
const assert=require('node:assert/strict');
global.window=global;
for (const f of ['tu','dien','nam'])require('../../public/nhat-'+f);
NhatDien.gan(NhatTu);
const nam=NhatNam;
assert.equal(nam.tuan.length,52);
assert.equal(new Set(nam.tuan.map(a=>a[1])).size,52);
assert.equal(new Set(nam.tuan.map(a=>a[5])).size,52);
const noi=new Set(),chuong=new Set(),so={};
for(let d=1;d<=364;d++){
 const x=nam.ngay(d);
 assert.equal(x.d,d);
 assert.equal(x.a.length,9);
 assert(x.a.every(Boolean));
 assert.equal(x.noi[0],x.a[0]);
 assert(NhatDien.bien[x.noi[0]]);
 noi.add(x.noi[0]);chuong.add(x.chuong);
 if(x.k===5){const q=nam.quyet(d)[1];assert.equal(q[0],'r');assert.equal(q.length,4);so[d]=q[2][2][1][1];}
 else so[d]=1;
 if(x.k===0)for(const s of [x.a[5],x.a[7]]){
   let i=0;
   for(const [n,j] of NhatTu.cat(s)){
     if(/[ぁ-鿿]/.test(s.slice(i,i+n))) assert(NhatTu.T[j]?.n,s.slice(i,i+n)+' in '+s);
     i+=n;
   }
   assert.equal(i,s.length);
 }
}
assert.equal(chuong.size,12);assert.equal(noi.size,6);
assert(nam.ngay(365).ket&&nam.ngay(400).ket);
assert.match(nam.ket(so),/kỹ sư/);
assert.match(nam.ket(Object.fromEntries(Object.entries(so).map(([d,v])=>[d,v===2?3:v]))),/tổ dân phố/);
console.log('Đạt • 365 ngày, 12 chương, 6 địa điểm, 52 tình huống, 104 câu và 2 hướng lựa chọn');
