/* =====================================================================
 *  RICHTER – chàng cao bồi áo poncho, sức mạnh nguyên tố THỔ (số 13). Không có dạng tiến hoá.
 *  Ảnh ở /sprites/richter/ ; số đo ở public/rcdata.js (sinh bởi tools/build_richter.py, đừng sửa tay).
 *  Đòn riêng: 2 ĐÒN THƯỜNG (n1..n6, m1..m6), LIÊN KÍCH, KẾT LIỄU (z01..z32 + hiệu ứng e1..e24, ở richter-fin.js).
 *  Hiệu ứng chiêu là ảnh RIÊNG (không có nhân vật) nên hiện ngay trên người kẻ địch:
 *   s1..s6 gai đá trồi lên   g1..g6 tảng đá tụ lại rồi bay   x1..x6 vụ nổ đá   k1..k6 cột đá trồi lên
 *
 *  LIÊN KÍCH "Địa Chấn Liên Hoàn" (8 nhịp):
 *   A a1..a6  đập tay xuống đất -> vệt nứt chạy tới kẻ địch -> GAI ĐÁ đâm lên dưới chân (2 nhịp)
 *   B b1..b6  nâng hai tay -> TẢNG ĐÁ tụ trên đầu -> ngả người lấy đà -> NÉM -> đá bay -> NỔ (1 nhịp)
 *   C c1..c6  đứng tấn, đẩy chưởng trái phải liên tục -> mỗi chưởng bắn một viên đá -> nổ nhỏ (4 nhịp)
 *   MỞ ĐẦU h1..h6 kéo mũ, siết nắm đấm, đấm vào lòng bàn tay, úp tay xuống đất
 *   D d1..d6  co gối, giậm chân, giơ hai nắm đấm, ĐẤM ĐẤT -> CỘT ĐÁ khổng lồ trồi lên dưới kẻ địch (nhịp cuối + KO) -> về thế thủ
 *  Richter đứng tại chỗ suốt đòn; chân neo theo (ax,gy) của từng tư thế -> không trượt, không dịch chuyển tức thời.
 * ===================================================================== */
const RCV=RCD.v;
const RCU=(n,v)=>`/sprites/richter/${n}.webp?v=${v||RCV}`;   // ảnh vẽ thêm (Gemini) có mã phiên bản riêng: v
const RCS=1.07;
const RCP={};
for(const n in RCD.pose)RCP[n]={src:RCU(n,RCD.pose[n].v),...RCD.pose[n],k:1};
RCP.idle={...RCP.a1};
const RCH={w:RCP.idle.w,h:RCP.idle.h,ax:RCP.idle.ax,gy:RCP.idle.gy,nho:RCU('nho')};
const RCF={};
for(const n in RCD.fx)RCF[n]={src:RCU('fx/'+n,RCD.fx[n].v),...RCD.fx[n]};

// ---------- đăng ký nhân vật ----------
(()=>{
  const so=CHS.length,TW=Math.round(RCH.w*RCS);
  SPR.rc1=SPR.rc2=RCP.idle.src;NHO.rc1=NHO.rc2=RCH.nho;
  HOMEAX.rc1=HOMEAX.rc2=RCH.ax/RCH.w;CARDBB.rc1=CARDBB.rc2=[0,1];
  const sk=['Đá Vụn!','Địa Chấn!'],ult='ĐỊA CHẤN LIÊN HOÀN!';
  CHS.push({n:'Richter',F:[
    {img:'rc1',rc:1,w:TW,t:'Richter',u:'orb',c1:'#ffe0a8',c2:'#c8842e',sk,ult},
    {img:'rc2',rc:2,w:TW,t:'Richter',u:'orb',c1:'#fff0cc',c2:'#d99a45',sk,ult}]});
  NHOM_NV[so]='richter';
  NHOM.richter=[...new Set([...Object.values(RCP).map(f=>f.src),...Object.values(RCF).map(f=>f.src),RCH.nho])];
  CARDS[so]={src:RCP.b5.src,c1:'#ffe0a8',c2:'#c8842e',zap:'#fff3dc',title:'Địa Chấn Liên Hoàn!',r:.75};ganAnhThe(CARDS[so]);
  const c=CHS[so];
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${NHO.rc1}" alt="" draggable="false" style="--w:${Math.round(216*RCD.nho.w/RCD.nho.h)}"></div><b>${c.n}</b><small>Không có dạng tiến hóa</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
})();
// lúc đứng: thở nhẹ (ảnh tĩnh nên thêm chuyển động bằng CSS)
{const st=document.createElement('style');
 st.textContent='@keyframes rcIdle{0%,100%{transform:scale(1,1)}50%{transform:scale(1.006,1.013)}}'+
  '.in img[src*="/sprites/richter/a1"]{transform-origin:50% 100%;animation:rcIdle 2.8s ease-in-out infinite}';
 document.head.appendChild(st)}

