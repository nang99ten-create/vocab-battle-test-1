/* =====================================================================
 *  NYXARIA – bộ dụng cụ dùng chung cho Liên Kích và Kết Liễu (nxKit)
 *  Nguyên tắc: chỉ dùng ảnh do tác giả vẽ (sprites/nyxaria), KHÔNG vẽ canvas / xích tự chế.
 *   - Kẻ địch: giàn JS điều khiển translate / rotate / scale RIÊNG của #cN (impact() dùng transform nên không đụng nhau).
 *   - "Trói": ảnh xích/vòng gai của tác giả gắn làm CON của #cN -> tự theo kẻ địch khi nâng, xoay, ép phẳng.
 *   - Lồng gai: HAI LỚP – lớp sau nằm dưới kẻ địch, lớp trước đè lên nhưng khoét mờ ở giữa (thấy kẻ địch ở TÂM lồng, sau song gai).
 *   - Nền sân được hạ sáng (lớp tối nằm dưới nhân vật) để ánh tím của ảnh hiệu ứng nổi bật, sắc nét.
 * ===================================================================== */
function nxKit(a,t){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,IH=ih(A),HT=ih(T),kid=IH/NX.h,footY=gnd(A)-(NX.h-NX.gy)*kid,X=homeX(A,a),pt=pos(T),gT=gnd(T),
    fxr=$('#fx').getBoundingClientRect(),SW=fxr.width,SH=fxr.height,made=[],cbs=[];
  const K={g,A,T,a,t,d,IH,HT,kid,footY,X,pt,gT,SW,SH,made};
  K.P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  K.live=()=>g===gen;
  K.add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  K.sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
  K.later=(ms,fn)=>setTimeout(()=>{if(g===gen)try{fn()}catch(e){console.error(e)}},ms);
  K.me=nxActor({x:X,y:footY,kid,d,ground:footY});
  K.savedZ=T.style.zIndex;
  // ---------------- giàn kẻ địch
  const R=K.R={x:0,y:0,rot:0,sy:1,spinK:0,spin:0,spinW:0,hover:0,t:0},tw=[];
  K.tween=(k,to,ms,ease='cubic-bezier(.2,.7,.3,1)')=>{const i=tw.findIndex(q=>q.k===k);if(i>=0)tw.splice(i,1);
    tw.push({k,a:R[k],b:to,t0:performance.now(),ms:Math.max(1,ms),f:easeFn(ease)})};
  K.frame=fn=>cbs.push(fn);
  let rafOn=true,lastT=performance.now(),ghostOn=false,ghostAt=0;
  const IM=T.querySelector('.in img'),ib=IM.getBoundingClientRect(),tb=T.getBoundingClientRect(),
    IMG={l:ib.left-tb.left,t:ib.top-tb.top,w:ib.width,h:ib.height};
  K.ghost=(on)=>{ghostOn=on};
  const ghostOne=(op=.34,ms=300)=>{const b=IM.getBoundingClientRect();
    const e=K.add(new Image());e.src=IM.src;e.draggable=false;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:9;left:${b.left-fxr.left}px;top:${b.top-fxr.top}px;width:${b.width}px;height:${b.height}px;opacity:${op};filter:brightness(1.35) saturate(1.5) drop-shadow(0 0 8px #b86bff)`+(t===1&&!T.classList.contains('dummy')?';scale:-1 1':'');
    e.animate([{opacity:op},{opacity:0}],{duration:ms,easing:'ease-out'}).finished.then(()=>e.remove(),()=>e.remove())};
  const loop=now=>{
    if(!rafOn||!T.isConnected)return;
    const dt=Math.min(40,now-lastT);lastT=now;
    if(now<HSV.until){for(const q of tw)q.t0+=dt;requestAnimationFrame(loop);return}
    R.t+=dt;
    for(let i=tw.length-1;i>=0;i--){const q=tw[i],p=Math.min(1,(now-q.t0)/q.ms);R[q.k]=q.a+(q.b-q.a)*q.f(p);if(p>=1)tw.splice(i,1)}
    R.spin+=R.spinW*dt/1000;
    const fl=R.hover?Math.sin(R.t/330)*HT*.012*R.hover:0,sx=1+(Math.max(.3,Math.abs(Math.cos(R.spin)))-1)*R.spinK,
      tx=R.x,ty=-(R.y+fl)+HT*(1-R.sy)/2;
    T.style.translate=`${tx.toFixed(1)}px ${ty.toFixed(1)}px`;T.style.rotate=`${R.rot.toFixed(2)}deg`;T.style.scale=`${sx.toFixed(3)} ${R.sy.toFixed(3)}`;
    if(ghostOn&&now-ghostAt>50){ghostAt=now;ghostOne()}
    for(const f of cbs)f(now,tx,ty);
    requestAnimationFrame(loop)};
  requestAnimationFrame(loop);
  // tâm kẻ địch hiện tại (đã nâng/ép) trong toạ độ #fx
  K.ex=()=>pt.x+R.x;K.ey=()=>pt.y-R.y+HT*(1-R.sy)/2;
  // ---------------- ảnh hiệu ứng
  K.an=(e,kf,o={})=>e.animate(kf,{fill:'forwards',easing:'ease-out',...o}).finished.catch(()=>{});
  // đặt ảnh: (px,py) = điểm neo trên sân; o.h = chiều cao hiển thị (px); o.anchor 'c' (tâm khối sáng) | 'b' (giữa-đáy) | {ax,ay}
  K.fx=(n,px,py,o={})=>{const f=NXF[n],e=new Image();e.src=f.src;e.draggable=false;
    const u=o.h/f.h,ax=o.ax!==undefined?o.ax:(o.anchor==='b'?f.w/2:f.cx),ay=o.ay!==undefined?o.ay:(o.anchor==='b'?f.h:f.cy),fl=o.flip===undefined?d:o.flip;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||11};width:${f.w*u}px;height:${f.h*u}px;left:${px-ax*u}px;top:${py-ay*u}px;opacity:0;transform-origin:${ax*u}px ${ay*u}px;scale:${fl} 1;`+
      (o.blend?`mix-blend-mode:${o.blend};`:'')+(o.glow===0?'':`filter:drop-shadow(0 0 ${o.glow||9}px rgba(168,85,247,.85));`)+(o.css||'');
    e._u=u;e._f=f;return K.add(e)};
  // hiện -> giữ -> tan (một lần); trả về lời hứa
  K.pulse=(e,ms,pk=1,s0=.85,s1=1.08,delay=0,hold=.4)=>K.an(e,[{opacity:0,transform:`scale(${s0})`},{opacity:pk,transform:`scale(${(s0*.4+s1*.6).toFixed(3)})`,offset:hold},{opacity:pk*.7,transform:`scale(${s1})`,offset:.72},{opacity:0,transform:`scale(${s1*1.03})`}],{duration:ms,delay,fill:'both'}).then(()=>e.remove());
  K.flash=(ms=260,col='rgba(205,150,255,.5)',pk=.5)=>{const e=K.add(document.createElement('i'));
    e.style.cssText=`position:absolute;inset:0;z-index:13;pointer-events:none;background:radial-gradient(circle at ${(K.ex()/SW*100).toFixed(0)}% ${(K.ey()/SH*100).toFixed(0)}%,#fff,${col} 42%,rgba(0,0,0,0) 72%);opacity:0`;
    return K.an(e,[{opacity:0},{opacity:pk,offset:.2},{opacity:0}],{duration:ms}).then(()=>e.remove())};
  // ---------------- hạ sáng sân (lớp tối dưới nhân vật)
  let DIM=null;
  K.dim=(v,ms=400)=>{
    if(!DIM){DIM=document.createElement('i');DIM.className='tt-floor nx-dim';DIM.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 60%,rgba(34,8,64,.42),rgba(4,0,12,.72));opacity:0';$('#cam').insertBefore(DIM,$('#c0'));made.push(DIM)}
    return K.an(DIM,[{opacity:+getComputedStyle(DIM).opacity||0},{opacity:v}],{duration:ms,easing:'ease-in-out'})};
  // ---------------- trói: ảnh của tác giả gắn vào #cN (con của #cN -> theo mọi chuyển động của kẻ địch)
  // o: cx,cy = vị trí tâm theo tỉ lệ trong ảnh kẻ địch; h = chiều cao theo tỉ lệ cao kẻ địch; op = độ sáng; delay
  K.bind=(n,o={})=>{const f=NXF[n],h=HT*(o.h||.6),w=h*f.w/f.h,e=new Image();e.src=f.src;e.draggable=false;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:3;width:${w}px;height:${h}px;left:${IMG.l+IMG.w*(o.cx??.5)-w/2}px;top:${IMG.t+IMG.h*(o.cy??.5)-h/2}px;opacity:0;filter:drop-shadow(0 0 5px rgba(190,110,255,.85))`+(o.flip?';scale:-1 1':'');
    T.appendChild(e);made.push(e);
    const op=o.op??.9;
    e.animate([{opacity:0,transform:'scale(.7)'},{opacity:op,transform:'scale(1.06)',offset:.45},{opacity:op*.85,transform:'scale(1)'}],{duration:o.ms||340,delay:o.delay||0,fill:'forwards',easing:'ease-out'}).finished.then(()=>{
      if(e.isConnected&&o.breathe!==0)e.animate([{transform:'scale(1)',opacity:op*.85},{transform:'scale(1.05)',opacity:op},{transform:'scale(1)',opacity:op*.85}],{duration:900+Math.random()*300,iterations:Infinity,easing:'ease-in-out'})},()=>{});
    return e};
  K.unbind=(els,ms=240)=>els.forEach(e=>{e.getAnimations().forEach(x=>x.cancel());e.animate([{opacity:+getComputedStyle(e).opacity||.8},{opacity:0}],{duration:ms,fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove())});
  // ---------------- lồng gai HAI LỚP quanh kẻ địch
  // n = tên ảnh; (cx,base) = giữa-đáy lồng trên sân; h = chiều cao; hole = độ mờ lớp trước ở giữa (0 = trong suốt hẳn)
  K.cage=(n,cx_,base,h,o={})=>{
    const mk=z=>K.fx(n,cx_,base,{h,anchor:'b',flip:1,z,glow:o.glow});
    const back=mk(9),front=mk(11),f=NXF[n],w=f.w*h/f.h,hole=o.hole??.2;
    front.style.webkitMaskImage=front.style.maskImage=`radial-gradient(ellipse ${w*.36}px ${h*.45}px at 50% 50%,rgba(0,0,0,${hole}) 60%,#000 100%)`;
    return {els:[back,front],set(op,ms=200,from){return Promise.all([back,front].map(e=>K.an(e,[{opacity:from!==undefined?from:(+getComputedStyle(e).opacity||0)},{opacity:op}],{duration:ms})))},
      anim(kf,o2){return Promise.all([back,front].map(e=>K.an(e,kf,o2)))},remove(){back.remove();front.remove()}}};
  K.done=()=>{rafOn=false;for(const k of ['translate','rotate','scale'])T.style[k]='';
    made.forEach(e=>e.isConnected&&e.remove());T.style.zIndex=K.savedZ;document.body.classList.remove('ult');hid(A,0)};
  return K;
}
