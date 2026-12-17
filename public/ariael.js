/* =====================================================================
 *  ARIAEL – Đại thiên sứ sáu cánh cầm Thánh Điển (nhân vật số 14). Không có dạng tiến hoá.
 *  Ảnh ở /sprites/ariael/ ; số đo ở public/ardata.js (sinh bởi tools/build_ariael.py, đừng sửa tay).
 *  Tư thế z01..z32 (đứng = z31), hiệu ứng riêng (không có nhân vật) nên hiện thẳng trên người kẻ địch.
 *
 *  ĐÒN THƯỜNG 1 "THÁNH ĐIỂN KHAI HỎA": mở sách, chạm dòng cổ ngữ -> pháp trận nhỏ + ký tự xoay -> chụm thành GIÁO ÁNH SÁNG
 *                                       -> nghiêng sách, giáo bắn thẳng -> nổ thánh quang nhỏ.
 *  ĐÒN THƯỜNG 2 "KHÔNG GIAN TRỤC XUẤT": lật trang, chạm biểu tượng vòng tròn -> pháp trận dưới chân địch phình thành CỔNG KHÔNG GIAN
 *                                       (hố xoáy tối pha ánh xanh-vàng) hút địch xuống -> cổng co lại, NỔ, hất địch văng lên.
 *  LIÊN KÍCH "THÁNH ĐIỂN PHÁN QUYẾT" (32 tư thế + hiệu ứng), 4 giai đoạn:
 *    1 PHONG ẤN  z01..z07  lật trang, trang ánh sáng khổng lồ quanh chiến trường, ký tự bay ra kết thành pháp trận quanh địch
 *    2 XÍCH      z08..z12  ký tự hoá xích ánh sáng từ nhiều hướng quấn tay chân thân địch, nhấc bổng địch lên không
 *    3 ẤN GIÁNG  z13..z18  nhiều ấn phép quanh địch bắn chùm thánh quang từ nhiều hướng, lật mạnh trang sách -> tất cả loé cùng lúc
 *    4 PHÁN QUYẾT z19..z32 Thánh Điển khổng lồ hiện trên trời, trỏ tay tuyên án -> cột thánh quang giáng xuống -> nổ hình mặt trời
 *                          + sóng xung kích; địch rơi xuống đất, Ariael gấp sách về thế đứng.
 *  Ariael đứng tại chỗ suốt đòn; chân neo theo (ax,gy) của từng tư thế -> không trượt.
 * ===================================================================== */
const ARV=ARD.v;
const ARU=(n,v)=>`/sprites/ariael/${n}.webp?v=${v||ARV}`;
const ARS=1.0;
const ARP={};
for(const n in ARD.pose)ARP[n]={src:ARU(n,ARD.pose[n].v),...ARD.pose[n],k:1};
const ARH={w:ARP.idle.w,h:ARP.idle.h,ax:ARP.idle.ax,gy:ARP.idle.gy,nho:ARU('nho')};
const ARF={};
for(const n in ARD.fx)ARF[n]={src:ARU('fx/'+n,ARD.fx[n].v),...ARD.fx[n]};
// vị trí quyển sách trong từng tư thế (tỉ lệ w,h) – để pháp trận / ngọn giáo phát ra đúng từ sách
const ARBK={def:[.76,.41],z27:[.86,.32],z28:[.86,.32],z29:[.84,.34],z30:[.84,.34],z01:[.8,.38],z25:[.76,.44],z26:[.78,.42]};

// ---------- đăng ký nhân vật ----------
(()=>{
  const so=CHS.length,TW=Math.round(ARH.w*ARS);
  SPR.ar1=SPR.ar2=ARP.idle.src;NHO.ar1=NHO.ar2=ARH.nho;
  HOMEAX.ar1=HOMEAX.ar2=ARH.ax/ARH.w;CARDBB.ar1=CARDBB.ar2=[0,1];
  const sk=['Thánh Điển Khai Hỏa!','Không Gian Trục Xuất!'],ult='THÁNH ĐIỂN PHÁN QUYẾT!';
  CHS.push({n:'Ariael',F:[
    {img:'ar1',ar:1,w:TW,t:'Ariael',u:'orb',c1:'#fff3c4',c2:'#e8b94a',sk,ult},
    {img:'ar2',ar:2,w:TW,t:'Ariael',u:'orb',c1:'#fffbe6',c2:'#f2c75c',sk,ult}]});
  NHOM_NV[so]='ariael';
  NHOM.ariael=[...new Set([...Object.values(ARP).map(f=>f.src),...Object.values(ARF).map(f=>f.src),ARH.nho])];
  CARDS[so]={src:ARP.z21.src,c1:'#fff3c4',c2:'#e8b94a',zap:'#fffbe6',title:'Thánh Điển Phán Quyết!',r:.75};ganAnhThe(CARDS[so]);
  const c=CHS[so];
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${ARH.nho}" alt="" draggable="false" style="--w:${Math.round(216*ARD.nho.w/ARD.nho.h)}"></div><b>${c.n}</b><small>Không có dạng tiến hóa</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
})();
// lúc đứng: thở nhẹ (ảnh tĩnh nên thêm chuyển động bằng CSS)
{const st=document.createElement('style');
 st.textContent='@keyframes arIdle{0%,100%{transform:scale(1,1)}50%{transform:scale(1.005,1.012)}}'+
  '.in img[src*="/sprites/ariael/idle"]{transform-origin:50% 100%;animation:arIdle 3.2s ease-in-out infinite}';
 document.head.appendChild(st)}