// ---------- diễn viên: đổi tư thế mượt (crossfade), neo chân, nghiêng, nén, rung ----------
function rcActor(o){
  const {x,y,kid,d,ground}=o,AURA='drop-shadow(0 2px 2px rgba(16,26,40,.42))';
  const b=document.createElement('div');
  b.style.cssText=`position:absolute;left:0;top:0;z-index:8;pointer-events:none;transform-origin:0 0;filter:${AURA}`;
  const sh=document.createElement('i');
  sh.style.cssText=`position:absolute;left:${-kid*150}px;top:${-kid*20}px;z-index:6;pointer-events:none;width:${kid*300}px;height:${kid*40}px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.4),transparent 70%);opacity:0`;
  $('#fx').appendChild(sh);$('#fx').appendChild(b);
  let px=x,py=y,mv=null,tl=null,cur=null,alive=true,swapT=-1e9,tilt=0,seq=0,shown=0,lastV='',squash=0,jit=0;
  const step=()=>{
    if(!alive)return;const now=performance.now();
    if(now<HSV.until){const dtf=now-(step.l||now);step.l=now;if(tl)tl.t0+=dtf;if(mv)mv.t0+=dtf;requestAnimationFrame(step);return}step.l=now;
    if(tl){const p=Math.min(1,(now-tl.t0)/tl.ms);tilt=tl.a+(tl.b-tl.a)*tl.f(p);if(p>=1)tl=null}
    if(mv){const p=Math.min(1,(now-mv.t0)/mv.ms),q=mv.f(p);px=mv.x0+(mv.x1-mv.x0)*q;py=mv.y0+(mv.y1-mv.y0)*q;if(p>=1)mv=null}
    const q=Math.min(1,Math.max(0,1-(now-swapT)/160)),sq=squash*q*q,jx=jit?(Math.random()-.5)*jit:0;
    const v=`${(px+jx).toFixed(1)}px ${py.toFixed(1)}px|scale(${(1+sq*.5).toFixed(4)},${(1-sq).toFixed(4)})|${(tilt*d).toFixed(2)}deg|${px.toFixed(1)}px ${ground}px`;
    if(v!==lastV){lastV=v;const z=v.split('|');
      b.style.translate=z[0];b.style.transform=z[1];b.style.rotate=z[2];sh.style.translate=z[3];sh.style.opacity=.9}
    requestAnimationFrame(step)};
  requestAnimationFrame(step);
  const A={
    get x(){return px},get y(){return py},get cur(){return cur},
    async show(name,ms=90,long){
      ms=long?ms:Math.min(ms,90);const f=RCP[name],k=kid*f.k,i=new Image(),n=++seq;i.src=f.src;i.draggable=false;
      i.style.cssText=`position:absolute;max-width:none;width:${f.w*k}px;height:${f.h*k}px;left:${-(d>0?f.ax:f.w-f.ax)*k}px;top:${-f.gy*k}px;scale:${d} 1;opacity:0;transform-origin:${(d>0?f.ax:f.w-f.ax)*k}px ${f.gy*k}px`;
      b.appendChild(i);try{await i.decode()}catch(e){}
      if(!alive||n<shown){i.remove();return}
      shown=n;const old=cur;cur=i;swapT=performance.now();i.dataset.pose=name;
      // dọn ảnh sót lại (khung giữa / tư thế đang hoà dở) – chỉ giữ ảnh ngay trước để hoà => không bao giờ hiện 2 thân cùng lúc
      for(const e of [...b.children])if(e!==i&&e!==old&&!e.dataset.fx){e.getAnimations().forEach(x=>x.cancel());e.remove()}
      // đổi khung NGAY (không hoà mờ 2 tư thế): hoà mờ làm 2 thân chồng lên nhau trong ~0.1 s
      i.style.opacity=1;if(old){old.getAnimations().forEach(x=>x.cancel());old.remove()}
      return i},
    lean(v,ms=0,ease){if(ms<=0){tl=null;tilt=v;return}tl={a:tilt,b:v,t0:performance.now(),ms,f:easeFn(ease||'cubic-bezier(.3,.1,.3,1)')}},
    // di chuyển mượt tới (x1,y1) – dùng cho cú bật nhảy của đòn kết liễu
    move(x1,y1,ms=200,ease){if(ms<=0){px=x1;py=y1;mv=null;return}mv={x0:px,y0:py,x1,y1,t0:performance.now(),ms,f:easeFn(ease||'cubic-bezier(.3,.1,.3,1)')}},
    squash(v){squash=v},
    shake(v){jit=v},
    glow(lv,ms=200){const cs=b.style.filter||AURA;
      b.animate([{filter:cs},{filter:lv?`drop-shadow(0 0 ${6+lv*14}px rgba(255,170,70,${Math.min(1,.5+lv*.4)})) drop-shadow(0 2px 2px rgba(16,26,40,.42)) brightness(${1+lv*.08})`:AURA}],{duration:ms,fill:'forwards',easing:'ease-out'})},
    end(ms=220){alive=false;for(const x of [...b.children])if(x!==cur){x.getAnimations().forEach(y=>y.cancel());x.remove()}
      if(cur){cur.getAnimations().forEach(y=>y.cancel());cur.style.opacity=1}
      // luôn đổi về ảnh gốc NGAY trong cùng khung hình với hid(A,0): không bao giờ mờ dần chồng lên ảnh gốc (=> 2 thân)
      b.remove();sh.remove()},
    kill(){alive=false;b.remove();sh.remove()}};
  return MID.wrapShow(A,n=>{const f=RCP[n];return f&&{s:f.src,w:f.w,h:f.h,ax:f.ax,gy:f.gy,k:f.k}},
    (n,dd)=>{RCP[n]={src:dd.s,w:dd.w,h:dd.h,ax:dd.ax,gy:dd.gy,k:dd.k??1}})}

