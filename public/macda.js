/* =====================================================================
 *  MẶC DẠ – thiếu nữ bịt mắt điều khiển bầy thú bóng tối
 *  - Cô gái luôn đứng yên tại chỗ, chỉ đổi cử chỉ tay (hoà chồng giữa các tư thế, khớp bàn chân).
 *  - Mèo đen ngồi trên vai; chỉ rời vai khi đòn đánh dùng tới nó (đòn thường 1, 2 và bước 4 liên kích),
 *    xong việc thì tan thành khói và trở lại vai.
 *  - Mọi thú triệu hồi / hiệu ứng đều xuất hiện ngay dưới chân đối thủ.
 *  Dữ liệu khung hình: MDD.f[tên]=[ảnh, rộng, cao, điểm neo x, điểm neo y] theo đơn vị 300 = chiều cao cô gái.
 * ===================================================================== */
const MDD={"f":{"g_idle":["/sprites/macda/g_idle.webp?v=2484d426",197,300,94.4,300.0],"g_pt_n":["/sprites/macda/g_pt_n.webp?v=6e1bb477",228,300,93.9,300.0],"g_pt":["/sprites/macda/g_pt.webp?v=42227885",228,300,93.9,300.0],"g_two_n":["/sprites/macda/g_two_n.webp?v=0740b980",227,300,93.8,300.0],"g_two":["/sprites/macda/g_two.webp?v=82d5d499",227,300,93.8,300.0],"g_snap_n":["/sprites/macda/g_snap_n.webp?v=230adeac",189,300,93.9,300.0],"g_snap":["/sprites/macda/g_snap.webp?v=b0be65dc",189,300,93.9,300.0],"g_raise_n":["/sprites/macda/g_raise_n.webp?v=111dc8e0",200,300,97.8,300.0],"g_raise":["/sprites/macda/g_raise.webp?v=805f1a70",200,300,97.8,300.0],"g_close_n":["/sprites/macda/g_close_n.webp?v=9a104fd0",190,300,94.3,300.0],"g_close":["/sprites/macda/g_close.webp?v=c9aaba29",190,300,94.3,300.0],"g_low_n":["/sprites/macda/g_low_n.webp?v=58fded79",190,300,92.9,300.0],"g_low":["/sprites/macda/g_low.webp?v=db231ab9",190,300,92.9,300.0],"g_still_n":["/sprites/macda/g_still_n.webp?v=f91437aa",189,300,94.2,300.0],"g_still":["/sprites/macda/g_still.webp?v=39e1ff91",189,300,94.2,300.0],"k_g1":["/sprites/macda/k_g1.webp?v=b6c51794",198,309,96.9,308.1],"k_g2":["/sprites/macda/k_g2.webp?v=9cad1deb",199,302,100.1,301.6],"k_g3":["/sprites/macda/k_g3.webp?v=bb464a66",196,313,99.7,313.0],"k_g4":["/sprites/macda/k_g4.webp?v=b3ea621d",211,320,99.1,319.1],"k_g5":["/sprites/macda/k_g5.webp?v=66560dd8",216,316,103.9,315.6],"k_g6":["/sprites/macda/k_g6.webp?v=bae40158",219,312,107.1,312.4],"k_eyes":["/sprites/macda/k_eyes.webp?v=eb89727b",49,41,24.5,20.5],"a1_1":["/sprites/macda/a1_1.webp?v=03ab9d11",103,65,51.5,32.5],"a1_2":["/sprites/macda/a1_2.webp?v=afdbc107",192,65,96.0,32.5],"a1_3":["/sprites/macda/a1_3.webp?v=318c854e",197,105,98.5,52.5],"a1_4":["/sprites/macda/a1_4.webp?v=b60d5438",150,80,75.0,40.0],"a2_1":["/sprites/macda/a2_1.webp?v=424f2c5d",139,153,69.5,76.5],"a2_2":["/sprites/macda/a2_2.webp?v=82acf834",258,118,129.0,59.0],"a2_3":["/sprites/macda/a2_3.webp?v=24bca3bc",174,203,87.0,101.5],"a2_4":["/sprites/macda/a2_4.webp?v=15ec293d",190,242,95.0,121.0],"a2_5":["/sprites/macda/a2_5.webp?v=7291b5d0",240,290,120.0,145.0],"a3_1":["/sprites/macda/a3_1.webp?v=c0084a64",198,353,99.0,353],"a3_2":["/sprites/macda/a3_2.webp?v=e1e60efe",198,353,99.0,353],"a3_3":["/sprites/macda/a3_3.webp?v=96491c23",198,353,99.0,353],"a3_4":["/sprites/macda/a3_4.webp?v=3bf4c7df",198,353,99.0,353],"c1_1":["/sprites/macda/c1_1.webp?v=baf046d3",157,164,78.5,164],"c1_2":["/sprites/macda/c1_2.webp?v=401f9073",157,164,78.5,164],"c1_3":["/sprites/macda/c1_3.webp?v=9500f02d",157,164,78.5,164],"c1_4":["/sprites/macda/c1_4.webp?v=e96bcf2a",157,164,78.5,164],"c2_1":["/sprites/macda/c2_1.webp?v=b204606c",292,354,146.0,354],"c2_2":["/sprites/macda/c2_2.webp?v=f32db06d",292,354,146.0,354],"c2_3":["/sprites/macda/c2_3.webp?v=3bd626de",292,354,146.0,354],"c2_4":["/sprites/macda/c2_4.webp?v=f21a8c31",292,354,146.0,354],"c2_5":["/sprites/macda/c2_5.webp?v=8fa61833",292,354,146.0,354],"c3_1":["/sprites/macda/c3_1.webp?v=395aa0b6",329,326,164.5,326],"c3_2":["/sprites/macda/c3_2.webp?v=af6abf6c",329,326,164.5,326],"c3_3":["/sprites/macda/c3_3.webp?v=f6f833ae",329,326,164.5,326],"c3_4":["/sprites/macda/c3_4.webp?v=40897261",329,326,164.5,326],"c3_5":["/sprites/macda/c3_5.webp?v=f14b8272",329,326,164.5,326],"c4_1":["/sprites/macda/c4_1.webp?v=4bf8b99b",258,345,129.0,345],"c4_2":["/sprites/macda/c4_2.webp?v=cda4db46",258,345,129.0,345],"c4_3":["/sprites/macda/c4_3.webp?v=2a854c99",258,345,129.0,345],"c4_4":["/sprites/macda/c4_4.webp?v=799ffbb1",258,345,129.0,345],"c5_1":["/sprites/macda/c5_1.webp?v=0d1b1120",277,376,138.5,376],"c5_2":["/sprites/macda/c5_2.webp?v=607fb3e5",277,376,138.5,376],"c5_3":["/sprites/macda/c5_3.webp?v=efb67a0c",277,376,138.5,376],"c5_4":["/sprites/macda/c5_4.webp?v=fc1d2727",277,376,138.5,376],"k_sh1":["/sprites/macda/k_sh1.webp?v=726baaa6",264,258,132.0,258],"k_sh2":["/sprites/macda/k_sh2.webp?v=6d1929ca",264,258,132.0,258],"k_sh3":["/sprites/macda/k_sh3.webp?v=b8b95952",264,258,132.0,258],"k_wv1":["/sprites/macda/k_wv1.webp?v=78646dda",322,264,161.0,264],"k_wv2":["/sprites/macda/k_wv2.webp?v=f0a1dec1",322,264,161.0,264],"k_wv3":["/sprites/macda/k_wv3.webp?v=ff84fe01",322,264,161.0,264],"k_hd1":["/sprites/macda/k_hd1.webp?v=85493b49",448,372,224.0,372],"k_hd2":["/sprites/macda/k_hd2.webp?v=1a875c32",448,372,224.0,372],"k_hd3":["/sprites/macda/k_hd3.webp?v=c72b5812",448,372,224.0,372],"k_hd4":["/sprites/macda/k_hd4.webp?v=8db83c6f",448,372,224.0,372],"k_hd5":["/sprites/macda/k_hd5.webp?v=ff1d1a2d",448,372,224.0,372],"k_hd6":["/sprites/macda/k_hd6.webp?v=6898d688",448,372,224.0,372],"k_dr1":["/sprites/macda/k_dr1.webp?v=a3767787",350,311,296.5,311],"k_dr2":["/sprites/macda/k_dr2.webp?v=b2aae536",424,329,314.2,329],"k_dr3":["/sprites/macda/k_dr3.webp?v=ca367f28",378,329,314.4,329],"k_dr4":["/sprites/macda/k_dr4.webp?v=98c4c819",316,348,192.8,348],"k_dr5":["/sprites/macda/k_dr5.webp?v=39557046",272,315,93.5,315]},"u":300,"cat":[-18.5,34.7],"top":0.0,"ktop":8.1,"card":"/sprites/macda/the.webp?v=61026e2c"};
const MF={};for(const [k,v] of Object.entries(MDD.f))MF[k]={s:v[0],w:v[1],h:v[2],ax:v[3],gy:v[4]};