// ---------- diễn viên: đổi tư thế mượt (crossfade), neo chân, nghiêng, nén, rung ----------
function arActor(o){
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
      ms=long?ms:Math.min(ms,90);const f=ARP[name],k=kid*f.k,i=new Image(),n=++seq;i.src=f.src;i.draggable=false;
      i.style.cssText=`position:absolute;max-width:none;width:${f.w*k}px;height:${f.h*k}px;left:${-(d>0?f.ax:f.w-f.ax)*k}px;top:${-f.gy*k}px;scale:${d} 1;opacity:0;transform-origin:${(d>0?f.ax:f.w-f.ax)*k}px ${f.gy*k}px`;
      b.appendChild(i);try{await i.decode()}catch(e){}
      if(!alive||n<shown){i.remove();return}
      shown=n;const old=cur;cur=i;swapT=performance.now();i.dataset.pose=name;
      // dọn ảnh sót lại – chỉ giữ ảnh ngay trước để hoà => không bao giờ hiện 2 thân cùng lúc
      for(const e of [...b.children])if(e!==i&&e!==old&&!e.dataset.fx){e.getAnimations().forEach(x=>x.cancel());e.remove()}
      if(!old||ms<=1){i.style.opacity=1;if(old)old.remove();return i}
      i.style.zIndex=2;old.style.zIndex=1;
      i.animate([{opacity:0},{opacity:1}],{duration:ms,easing:'ease-out',fill:'forwards'}).finished.then(()=>{i.style.opacity=1;old.remove()},()=>old.remove());
      return i},
    lean(v,ms=0,ease){if(ms<=0){tl=null;tilt=v;return}tl={a:tilt,b:v,t0:performance.now(),ms,f:easeFn(ease||'cubic-bezier(.3,.1,.3,1)')}},
    move(x1,y1,ms=200,ease){if(ms<=0){px=x1;py=y1;mv=null;return}mv={x0:px,y0:py,x1,y1,t0:performance.now(),ms,f:easeFn(ease||'cubic-bezier(.3,.1,.3,1)')}},
    squash(v){squash=v},
    shake(v){jit=v},
    glow(lv,ms=200){const cs=b.style.filter||AURA;
      b.animate([{filter:cs},{filter:lv?`drop-shadow(0 0 ${6+lv*14}px rgba(255,226,130,${Math.min(1,.5+lv*.4)})) drop-shadow(0 2px 2px rgba(16,26,40,.42)) brightness(${1+lv*.06})`:AURA}],{duration:ms,fill:'forwards',easing:'ease-out'})},
    end(ms=220){alive=false;for(const x of [...b.children])if(x!==cur){x.getAnimations().forEach(y=>y.cancel());x.remove()}
      if(cur){cur.getAnimations().forEach(y=>y.cancel());cur.style.opacity=1}
      if(cur&&cur.dataset.pose==='idle'){b.remove();sh.remove();return}   // đã về dáng đứng = trùng ảnh gốc -> đổi ngay, không để 2 hình chồng nhau
      for(const e of [b,sh])e.animate([{opacity:+getComputedStyle(e).opacity||1},{opacity:0}],{duration:ms,fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove())},
    kill(){alive=false;b.remove();sh.remove()}};
  return MID.wrapShow(A,n=>{const f=ARP[n];return f&&{s:f.src,w:f.w,h:f.h,ax:f.ax,gy:f.gy,k:f.k}},
    (n,dd)=>{ARP[n]={src:dd.s,w:dd.w,h:dd.h,ax:dd.ax,gy:dd.gy,k:dd.k??1}})}