// ---------- bối cảnh một đòn ----------
function rcCtx(a,t){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,IH=ih(A),HT=ih(T),kid=IH/RCH.h,footY=gnd(A)-(RCH.h-RCH.gy)*kid,X=homeX(A,a),pt=pos(T),gT=gnd(T),made=[];
  const C={g,A,T,d,IH,HT,kid,footY,X,pt,gT,made};
  C.P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  C.live=()=>g===gen;
  C.add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  C.sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
  C.me=rcActor({x:X,y:footY,kid,d,ground:footY});
  C.an=(e,kf,o={})=>e.animate(kf,{fill:'forwards',easing:'ease-out',...o}).finished.catch(()=>{});
  // một ảnh hiệu ứng, neo (cx,cy) của ảnh vào (x,y); u = tỉ lệ (px màn hình / px ảnh); fl = lật ngang
  C.img=(n,x,y,u,o={})=>{const f=RCF[n],e=new Image();e.src=f.src;e.draggable=false;const fl=o.flip||1,ax=fl>0?f.cx:f.w-f.cx;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||11};width:${f.w*u}px;height:${f.h*u}px;left:${x-ax*u}px;top:${y-f.cy*u}px;scale:${fl} 1;transform-origin:${ax*u}px ${f.cy*u}px;`+(o.css||'');
    return C.add(e)};
  // chạy chuỗi ảnh hiệu ứng tại chỗ: mỗi khung hoà vào khung sau (không giật). ms = thời gian mỗi khung
  //  o.at = {i: hàm gọi khi tới khung i}; o.xf = tỉ lệ thời gian hoà khung trước (mặc định .6); trả về promise khi khung cuối mờ hết
  C.seq=(names,x,y,u,ms,o={})=>new Promise(res=>{
    const imgs=names.map(n=>{const e=C.img(n,x,y,u,o);e.style.opacity=0;
      // o.big={tên:hệ số}: phóng to riêng một khung, giữ nguyên đáy (mặt đất) và tâm ngang
      const k=o.big&&o.big[n];if(k){const f=RCF[n],fl=o.flip||1,ax=fl>0?f.cx:f.w-f.cx;e.style.scale=`${fl*k} ${k}`;e.style.transformOrigin=`${ax*u}px ${f.h*u}px`}
      return e});
    let i=0;const run=()=>{if(!C.live()){res();return}
      const e=imgs[i];if(o.at&&o.at[i])try{o.at[i]()}catch(er){console.error(er)}
      e.style.opacity=1;if(i>0){const p=imgs[i-1];C.an(p,[{opacity:1},{opacity:0}],{duration:ms*(o.xf??.6)}).then(()=>p.remove())}
      i++;if(i<imgs.length)setTimeout(run,ms*(HSV.until>performance.now()?1.4:1));
      else{setTimeout(()=>C.an(e,[{opacity:1},{opacity:0}],{duration:o.fade||260}).then(()=>{e.remove();res()}),ms*(o.hold||1))}};
    Promise.all(imgs.map(e=>e.decode().catch(()=>{}))).then(run)});
  C.flash=(x,y,ms=240,pk=.5,col='255,200,120')=>{const e=C.add(document.createElement('i'));const fr=$('#fx').getBoundingClientRect();
    e.style.cssText=`position:absolute;inset:0;z-index:13;pointer-events:none;background:radial-gradient(circle at ${(x/fr.width*100).toFixed(0)}% ${(y/fr.height*100).toFixed(0)}%,#fff,rgba(${col},.55) 40%,rgba(0,0,0,0) 72%);opacity:0`;
    return C.an(e,[{opacity:0},{opacity:pk,offset:.2},{opacity:0}],{duration:ms}).then(()=>e.remove())};
  // vệt nứt sáng chạy dọc mặt đất từ x0 tới x1 (ms), tắt dần
  C.crack=(x0,x1,y,ms=260,w=6)=>{const e=C.add(document.createElement('i')),L=Math.abs(x1-x0),l=Math.min(x0,x1);
    e.style.cssText=`position:absolute;left:${l}px;top:${y-w/2}px;width:${L}px;height:${w}px;z-index:7;pointer-events:none;border-radius:${w}px;`+
      `background:linear-gradient(90deg,rgba(255,150,40,.0),rgba(255,190,90,.95) 20%,#fff3c8 50%,rgba(255,190,90,.95) 80%,rgba(255,150,40,0));box-shadow:0 0 12px rgba(255,150,40,.9);transform-origin:${x1>x0?'0':'100%'} 50%`;
    return C.an(e,[{transform:'scaleX(0)',opacity:1},{transform:'scaleX(1)',opacity:1,offset:.55},{transform:'scaleX(1)',opacity:0}],{duration:ms*1.9,easing:'cubic-bezier(.2,.7,.3,1)'}).then(()=>e.remove())};
  // vật bay theo đường cong (chuỗi ảnh lặp trong lúc bay), quay tròn tuỳ chọn; trả promise khi tới nơi
  C.fly=(names,x0,y0,x1,y1,ms,u,o={})=>new Promise(res=>{
    const w=C.add(document.createElement('div'));w.style.cssText='position:absolute;left:0;top:0;z-index:12;pointer-events:none';
    const imgs=names.map(n=>{const e=C.img(n,0,0,u,{flip:o.flip,z:12});w.appendChild(e);e.style.opacity=0;return e});
    const t0=performance.now(),arc=o.arc||0,spin=o.spin||0,f=easeFn(o.ease||'cubic-bezier(.45,.05,.75,.6)');let last=-1,hold=0;
    const step=()=>{if(!C.live()){w.remove();res();return}
      const now=performance.now();if(now<HSV.until){hold+=16;requestAnimationFrame(step);return}
      const p=Math.min(1,(now-t0-hold)/ms),q=f(p),x=x0+(x1-x0)*q,y=y0+(y1-y0)*q-arc*4*q*(1-q);
      const k=Math.min(imgs.length-1,Math.floor(p*imgs.length));if(k!==last){if(last>=0)imgs[last].style.opacity=0;imgs[k].style.opacity=1;last=k}
      w.style.translate=`${x.toFixed(1)}px ${y.toFixed(1)}px`;w.style.rotate=`${(spin*p).toFixed(1)}deg`;
      if(p<1)requestAnimationFrame(step);else{w.remove();res()}};
    requestAnimationFrame(step)});
  C.done=()=>{made.forEach(e=>e.isConnected&&e.remove());hid(A,0)};
  return C}

