/* =====================================================================
 *  AMANZO – Pháp sư hệ Mộc cầm đũa gỗ (nhân vật số 15). Không có dạng tiến hoá.
 *  Ảnh ở /sprites/amanzo/ ; số đo ở public/amdata.js (sinh bởi tools/build_amanzo.py, đừng sửa tay).
 *  Tư thế: h1_01..h1_09 (đánh thường 1), h2_01..h2_09 (đánh thường 2), c01..c24 (liên kích), f01..f18 (kết liễu), idle.
 *  Hiệu ứng vẽ riêng, KHÔNG có nhân vật (nên hiện thẳng lên người kẻ địch):
 *    nhỏ (3 khung/ảnh): sl1-3 lá chém bay, sl4-6 chém chữ X/nổ lá/vòng tan, rt1-6 rễ gai trồi lên/vỡ, ch1-3 tụ lực,
 *                       cs11-13 dây leo trói, cs21-23 hạt nảy mầm -> sen nở, cv1-3 cột dây leo, hit1-3 trúng đòn
 *    lớn (1 khung/ảnh): cb1 lốc lá-hoa, cb2 tường rễ, cb3 nổ lục quang, fb1 pháp trận đất, fb2 nắm đấm cổ thụ,
 *                       fb3 cây thế giới, fb4 sóng rừng
 *  Đổi tư thế = thay ảnh NGAY (không hoà 2 ảnh) -> không bao giờ hiện 2 thân cùng lúc; chân neo theo (ax,gy) -> không trượt.
 *
 *  ĐÒN THƯỜNG 1 "DIỆP NHẬN TRẢM": vung đũa, lưỡi lá hình trăng khuyết bay tới -> chém chữ X, nổ lá.
 *  ĐÒN THƯỜNG 2 "GAI RỄ BÙNG PHÁT": quỳ chạm đất, rễ gai trồi lên dưới chân địch hất địch lên rồi vỡ vụn.
 *  LIÊN KÍCH "RỪNG THIÊNG TRÓI BUỘC" (32 tư thế, 26 khung hiệu ứng) – amanzo.js
 *  KẾT LIỄU "CỔ THỤ THỨC TỈNH" (32 tư thế, 26 khung hiệu ứng) – amanzo-fin.js
 * ===================================================================== */
const AMV=AMD.v;
const AMU=(n,v)=>`/sprites/amanzo/${n}.webp?v=${v||AMV}`;
const AMP={};
for(const n in AMD.pose)AMP[n]={src:AMU(n,AMD.pose[n].v),...AMD.pose[n],k:1};
const AMH={w:AMP.idle.w,h:AMP.idle.h,ax:AMP.idle.ax,gy:AMP.idle.gy,nho:AMU('nho')};
const AMF={};
for(const n in AMD.fx)AMF[n]={src:AMU('fx/'+n,AMD.fx[n].v),...AMD.fx[n]};

// ---------- đăng ký nhân vật ----------
(()=>{
  const so=CHS.length,TW=AMH.w;
  SPR.am1=SPR.am2=AMP.idle.src;NHO.am1=NHO.am2=AMH.nho;
  HOMEAX.am1=HOMEAX.am2=AMH.ax/AMH.w;CARDBB.am1=CARDBB.am2=[0,1];
  const sk=['Diệp Nhận Trảm!','Gai Rễ Bùng Phát!'],ult='RỪNG THIÊNG TRÓI BUỘC!';
  CHS.push({n:'Amanzo',F:[
    {img:'am1',am:1,w:TW,t:'Amanzo',u:'orb',c1:'#c8ffb0',c2:'#3fbf5a',sk,ult},
    {img:'am2',am:2,w:TW,t:'Amanzo',u:'orb',c1:'#e2ffc8',c2:'#57d46c',sk,ult}]});
  NHOM_NV[so]='amanzo';
  NHOM.amanzo=[...new Set([...Object.values(AMP).map(f=>f.src),...Object.values(AMF).map(f=>f.src),AMH.nho])];
  CARDS[so]={src:AMP.f18.src,c1:'#c8ffb0',c2:'#3fbf5a',zap:'#eaffd8',title:'Cổ Thụ Thức Tỉnh!',r:.75};ganAnhThe(CARDS[so]);
  const c=CHS[so];
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${AMH.nho}" alt="" draggable="false" style="--w:${Math.round(216*AMD.nho.w/AMD.nho.h)}"></div><b>${c.n}</b><small>Không có dạng tiến hóa</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
})();
// lúc đứng: thở nhẹ
{const st=document.createElement('style');
 st.textContent='@keyframes amIdle{0%,100%{transform:scale(1,1)}50%{transform:scale(1.006,1.013)}}'+
  '.in img[src*="/sprites/amanzo/idle"]{transform-origin:50% 100%;animation:amIdle 3s ease-in-out infinite}';
 document.head.appendChild(st)}

