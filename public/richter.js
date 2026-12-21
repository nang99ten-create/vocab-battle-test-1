/* =====================================================================
 *  RICHTER – chàng cao bồi áo poncho tua rua, sức mạnh nguyên tố THỔ / CÁT (số 13). Không có dạng tiến hoá.
 *  Ảnh ở /sprites/richter/ ; số đo ở public/rcdata.js (sinh bởi tools/build_richter2.py, đừng sửa tay).
 *  Tư thế (bảng Gemini 3x2, nền đen): s1..s6 dậm chân | r1..r6 giơ hai tay | t1..t6 vung tay ném | w1..w6 dang tay | p1..p6 chỉ tay
 *  Dáng đứng trong trận = s1 (khoanh tay). Ảnh chọn nhân vật = nho.webp (ảnh đứng nền trắng).
 *  ĐÒN THƯỜNG (luân phiên):
 *   1. ĐỊA CHẤN   s1..s6  co gối, DẬM CHÂN -> vệt nứt chạy tới -> CỘT ĐÁ k1..k6 trồi lên dưới chân kẻ địch
 *   2. THẠCH CẦU  r1..r6 giơ tay -> khối đất tròn g1..g4 tụ trên đầu -> t1..t6 vung tay NÉM -> bay g5,g6 -> NỔ x1..x6
 *  LIÊN KÍCH "SA MẠC BÁCH QUYỀN": giơ tay -> lớp CÁT sd1..sd4 dâng lên che kín nền (sau nhân vật, trên mặt sàn)
 *   -> dang tay -> 8 CỔNG CÁT gt1..gt3 mở ra -> mỗi cổng một CÁNH TAY CÁT đấm 5 lần (40 cú), mỗi lần rút về tới cổ tay rồi đấm tiếp
 *  KẾT LIỄU (richter-fin.js): lùi lại, chỉ tay -> kẻ địch bị nhấc lên, đất đá ro* bị hút dính vào người
 *   + NGƯỜI CÁT KHỔNG LỒ gi1..gi7 trồi lên, đập tay gs1..gs5 -> đá vụn db* văng tung toé, KO -> nhấc tay: kẻ địch thành đống cát (pile)
 * ===================================================================== */
const RCV=RCD.v;
const RCU=(n,v)=>`/sprites/richter/${n}.webp?v=${v||RCV}`;   // ảnh vẽ thêm (Gemini) có mã phiên bản riêng: v
const RCS=1.07;
const RCP={};
for(const n in RCD.pose)RCP[n]={src:RCU(n,RCD.pose[n].v),...RCD.pose[n],k:1};
RCP.idle={...RCP.s1};
const RCH={w:RCP.idle.w,h:RCP.idle.h,ax:RCP.idle.ax,gy:RCP.idle.gy,nho:RCU('nho')};
const RCF={};
for(const n in RCD.fx)RCF[n]={src:RCU('fx/'+n,RCD.fx[n].v),...RCD.fx[n]};