// ---------- đăng ký nhân vật ----------
(()=>{
  const g=MF.g_idle,so=CHS.length,TH=350,W0=Math.round(TH*g.w/g.h);
  SPR.macda1=SPR.macda2=g.s;NHO.macda1=NHO.macda2=g.s;
  HOMEAX.macda1=HOMEAX.macda2=g.ax/g.w;CARDBB.macda1=CARDBB.macda2=[0,1];
  CHS.push({n:'Mặc Dạ',F:[
    {img:'macda1',md:1,w:W0,t:'Mặc Dạ',u:'orb',c1:'#d9c2ff',c2:'#7b3cff',sk:['Ảnh Miêu Xuyên Tâm!','Yên Miêu Hồi Trảo!','Ám Trảo Phá Địa!'],ult:'BÁCH THÚ DẠ HÀNH!'},
    {img:'macda2',md:2,w:W0,t:'Mặc Dạ – Dạ Vương (đang thiết kế)',u:'orb',c1:'#efe2ff',c2:'#9a5cff',sk:['Ảnh Miêu Xuyên Tâm!','Yên Miêu Hồi Trảo!','Ám Trảo Phá Địa!'],ult:'BÁCH THÚ DẠ HÀNH!'}]});
  NHOM_NV[so]='macda';NHOM.macda=[...Object.values(MF).map(f=>f.s),MDD.card];
  CARDS[so]={src:MDD.card,c1:'#d9c2ff',c2:'#7b3cff',zap:'#e6d6ff',title:'Vạn Thú Dạ Yến!',r:.75};ganAnhThe(CARDS[so]);
  const c=CHS[so];
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${NHO.macda1}" alt="" draggable="false" style="--w:${c.F[0].w}"><span>›</span><img class="p2" loading="lazy" src="${NHO.macda2}" alt="" draggable="false" style="--w:${c.F[1].w}"></div><b>${c.n}</b><small>${c.F[0].t} → ${c.F[1].t}</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
})();

