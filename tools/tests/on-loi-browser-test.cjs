/* Đề Ôn tập: câu sai vào sổ lỗi, luyện lại, đánh trùm xóa lỗi; đề thi soạn lại thì bài dở không ghép nhầm. URL=http://127.0.0.1:3111 NODE_PATH=$(npm root -g) node tools/tests/on-loi-browser-test.cjs */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage();const L=[];p.on('pageerror',e=>L.push(e.message));
await p.goto(process.env.URL);await p.waitForFunction(()=>window.__th&&window.ThiThu&&window.DanhTrum&&window.__nha.KHO);
await p.evaluate(async()=>{const e=document.querySelector('dialog[open]');if(e)e.close();const N=window.__nha;N.hs.ngon=['ja'];N.hs.cap.ja='ja-n5';show('th');await window.__th.mo('ja-n5')});
// đề Ôn tập: trả lời sai / đúng
await p.evaluate(()=>window.__nha.di('on'));await p.waitForSelector('#onde button');await p.click('#onde button');await p.waitForSelector('#onlam:not([hidden])');
for(let i=0;i<45;i++){await p.waitForTimeout(60);const go=await p.isVisible('#onf');if(go){await p.fill('#ongo','あ');await p.press('#ongo','Enter')}else await p.click('#onop button');await p.waitForSelector('#onkq:not([hidden])');if(i===3)await p.screenshot({path:'/tmp/onloi-0.png'});await p.click('#onsau')}
await p.waitForSelector('#onhet:not([hidden])');await p.screenshot({path:'/tmp/onloi-1.png'});
const loi=await p.evaluate(()=>Object.entries(window.__th.lay('ja-n5').loi).map(([k,v])=>k+':'+v.join('|')));console.log('trong sổ lỗi',loi.length,loi.slice(0,3));
await p.evaluate(()=>{window.__nha.di('th')});await p.waitForTimeout(500);await p.evaluate(()=>window.__th.ve('so'));await p.waitForTimeout(200);await p.evaluate(()=>[...document.querySelectorAll('#thv button')].find(x=>/Lỗi hay sai/.test(x.textContent)).click());await p.waitForTimeout(300);await p.screenshot({path:'/tmp/onloi-2.png'});
await p.evaluate(()=>window.__th.batDau(Object.keys(window.__th.lay().loi).slice(0,15)));await p.waitForTimeout(500);await p.screenshot({path:'/tmp/onloi-3.png'});
// đánh trùm
await p.evaluate(()=>{window.DanhTrum.vao('ja','chon')});await p.waitForFunction(()=>window.DanhTrum.R);const m0=await p.evaluate(()=>Object.keys(window.__th.lay('ja-n5').m).length);
await p.waitForTimeout(400);await p.screenshot({path:'/tmp/onloi-4.png'});
for(let i=0;i<90;i++){const r=await p.evaluate(()=>{const R=window.DanhTrum.R;if(!R)return 0;const q=R.Q[R.i];if(!q||R.trum<=0)return 1;const H=window.__th.H,c=H.C.get(q.m);if(!c)return 'lạ '+q.m;const O=[...document.querySelectorAll('.trcau .opt')];const x=O.find(o=>!o.disabled&&(o.innerText.includes(q.k==='n'?c.n:c.w)||o.lastChild.textContent.replace(/\s/g,'').includes(q.k==='n'?c.n.replace(/\s/g,''):c.w)));if(x){x.click();return 1}return 'không thấy '+q.k+c.w+' / '+O.map(o=>o.innerText).join('+')});if(r===0)break;if(typeof r==='string'){console.log(r);await p.waitForTimeout(900);if(i>80)break}await p.waitForTimeout(620)}
await p.waitForTimeout(500);await p.screenshot({path:'/tmp/onloi-5.png'});console.log('sau trùm, còn lỗi',await p.evaluate(()=>[Object.keys(window.__th.lay('ja-n5').loi).length,Object.keys(window.__th.lay('ja-n5').m).length]),'trước',m0);
// đề thi thật: bài làm dở của đề cũ
await p.evaluate(()=>{localStorage.vbdethi=JSON.stringify({k:'ja-n5',n:1,p:0,t:0,tl:{0:1},het:Date.now()+1e6,con:0,chu:0});localStorage['vbdt-ja-n5-1']=JSON.stringify({0:1})});await p.evaluate(()=>window.DeThi.tiep());await p.waitForTimeout(700);console.log(await p.evaluate(()=>document.querySelector('#onthi').innerText.slice(0,120)+' … '+/Xem lại bài/.test(document.querySelector('#onthi').innerText)));
console.log('lỗi trang',L);await b.close()})().catch(e=>{console.log(e);process.exit(1)})