// ---------- diễn viên: đổi tư thế TỨC THÌ (một thân duy nhất), neo chân, nghiêng, nén, rung, hào quang ----------
function amActor(o){
  const {x,y,kid,d,ground}=o,AURA='drop-shadow(0 2px 2px rgba(16,30,20,.42))';
  const b=document.createElement('div');
  b.style.cssText=`position:absolute;left:0;top:0;z-index:8;pointer-events:none;transform-origin:0 0;filter:${AURA}`;
  const sh=document.createElement('i');
  sh.style.cssText=`position:absolute;left:${-kid*150}px;top:${-kid*20}px;z-index:6;pointer-events:none;width:${kid*300}px;height:${kid*40}px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.4),transparent 70%);opacity:0`;
  $('#fx').appendChild(sh);$('#fx').appendChild(b);
  let px=x,py=y,mv=null,tl=null,cur=null,alive=true,swapT=-1e9,tilt=0,seq=0,shown=0,lastV='',squash=0,jit=0,air=0;
  const step=()=>{
    if(!alive)return;const now=performance.now();
    if(now<HSV.until){const dtf=now-(step.l||now);step.l=now;if(tl)tl.t0+=dtf;if(mv)mv.t0+=dtf;requestAnimationFrame(step);return}step.l=now;
    if(tl){const p=Math.min(1,(now-tl.t0)/tl.ms);tilt=tl.a+(tl.b-tl.a)*tl.f(p);if(p>=1)tl=null}
    if(mv){const p=Math.min(1,(now-mv.t0)/mv.ms),q=mv.f(p);px=mv.x0+(mv.x1-mv.x0)*q;py=mv.y0+(mv.y1-mv.y0)*q;if(p>=1)mv=null}
    const q=Math.min(1,Math.max(0,1-(now-swapT)/160)),sq=squash*q*q,jx=jit?(Math.random()-.5)*jit:0;
    const v=`${(px+jx).toFixed(1)}px ${py.toFixed(1)}px|scale(${(1+sq*.5).toFixed(4)},${(1-sq).toFixed(4)})|${(tilt*d).toFixed(2)}deg|${px.toFixed(1)}px ${ground}px|${Math.max(.35,1-air/(kid*260)).toFixed(2)}`;
    if(v!==lastV){lastV=v;const z=v.split('|');
      b.style.translate=z[0];b.style.transform=z[1];b.style.rotate=z[2];sh.style.translate=z[3];sh.style.opacity=z[4]}
    requestAnimationFrame(step)};
  requestAnimationFrame(step);
  const A={
    get x(){return px},get y(){return py},get cur(){return cur},
    // ms chỉ để tương thích – ảnh mới thay ảnh cũ ngay khi đã giải mã xong (không có lúc 2 thân chồng lên nhau)
    async show(name){
      const f=AMP[name],k=kid*f.k,i=new Image(),n=++seq;i.src=f.src;i.draggable=false;
      i.style.cssText=`position:absolute;max-width:none;width:${f.w*k}px;height:${f.h*k}px;left:${-(d>0?f.ax:f.w-f.ax)*k}px;top:${-f.gy*k}px;scale:${d} 1;transform-origin:${(d>0?f.ax:f.w-f.ax)*k}px ${f.gy*k}px`;
      try{await i.decode()}catch(e){}
      if(!alive||n<shown)return;
      shown=n;air=Math.max(0,(f.gy-f.h))*f.k;
      for(const e of [...b.children])if(!e.dataset.fx){e.getAnimations().forEach(x=>x.cancel());e.remove()}
      b.appendChild(i);cur=i;swapT=performance.now();i.dataset.pose=name;
      return i},
    lean(v,ms=0,ease){if(ms<=0){tl=null;tilt=v;return}tl={a:tilt,b:v,t0:performance.now(),ms,f:easeFn(ease||'cubic-bezier(.3,.1,.3,1)')}},
    move(x1,y1,ms=200,ease){if(ms<=0){px=x1;py=y1;mv=null;return}mv={x0:px,y0:py,x1,y1,t0:performance.now(),ms,f:easeFn(ease||'cubic-bezier(.3,.1,.3,1)')}},
    squash(v){squash=v},
    shake(v){jit=v},
    glow(lv,ms=200){const cs=b.style.filter||AURA;
      b.animate([{filter:cs},{filter:lv?`drop-shadow(0 0 ${6+lv*14}px rgba(120,255,140,${Math.min(1,.45+lv*.4)})) drop-shadow(0 2px 2px rgba(16,30,20,.42)) brightness(${1+lv*.06})`:AURA}],{duration:ms,fill:'forwards',easing:'ease-out'})},
    end(ms=220){alive=false;
      if(cur&&cur.dataset.pose==='idle'){b.remove();sh.remove();return}   // đã về dáng đứng = trùng ảnh gốc -> đổi ngay
      for(const e of [b,sh])e.animate([{opacity:+getComputedStyle(e).opacity||1},{opacity:0}],{duration:ms,fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove())},
    kill(){alive=false;b.remove();sh.remove()}};
  return A}

// ---------- giàn điều khiển kẻ địch (nhấc / hạ / đẩy / lún) ----------
function amRig(C){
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
function amCtx(a,t){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,IH=ih(A),HT=ih(T),kid=IH/AMH.h,footY=gnd(A)-(AMH.h-AMH.gy)*kid,X=homeX(A,a),pt=pos(T),gT=gnd(T),made=[];
  const fr=$('#fx').getBoundingClientRect();
  const C={g,A,T,d,IH,HT,kid,footY,X,pt,gT,made,SW:fr.width,SH:fr.height};
  C.P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  C.live=()=>g===gen;
  C.add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  C.sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
  C.me=amActor({x:X,y:footY,kid,d,ground:footY});
  C.an=(e,kf,o={})=>e.animate(kf,{fill:'forwards',easing:'ease-out',...o}).finished.catch(()=>{});
  // đầu đũa / tay trước của Amanzo (ước lượng theo khung người)
  C.hand=(fx=.42,fy=.56)=>({x:X+d*IH*fx,y:footY-IH*fy});
  C.img=(n,x,y,u,o={})=>{const f=AMF[n],e=new Image();e.src=f.src;e.draggable=false;const fl=o.flip||1,ax=fl>0?f.cx:f.w-f.cx;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||11};width:${f.w*u}px;height:${f.h*u}px;left:${x-ax*u}px;top:${y-f.cy*u}px;scale:${fl} 1;transform-origin:${ax*u}px ${f.cy*u}px;`+(o.css||'');
    return C.add(e)};
  // hiện -> giữ -> tan (phóng/thu + xoay)
  C.pop=(n,x,y,u,o={})=>{const e=C.img(n,x,y,u,{z:o.z||12,flip:o.flip,css:'opacity:0;'+(o.css||'')});
    const s0=o.s0??.6,s1=o.s1??1,r0=o.r0||0,r1=o.r1||0,ms=o.ms||600,i=o.in??.22,out=o.out??.7,pk=o.pk??1,sx=o.sx??1,sy=o.sy??1,m=p=>s0+(s1-s0)*p,rr=p=>r0+(r1-r0)*p;
    const f=(s,r)=>`scale(${(s*sx).toFixed(3)},${(s*sy).toFixed(3)}) rotate(${r.toFixed(1)}deg)`;
    e.animate([{opacity:0,transform:f(s0,r0)},{opacity:pk,transform:f(m(i*1.2),rr(i)),offset:i},{opacity:pk,transform:f(m(out),rr(out)),offset:out},{opacity:0,transform:f(s1,r1)}],
      {duration:ms,delay:o.delay||0,fill:'both',easing:'linear'}).finished.then(()=>e.remove(),()=>e.remove());
    return e};
  // chuỗi 3 khung hiệu ứng nhỏ tại chỗ: khung sau hiện, khung trước tan (hiệu ứng không có người nên hoà khung được)
  C.seq=(names,x,y,u,ms,o={})=>new Promise(res=>{
    const imgs=names.map(n=>{const e=C.img(n,x,y,u*(o.sc?o.sc[names.indexOf(n)]||1:1),o);e.style.opacity=0;if(o.stick)o.stick(e);return e});
    let i=0;const run=()=>{if(!C.live()){res();return}
      const e=imgs[i];if(o.at&&o.at[i])try{o.at[i]()}catch(er){console.error(er)}
      C.an(e,[{opacity:i?.4:0},{opacity:1}],{duration:Math.min(120,ms*.5)});
      if(i>0){const p=imgs[i-1];C.an(p,[{opacity:1},{opacity:0}],{duration:ms*(o.xf??.55)}).then(()=>p.remove())}
      i++;if(i<imgs.length)setTimeout(run,ms*(HSV.until>performance.now()?1.4:1));
      else{setTimeout(()=>C.an(e,[{opacity:1},{opacity:0}],{duration:o.fade||300}).then(()=>{e.remove();res()}),ms*(o.hold||1))}};
    Promise.all(imgs.map(e=>e.decode().catch(()=>{}))).then(run)});
  // vật bay (lưỡi lá) từ (x0,y0) tới (x1,y1)
  C.fly=(n,x0,y0,x1,y1,u,ms,o={})=>new Promise(res=>{
    const e=C.img(n,0,0,u,{z:o.z||12,flip:o.flip,css:'opacity:0;left:0;top:0;'});const f=AMF[n],fl=o.flip||1,ax=fl>0?f.cx:f.w-f.cx;
    e.style.left=-ax*u+'px';e.style.top=-f.cy*u+'px';
    const t0=performance.now();let hold=0;
    const step=()=>{if(!C.live()){e.remove();res();return}
      const now=performance.now();if(now<HSV.until){hold+=16;requestAnimationFrame(step);return}
      const p=Math.min(1,(now-t0-hold)/ms),q=p*p*(.5+.5*p),x=x0+(x1-x0)*q,y=y0+(y1-y0)*q-Math.sin(p*Math.PI)*(o.arc||0);
      e.style.translate=`${x.toFixed(1)}px ${y.toFixed(1)}px`;e.style.rotate=`${((o.r0||0)+((o.r1||0)-(o.r0||0))*p).toFixed(1)}deg`;
      e.style.scale=((o.s0??.7)+((o.s1??1)-(o.s0??.7))*p).toFixed(3);e.style.opacity=Math.min(1,p*6);
      if(p<1)requestAnimationFrame(step);else{if(o.keep)res(e);else{e.remove();res()}}};
    e.decode().catch(()=>{}).then(()=>requestAnimationFrame(step))});
  C.flash=(x,y,ms=240,pk=.5,col='190,255,170')=>{const e=C.add(document.createElement('i'));
    e.style.cssText=`position:absolute;inset:0;z-index:13;pointer-events:none;background:radial-gradient(circle at ${(x/C.SW*100).toFixed(0)}% ${(y/C.SH*100).toFixed(0)}%,#fff,rgba(${col},.55) 40%,rgba(0,0,0,0) 72%);opacity:0`;
    return C.an(e,[{opacity:0},{opacity:pk,offset:.2},{opacity:0}],{duration:ms}).then(()=>e.remove())};
  // màn rừng tối (liên kích / kết liễu)
  let DIM=null;
  C.dim=(v,ms=400)=>{
    if(!DIM){DIM=document.createElement('i');DIM.className='tt-floor am-dim';
      DIM.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 60%,rgba(20,60,24,.28),rgba(2,14,8,.74));opacity:0';
      $('#cam').insertBefore(DIM,$('#c0'));made.push(DIM)}
    return C.an(DIM,[{opacity:+getComputedStyle(DIM).opacity||0},{opacity:v}],{duration:ms,easing:'ease-in-out'})};
  // lá bay khắp màn hình (không dùng ảnh: chấm lá CSS nhỏ)
  C.leaves=(n=18,ms=1400)=>{for(let i=0;i<n;i++){const e=C.add(document.createElement('i')),s=6+Math.random()*10;
    e.style.cssText=`position:absolute;left:${Math.random()*C.SW}px;top:${-20}px;width:${s}px;height:${s*.55}px;border-radius:0 100% 0 100%;background:${i%3?'#7be37a':'#c8ff9a'};box-shadow:0 0 6px #8f8;z-index:12;pointer-events:none;opacity:.9`;
    C.an(e,[{transform:'translate(0,0) rotate(0)'},{transform:`translate(${(Math.random()-.3)*C.SW*.4}px,${C.SH*(.7+Math.random()*.4)}px) rotate(${720*(Math.random()-.5)}deg)`,opacity:0}],{duration:ms*(.7+Math.random()*.6),delay:Math.random()*ms*.4,easing:'linear'}).then(()=>e.remove())}};
  C.done=()=>{made.forEach(e=>e.isConnected&&e.remove());hid(A,0)};
  return C}

function amShares(total,sh){const part=[];let left=total;for(const v of sh){const x=Math.max(0,Math.min(left,Math.round(total*v)));part.push(x);left-=x}part.push(Math.max(0,left));return part}
// hiệu ứng "dính" vào kẻ địch: địch bị nhấc / rơi thì hiệu ứng đi theo, luôn ở tâm
function amGlue(R){const glue=[];let on=true;
  const loop=()=>{if(!on)return;for(let i=glue.length-1;i>=0;i--){const g=glue[i];if(!g.e.isConnected){glue.splice(i,1);continue}
      g.e.style.translate=`${(R.x-g.x0).toFixed(1)}px ${(g.y0-R.y).toFixed(1)}px`}
    requestAnimationFrame(loop)};
  requestAnimationFrame(loop);
  return {stick:e=>{glue.push({e,x0:R.x,y0:R.y});return e},stop(){on=false}}}

// =====================================================================
//  ĐÒN THƯỜNG
// =====================================================================
let AMN=0;
async function amHit1(a,t,r){   // DIỆP NHẬN TRẢM
  const C=amCtx(a,t),{A,d,IH,HT,pt,me,P,sfx}=C,c=F(a),fl=d;
  let done=false;
  try{
    shout(a,c.sk[0],1);await me.show('idle');hid(A,1);
    await me.show('h1_01');await P(110);
    await me.show('h1_02');me.glow(.3,200);await P(100);
    sfx('charge');await me.show('h1_03');                                                    // giơ đũa lên vai
    const h=C.hand(.2,.86);C.seq(['ch1','ch2','ch3'],h.x,h.y,IH*.32/AMF.ch2.w,70,{z:12});await P(220);
    me.lean(-2,80);await me.show('h1_04');await P(70);                                        // vung chéo xuống
    sfx('whoosh');me.lean(3,60);await me.show('h1_05');
    const s=C.hand(.5,.5),tx=pt.x-d*HT*.05,ty=pt.y;
    const fly=C.fly('sl2',s.x,s.y,tx,ty,HT*1.05/AMF.sl2.w,280,{flip:fl,s0:.55,s1:1.05,r0:-10*d,r1:8*d,arc:IH*.06});
    C.pop('sl1',s.x,s.y,IH*.6/AMF.sl1.w,{ms:300,s0:.6,s1:1,flip:fl,in:.2,out:.5});
    await P(90);await me.show('h1_06');
    await fly;
    if(C.live()){sfx('boom');done=true;impact(t,r,c.c2,'-'+r.dmg,0);C.flash(pt.x,pt.y,260,.5);
      C.pop('sl4',pt.x,pt.y,HT*1.25/AMF.sl4.w,{ms:420,s0:.5,s1:1.1,r1:12,in:.15,out:.5,z:13});
      C.seq(['sl3','sl5','sl6'],pt.x,pt.y,HT*1.25/AMF.sl5.w,95,{z:12,fade:320})}
    me.lean(0,140);await P(150);
    await me.show('h1_07');me.glow(0,240);await P(140);
    await me.show('h1_08');await P(140);
    await me.show('idle');await P(100);
  }catch(e){if(e!==EVAB){console.error('Lỗi đòn thường Amanzo:',e);if(!done&&C.live())impact(t,r,c.c2,'-'+r.dmg,0)}}
  finally{hid(A,0);me.end(220);C.done()}
}
async function amHit2(a,t,r){   // GAI RỄ BÙNG PHÁT
  const C=amCtx(a,t),{A,d,IH,HT,pt,gT,me,P,sfx}=C,c=F(a);
  let done=false,rig=null;
  try{
    shout(a,c.sk[1],1);await me.show('idle');hid(A,1);
    rig=amRig(C);
    await me.show('h2_01');await P(110);                                                       // chỉ đũa về phía địch
    sfx('charge');await me.show('h2_02');me.glow(.4,200);                                       // giơ đũa lên trời
    const h=C.hand(.05,1.02);C.seq(['ch1','ch2','ch3'],h.x,h.y,IH*.36/AMF.ch2.w,70,{z:12});await P(230);
    me.squash(.05);await me.show('h2_03');sfx('stomp');shakeStage();await P(90);                // đập đũa xuống đất
    await me.show('h2_04');await P(90);
    await me.show('h2_05');sfx('rumble');                                                      // quỳ, bàn tay áp đất
    const uR=HT*1.25/AMF.rt3.w;
    C.pop('rt1',pt.x,gT+HT*.02,uR*AMF.rt3.w/AMF.rt1.w*.9,{ms:420,s0:.6,s1:1,in:.3,out:.6,z:9});
    await P(160);
    await me.show('h2_06');                                                                    // vươn người, kéo rễ lên
    done=true;
    C.seq(['rt2','rt3','rt4','rt5','rt6'],pt.x,gT+HT*.03,uR,90,{z:9,fade:360,hold:1.6,
      at:[()=>{sfx('boom');impact(t,r,c.c2,'-'+r.dmg,0);C.flash(pt.x,gT-HT*.4,260,.5);rig.tween('y',HT*.45,240,'cubic-bezier(.1,.7,.3,1)');rig.tween('rot',-8*(t?-1:1),240)},
          null,()=>{C.pop('hit2',pt.x,pt.y-HT*.25,HT*1.1/AMF.hit2.w,{ms:380,s0:.4,s1:1.1,z:13})}]});
    await P(110);
    await me.show('h2_07');await P(260);                                                       // giơ bàn tay: rễ vỡ vụn
    rig.tween('y',0,330,'cubic-bezier(.55,0,1,.6)');rig.tween('rot',0,330);
    await P(330);shakeStage();C.pop('hit3',pt.x,gT-HT*.15,HT*1.1/AMF.hit3.w,{ms:520,s0:.6,s1:1.2,pk:.8,z:10});
    me.glow(0,240);await me.show('h2_08');await P(160);
    await me.show('idle');await P(100);
  }catch(e){if(e!==EVAB){console.error('Lỗi đòn thường Amanzo:',e);if(!done&&C.live())impact(t,r,c.c2,'-'+r.dmg,0)}}
  finally{if(rig)rig.stop();hid(A,0);me.end(220);C.done()}
}

// =====================================================================
//  LIÊN KÍCH – RỪNG THIÊNG TRÓI BUỘC (32 tư thế)
//   1 tụ lực c01-c03 | 2 dây leo trói c04 | 3 lốc lá-hoa c05-c06 | 4 cột dây leo nhấc địch c07-c12
//   5 nhảy chém lá trên không c13-c18 | 6 dập xuống + tường rễ c19 | 7 rễ gai h2_04-h2_07
//   8 sen nở c20-c21 f16 f17 | 9 NỔ LỤC QUANG c22 c23 h1_04 h1_05 | về thế h1_07 h1_08 c24
// =====================================================================
async function amCombo(a,t,r){
  const C=amCtx(a,t),{A,d,IH,HT,pt,gT,me,P,sfx,SW,SH}=C,c=F(a),fl=d;
  const part=amShares(r.dmg,[.05,.06,.06,.05,.05,.05,.08,.08,.08]);
  let finalDone=false,hi=0;
  const hit=(big)=>{if(hi>=part.length)hi=part.length-2;const fin=hi===part.length-1;if(fin)finalDone=true;impact(t,r,c.c2,'-'+part[hi++],fin?1:0);if(big)shakeStage()};
  const rig=amRig(C),R=rig.R,G=amGlue(R),ex=()=>pt.x+R.x,ey=()=>pt.y-R.y;
  const at=(n,u,o)=>G.stick(C.pop(n,ex(),ey(),u,o));
  const uW=(n,w)=>w/AMF[n].w,uH=(n,h)=>h/AMF[n].h;
  const big=Math.min(SW*.62,SH*1.05);                              // cỡ hiệu ứng lớn (gần kín sân)
  try{
    shout(a,c.ult,1);try{bigText('❀ RỪNG THIÊNG TRÓI BUỘC ❀','#c8ffb0',1500)}catch(e){}
    await me.show('idle');hid(A,1);
    // 1. tụ lực
    await me.show('c01');me.glow(.3,260);await P(150);
    sfx('charge');await me.show('c02');C.dim(.55,500);await P(120);
    await me.show('c03');const h=C.hand(.55,.66);
    await C.seq(['ch1','ch2','ch3'],h.x,h.y,IH*.42/AMF.ch2.w,90,{z:12,fade:160});
    // 2. dây leo trói địch
    sfx('whoosh');me.lean(3,80);await me.show('c04');me.glow(.6,240);
    C.seq(['cs11','cs12','cs13'],ex(),ey(),uW('cs12',HT*1.35),110,{z:12,hold:3.2,fade:420,stick:G.stick,
      at:[null,()=>{sfx('stomp');hit(0);R.jit=4}]});
    await P(360);R.jit=0;me.lean(0,120);
    // 3. lốc lá – hoa quanh địch (hiệu ứng lớn)
    await me.show('c05');await P(130);
    sfx('charge');await me.show('c06');C.leaves(16,1600);
    at('cb1',uW('cb1',big*.95),{ms:1500,s0:.3,s1:1.08,r0:-40,r1:30,in:.18,out:.72,pk:.95,z:11});
    await P(380);sfx('boom');hit(0);C.flash(ex(),ey(),260,.45);await P(480);
    // 4. đập đất -> cột dây leo trồi lên nhấc địch
    await me.show('c07');me.glow(.8,200);await P(120);
    me.squash(.06);await me.show('c08');sfx('stomp');shakeStage();await P(90);
    await me.show('c09');sfx('rumble');
    C.seq(['cv1','cv2','cv3'],pt.x,gT+HT*.03,uH('cv3',HT*2.35),120,{z:9,hold:4.2,fade:420,sc:[.72,.9,1],
      at:[null,()=>{rig.tween('y',HT*.75,520,'cubic-bezier(.2,.8,.3,1)');rig.tween('rot',-6*(t?-1:1),520)},()=>{hit(1)}]});
    await P(300);
    await me.show('c10');await P(140);
    await me.show('c11');await P(140);
    me.lean(-2,80);await me.show('c12');R.jit=3;await P(200);R.jit=0;me.lean(0,100);
    // 5. nhảy lên, chém lá trên không (3 lưỡi lá)
    me.squash(.05);await me.show('c13');await P(100);
    await me.show('c14');await P(90);
    await me.show('c15');sfx('whoosh');await P(90);
    const slash=async(pose,rr)=>{await me.show(pose);sfx('whoosh');const s=C.hand(.5,.75);
      await C.fly('sl2',s.x,s.y,ex(),ey(),uW('sl2',HT*1.05),200,{flip:fl,s0:.6,s1:1.05,r0:rr*d,r1:rr*d});
      if(!C.live())return;sfx('boom');hit(0);C.flash(ex(),ey(),180,.35);
      at('hit'+(1+(rr>0)),uW('hit2',HT*1.05),{ms:340,s0:.4,s1:1.1,z:13});at('sl4',uW('sl4',HT*1.15),{ms:320,s0:.5,s1:1.1,r1:rr,z:13})};
    await slash('c16',-25);await slash('c17',20);await slash('c18',-5);
    // 6. đáp đất: địch bị dập xuống, tường rễ bùng lên
    rig.tween('rot',0,240);await rig.tween('y',0,240,'cubic-bezier(.55,0,1,.55)');
    me.squash(.08);await me.show('c19');sfx('stomp');shakeStage();hit(1);C.flash(ex(),gT,260,.5);
    C.pop('cb2',pt.x,gT+HT*.04,uW('cb2',big*1.05),{ms:1300,s0:.35,s1:1.05,sy:1,in:.15,out:.7,z:9,css:'transform-origin:50% 95%'});
    R.jit=6;await P(260);R.jit=0;
    // 7. rễ gai
    await me.show('h2_04');await P(110);
    await me.show('h2_05');sfx('rumble');await P(100);
    await me.show('h2_06');
    C.seq(['rt1','rt2','rt3','rt4','rt5','rt6'],pt.x,gT+HT*.03,uH('rt3',HT*1.55),85,{z:10,fade:300,hold:1.4,
      at:[null,null,()=>{sfx('boom');hit(0);rig.tween('y',HT*.35,200);R.jit=5},null,()=>{R.jit=0;rig.tween('y',0,260,'cubic-bezier(.55,0,1,.6)')}]});
    await P(200);await me.show('h2_07');await P(320);
    // 8. sen nở trên người địch
    await me.show('c20');me.glow(1,300);await P(140);
    await me.show('c21');sfx('charge');
    C.seq(['cs21','cs22','cs23'],ex(),ey()-HT*.05,uW('cs23',HT*1.3),140,{z:12,hold:2.4,fade:360,stick:G.stick,at:[null,null,()=>{hit(0);C.flash(ex(),ey(),300,.5,'255,240,200')}]});
    await P(200);
    await me.show('f16');await P(150);
    await me.show('f17');await P(170);
    // 9. NỔ LỤC QUANG (hiệu ứng lớn nhất)
    C.dim(.9,380);await me.show('c22');sfx('charge');me.shake(1.2);await P(260);me.shake(0);
    me.lean(3,70);await me.show('c23');await P(80);
    sfx('boom');C.flash(ex(),ey(),620,.95,'200,255,190');shakeStage();
    at('cb3',uW('cb3',big*1.15),{ms:1100,s0:.25,s1:1.2,in:.18,out:.55,z:13});
    at('hit2',uW('hit2',HT*2),{ms:700,s0:.3,s1:1.4,in:.2,out:.5,z:13});
    C.leaves(26,1500);hit(1);
    await me.show('h1_04');await P(120);
    await me.show('h1_05');await P(260);
    me.lean(0,160);C.dim(0,700);me.glow(0,400);
    await me.show('h1_07');await P(160);
    await me.show('h1_08');await P(150);
    await me.show('c24');await P(170);
    await me.show('idle');await P(120);
    hid(A,0);
  }catch(e){
    if(e!==EVAB){console.error('Lỗi liên kích Amanzo:',e);if(!finalDone&&C.live())impact(t,r,c.c2,'-'+r.dmg,1)}
  }
  finally{G.stop();rig.stop();hid(A,0);me.end(220);C.done()}
}

function amPlay(a,t,r,kind){
  if(kind==='fin')return typeof amFin==='function'?amFin(a,t,r):amCombo(a,t,r);
  if(kind==='combo')return amCombo(a,t,r);
  return (AMN++%2?amHit2:amHit1)(a,t,r)}