function rcShares(total,sh){const part=[];let left=total;for(const v of sh){const x=Math.max(0,Math.min(left,Math.round(total*v)));part.push(x);left-=x}part.push(Math.max(0,left));return part}

async function rcCombo(a,t,r){
  const C=rcCtx(a,t),{A,d,IH,HT,kid,footY,X,pt,gT,me,P,sfx,made}=C,c=F(a);
  // chia sát thương: gai đá 2 nhịp | tảng đá | 4 viên đá | cột đá (phần còn lại, nhịp cuối + KO)
  const part=rcShares(r.dmg,[.07,.08,.16,.06,.06,.06,.1]);
  let finalDone=false;
  const hitN=(i,big)=>{const fin=i===7;if(fin)finalDone=true;impact(t,r,c.c2,'-'+part[i],fin?1:0);if(big)shakeStage()};
  const fl=d;                                         // ảnh hiệu ứng vẽ hướng sang phải -> lật khi Richter ở bên phải
  const uS=HT*1.7/RCF.s4.h, uX=HT*2.6/RCF.x3.h, uK=HT*2.7/Math.max(...['k1','k2','k3','k4','k5','k6'].filter(n=>RCF[n]).map(n=>RCF[n].h));
  try{
    shout(a,c.ult,1);try{bigText('✦ ĐỊA CHẤN LIÊN HOÀN ✦','#ffcf86',1400)}catch(e){}
    await me.show('idle',1);hid(A,1);
    // ===== MỞ ĐẦU: kéo mũ, siết nắm đấm, đấm vào lòng bàn tay, úp tay xuống đất gọi sức mạnh Thổ =====
    await me.show('h1',110,1);await P(260);
    sfx('charge');me.glow(.35,260);await me.show('h2',90,1);await P(200);
    sfx('punch');me.squash(.04);await me.show('h3',70,1);me.shake(3);await P(160);me.shake(0);await P(80);
    sfx('rumble');me.glow(.6,300);await me.show('h4',90,1);C.crack(me.x-IH*.35,me.x+IH*.35,footY+2,220,4);await P(220);
    await me.show('h5',90,1);me.lean(-2,160);await P(120);
    await me.show('h6',90,1);await P(110);
    // ===== A. ĐẬP TAY XUỐNG ĐẤT -> GAI ĐÁ =====
    await me.show('a2',80,1);me.lean(-3,180);await P(240);
    sfx('whoosh');me.lean(4,90);await me.show('a3',70,1);await P(80);
    me.lean(0,60);me.squash(.06);await me.show('a4',50,1);sfx('thud');shakeStage();
    C.crack(me.x+d*IH*.42,pt.x,footY+2,240,7);await P(170);
    let spikes=C.seq(['s1','s2','s3','s4','s5','s6'],pt.x,gT,uS,85,{flip:fl,z:9,at:{3:()=>{sfx('stomp');hitN(0,1);C.flash(pt.x,pt.y,220,.45)},4:()=>hitN(1,0)}});
    await me.show('a5',90,1);await P(320);
    await me.show('a6',100,1);await P(150);
    await me.show('a1',100,1);me.glow(0,200);await P(90);
    // ===== B. TẢNG ĐÁ: tụ trên đầu -> ném -> nổ =====
    await me.show('b1',100,1);await P(110);
    sfx('rumble');await me.show('b2',100,1);await P(130);
    await me.show('b3',110,1);
    const f3=RCP.b3,hx=X+d*(f3.w*.5-f3.ax)*kid,uG=IH*.5/RCF.g4.h*1.15,hy=footY-f3.gy*kid-RCF.g4.h*uG*.36;
    const form=C.seq(['g1','g2','g3','g4'],hx,hy,uG,140,{flip:fl,z:12,hold:9,fade:1});
    await P(560);
    me.lean(-6,200);await me.show('b4',110,1);await P(240);
    sfx('whoosh');me.lean(5,90);await me.show('b5',70,1);me.squash(.04);
    // tảng đá rời tay ngay lúc đẩy: ảnh tụ đá tắt, ảnh bay (có vệt bụi) thế chỗ – cùng tâm, cùng cỡ => không nhảy
    made.forEach(e=>{if(e.src&&/fx\/g4\./.test(e.src)&&e.style.opacity==='1'&&!e.closest('div[style*="z-index:12"]'))e.remove()});
    const fly=C.fly(['g5','g6'],hx-d*IH*.06,hy,pt.x-d*HT*.1,pt.y-HT*.05,430,uG,{flip:fl,arc:HT*.18});
    await P(110);await me.show('b6',90,1);await P(60);
    await fly;
    sfx('boom');hitN(2,1);C.flash(pt.x,pt.y,420,.8);
    let boom=C.seq(['x1','x2','x3','x4','x5','x6'],pt.x,pt.y,uX,70,{flip:fl,z:12});
    await P(260);me.lean(0,150);
    await me.show('b1',110,1);await P(120);
    // ===== C. LIÊN HOÀN ĐẠN ĐÁ: đẩy chưởng trái phải, mỗi chưởng bắn một viên đá =====
    await me.show('c1',110,1);await P(150);
    const shot=(n,k,sz)=>{const f=RCP[n],sx=X+d*(f.w*.92-f.ax)*kid,sy=footY-f.gy*kid*.66,u=HT*sz/RCF.g4.h;
      sfx('punch');
      C.fly(['g4'],sx,sy,pt.x-d*HT*.08,pt.y-HT*.08,200,u,{flip:fl,spin:d*540,ease:'cubic-bezier(.3,0,.8,.6)'}).then(()=>{
        if(!C.live())return;hitN(k,0);C.seq(['x1','x2','x3','x4','x5'],pt.x,pt.y-HT*.08,uX*sz*2.4,45,{flip:fl,z:12})})};
    const seq=[['c2',3,.2],['c3',0],['c4',4,.2],['c3',0],['c2',5,.2],['c6',0],['c5',6,.32]];
    for(const [n,k,sz] of seq){
      me.lean(k?3:0,50);await me.show(n,k?45:60,1);if(k)shot(n,k,sz);
      await P(k?150:95)}
    await P(240);
    await me.show('c6',90,1);await P(120);
    // ===== D. GIẬM CHÂN – ĐẤM ĐẤT -> CỘT ĐÁ KHỔNG LỒ =====
    me.glow(.9,500);sfx('charge');
    await me.show('d1',120,1);me.lean(-2,200);await P(260);
    me.lean(0,60);me.squash(.07);await me.show('d2',50,1);sfx('stomp');shakeStage();
    C.crack(me.x+d*IH*.3,pt.x,footY+2,220,5);await P(260);
    await me.show('d3',120,1);me.shake(2.2);await P(360);me.shake(0);
    sfx('whoosh');me.squash(.08);await me.show('d4',45,1);sfx('boom');shakeStage();
    C.crack(me.x+d*IH*.45,pt.x,footY+2,200,10);C.flash(me.x+d*IH*.4,footY,260,.4);
    await P(150);
    const ks=['k1','k2','k3','k4','k5','k6'].filter(n=>RCF[n]),kHit=Math.min(3,ks.length-1);
    const pillar=ks.length?C.seq(ks,pt.x,gT,uK,95,{flip:fl,z:9,hold:2,at:{[kHit]:()=>{sfx('boom');hitN(7,1);C.flash(pt.x,pt.y,520,.85);shakeStage()}}})
      :(hitN(7,1),Promise.resolve());
    await me.show('d5',100,1);await P(520);
    me.glow(0,400);
    await me.show('d6',130,1);await P(260);
    // ===== KẾT: đứng dậy, phủi bụi, chỉnh mũ, khoanh tay ngầu rồi về dáng sẵn sàng =====
    await me.show('f1',110,1);await P(150);
    await me.show('f2',110,1);sfx('sand');await P(260);
    await me.show('f3',110,1);await P(260);
    await me.show('f4',120,1);await P(520);
    await me.show('f5',110,1);await P(160);
    await me.show('f6',120,1);await P(120);
    await me.show('idle',150);await P(150);
    await Promise.all([spikes,boom,pillar,form]);
    hid(A,0);
  }catch(e){
    if(e!==EVAB){console.error('Lỗi liên kích Richter:',e);if(!finalDone&&C.live())impact(t,r,c.c2,'-'+r.dmg,1)}
  }
  finally{hid(A,0);me.end(240);C.done()}
}