// ---------- đăng ký nhân vật ----------
(()=>{
  const so=CHS.length,TW=Math.round(RCH.w*RCS);
  SPR.rc1=SPR.rc2=RCP.idle.src;NHO.rc1=NHO.rc2=RCH.nho;
  HOMEAX.rc1=HOMEAX.rc2=RCH.ax/RCH.w;CARDBB.rc1=CARDBB.rc2=[0,1];
  const sk=['Địa Chấn!','Thạch Cầu!'],ult='SA MẠC BÁCH QUYỀN!';
  CHS.push({n:'Richter',F:[
    {img:'rc1',rc:1,w:TW,t:'Richter',u:'orb',c1:'#ffe0a8',c2:'#c8842e',sk,ult},
    {img:'rc2',rc:2,w:TW,t:'Richter',u:'orb',c1:'#fff0cc',c2:'#d99a45',sk,ult}]});
  NHOM_NV[so]='richter';
  SAU_NAP.richter=()=>Object.keys(RC_VER).forEach(n=>{try{SND.load(rcSnd(n))}catch(e){}});
  NHOM.richter=[...new Set([...Object.values(RCP).map(f=>f.src),...Object.values(RCF).map(f=>f.src),RCH.nho])];
  CARDS[so]={src:RCP.w6.src,c1:'#ffe0a8',c2:'#c8842e',zap:'#fff3dc',title:'Sa Mạc Bách Quyền!',r:.75};ganAnhThe(CARDS[so]);
  const c=CHS[so];
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${NHO.rc1}" alt="" draggable="false" style="--w:${Math.round(216*RCD.nho.w/RCD.nho.h)}"></div><b>${c.n}</b><small>Không có dạng tiến hóa</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
})();
// lúc đứng: thở nhẹ (ảnh tĩnh nên thêm chuyển động bằng CSS)
{const st=document.createElement('style');
 st.textContent='@keyframes rcIdle{0%,100%{transform:scale(1,1)}50%{transform:scale(1.006,1.013)}}'+
  '.in img[src*="/sprites/richter/s1."]{transform-origin:50% 100%;animation:rcIdle 2.8s ease-in-out infinite}';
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

// ---------- âm thanh thu sẵn (sprites/audio/richter/); không phát được thì trả false để dùng tiếng tổng hợp cũ ----------
const RC_VER = {"bay":"d8c06c04","cat_dang":"944553b3","chi_tay":"77c9d3a2","cot_da":"c4f03f1d","cu_nhan":"ffd76a5a","cu_nhan_dap":"eba9a212","da_hut":"b6609012","dam_cat":"67936dfb","dam_cuoi":"959353e7","dap":"e751da42","dong_cat":"9ce4c4ce","gong":"d7b900af","mo_cong":"2eaa1522","nem":"cc74fa42","no_dat":"aed07520","nut":"6b9b44ec","tu_dat":"00d4ea12"};
const RC_GAIN = {"cat_dang":8.0,"chi_tay":1.23,"cu_nhan":1.3,"da_hut":1.16,"dong_cat":8.0,"gong":6.43,"nut":1.7,"tu_dat":1.77};   // nâng file thu nhỏ (đo độ to lúc gắn), không sửa file mp3
const rcSnd=n=>'/sprites/audio/richter/richter-'+n+'.mp3?v='+RC_VER[n];
function rcSound(n,o){try{return !!RC_VER[n]&&SND.play(rcSnd(n),{gain:(RC_GAIN[n]||1)*((o&&o.gain)||1),rate:(o&&o.rate)||1,delay:(o&&o.delay)||0})}catch(e){return false}}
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

// ---------- kẻ địch: nhấc / lắc / rung (translate trên chính #cN, trả lại khi xong); followers = vật bám theo kẻ địch ----------
function rcRig(C){
  const {T,HT}=C,R={x:0,y:0,rot:0,jit:0,bob:1},tw=[],fol=[];let on=true,last=performance.now();
  const tween=(k,to,ms,e='cubic-bezier(.2,.7,.3,1)')=>{const i=tw.findIndex(q=>q.k===k);if(i>=0)tw.splice(i,1);
    tw.push({k,a:R[k],b:to,t0:performance.now(),ms:Math.max(1,ms),f:easeFn(e)})};
  const loop=now=>{
    if(!on||!T.isConnected)return;
    const dt=Math.min(40,now-last);last=now;
    if(now<HSV.until){for(const q of tw)q.t0+=dt;requestAnimationFrame(loop);return}
    for(let i=tw.length-1;i>=0;i--){const q=tw[i],p=Math.min(1,(now-q.t0)/q.ms);R[q.k]=q.a+(q.b-q.a)*q.f(p);if(p>=1)tw.splice(i,1)}
    const jx=R.jit?(Math.random()-.5)*R.jit:0,jy=R.jit?(Math.random()-.5)*R.jit*.5:0,fl=R.y>4?Math.sin(now/320)*HT*.025*R.bob:0;
    const tx=R.x+jx,ty=-(R.y+fl)+jy;
    T.style.translate=`${tx.toFixed(1)}px ${ty.toFixed(1)}px`;T.style.rotate=`${R.rot.toFixed(2)}deg`;
    for(const e of fol){e.style.translate=`${tx.toFixed(1)}px ${ty.toFixed(1)}px`;e.style.rotate=`${R.rot.toFixed(2)}deg`}
    requestAnimationFrame(loop)};
  requestAnimationFrame(loop);
  return {R,tween,follow(e){fol.push(e)},stop(){on=false;T.style.translate='';T.style.rotate=''}};
}

// ---------- phần mở rộng: lớp nền (sau nhân vật, trên nền sân), lớp cát, cổng cát, cánh tay cát, tween ----------
const RC_FLOOR=.865;              // mép trên mặt sàn của cả hai map (tỉ lệ chiều cao sân)
function rcExt(C){
  const fx=$('#fx');C.SW=fx.clientWidth;C.SH=fx.clientHeight;C.FY=C.SH*RC_FLOOR;
  const {SW,SH,FY}=C;
  // phần tử nằm GIỮA nền sân và hai nhân vật (chèn vào #cam trước #c0)
  C.back=el=>{$('#cam').insertBefore(el,$('#c0'));C.made.push(el);return el};
  C.div=(css,parent)=>{const e=document.createElement('div');e.style.cssText='position:absolute;pointer-events:none;'+css;
    if(parent)parent.appendChild(e);else C.add(e);return e};
  C.pic=(n,css='',parent)=>{const f=RCF[n],e=new Image();e.src=f.src;e.draggable=false;e.style.cssText='position:absolute;max-width:none;pointer-events:none;'+css;
    if(parent)parent.appendChild(e);else C.add(e);e._f=f;return e};
  // tween khung hình (dừng theo hit-stop); fn(q) với q đã qua easing; trả promise
  C.tw=(ms,fn,ease='cubic-bezier(.3,.1,.3,1)')=>new Promise(res=>{const f=easeFn(ease),t0=performance.now();let hold=0,last=t0;
    const st=now=>{if(!C.live()){res();return}const dt=now-last;last=now;if(now<HSV.until){hold+=dt;requestAnimationFrame(st);return}
      const p=Math.min(1,(now-t0-hold)/Math.max(1,ms));try{fn(f(p))}catch(e){console.error(e)}if(p<1)requestAnimationFrame(st);else res()};
    requestAnimationFrame(st)});
  // LỚP CÁT: 4 ảnh sd1..sd4 kéo giãn hết bề ngang, đáy đặt trên mép sàn, dâng cao dần (v: 0..1); bụi cát phía trên trong suốt
  C.sand=()=>{
    const box=C.back(C.div(`left:0;top:0;width:${SW}px;height:${FY}px;overflow:hidden`,document.createDocumentFragment()));
    const ims=['sd1','sd2','sd3','sd4'].map(n=>C.pic(n,'left:-1%;width:102%;opacity:0',box));
    const HB=FY-SH*.075;let v=0;
    const set=x=>{v=x;ims.forEach((e,k)=>{const f=e._f,body=f.h-f.top,ky=Math.max(.0005,x*HB/body),h=f.h*ky;
      e.style.height=h.toFixed(1)+'px';e.style.top=(FY-h).toFixed(1)+'px';
      e.style.opacity=k?Math.max(0,Math.min(1,(x-k*.25)/.18)).toFixed(3):(x>.002?1:0)})};
    set(0);
    return {box,set,get v(){return v},
      rise(ms,to=1){const a=v;return C.tw(ms,q=>set(a+(to-a)*q),'cubic-bezier(.35,.05,.35,1)')},
      sink(ms){const a=v;return C.tw(ms,q=>set(a*(1-q)),'cubic-bezier(.5,0,.7,1)')}}};
  // CỔNG CÁT tại (x,y), đường kính D: gt1 -> gt2 -> gt3 (cùng một tỉ lệ như ảnh Gemini vẽ)
  C.gate=(x,y,D,parent)=>{
    const u=D/RCF.gt3.w,w=C.div(`left:${x}px;top:${y}px;width:0;height:0`,parent);
    const ims=['gt1','gt2','gt3'].map(n=>{const f=RCF[n];return C.pic(n,`left:${-f.cx*u}px;top:${-f.cy*u}px;width:${f.w*u}px;height:${f.h*u}px;opacity:0;transform-origin:${f.cx*u}px ${f.cy*u}px`,w)});
    const show=k=>ims.forEach((e,i)=>e.style.opacity=i===k?1:0);
    return {x,y,D,
      async open(){show(0);await C.an(ims[0],[{scale:.4},{scale:1.15}],{duration:90});show(1);await C.an(ims[1],[{scale:.85},{scale:1.08}],{duration:90});
        show(2);await C.an(ims[2],[{scale:.9},{scale:1.06,offset:.5},{scale:1}],{duration:160})},
      async close(){show(1);await C.an(ims[1],[{scale:1},{scale:.8}],{duration:90});show(0);await C.an(ims[0],[{scale:1},{scale:.2,opacity:0}],{duration:110});show(-1)}}};
  // CÁNH TAY CÁT từ tâm cổng (gx,gy) nhắm tới (tx,ty). Ảnh tay dài (nối thêm mảnh ghép), phần sau tâm cổng bị che (chui ra từ cổng).
  //  set(E): E = khoảng nắm đấm đã ra khỏi cổng (px); FL = dài nắm đấm tới cổ tay (rút về tới cổ tay = set(FL))
  C.arm=(gx,gy,tx,ty,D,K=.34)=>{
    const f=RCF.arm,u=D*K/f.thick,th=Math.atan2(ty-gy,tx-gx),flip=Math.cos(th)<0,H=f.h*u,L=f.w*u;
    const w=C.div(`left:${gx}px;top:${gy}px;width:0;height:0;z-index:7;rotate:${th}rad`);
    const clip=C.div(`left:0;top:${-H/2-6}px;width:${L+20}px;height:${H+12}px;overflow:hidden`,w);
    const im=C.pic('arm',`left:0;top:${H/2+6-f.cy*u}px;width:${L}px;height:${H}px;transform-origin:0 ${f.cy*u}px;scale:1 ${flip?-1:1};filter:drop-shadow(0 4px 3px rgba(60,30,0,.45))`,clip);
    const FL=(f.w-f.wrist)*u,dist=Math.hypot(tx-gx,ty-gy);
    const set=E=>{im.style.translate=`${(E-L).toFixed(1)}px 0`};set(0);
    return {set,FL,dist,L,el:w,th}};
  return C}

// =====================================================================
//  LIÊN KÍCH "SA MẠC BÁCH QUYỀN"
//   cát dâng lên -> 13 cổng cát mở ra -> mỗi cổng một cánh tay cát to ĐẤM LIÊN TỤC suốt 4 giây (không giới hạn số cú,
//   mỗi cú rút về tới cổ tay rồi đấm tiếp; mỗi cú một tiếng đấm) -> rút tay, đóng cổng, cát rút
// =====================================================================
const RC_GATES=[[.08,.18],[.30,.18],[.52,.18],[.74,.18],[.94,.18],      // bố cục cổng (x theo bề ngang sân, y theo chiều cao lớp cát)
  [.18,.46],[.40,.46],[.62,.46],[.87,.46],
  [.06,.74],[.28,.74],[.49,.76],[.96,.74]];
const RC_BARRAGE=4000;            // thời gian đấm (ms)
async function rcCombo(a,t,r){
  const C=rcExt(rcCtx(a,t)),{A,T,d,IH,HT,kid,footY,X,pt,me,P,sfx,SW,FY}=C,c=F(a),rig=rcRig(C);
  let finalDone=false,dealt=0,nHit=0,T0=0,lastPop=0,lastPunch=0;
  const BUD=Math.max(0,r.dmg-Math.max(1,Math.round(r.dmg*.08)));   // ~92% rải theo thời gian, phần còn lại ở cú cuối + KO
  const hit=(x,y,th)=>{
    if(finalDone)return;const i=nHit++,now=performance.now();
    if(now-lastPunch>=45){lastPunch=now;rcSound('dam_cat',{rate:.9+Math.random()*.22,gain:(.75+Math.random()*.35)*.55})||sfx('hit')}   // không quá 1 tiếng mỗi 45 ms
    const want=Math.min(BUD,Math.floor(BUD*Math.min(1,(now-T0)/RC_BARRAGE))),dm=want-dealt;dealt=want;
    if(dm>0&&now-lastPop>70){lastPop=now;
      if(i%9===8)impact(t,r,c.c2,'-'+dm,0);
      else try{pop('-'+dm,x+(Math.random()-.5)*HT*.6,y-HT*.15-Math.random()*HT*.35,26,'#ffe36b')}catch(e){}}
    if(i%3===0)try{burst(x,y,'#e8b860')}catch(e){}
    rig.R.x=Math.cos(th)*HT*.05;rig.tween('x',0,120)};
  try{
    shout(a,c.ult,1);try{bigText('✦ SA MẠC BÁCH QUYỀN ✦','#ffcf86',1500)}catch(e){}
    await me.show('idle',1);hid(A,1);
    // ===== 1. GIƠ HAI TAY – CÁT DÂNG LÊN =====
    await me.show('r1',90,1);await P(120);
    await me.show('r2',100,1);await P(160);
    rcSound('gong')||sfx('charge');me.glow(.4,300);await me.show('r3',100,1);await P(170);
    await me.show('r4',100,1);await P(150);
    await me.show('r5',100,1);await P(120);
    await me.show('r6',110,1);me.glow(.8,400);
    const sand=C.sand();rcSound('cat_dang')||sfx('rumble');
    const shk=setInterval(()=>{try{shakeStage()}catch(e){}},420);
    me.shake(1.2);
    await sand.rise(2000);
    clearInterval(shk);me.shake(0);await P(140);
    // ===== 2. DANG RỘNG HAI TAY – CÁC CỔNG CÁT MỞ RA =====
    await me.show('r5',90,1);await P(70);await me.show('r4',90,1);await P(70);
    await me.show('w4',90,1);await P(90);await me.show('w5',90,1);await P(90);
    sfx('whoosh');await me.show('w6',100,1);me.glow(1,300);
    const D=Math.min(SW*.15,FY*.26);
    const gates=RC_GATES.map(([fx_,fy_])=>C.gate(d>0?fx_*SW:(1-fx_)*SW,fy_*FY,D,sand.box));
    const order=gates.map((g,i)=>i).sort((i,j)=>Math.hypot(gates[i].x-pt.x,gates[i].y-pt.y)-Math.hypot(gates[j].x-pt.x,gates[j].y-pt.y));
    for(const k of order){gates[k].open();rcSound('mo_cong',{rate:.95+Math.random()*.15})||sfx('sand');await P(55)}
    await P(240);
    // ===== 3. ĐẤM LIÊN TỤC 4 GIÂY: mỗi cổng một cánh tay to – đấm – rút về tới cổ tay – đấm tiếp =====
    const runGate=async(g,k)=>{
      const tx=pt.x+(Math.random()-.5)*HT*.18,ty=pt.y+(Math.random()-.5)*HT*.26;
      const arm=C.arm(g.x,g.y,tx,ty,g.D,.5),reach=Math.max(arm.FL,arm.dist-HT*.05);
      await P(k*35);
      await C.tw(90,q=>arm.set(arm.FL*q),'cubic-bezier(.2,.7,.3,1)');          // nắm đấm thò ra khỏi cổng
      while(C.live()&&performance.now()-T0<RC_BARRAGE){
        await C.tw(35,q=>arm.set(arm.FL*(1-.22*Math.sin(q*Math.PI))),'linear');   // lấy đà
        await C.tw(60,q=>arm.set(arm.FL+(reach-arm.FL)*q),'cubic-bezier(.55,0,.9,.5)');   // ĐẤM
        hit(tx,ty,arm.th);
        await P(20);
        await C.tw(85,q=>arm.set(reach+(arm.FL-reach)*q),'cubic-bezier(.2,.8,.3,1)');   // rút về tới cổ tay
        await P(Math.random()*25)}
      await C.tw(130,q=>arm.set(arm.FL*(1-q)),'cubic-bezier(.4,0,.8,.6)');      // thu hẳn vào cổng
      arm.el.remove()};
    me.shake(.8);rig.R.jit=4;T0=performance.now();
    await Promise.all(order.map((k,i)=>runGate(gates[k],i)));
    me.shake(0);rig.R.jit=0;
    // cú cuối: phần sát thương còn lại + KO (nếu chí mạng)
    finalDone=true;rcSound('dam_cuoi');impact(t,r,c.c2,'-'+(r.dmg-dealt),1);
    // ===== 4. ĐÓNG CỔNG – CÁT RÚT XUỐNG – KHOANH TAY =====
    for(const k of order.slice().reverse()){gates[k].close();await P(30)}
    await P(160);
    me.glow(0,500);
    await me.show('w5',100,1);await P(90);await me.show('w4',100,1);await P(90);
    const sk=sand.sink(900);
    await me.show('w3',100,1);await P(110);await me.show('w2',100,1);await P(140);
    await me.show('w1',110,1);await sk;await P(160);
    await me.show('idle',120);await P(120);
  }catch(e){
    if(e!==EVAB){console.error('Lỗi liên kích Richter:',e);if(!finalDone&&C.live())impact(t,r,c.c2,'-'+(r.dmg-dealt),1)}
  }
  finally{rig.stop();hid(A,0);me.end(240);C.done()}
}

// =====================================================================
//  ĐÒN THƯỜNG
//   1. ĐỊA CHẤN   s1..s6: co gối -> DẬM CHÂN -> vệt nứt chạy tới -> CỘT ĐÁ trồi lên dưới chân kẻ địch (như liên kích cũ)
//   2. THẠCH CẦU  r1..r6 giơ hai tay -> khối đất tròn tụ trên đầu -> t1..t6 vung tay ném -> nổ
// =====================================================================
let RCN=0;
async function rcHit1(a,t,r){
  const C=rcCtx(a,t),{A,d,IH,HT,kid,footY,X,pt,gT,me,P,sfx}=C,c=F(a),fl=d;
  const ks=['k1','k2','k3','k4','k5','k6'],uK=HT*1.9/Math.max(...ks.map(n=>RCF[n].h));
  let done=false;
  try{
    shout(a,c.sk[0],1);await me.show('idle',1);hid(A,1);
    await me.show('s2',110,1);me.lean(-2,200);await P(200);                         // nhấc gối
    rcSound('gong')||sfx('charge');me.glow(.4,240);await me.show('s3',110,1);await P(260);              // gối lên cao, gồng
    sfx('whoosh');me.lean(1,60);await me.show('s4',60,1);await P(60);                 // đạp xuống
    me.lean(0,40);me.squash(.07);await me.show('s5',1);rcSound('dap')||sfx('stomp');shakeStage();     // DẬM
    const fx0=me.x+d*IH*.62;
    C.crack(fx0-IH*.3,fx0+IH*.3,footY+2,200,5);C.flash(fx0,footY,220,.35);
    await P(120);
    C.crack(fx0,pt.x,footY+2,240,8);rcSound('nut')||sfx('rumble');
    await P(200);
    const pillar=C.seq(ks,pt.x,gT,uK,85,{flip:fl,z:9,hold:2,at:{3:()=>{rcSound('cot_da')||sfx('boom');done=true;impact(t,r,c.c2,'-'+r.dmg,0);C.flash(pt.x,pt.y,280,.6)}}});
    await P(260);me.glow(0,300);
    await me.show('s6',110,1);await P(360);
    await me.show('idle',130);await P(140);
    await pillar;
  }catch(e){if(e!==EVAB){console.error('Lỗi đòn thường Richter:',e);if(!done&&C.live())impact(t,r,c.c2,'-'+r.dmg,0)}}
  finally{hid(A,0);me.end(240);C.done()}
}
async function rcHit2(a,t,r){
  const C=rcCtx(a,t),{A,d,IH,HT,kid,footY,X,pt,me,P,sfx,made}=C,c=F(a),fl=d,uX=HT*2.2/RCF.x3.h;
  let done=false;
  try{
    shout(a,c.sk[1],1);await me.show('idle',1);hid(A,1);
    await me.show('r2',90,1);await P(110);
    await me.show('r3',90,1);await P(110);
    rcSound('tu_dat')||sfx('rumble');me.glow(.45,300);await me.show('r4',90,1);await P(100);
    await me.show('r5',100,1);
    // khối đất tròn tụ lại giữa hai bàn tay, trên đầu
    const hx=X+d*IH*.12,uG=IH*.55/RCF.g4.h,hy=footY-IH*1.22;
    const form=C.seq(['g1','g2','g3','g4'],hx,hy,uG,130,{flip:fl,z:12,hold:9,fade:1});
    await P(160);await me.show('r6',110,1);await P(380);
    await me.show('t1',100,1);await P(120);
    me.lean(-5,160);await me.show('t2',90,1);await P(220);                           // vung ra sau lấy đà
    rcSound('nem')||sfx('whoosh');me.lean(4,70);await me.show('t3',60,1);me.squash(.04);             // NÉM
    made.forEach(e=>{if(e.src&&/fx\/g4\./.test(e.src)&&e.style.opacity==='1'&&!e.closest('div[style*="z-index:12"]'))e.remove()});
    rcSound('bay');
    const fly=C.fly(['g5','g6'],hx+d*IH*.1,hy+IH*.05,pt.x-d*HT*.1,pt.y-HT*.05,380,uG,{flip:fl,arc:HT*.15});
    await P(80);await me.show('t4',80,1);await P(90);await me.show('t5',90,1);me.lean(0,200);
    await fly;
    if(C.live()){rcSound('no_dat')||sfx('boom');done=true;impact(t,r,c.c2,'-'+r.dmg,0);C.flash(pt.x,pt.y,300,.6);
      C.seq(['x1','x2','x3','x4','x5','x6'],pt.x,pt.y,uX,60,{flip:fl,z:12})}
    me.glow(0,300);await P(120);
    await me.show('t6',110,1);await P(260);
    await me.show('idle',130);await P(140);
    await form;
  }catch(e){if(e!==EVAB){console.error('Lỗi đòn thường Richter:',e);if(!done&&C.live())impact(t,r,c.c2,'-'+r.dmg,0)}}
  finally{hid(A,0);me.end(240);C.done()}
}
function rcPlay(a,t,r,kind){
  if(kind==='fin'&&typeof rcFin==='function')return rcFin(a,t,r);
  if(kind==='combo')return rcCombo(a,t,r);
  return (RCN++%2?rcHit2:rcHit1)(a,t,r)}
