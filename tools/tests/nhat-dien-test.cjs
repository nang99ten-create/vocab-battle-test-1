const assert = require('node:assert/strict');
global.window=global;
require('../../public/nhat-tu.js');
require('../../public/nhat-dien.js');
NhatDien.gan(NhatTu);
for(let i=1;i<=365;i++){
  const d=new Date(Date.UTC(2025,0,i));
  assert.deepEqual(NhatDien.lich(i),{d:d.getUTCDate(),m:d.getUTCMonth()+1,mua:['dong','dong','xuan','xuan','xuan','ha','ha','ha','thu','thu','thu','dong'][d.getUTCMonth()]});
}
assert.deepEqual(NhatDien.lich(366),NhatDien.lich(1));
for(const a of NhatDien.ca){
  assert(NhatTu.tim(a[0]).some(d=>d.w===a[0]));
  for(const s of [a[3],a[4],a[6],a[8]]){
    let i=0;
    for(const [n,j] of NhatTu.cat(s)){
      if(/[ぁ-鿿]/.test(s.slice(i,i+n))) assert(NhatTu.T[j]?.n,s.slice(i,i+n)+' in '+s);
      i+=n;
    }
    assert.equal(i,s.length);
  }
}
console.log('Đạt • 365 ngày, 12 phiếu, 36 câu');
for(const id of Object.keys(NhatDien.bien)){
  const [w,r,n]=NhatDien.chuBien[id];
  assert(NhatTu.T.some(t=>t.w===w && t.r===r && t.n===n));
}
let current,finished=0;
global.speechSynthesis={getVoices:()=>[{lang:'ja-JP',name:'Test'}],cancel(){},speak(u){current=u;}};
global.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
require('../../public/nhat-am.js');
for(const event of ['onend','onerror']){
  const before=finished;
  assert.equal(NhatAm.noi('停電',undefined,1,()=>finished++),1);
  assert.equal(finished,before);
  current[event]();
  assert.equal(finished,before+1);
}
console.log('Đạt • 20 biển, kết thúc và lỗi giọng đọc mô phỏng');