// =====================================================================
//  ĐÒN THƯỜNG (ảnh Gemini vẽ riêng, mỗi đòn 6 tư thế, hiệu ứng đá dùng lại s/g/x có sẵn)
//   1. THẠCH QUYỀN  n1..n6: thủ thế -> bước tới kéo nắm đấm về hông -> xoay hông -> ĐẤM THẲNG (bắn viên đá) -> giữ đà -> về thủ thế
//   2. ĐỊA THỨ      m1..m6: thủ thế -> co gối cao -> GIẬM -> úp tay xuống đất (vệt nứt chạy tới) -> hất tay: GAI ĐÁ trồi lên -> chạm vành mũ
// =====================================================================
let RCN=0;
async function rcHit1(a,t,r){
  const C=rcCtx(a,t),{A,d,IH,HT,kid,footY,X,pt,me,P,sfx}=C,c=F(a),fl=d,uX=HT*1.9/RCF.x3.h;
  let done=false;
  try{
    shout(a,c.sk[0],1);await me.show('idle',1);hid(A,1);
    await me.show('n1',100,1);await P(110);
    sfx('whoosh');me.lean(-3,150);await me.show('n2',90,1);await P(170);           // bước tới, kéo nắm đấm về hông
    me.lean(2,70);await me.show('n3',60,1);await P(70);                            // xoay hông
    sfx('punch');me.lean(4,40);me.squash(.04);await me.show('n4',1);me.shake(1.5);   // ĐẤM
    const f=RCP.n4,sx=X+d*(f.w*.95-f.ax)*kid,sy=footY-f.gy*kid*.7,u=HT*.3/RCF.g4.h;
    C.flash(sx,sy,160,.35);
    const rock=C.fly(['g4'],sx,sy,pt.x-d*HT*.1,pt.y-HT*.05,210,u,{flip:fl,spin:d*620,ease:'cubic-bezier(.3,0,.8,.6)'});
    await P(90);me.shake(0);
    await me.show('n5',90,1);me.lean(2,120);
    await rock;
    if(C.live()){sfx('boom');done=true;impact(t,r,c.c2,'-'+r.dmg,0);C.flash(pt.x,pt.y,260,.55);
      C.seq(['x1','x2','x3','x4','x5','x6'],pt.x,pt.y-HT*.05,uX,55,{flip:fl,z:12})}
    await P(160);
    me.lean(0,160);await me.show('n6',110,1);await P(180);
    await me.show('idle',130);await P(140);
  }catch(e){if(e!==EVAB){console.error('Lỗi đòn thường Richter:',e);if(!done&&C.live())impact(t,r,c.c2,'-'+r.dmg,0)}}
  finally{hid(A,0);me.end(240);C.done()}
}
async function rcHit2(a,t,r){
  const C=rcCtx(a,t),{A,d,IH,HT,kid,footY,X,pt,gT,me,P,sfx}=C,c=F(a),fl=d,uS=HT*1.45/RCF.s4.h;
  let done=false;
  try{
    shout(a,c.sk[1],1);await me.show('idle',1);hid(A,1);
    await me.show('m1',100,1);await P(100);
    sfx('charge');me.lean(-2,180);await me.show('m2',100,1);await P(230);             // co gối cao
    me.lean(0,50);me.squash(.07);await me.show('m3',1);sfx('stomp');shakeStage();      // GIẬM
    C.crack(me.x-IH*.3,me.x+IH*.3,footY+2,200,4);await P(170);
    sfx('rumble');me.glow(.5,200);await me.show('m4',80,1);                            // úp tay xuống đất
    C.crack(me.x+d*IH*.3,pt.x,footY+2,240,7);await P(200);
    sfx('whoosh');await me.show('m5',80,1);                                           // hất tay: gai đá trồi lên
    const spikes=C.seq(['s1','s2','s3','s4','s5','s6'],pt.x,gT,uS,80,{flip:fl,z:9,at:{3:()=>{sfx('stomp');done=true;impact(t,r,c.c2,'-'+r.dmg,0);C.flash(pt.x,pt.y,220,.45)}}});
    await P(380);
    me.glow(0,220);await me.show('m6',110,1);await P(300);                            // chạm vành mũ
    await me.show('idle',130);await P(120);
    await spikes;
  }catch(e){if(e!==EVAB){console.error('Lỗi đòn thường Richter:',e);if(!done&&C.live())impact(t,r,c.c2,'-'+r.dmg,0)}}
  finally{hid(A,0);me.end(240);C.done()}
}
function rcPlay(a,t,r,kind){
  if(kind==='fin'&&typeof rcFin==='function')return rcFin(a,t,r);
  if(kind==='combo')return rcCombo(a,t,r);
  return (RCN++%2?rcHit2:rcHit1)(a,t,r)}