// ---------- giàn điều khiển kẻ địch: nhấc lên / hút xuống / văng (translate + rotate + scale riêng của #cN; impact() dùng transform nên không đụng) ----------
function arRig(C){
  const {T,HT}=C,R={x:0,y:0,rot:0,jit:0,sink:0,sc:1},tw=[];let on=true,last=performance.now();
  const imgB=T.querySelector('img').getBoundingClientRect().bottom,extra=Math.max(0,T.getBoundingClientRect().bottom-imgB);
  const tween=(k,to,ms,e='cubic-bezier(.2,.7,.3,1)')=>{const i=tw.findIndex(q=>q.k===k);if(i>=0)tw.splice(i,1);
    return new Promise(res=>tw.push({k,a:R[k],b:to,t0:performance.now(),ms:Math.max(1,ms),f:easeFn(e),res}))};
  const loop=now=>{
    if(!on||!T.isConnected)return;
    const dt=Math.min(40,now-last);last=now;
    if(now<HSV.until){for(const q of tw)q.t0+=dt;requestAnimationFrame(loop);return}
    for(let i=tw.length-1;i>=0;i--){const q=tw[i],p=Math.min(1,(now-q.t0)/q.ms);R[q.k]=q.a+(q.b-q.a)*q.f(p);if(p>=1){tw.splice(i,1);q.res()}}
    const jx=R.jit?(Math.random()-.5)*R.jit:0,fl=R.y>4?Math.sin(now/300)*HT*.012:0;
    T.style.translate=`${(R.x+jx).toFixed(1)}px ${(-(R.y+fl)+R.sink).toFixed(1)}px`;T.style.rotate=`${R.rot.toFixed(2)}deg`;
    T.style.scale=R.sc===1?'':R.sc.toFixed(3);
    T.style.clipPath=R.sink>1?`inset(0 0 ${(extra+R.sink/Math.max(.2,R.sc)).toFixed(1)}px 0)`:'';
    requestAnimationFrame(loop)};
  requestAnimationFrame(loop);
  return {R,tween,stop(){on=false;tw.forEach(q=>q.res());T.style.translate='';T.style.rotate='';T.style.scale='';T.style.clipPath=''}};
}

