// Kiểm tra tiến độ riêng từng ngày, không mô phỏng thời gian đi bộ.
const { chromium }=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
   args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{
   const p=await browser.newPage({viewport:{width:760,height:470}});
   const errors=[];p.on('pageerror',e=>errors.push(String(e)));
   await p.addInitScript(()=>{window.__sndung=1;window.__snmuc=0;window.__bskhongam=1});
   await p.goto(process.env.URL||'http://127.0.0.1:3000');
   await p.evaluate(()=>moSongNhat());
   await p.evaluate(()=>document.querySelector('#sn .snmo .snchinh').click());
   await p.waitForFunction(()=>SongNhat._thu.chay,null,{timeout:150000});
   const result=await p.evaluate(async()=>{
     const t=SongNhat._thu, pause=()=>new Promise(resolve=>setTimeout(resolve,6));
     for(const x of [0,40,-40]){
       for(let i=106;i<205;i++) {
         const pt=t.W.di(i,x);
         if(Math.hypot(pt[0]-i,pt[1]-x)>.01)throw Error('Tắc đường '+i+','+x);
       }
     }
     for(let day=1;day<=365;day++){
       t.S.ngay=day;
       const a=NhatNam.ngay(day);
       if(a.k===1){
         const c=t.W.DIEM[a.noi[0]];
         [t.P.x,t.P.z]=t.W.di(c.x,c.z);
         if(!t.GAN9?.ten.includes(a.noi[5]))throw Error('Không tới được '+a.noi[0]);
         t.GAN9.f();
       }else{
         t.soTay('viec');
         document.querySelector('.snnam button').click();
       }
       for(let i=0;i<90&&!t.S.namDau[day];i++){
         await pause();const h=t.TH9;
         if(h?.tiep)h.tiep(1);
         else if(h&&!h.khoa)document.querySelector('.sntchon [data-d="1"]')?.click();
       }
       if(!t.S.namDau[day])throw Error('Kẹt ngày '+day);
     }
     return [t.S.ten,Object.keys(t.S.namDau).length,Object.keys(t.S.tu).length];
   });
   assert.equal(result[0],'hung');assert.equal(result[1],365);assert(result[2]>=52);
   assert.deepEqual(errors,[]);console.log('Đạt',result);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