// ---------- diễn viên: cô gái đứng yên, đổi tư thế bằng hoà chồng ----------
function mdActor(x,y,K,d,two){
  const b=document.createElement('div');
  b.style.cssText=`position:absolute;left:0;top:0;z-index:8;pointer-events:none;transform-origin:0 0;translate:${x}px ${y}px`;
  const sh=document.createElement('i');
  sh.style.cssText=`position:absolute;left:${x-K*80}px;top:${y-K*12}px;z-index:6;pointer-events:none;width:${K*160}px;height:${K*24}px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.45),transparent 70%)`;
  $('#fx').appendChild(sh);$('#fx').appendChild(b);
  let cur=null,alive=true,swapT=-1e9,seq=0,shown=0;const born=performance.now();
  const filt=two?'drop-shadow(0 0 9px rgba(170,110,255,.85)) brightness(1.05)':'';
  const step=()=>{if(!alive)return;const now=performance.now();
    // chỉ thở rất nhẹ – cô gái gần như bất động
    const br=Math.sin((now-born)/260)*.006,q=Math.min(1,Math.max(0,1-(now-swapT)/180));
    b.style.transform=`scale(${1+q*q*.018-br*.5},${1-q*q*.014+br})`;requestAnimationFrame(step)};
  requestAnimationFrame(step);
  return{el:b,get name(){return cur&&cur.dataset.pose},
    async show(n,ms=110){const f=MF[n],i=new Image(),m=++seq;i.src=f.s;i.draggable=false;i.dataset.pose=n;
      i.style.cssText=`position:absolute;max-width:none;width:${f.w*K}px;height:${f.h*K}px;left:${-(d>0?f.ax:f.w-f.ax)*K}px;top:${-f.gy*K}px;scale:${d} 1;opacity:0;${filt?'filter:'+filt:''}`;
      b.appendChild(i);try{await i.decode()}catch(e){}
      if(!alive||m<shown){i.remove();return}
      shown=m;const old=cur;cur=i;swapT=performance.now();
      if(!old||ms<=1){i.style.opacity=1;if(old)old.remove();return i}
      i.style.zIndex=2;old.style.zIndex=1;
      i.animate([{opacity:0},{opacity:1}],{duration:ms,easing:'ease-out',fill:'forwards'}).finished.then(()=>{i.style.opacity=1;old.remove()},()=>old.remove());
      return i},
    end(ms=240){alive=false;for(const e of [b,sh])e.animate([{opacity:+getComputedStyle(e).opacity||1},{opacity:0}],{duration:ms,fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove())}}}

// ---------- khung cảnh chung ----------
async function mdRun(a,t,r,fn){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,two=lvs[a]>1,c=F(a),
    IH=ih(A),HT=ih(T),K=IH/MDD.u,X=homeX(A,a),footY=gnd(A),pt=pos(T),gT=gnd(T),
    SH=$('#stage').clientHeight,SW=$('#stage').clientWidth,fm=two?1.15:1,made=[];
  const P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  const add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  const me=mdActor(X,footY,K,d,two);
  // vị trí mắt mèo trên vai (toạ độ sân)
  const cat={x:X+d*MDD.cat[0]*K,y:footY-MDD.u*K+MDD.cat[1]*K};
  // khung hình động tại một chỗ cố định; dir=1 giữ hướng ảnh gốc (nhìn sang phải), -1 lật lại
  // bottom:true -> neo đáy giữa ảnh vào điểm (x,y) (dùng để đặt đúng dưới chân đối thủ)
  const clip=(x,y,k,o={})=>{const box=add(document.createElement('div')),dir=o.dir??d;
    box.style.cssText=`position:absolute;left:${x}px;top:${y}px;z-index:${o.z||10};pointer-events:none;${o.filter?'filter:'+o.filter:''}`;
    let cur=null,seq=0,shown=0;
    const A2={box,
      async to(n,ms=90){const f=MF[n],i=new Image(),m=++seq;i.src=f.s;i.draggable=false;
        const ax=o.bottom?f.w/2:f.ax,ay=o.bottom?f.h:f.gy;
        i.style.cssText=`position:absolute;max-width:none;width:${f.w*k}px;height:${f.h*k}px;left:${-(dir>0?ax:f.w-ax)*k}px;top:${-ay*k}px;scale:${dir} 1;opacity:0`;
        box.appendChild(i);try{await i.decode()}catch(e){}
        if(!box.isConnected||m<shown){i.remove();return}
        shown=m;const old=cur;cur=i;
        if(!old||ms<=1){i.style.opacity=1;if(old)old.remove();return}
        i.style.zIndex=2;old.style.zIndex=1;
        i.animate([{opacity:0},{opacity:1}],{duration:ms,easing:'ease-out',fill:'forwards'}).finished.then(()=>{i.style.opacity=1;old.remove()},()=>old.remove())},
      // chạy lần lượt các khung, mỗi khung giữ hold ms
      async play(names,hold=110,ms=80){for(const n of names){await A2.to(n,ms);await P(hold)}},
      move(nx,ny,ms,ease='cubic-bezier(.4,0,.2,1)'){return box.animate([{translate:'0 0'},{translate:`${nx-x}px ${ny-y}px`}],{duration:ms,easing:ease,fill:'forwards'}).finished.catch(()=>{})},
      out(ms=260,o2={}){return box.animate([{opacity:1,scale:'1'},{opacity:0,scale:o2.s??'1.06'}],{duration:ms,easing:'ease-in',fill:'forwards'}).finished.then(()=>box.remove(),()=>box.remove())}};
    return A2};
  // quầng sáng tím
  const glow=(x,y,rad,ms=460,o={})=>{const e=add(document.createElement('i'));
    e.style.cssText=`position:absolute;left:${x-rad}px;top:${y-rad}px;width:${2*rad}px;height:${2*rad}px;border-radius:50%;pointer-events:none;z-index:${o.z||9};background:radial-gradient(circle,${o.c0||'#f3e9ff'} 0%,${o.c1||'#c49bff'} 22%,${o.c2||'rgba(110,50,220,.5)'} 48%,rgba(70,20,160,0) 72%);opacity:0`;
    return e.animate([{opacity:0,transform:`scale(${o.s0??.2})`},{opacity:o.peak??1,transform:`scale(${o.s1??1})`,offset:o.at??.35},{opacity:0,transform:`scale(${o.s2??1.3})`}],{duration:ms,easing:'ease-out'}).finished.then(()=>e.remove(),()=>e.remove())};
  // khói đen (mèo tan / hiện)
  const smoke=(x,y,s=1)=>{for(let i=0;i<7;i++){const e=add(document.createElement('i')),sz=(18+Math.random()*22)*K*s,ox=(Math.random()-.5)*40*K*s,oy=(Math.random()-.5)*24*K*s;
      e.style.cssText=`position:absolute;left:${x+ox-sz/2}px;top:${y+oy-sz/2}px;width:${sz}px;height:${sz}px;border-radius:50%;pointer-events:none;z-index:11;background:radial-gradient(circle,rgba(40,20,70,.85),rgba(90,50,160,.35) 55%,transparent 72%)`;
      e.animate([{opacity:0,transform:'scale(.4)'},{opacity:.9,transform:'scale(1)',offset:.25},{opacity:0,transform:`translateY(${-18*K}px) scale(1.5)`}],{duration:520+Math.random()*260,easing:'ease-out'}).finished.then(()=>e.remove(),()=>e.remove())}};
  // hất đối thủ (dùng thuộc tính translate riêng, không đè lên rung của impact)
  const toss=(up,side=0,ms=560)=>T.animate([{translate:'0 0'},{translate:`${d*side}px ${-up}px`,offset:.42},{translate:`${d*side*.6}px ${-up*.85}px`,offset:.55},{translate:'0 0'}],{duration:ms*SL,easing:'cubic-bezier(.3,.6,.4,1)'});
  const tap=(x,y,col='#b98cff')=>{burst(x,y,col);ring(x,y,col)};
  // mèo trở về vai: khói nhỏ rồi đổi sang tư thế có mèo
  const catBack=async(pose)=>{smoke(cat.x,cat.y,.7);await me.show(pose,160);await P(120)};
  const S={g,A,T,d,two,c,IH,HT,K,X,footY,pt,gT,SH,SW,fm,P,add,me,cat,clip,glow,smoke,toss,tap,catBack};
  try{
    T.style.zIndex=9;
    await me.show('g_idle',1);hid(A,1);
    await fn(S);
    await me.show('g_idle',140);await P(150);
    hid(A,0);await P(40);
  }catch(e){if(e!==EVAB)throw e}
  finally{hid(A,0);T.getAnimations().forEach(x=>{try{if(x.effect.getKeyframes().some(k=>'opacity' in k||'translate' in k))x.cancel()}catch(e){}});me.end(240);made.forEach(e=>e.isConnected&&e.remove());T.style.zIndex='';T.style.translate='';document.body.classList.remove('ult')}}

// điểm trước / sau đối thủ (nhìn từ phía cô gái)
const mdFront=(S,k=.45)=>S.pt.x-S.d*S.HT*k,mdBack=(S,k=.45)=>S.pt.x+S.d*S.HT*k;

// ================= ĐÒN THƯỜNG =================
// 1. Hai ngón tay chỉ tới, mèo nhảy khỏi vai và lao xuyên qua đối thủ
async function mdHit1(S,a,t,r){
  const {me,P,d,K,cat,clip,smoke,tap,toss,gT,pt,HT,fm,c,catBack}=S;
  shout(a,c.sk[0],1);
  await me.show('g_two',130);await P(180);
  // mèo rời vai
  SFX.whoosh();await me.show('g_two_n',1);
  const ck=K*.62*fm,cl=clip(cat.x,cat.y,ck);await cl.to('a1_1',1);
  const fx=mdFront(S,.55),ly=gT-MF.a1_1.h*ck*.5;
  await cl.box.animate([{translate:'0 0',rotate:'0deg'},{translate:`${(fx-cat.x)*.5}px ${-40*K}px`,rotate:`${-8*d}deg`,offset:.45},{translate:`${fx-cat.x}px ${ly-cat.y}px`,rotate:`${6*d}deg`}],{duration:380,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{});
  cl.box.remove();
  // biến thành vệt khói lao xuyên qua đối thủ
  const dk=K*.95*fm,dy=gT-MF.a1_3.h*dk*.42,bx=mdBack(S,.75),ds=clip(fx,dy,dk);
  await ds.to('a1_3',1);SFX.slash();
  const run=ds.move(bx,dy,230,'cubic-bezier(.5,0,.6,1)');
  await P(115);
  tap(pt.x,pt.y,'#b98cff');impact(t,S.r,c.c2,'-'+S.r.dmg,1);toss(HT*.08,HT*.05,420);
  await run;
  // đáp đất phía sau đối thủ
  const lk=K*.8*fm,lc=clip(bx,gT-MF.a1_4.h*lk*.5,lk);await lc.to('a1_4',90);ds.out(160);
  await P(320);
  smoke(bx,gT-MF.a1_4.h*lk*.5,.9);lc.out(220);
  await catBack('g_two');
}
// 2. Mèo hoá khói, hiện ra sau lưng đối thủ rồi cào ngược lên
async function mdHit2(S,a,t,r){
  const {me,P,d,K,cat,clip,smoke,tap,toss,gT,pt,HT,fm,c,catBack}=S;
  shout(a,c.sk[1],1);
  await me.show('g_pt',130);await P(170);
  // mèo tan thành khói ngay trên vai
  SFX.whoosh();await me.show('g_pt_n',90);
  const sk=K*.42*fm,sc=clip(cat.x,cat.y,sk);await sc.to('a2_1',1);smoke(cat.x,cat.y,.6);
  await P(140);sc.out(160);
  // vệt khói bay vòng qua đầu đối thủ
  const vk=K*.7*fm,bx=mdBack(S,.5),vs=clip(cat.x,cat.y,vk);await vs.to('a2_2',60);
  await vs.box.animate([{translate:'0 0',opacity:1},{translate:`${(pt.x-cat.x)}px ${(pt.y-HT*.45)-cat.y}px`,opacity:1,offset:.7},{translate:`${bx-cat.x}px ${(gT-HT*.3)-cat.y}px`,opacity:0}],{duration:420,easing:'cubic-bezier(.45,0,.4,1)',fill:'forwards'}).finished.catch(()=>{});
  vs.box.remove();
  // hiện ra sau lưng, quay mặt về phía đối thủ và cào ngược lên
  const ck=K*.92*fm,cl=clip(bx,gT,ck,{bottom:1,dir:-d});
  smoke(bx,gT-HT*.2,1);await cl.to('a2_3',1);await P(140);
  await cl.to('a2_4',80);await P(120);SFX.slash();
  await cl.to('a2_5',70);
  tap(pt.x,pt.y-HT*.1);impact(t,S.r,c.c2,'-'+S.r.dmg,1);toss(HT*.35,-HT*.08,620);
  await P(300);
  smoke(bx,gT-HT*.35,1);cl.out(240);
  await catBack('g_pt');
}
// 3. Búng tay: móng vuốt bóng tối trồi lên từ mặt đất dưới chân đối thủ (mèo vẫn ở trên vai)
async function mdHit3(S,a,t,r){
  const {me,P,K,clip,tap,toss,gT,pt,HT,fm,c,glow}=S;
  shout(a,c.sk[2],1);
  await me.show('g_snap',120);SFX.cast();await P(200);
  const ck=K*.95*fm,cl=clip(pt.x,gT+4*K,ck,{bottom:1,z:10});
  await cl.to('a3_1',1);puff(pt.x,gT-4,3,26);SFX.rumble();await P(150);
  await cl.to('a3_2',70);await P(120);
  await cl.to('a3_3',60);SFX.slash();
  glow(pt.x,gT-HT*.3,HT*.45,480,{peak:.6});tap(pt.x,pt.y);impact(t,S.r,c.c2,'-'+S.r.dmg,1);toss(HT*.42,HT*.04,640);
  await P(170);
  await cl.to('a3_4',80);await P(260);
  cl.out(260);
}
const mdHit=(a,t,r)=>mdRun(a,t,r,async S=>{S.r=r;const k=((cur&&cur.i)||0)%3;await [mdHit1,mdHit2,mdHit3][k](S,a,t,r)});

// ================= LIÊN KÍCH (5 bước) =================
const mdCombo=(a,t,r)=>mdRun(a,t,r,async S=>{
  const {me,P,d,K,cat,clip,smoke,tap,toss,gT,pt,HT,fm,c,glow}=S;
  const pr=evSplit(r.dmg,5),hit=i=>impact(t,r,c.c2,'-'+pr[i],i===4?1:0);
  document.body.classList.add('ult');bigText('✦ '+c.ult.replace('!','')+' ✦','#d9c2ff',1200);shout(a,c.ult,1);
  // 1. giơ tay: mặt đất dưới chân đối thủ hoá vùng bóng tối
  await me.show('g_raise',140);SFX.charge();await P(220);
  const pk=K*1.05*fm,pool=clip(pt.x,gT+6*K,pk,{bottom:1,z:8});
  await pool.play(['c1_1','c1_2','c1_3'],120,90);await pool.to('c1_4',90);
  hit(0);toss(HT*.05,0,300);await P(220);
  // 2. chỉ tay: hai con sói bóng tối lao ra từ hai phía, cắn và hất lên
  await me.show('g_pt',120);
  const wk=K*.98*fm,wv=clip(pt.x,gT+4*K,wk,{bottom:1});
  SFX.whoosh();await wv.play(['c2_1','c2_2'],110,70);
  await wv.to('c2_3',60);SFX.slash();tap(pt.x,pt.y);hit(1);toss(HT*.55,0,820);
  await P(120);await wv.play(['c2_4','c2_5'],120,80);wv.out(220);
  // 3. quạ khổng lồ quạt cánh đánh đối thủ bay ngược trở lại
  const qk=K*.95*fm,qv=clip(pt.x-d*HT*.1,gT-HT*.05,qk,{bottom:1});
  SFX.fly();await qv.play(['c3_1','c3_2'],110,70);
  await qv.to('c3_3',60);SFX.whoosh();tap(pt.x,pt.y-HT*.1);hit(2);toss(HT*.12,HT*.35,520);
  await P(110);await qv.play(['c3_4','c3_5'],110,80);qv.out(220);
  // 4. mèo nhảy khỏi vai, hoá báo đen khổng lồ vồ thẳng vào đối thủ
  await me.show('g_pt_n',1);
  const ck=K*.62*fm,cl=clip(cat.x,cat.y,ck);await cl.to('a1_1',1);SFX.whoosh();
  await cl.box.animate([{translate:'0 0'},{translate:`${(pt.x-cat.x)*.55}px ${-HT*.35}px`,offset:.6},{translate:`${mdFront(S,.2)-cat.x}px ${(pt.y-HT*.3)-cat.y}px`,scale:'1.6'}],{duration:340,easing:'ease-in-out',fill:'forwards'}).finished.catch(()=>{});
  smoke(mdFront(S,.2),pt.y-HT*.3,1.3);cl.box.remove();
  const bk=K*1.0*fm,bv=clip(pt.x-d*HT*.12,gT+4*K,bk,{bottom:1});
  await bv.to('c4_1',1);await P(110);await bv.to('c4_2',70);await P(100);
  await bv.to('c4_3',60);SFX.slash();tap(pt.x,pt.y);hit(3);toss(HT*.1,HT*.18,440);
  await P(150);await bv.to('c4_4',80);await P(140);
  // 5. khép bàn tay: mọi thú triệu hồi tan thành gai bóng tối đâm xuyên mục tiêu
  await me.show('g_close_n',120);SFX.charge();
  smoke(pt.x,pt.y,1.4);bv.out(200);
  const sk=K*1.0*fm,sp=clip(pt.x,gT+6*K,sk,{bottom:1,z:10});
  await sp.to('c5_1',80);await P(160);
  await sp.to('c5_2',60);SFX.boom();shakeStage();await P(90);
  await sp.to('c5_3',50);flash();glow(pt.x,pt.y,HT*.7,620,{peak:.75});tap(pt.x,pt.y,'#e2ccff');hit(4);
  await P(260);await sp.to('c5_4',110);await P(240);
  sp.out(300);pool.out(360);await P(200);
  // mèo trở lại vai
  await catBack('g_close');
  document.body.classList.remove('ult')});

// ================= KẾT LIỄU: Vạn Thú Dạ Yến =================
const mdFin=(a,t,r)=>mdRun(a,t,r,async S=>{
  const {me,P,d,K,cat,clip,smoke,tap,gT,pt,HT,fm,c,glow,add,SW,SH,X,footY,T}=S;
  document.body.classList.add('ult');
  // màn hình tối dần, chỉ còn đôi mắt tím của mèo đen
  const dark=add(document.createElement('div'));
  dark.style.cssText=`position:absolute;left:${-SW*.25}px;top:${-SH*.25}px;width:${SW*1.5}px;height:${SH*1.5}px;background:#05020c;z-index:7;pointer-events:none;opacity:0`;
  const dim=(to,ms)=>dark.animate([{opacity:+getComputedStyle(dark).opacity},{opacity:to}],{duration:ms,easing:'ease-in-out',fill:'forwards'});
  dim(.93,800);me.el.animate([{opacity:1},{opacity:0}],{duration:700,fill:'forwards'});SFX.charge();
  const ek=K*.55,eyes=clip(cat.x,cat.y,ek,{z:12,dir:d,filter:'drop-shadow(0 0 6px #b67bff) brightness(1.25)'});
  await P(420);await eyes.to('k_eyes',380);
  eyes.box.animate([{opacity:1,scale:'1'},{opacity:.55,scale:'.96'},{opacity:1,scale:'1.04'}],{duration:520,iterations:2,easing:'ease-in-out'});
  await P(1000);
  // cô gái hiện ra, tháo bịt mắt, tóc trắng bay ngược trong luồng ma lực
  bigText('✦ VẠN THÚ DẠ YẾN ✦','#d9c2ff',1900);
  await me.show('k_g1',1);me.el.animate([{opacity:0},{opacity:1}],{duration:420,fill:'forwards'});dim(.8,600);
  await P(360);eyes.out(300);
  await me.show('k_g2',170);await P(240);
  SFX.cast();await me.show('k_g3',170);glow(X,footY-MDD.u*K*.55,MDD.u*K*.55,700,{peak:.55,z:7});await P(240);
  await me.show('k_g4',170);await P(220);
  // đưa một tay ra trước: bóng tối trên chiến trường rung chuyển
  await me.show('k_g5',160);await P(160);await me.show('k_g6',160);
  const shk=K*1.0,sh=clip(pt.x,gT+8*K,shk,{bottom:1,z:8});
  SFX.rumble();shakeStage();
  for(const n of ['k_sh1','k_sh2','k_sh3','k_sh2','k_sh3']){await sh.to(n,70);await P(110)}
  // hàng chục sinh vật bóng tối lao về phía đối thủ
  const hk=K*.95*fm,hx0=pt.x-d*HT*1.1,hd=clip(hx0,gT+6*K,hk,{bottom:1,z:10});
  await hd.to('k_hd1',1);hd.box.animate([{opacity:0},{opacity:1}],{duration:260,fill:'forwards'});SFX.fly();
  const rush=hd.move(pt.x-d*HT*.15,gT+6*K,1050,'cubic-bezier(.35,0,.6,1)');
  for(const n of ['k_hd2','k_hd3','k_hd4','k_hd5','k_hd6']){await P(150);await hd.to(n,90)}
  await rush;tap(pt.x,pt.y);SFX.hit();T.animate([{translate:'0 0'},{translate:`${d*HT*.06}px 0`},{translate:'0 0'}],{duration:260});
  // tạo thành cơn sóng bóng tối
  const wk=K*1.05*fm,wv=clip(pt.x,gT+6*K,wk,{bottom:1,z:10});
  SFX.whoosh();await wv.to('k_wv1',90);hd.out(260);await P(150);
  await wv.to('k_wv2',80);shakeStage();tap(pt.x,pt.y-HT*.15);await P(150);
  await wv.to('k_wv3',80);await P(200);
  // rồng đen khổng lồ nuốt trọn đối thủ
  const rk=HT*1.55/MF.k_dr3.h*fm,dr=clip(pt.x,gT+10*K,rk,{z:11});
  wv.out(300);sh.out(400);
  await dr.to('k_dr1',1);dr.box.animate([{opacity:0,translate:`0 ${HT*.25}px`},{opacity:1,translate:'0 0'}],{duration:380,easing:'ease-out',fill:'forwards'});
  SFX.charge();await P(380);
  await dr.to('k_dr2',100);SFX.boom();await P(300);
  await dr.to('k_dr3',70);shakeStage();
  T.animate([{opacity:1},{opacity:0}],{duration:140,fill:'forwards'});
  await P(420);
  await dr.to('k_dr4',130);await P(360);
  await dr.to('k_dr5',150);await P(240);
  // màn hình loé sáng tím, mọi thứ trở về im lặng
  const fl=add(document.createElement('div'));
  fl.style.cssText=`position:absolute;left:${-SW*.25}px;top:${-SH*.25}px;width:${SW*1.5}px;height:${SH*1.5}px;z-index:13;pointer-events:none;background:radial-gradient(circle at ${pt.x+SW*.25}px ${pt.y+SH*.25}px,#fff 0%,#e3cfff 20%,#9a5cff 55%,#3a1680 100%);opacity:0`;
  SFX.boom();flash();
  await fl.animate([{opacity:0},{opacity:.95}],{duration:140,fill:'forwards'}).finished.catch(()=>{});
  dr.box.remove();T.getAnimations().forEach(x=>{if(x.effect&&x.effect.getKeyframes().some(k=>'opacity' in k))x.cancel()});
  dim(0,500);
  impact(t,r,'#b98cff','-'+r.dmg,1);
  await fl.animate([{opacity:.95},{opacity:0}],{duration:620,easing:'ease-out',fill:'forwards'}).finished.catch(()=>{});
  await me.show('k_g2',200);await P(160);
  await me.show('g_idle',220);
  document.body.classList.remove('ult')});

function mdPlay(a,t,r,kind){return({hit:mdHit,combo:mdCombo,fin:mdFin})[kind](a,t,r)}