// ---------- bối cảnh một đòn ----------
function arCtx(a,t){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,IH=ih(A),HT=ih(T),kid=IH/ARH.h,footY=gnd(A)-(ARH.h-ARH.gy)*kid,X=homeX(A,a),pt=pos(T),gT=gnd(T),made=[];
  const fr=$('#fx').getBoundingClientRect();
  const C={g,A,T,d,IH,HT,kid,footY,X,pt,gT,made,SW:fr.width,SH:fr.height};
  C.P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  C.live=()=>g===gen;
  C.add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  C.sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
  C.me=arActor({x:X,y:footY,kid,d,ground:footY});
  C.an=(e,kf,o={})=>e.animate(kf,{fill:'forwards',easing:'ease-out',...o}).finished.catch(()=>{});
  // vị trí quyển sách của Ariael trong tư thế n (toạ độ màn hình)
  C.book=n=>{const f=ARP[n],b=ARBK[n]||ARBK.def;return{x:X+d*(f.w*b[0]-f.ax)*kid,y:footY-(f.gy-f.h*b[1])*kid}};
  // một ảnh hiệu ứng, neo (cx,cy) của ảnh vào (x,y); u = tỉ lệ (px màn hình / px ảnh); flip = lật ngang
  C.img=(n,x,y,u,o={})=>{const f=ARF[n],e=new Image();e.src=f.src;e.draggable=false;const fl=o.flip||1,ax=fl>0?f.cx:f.w-f.cx;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||11};width:${f.w*u}px;height:${f.h*u}px;left:${x-ax*u}px;top:${y-f.cy*u}px;scale:${fl} 1;transform-origin:${ax*u}px ${f.cy*u}px;`+(o.css||'');
    return C.add(e)};
  // hiện -> giữ -> tan (phóng/thu + xoay tuỳ chọn). ms = tổng thời gian; in/out = tỉ lệ thời gian hiện / bắt đầu tan. Trả promise khi tan hết.
  C.pop=(n,x,y,u,o={})=>{const e=C.img(n,x,y,u,{z:o.z||12,flip:o.flip,css:'opacity:0;'+(o.css||'')});
    const s0=o.s0??.6,s1=o.s1??1,r0=o.r0||0,r1=o.r1||0,ms=o.ms||600,i=o.in??.22,out=o.out??.7,pk=o.pk??1,sx=o.sx??1,sy=o.sy??1,m=(p)=>s0+(s1-s0)*p,rr=p=>r0+(r1-r0)*p;
    const f=(s,r)=>`scale(${(s*sx).toFixed(3)},${(s*sy).toFixed(3)}) rotate(${r.toFixed(1)}deg)`;
    e.animate([{opacity:0,transform:f(s0,r0)},{opacity:pk,transform:f(m(i*1.2),rr(i)),offset:i},{opacity:pk,transform:f(m(out),rr(out)),offset:out},{opacity:0,transform:f(s1,r1)}],
      {duration:ms,delay:o.delay||0,fill:'both',easing:'linear'}).finished.then(()=>e.remove(),()=>e.remove());
    return e};
  // chạy chuỗi ảnh hiệu ứng tại chỗ (mỗi khung hoà vào khung sau)
  C.seq=(names,x,y,u,ms,o={})=>new Promise(res=>{
    const imgs=names.map(n=>{const e=C.img(n,x,y,u,o);e.style.opacity=0;return e});
    let i=0;const run=()=>{if(!C.live()){res();return}
      const e=imgs[i];if(o.at&&o.at[i])try{o.at[i]()}catch(er){console.error(er)}
      e.style.opacity=1;if(i>0){const p=imgs[i-1];C.an(p,[{opacity:1},{opacity:0}],{duration:ms*(o.xf??.6)}).then(()=>p.remove())}
      i++;if(i<imgs.length)setTimeout(run,ms*(HSV.until>performance.now()?1.4:1));
      else{setTimeout(()=>C.an(e,[{opacity:1},{opacity:0}],{duration:o.fade||260}).then(()=>{e.remove();res()}),ms*(o.hold||1))}};
    Promise.all(imgs.map(e=>e.decode().catch(()=>{}))).then(run)});
  C.flash=(x,y,ms=240,pk=.5,col='255,236,170')=>{const e=C.add(document.createElement('i'));
    e.style.cssText=`position:absolute;inset:0;z-index:13;pointer-events:none;background:radial-gradient(circle at ${(x/C.SW*100).toFixed(0)}% ${(y/C.SH*100).toFixed(0)}%,#fff,rgba(${col},.55) 40%,rgba(0,0,0,0) 72%);opacity:0`;
    return C.an(e,[{opacity:0},{opacity:pk,offset:.2},{opacity:0}],{duration:ms}).then(()=>e.remove())};
  // làm tối chiến trường (phán quyết)
  let DIM=null;
  C.dim=(v,ms=400)=>{
    if(!DIM){DIM=document.createElement('i');DIM.className='tt-floor ar-dim';
      DIM.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 60%,rgba(40,34,10,.30),rgba(4,6,22,.72));opacity:0';
      $('#cam').insertBefore(DIM,$('#c0'));made.push(DIM)}
    return C.an(DIM,[{opacity:+getComputedStyle(DIM).opacity||0},{opacity:v}],{duration:ms,easing:'ease-in-out'})};
  // sóng xung kích dẹt trên mặt đất: ảnh vòng nổ phóng to dần thành elip phủ hết sân
  C.wave=(n,x,y,wd,ms=700,o={})=>{const f=ARF[n],u=wd/f.w/2.4,e=C.img(n,x,y,u,{z:o.z||10,css:'opacity:0;'});
    return C.an(e,[{opacity:0,transform:'scale(.25,.1)'},{opacity:o.pk||.95,transform:'scale(1.1,.4)',offset:.25},{opacity:.6,transform:'scale(2,.7)',offset:.65},{opacity:0,transform:'scale(2.4,.82)'}],{duration:ms,easing:'ease-out'}).then(()=>e.remove())};
  // ngọn giáo ánh sáng bay từ (x0,y0) tới (x1,y1): ảnh sp2 (Gemini) neo ở MŨI giáo, xoay theo hướng bay; chưa có ảnh thì vẽ bằng CSS
  C.spear=(x0,y0,x1,y1,ms,o={})=>new Promise(res=>{
    const ang=Math.atan2(y1-y0,x1-x0)*180/Math.PI,phi=ang-(d<0?180:0);
    let w;
    if(ARF.sp2){const u=HT*(o.len||1.1)/ARF.sp2.w;w=C.img('sp2',0,0,u,{flip:d,z:12,css:'opacity:0;'})}
    else{const L=HT*(o.len||.95),Wd=HT*(o.th||.1);w=C.add(document.createElement('div'));
      w.style.cssText=`position:absolute;left:0;top:0;z-index:12;pointer-events:none;width:${L}px;height:${Wd}px;margin:${-Wd/2}px 0 0 ${-L}px;opacity:0;transform-origin:100% 50%;`+
      `filter:drop-shadow(0 0 ${Wd*.45}px rgba(255,226,130,.95)) drop-shadow(0 0 ${Wd*1.2}px rgba(255,200,80,.6));`+
      `background:linear-gradient(90deg,rgba(255,214,110,0),rgba(255,226,140,.65) 45%,#fffbe2 78%,#fff);clip-path:polygon(0 42%,62% 36%,86% 18%,100% 50%,86% 82%,62% 64%,0 58%)`}
    const t0=performance.now();let hold=0;
    const step=()=>{if(!C.live()){w.remove();res();return}
      const now=performance.now();if(now<HSV.until){hold+=16;requestAnimationFrame(step);return}
      const p=Math.min(1,(now-t0-hold)/ms),q=p*p*(.6+.4*p),x=x0+(x1-x0)*q,y=y0+(y1-y0)*q;
      w.style.translate=`${x.toFixed(1)}px ${y.toFixed(1)}px`;w.style.rotate=`${phi}deg`;w.style.opacity=Math.min(1,p*8);
      if(p<1)requestAnimationFrame(step);else{w.remove();res()}};
    requestAnimationFrame(step)});
  C.done=()=>{made.forEach(e=>e.isConnected&&e.remove());hid(A,0)};
  return C}

function arShares(total,sh){const part=[];let left=total;for(const v of sh){const x=Math.max(0,Math.min(left,Math.round(total*v)));part.push(x);left-=x}part.push(Math.max(0,left));return part}

// =====================================================================
//  LIÊN KÍCH – THÁNH ĐIỂN PHÁN QUYẾT
// =====================================================================
async function arCombo(a,t,r){
  const C=arCtx(a,t),{A,T,d,IH,HT,kid,footY,X,pt,gT,me,P,sfx,made,SW,SH}=C,c=F(a);
  const part=arShares(r.dmg,[.05,.04,.06,.06,.06,.06,.08]);     // xích | nhấc | 4 chùm sáng | lật trang | PHÁN QUYẾT (phần còn lại)
  let finalDone=false;
  const hitN=(i,big)=>{const fin=i===7;if(fin)finalDone=true;impact(t,r,c.c2,'-'+part[i],fin?1:0);if(big)shakeStage()};
  const rig=arRig(C),R=rig.R,ex=()=>pt.x+R.x,ey=()=>pt.y-R.y;
  // hiệu ứng quanh địch "dính" theo địch: địch bị nhấc/rơi thì vòng phép, xích, vụ nổ đi theo, luôn ở tâm
  const glue=[];let glueOn=true;
  const stick=e=>{glue.push({e,x0:R.x,y0:R.y});return e};
  const glueLoop=()=>{if(!glueOn)return;for(let i=glue.length-1;i>=0;i--){const g=glue[i];if(!g.e.isConnected){glue.splice(i,1);continue}
      g.e.style.translate=`${(R.x-g.x0).toFixed(1)}px ${(g.y0-R.y).toFixed(1)}px`}
    requestAnimationFrame(glueLoop)};
  requestAnimationFrame(glueLoop);
  const at=(n,u,o)=>stick(C.pop(n,ex(),ey(),u,o));
  const fl=d,Wf=n=>ARF[n].w,Hf=n=>ARF[n].h;
  const uW=(n,wd)=>wd/Wf(n),uH=(n,h)=>h/Hf(n);
  try{
    shout(a,c.ult,1);try{bigText('✦ THÁNH ĐIỂN PHÁN QUYẾT ✦','#ffe9a6',1500)}catch(e){}
    await me.show('idle',1);hid(A,1);
    // ===== 1. PHONG ẤN: mở sách, lật trang, trang ánh sáng quanh chiến trường, pháp trận quanh địch =====
    await me.show('z01',110,1);me.glow(.3,260);await P(260);
    sfx('charge');await me.show('z02',100,1);await P(200);
    await me.show('z03',90,1);C.pop('i1',C.book('z03').x,C.book('z03').y,uW('i1',IH*.5),{ms:700,s0:.4,s1:1.1,r1:60});await P(170);
    await me.show('z04',80,1);at('q2',uW('q2',HT*1.7),{ms:2300,s0:.3,s1:1.05,r0:-30,r1:60,in:.18,out:.8,z:7,pk:.9});await P(110);
    sfx('whoosh');await me.show('z05',80,1);
    const pg=[[-1.55,-.35,-14,.9],[1.5,-.5,16,1],[-.55,-.95,-6,.8],[.6,.2,10,.9]];
    pg.forEach(([ox,oy,rot,s],i)=>C.pop('g1',pt.x+ox*HT,pt.y+oy*HT,uH('g1',HT*1.45*s),{ms:1500,delay:i*110,s0:.35,s1:1,r0:rot-30,r1:rot,in:.3,out:.72,pk:.92,z:11}));
    await P(110);
    await me.show('z06',80,1);C.pop('p1',X+d*IH*.35,footY-IH*.55,uW('p1',IH*.9),{ms:900,s0:.5,s1:1.2,r1:90,flip:fl});await P(110);
    sfx('charge');await me.show('z07',80,1);me.glow(.6,300);
    at('q1',uW('q1',HT*2.3),{ms:1700,s0:.4,s1:1,r0:40,r1:-50,in:.2,out:.78,pk:.9,z:11});
    at('p2',uW('p2',HT*1.5),{ms:1500,s0:.3,s1:1.1,r1:40,in:.25,out:.7,pk:.85,z:7,delay:120});
    await P(520);
    // ===== 2. XÍCH ÁNH SÁNG: quấn tay chân thân địch, nhấc bổng lên không =====
    sfx('whoosh');await me.show('z08',90,1);
    const chainSphere=at('p3',uW('p3',HT*1.45),{ms:3300,s0:.25,s1:1,in:.12,out:.88,pk:.95,z:12});
    at('c3',uW('c3',HT*2.4),{ms:3000,s0:.5,s1:1,r0:-15,r1:10,in:.18,out:.85,pk:.7,z:6});
    await P(110);
    await me.show('z09',80,1);at('c5',uW('c5',HT*2.7),{ms:700,s0:1.9,s1:.95,r1:20,in:.45,out:.75,pk:1});await P(120);
    sfx('stomp');hitN(0,0);C.flash(ex(),ey(),220,.45);
    await me.show('z10',80,1);at('c4',uW('c4',HT*2.3),{ms:760,s0:2.0,s1:.9,r0:25,r1:-20,in:.45,out:.8,pk:1});me.glow(.7,300);await P(130);
    await me.show('z11',90,1);sfx('charge');rig.tween('y',HT*.62,760);rig.tween('rot',-5,760);hitN(1,0);await P(200);
    await me.show('z12',90,1);await P(560);
    // ===== 3. ẤN GIÁNG: nhiều ấn phép quanh địch bắn chùm thánh quang từ nhiều hướng =====
    me.glow(.9,300);sfx('charge');await me.show('z13',90,1);
    const sealPos=[[-1,-.45],[1,-.5],[-.95,.45],[1,.4]];
    sealPos.forEach(([ox,oy],i)=>stick(C.pop('i1',ex()+ox*HT*.9,ey()+oy*HT*.9,uW('i1',HT*.8),{ms:1500,delay:i*60,s0:.2,s1:1,r0:0,r1:i%2?120:-120,in:.2,out:.75,pk:.95,z:11})));
    at('g2',uW('g2',HT*1.7),{ms:1500,s0:.3,s1:1,r1:80,in:.2,out:.8,pk:.9,z:7});
    await P(220);
    const beam=async(ang,i)=>{sfx('boom');hitN(2+i,0);at('b1',uW('b1',HT*3.6),{ms:420,s0:.4,s1:1,in:.3,out:.6,z:12}).style.rotate=ang+'deg';
      at('b3',uW('b3',HT*3.8),{ms:460,s0:.5,s1:1.05,in:.3,out:.6,z:13,sy:1.5}).style.rotate=ang+'deg';
      C.flash(ex(),ey(),200,.4)};
    await me.show('z14',60,1);me.lean(3,60);beam(0,0);await P(190);
    await me.show('z15',70,1);beam(58,1);await P(190);
    await me.show('z16',70,1);beam(-58,2);await P(190);
    await me.show('z17',70,1);beam(90,3);await P(230);
    me.lean(0,100);
    await me.show('z18',80,1);sfx('boom');hitN(6,1);C.flash(ex(),ey(),460,.85);
    at('b2',uW('b2',HT*3.2),{ms:760,s0:.5,s1:1.25,in:.25,out:.55,z:13});
    at('q3',uW('q3',HT*2.6),{ms:720,s0:.3,s1:1.5,in:.2,out:.5,z:12});
    await P(380);
    // ===== 4. PHÁN QUYẾT: Thánh Điển khổng lồ trên trời -> cột thánh quang -> nổ mặt trời =====
    C.dim(1,500);me.glow(1,400);
    // địch rơi xuống đất TRƯỚC khi Thánh Điển hiện ra và bắn cột sáng
    rig.tween('rot',0,300);await rig.tween('y',0,300,'cubic-bezier(.55,0,1,.55)');
    sfx('stomp');shakeStage();C.flash(ex(),gT,220,.45);C.wave('q3',ex(),gT,SW*.6,520);rig.R.jit=5;
    await me.show('z19',100,1);rig.R.jit=0;await P(190);
    await me.show('z20',100,1);sfx('charge');await P(190);
    const pH=HT*2.7,uP=uH('pl1',pH),baseY=gT+HT*.02,topY=baseY-pH*.93;
    await me.show('z21',100,1);
    const uT=uW('tome',HT*3);
    const tomeH=Hf('tome')*uT,tomeY=Math.max(tomeH*.5+8,topY-tomeH*.12);
    C.pop('tome',ex(),tomeY,uT,{ms:3000,s0:.3,s1:1,in:.2,out:.88,pk:1,z:10});
    await P(240);
    await me.show('z22',100,1);await P(160);
    await me.show('z23',100,1);await P(160);
    await me.show('z24',100,1);await P(380);
    await me.show('z25',90,1);await P(120);
    me.lean(-2,160);await me.show('z26',90,1);await P(130);
    await me.show('z27',90,1);await P(150);
    await me.show('z28',90,1);await P(150);
    me.lean(2,60);await me.show('z29',70,1);sfx('boom');
    // cột thánh quang giáng xuống (cùng 1 ảnh nhấp nháy)
    const pil=[0,1,2,3,4,5].map(i=>C.img('pl1',ex(),baseY,uP*(1+(i%2)*.025),{z:9,css:'opacity:0'}));
    pil.forEach((e,i)=>e.animate([{opacity:0,transform:'scaleY(.05) scaleX(.6)'},{opacity:1,transform:'scaleY(1) scaleX(1)',offset:.3},{opacity:i%2?.92:1,offset:.8},{opacity:0,transform:'scaleX(1.25)'}],{duration:1100,delay:i*90,fill:'both',easing:'ease-out'}).finished.then(()=>e.remove(),()=>e.remove()));
    // cột sáng giáng thẳng vào địch đang nằm trên mặt đất
    me.shake(1.6);await P(300);
    me.shake(0);await me.show('z30',70,1);
    C.flash(ex(),ey(),700,.95,'255,250,220');shakeStage();
    at('i2',uW('i2',HT*3.9),{ms:1000,s0:.25,s1:1.15,in:.2,out:.5,z:13});
    C.wave('q3',ex(),gT,SW*1.2,1000);
    hitN(7,1);
    await P(430);shakeStage();C.flash(ex(),gT,300,.4);rig.R.jit=5;await P(160);rig.R.jit=0;
    await P(520);
    C.dim(0,700);me.glow(0,400);
    await me.show('z31',120,1);await P(300);
    await me.show('z32',120,1);await P(260);
    await me.show('idle',150);await P(150);
    hid(A,0);
  }catch(e){
    if(e!==EVAB){console.error('Lỗi liên kích Ariael:',e);if(!finalDone&&C.live())impact(t,r,c.c2,'-'+r.dmg,1)}
  }
  finally{glueOn=false;rig.stop();hid(A,0);me.end(240);C.done()}
}

// =====================================================================
//  ĐÒN THƯỜNG
// =====================================================================
let ARN=0;
async function arHit1(a,t,r){   // THÁNH ĐIỂN KHAI HỎA
  const C=arCtx(a,t),{A,d,IH,HT,kid,footY,X,pt,me,P,sfx}=C,c=F(a),fl=d;
  let done=false;
  try{
    shout(a,c.sk[0],1);await me.show('idle',1);hid(A,1);
    await me.show('z01',100,1);await P(130);                                         // nâng Thánh Điển trước ngực
    sfx('charge');await me.show('z02',90,1);await P(130);                             // mở sách
    await me.show('z04',80,1);me.glow(.5,200);                                        // chạm một dòng cổ ngữ
    let b=C.book('z04');
    C.pop('i1',b.x+d*IH*.1,b.y,IH*.5/ARF.i1.w,{ms:900,s0:.3,s1:1.05,r1:90,in:.3,out:.75,flip:fl});          // pháp trận nhỏ trước sách
    C.pop('sp1',b.x+d*IH*.14,b.y,IH*.62/ARF.sp1.w,{ms:900,s0:.5,s1:.9,r0:-30,r1:40,in:.3,out:.75,flip:fl,z:12});     // ký tự xoay quanh, chụm thành giáo
    await P(330);
    await me.show('z27',70,1);me.lean(-2,80);                                         // nghiêng sách về phía địch
    b=C.book('z27');
    const tx=pt.x-d*HT*.12,ty=pt.y-HT*.05;
    C.flash(b.x,b.y,200,.4);sfx('whoosh');
    const sp=C.spear(b.x,b.y,tx,ty,260);
    await P(110);me.lean(0,120);await me.show('z29',80,1);
    await sp;
    if(C.live()){sfx('boom');done=true;impact(t,r,c.c2,'-'+r.dmg,0);C.flash(pt.x,pt.y,260,.55);
      C.pop('sp3',pt.x,pt.y,HT*1.45/ARF.sp3.w,{ms:560,s0:.4,s1:1.15,in:.2,out:.5,z:13});
      C.pop('q3',pt.x,pt.y,HT*1.3/ARF.q3.w,{ms:520,s0:.3,s1:1.1,in:.25,out:.5,z:12})}
    await P(220);
    me.glow(0,200);await me.show('z31',110,1);await P(160);
    await me.show('idle',130);await P(120);
  }catch(e){if(e!==EVAB){console.error('Lỗi đòn thường Ariael:',e);if(!done&&C.live())impact(t,r,c.c2,'-'+r.dmg,0)}}
  finally{hid(A,0);me.end(240);C.done()}
}
async function arHit2(a,t,r){   // KHÔNG GIAN TRỤC XUẤT
  const C=arCtx(a,t),{A,T,d,IH,HT,kid,footY,X,pt,gT,me,P,sfx}=C,c=F(a),fl=d;
  let done=false,rig=null;
  try{
    shout(a,c.sk[1],1);await me.show('idle',1);hid(A,1);
    rig=arRig(C);const R=rig.R;
    await me.show('z25',100,1);await P(120);                                          // nâng tome
    sfx('charge');await me.show('z26',90,1);await P(120);                              // lật sang trang khác
    await me.show('z16',80,1);me.glow(.5,200);await P(130);                            // ngón tay đặt lên biểu tượng vòng tròn
    await me.show('z17',80,1);sfx('rumble');
    const uF=HT*1.5/ARF.f1.w;
    C.pop('f1',pt.x,gT-HT*.02,uF,{ms:1900,s0:.2,s1:1.1,in:.18,out:.8,z:9,pk:.95});     // pháp trận dưới chân địch
    await P(280);
    const gate=C.img('v1',pt.x,gT-HT*.03,HT*2.1/ARF.v1.w,{z:9,css:'opacity:0'});       // phình thành cổng không gian
    gate.animate([{opacity:0,transform:'scale(.35,.35)'},{opacity:1,transform:'scale(1,1)',offset:.35},{opacity:1,transform:'scale(1.03,1.03)',offset:.78},{opacity:1,transform:'scale(.55,.55)',offset:.93},{opacity:0,transform:'scale(.2,.2)'}],{duration:1700,fill:'both',easing:'ease-out'}).finished.then(()=>gate.remove(),()=>gate.remove());
    await me.show('z13',70,1);me.lean(-2,80);
    rig.tween('sink',HT*.95,520,'cubic-bezier(.4,0,.8,.6)');rig.tween('sc',.85,520);        // hút địch xuống
    await P(560);
    me.lean(2,60);me.squash(.03);await me.show('z14',60,1);sfx('boom');                  // cổng co lại, NỔ
    done=true;
    C.pop('f3',pt.x,gT+HT*.02,HT*2.2/ARF.f3.h,{ms:700,s0:.5,s1:1.05,in:.2,out:.5,z:12});
    C.pop('i2',pt.x,gT-HT*.2,HT*2.2/ARF.i2.w,{ms:620,s0:.3,s1:1.1,in:.2,out:.5,z:12});
    C.flash(pt.x,gT-HT*.2,300,.6,'190,210,255');
    impact(t,r,c.c2,'-'+r.dmg,0);
    R.sink=HT*.2;rig.tween('sink',-HT*.1,60);
    rig.tween('sc',1,160);
    await P(50);
    rig.tween('sink',0,1);rig.tween('y',HT*.85,300,'cubic-bezier(.1,.7,.3,1)');rig.tween('rot',14*(t?-1:1),300);   // hất địch văng lên khỏi cổng
    await P(320);
    rig.tween('y',0,360,'cubic-bezier(.55,0,1,.6)');rig.tween('rot',0,360);
    await me.show('z15',80,1);me.lean(0,100);await P(260);
    shakeStage();C.flash(pt.x,gT,160,.3);
    await me.show('z18',100,1);await P(220);                                            // cổng đóng, nhẹ lật sách về thế đứng
    me.glow(0,200);await me.show('z31',110,1);await P(160);
    await me.show('idle',130);await P(120);
  }catch(e){if(e!==EVAB){console.error('Lỗi đòn thường Ariael:',e);if(!done&&C.live())impact(t,r,c.c2,'-'+r.dmg,0)}}
  finally{if(rig)rig.stop();hid(A,0);me.end(240);C.done()}
}
function arPlay(a,t,r,kind){
  if(kind==='fin')return typeof arFin==='function'?arFin(a,t,r):arCombo(a,t,r);
  if(kind==='combo')return arCombo(a,t,r);
  return (ARN++%2?arHit2:arHit1)(a,t,r)}
