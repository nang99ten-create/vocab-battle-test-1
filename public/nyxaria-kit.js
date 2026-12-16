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
  K.frame=fn=>{cbs.push(fn);return()=>{const i=cbs.indexOf(fn);if(i>=0)cbs.splice(i,1)}};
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
  // tâm THÂN kẻ địch (hộp bao phần không trong suốt của ảnh) – ảnh có thể có khoảng trống nên tâm ảnh != tâm thân
  let BODY={fx:.5,fy:.5,w:.6,h:.9};
  try{
    let fl=false;for(let el=IM;el&&el!==T.parentElement;el=el.parentElement){const cs=getComputedStyle(el);
      if(cs.transform&&cs.transform!=='none'&&new DOMMatrix(cs.transform).a<0)fl=!fl;if(cs.scale&&cs.scale!=='none'&&parseFloat(cs.scale)<0)fl=!fl}
    const S=96,cv=document.createElement('canvas');cv.width=cv.height=S;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(IM,0,0,S,S);
    const dt=cx.getImageData(0,0,S,S).data;let x0=S,x1=-1,y0=S,y1=-1;
    for(let j=0;j<S;j++)for(let i=0;i<S;i++)if(dt[(j*S+i)*4+3]>110){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}
    if(x1>x0+8&&y1>y0+8){let fx=(x0+x1+1)/2/S;if(fl)fx=1-fx;BODY={fx,fy:(y0+y1+1)/2/S,w:(x1-x0+1)/S,h:(y1-y0+1)/S}}
  }catch(e){}
  K.BODY=BODY;K.off={x:(BODY.fx-.5)*IMG.w,y:(BODY.fy-.5)*IMG.h};
  K.ex=()=>pt.x+R.x+K.off.x;K.ey=()=>pt.y-R.y+HT*(1-R.sy)/2+K.off.y*R.sy;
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

  // =====================================================================================================
  //  BỘ HIỆU ỨNG DÂY LEO / NỨT ĐẤT / CẦU GAI (ảnh độ phân giải cao của tác giả, build bằng tools/build_nyxaria_fx2.py)
  //  Nguyên tắc: GIỮ NGUYÊN tỉ lệ ảnh (không kéo giãn một chiều); quá dài thì CẮT dần đầu xa; ảnh dựng ở kích thước ≈ ảnh gốc (không phóng to nhiều).
  // =====================================================================================================
  // ---- dây leo: vòng phép ở tay Nyxaria -> dây gai quấn xích -> mục tiêu.  n: 'vn' (mũi tự do) | 'vk' (nút thắt) | 'vp'/'vq' (dây + cầu quấn + nứt đất ở cuối: dựng vừa khít khoảng cách)
  K.vine=(n,o={})=>{
    const f=NXF[n],span=f.tip-f.rx,fit=n==='vp'||n==='vq',u0=o.u0||IH*.74/330,
      hand=o.hand||(()=>({x:K.me.x+d*IH*.3,y:footY-IH*.47})),tgt=o.tgt||(()=>({x:K.ex()-d*HT*.04,y:K.ey()}));
    const e=new Image();e.src=f.src;e.draggable=false;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;opacity:0;z-index:${o.z||11};filter:brightness(1.7) contrast(1.12) saturate(1.25) drop-shadow(0 0 1.5px rgba(238,205,255,.95)) drop-shadow(0 0 9px rgba(160,80,240,.8))`;
    K.add(e);
    const S={reach:0,op:0},tws=[];let acc=0,lastN=performance.now();
    const to=(k,v,ms,ease='cubic-bezier(.2,.8,.3,1)')=>new Promise(res=>{const i=tws.findIndex(q=>q.k===k);if(i>=0)tws.splice(i,1);tws.push({k,a:S[k],b:v,t0:acc,ms:Math.max(1,ms),f:easeFn(ease),res})});
    const off=K.frame(now=>{
      acc+=Math.min(40,now-lastN);lastN=now;
      for(let i=tws.length-1;i>=0;i--){const q=tws[i],p=Math.min(1,(acc-q.t0)/q.ms);S[q.k]=q.a+(q.b-q.a)*q.f(p);if(p>=1){tws.splice(i,1);q.res()}}
      if(S.op<=.001||!e.isConnected){e.style.opacity=0;return}
      const h=hand(),g=tgt(),dx=g.x-h.x,dy=g.y-h.y,L=Math.max(40,Math.hypot(dx,dy)),u=fit?L/span:Math.max(u0,L/span),
        rxu=f.rx*u,Lm=(fit&&S.reach>=.999)?f.w*u:rxu+L*S.reach,fd=Math.min(90,L*.3),neg=dx<0;
      e.style.opacity=S.op.toFixed(3);e.style.width=f.w*u+'px';e.style.height=f.h*u+'px';
      e.style.left=(h.x-rxu)+'px';e.style.top=(h.y-f.ry*u)+'px';e.style.transformOrigin=`${rxu}px ${f.ry*u}px`;
      e.style.scale=neg?'-1 1':'1 1';e.style.rotate=(neg?Math.atan2(-dy,-dx):Math.atan2(dy,dx))+'rad';
      const m=`linear-gradient(to right,#000 ${Math.max(0,Lm-fd)}px,transparent ${Lm}px)`;e.style.maskImage=e.style.webkitMaskImage=m});
    return {S,to,el:e,shoot(ms=240){S.op=1;S.reach=0;return to('reach',1,ms,'cubic-bezier(.15,.85,.3,1)')},fade(ms=300){return to('op',0,ms,'ease-in')},
      remove(){off();e.remove()}}};
  // ---- vết nứt đất có gai (ck1 -> ck2 -> ck3 lan dần): cụm gai ở (x,y) = chân, nứt lan theo hướng dir tới len px (cắt đầu xa cho vừa)
  K.cracks=(x,y,dir,len,o={})=>{
    const f3=NXF.ck3,u=(o.h||IH*.58)/f3.h,els=[],ax=30,ay=f3.base;
    const lm=ax*u+len,m=`linear-gradient(to right,#000 ${Math.max(0,lm-80)}px,transparent ${lm}px)`;
    for(const [n,dl,ms] of [['ck1',0,170],['ck2',130,250],['ck3',320,420]]){
      const e=K.fx(n,x,y,{h:f3.h*u,ax,ay,flip:dir,z:o.z||7,glow:0});e.style.maskImage=e.style.webkitMaskImage=m;
      e.style.filter='drop-shadow(0 0 3px rgba(190,100,255,.9)) brightness(1.18) saturate(1.15)';els.push(e);
      K.an(e,[{opacity:1,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0 0 0 0)'}],{duration:ms,delay:(o.delay||0)+dl,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});
      if(n!=='ck3')K.an(e,[{opacity:1},{opacity:0}],{duration:160,delay:(o.delay||0)+dl+ms,fill:'forwards'})}
    return {els,fade(ms=400){els.forEach(e=>K.an(e,[{opacity:+getComputedStyle(e).opacity||0},{opacity:0}],{duration:ms}))}}};
  // ---- cầu / cuộn dây gai quanh một tâm: HAI LỚP (sau dưới kẻ địch, trước đè lên nhưng khoét mờ ở giữa -> kẻ địch ở TÂM)
  const BALLD={sp:285,sq:310,sr:250};
  K.ballGeom=(n,dia)=>{const f=NXF[n],k=n.slice(0,2),u=dia/BALLD[k],bx=k==='sr'?f.bx:f.w/2,by=k==='sr'?f.by:f.h/2;return {f,u,bx,by,dy:k==='sr'?(f.gy-f.by)*u:0}};
  // tâm (cx,cy) trên sân; dia = đường kính hiển thị; o.parent = phần tử cha (mặc định #fx)
  K.orb=(n,cx_,cy_,dia,o={})=>{
    const G=K.ballGeom(n,dia),{f,u}=G,hole=o.hole??.14,mk=z=>K.fx(n,cx_,cy_,{h:f.h*u,ax:G.bx,ay:G.by,flip:1,z,glow:0});
    const back=mk(9),front=mk(11),rr=dia*.34;
    front.style.webkitMaskImage=front.style.maskImage=`radial-gradient(ellipse ${rr}px ${rr*1.05}px at ${G.bx*u}px ${G.by*u}px,rgba(0,0,0,${hole}) 60%,#000 100%)`;
    for(const e of [back,front])e.style.filter='drop-shadow(0 0 5px rgba(170,90,250,.8))';
    return {els:[back,front],G,set(op,ms=200,from){return Promise.all([back,front].map(e=>K.an(e,[{opacity:from!==undefined?from:(+getComputedStyle(e).opacity||0)},{opacity:op}],{duration:ms})))},
      anim(kf,o2){return Promise.all([back,front].map(e=>K.an(e,kf,o2)))},remove(){back.remove();front.remove()}}};
  // ---- cuộn dây quấn kẻ địch (con của #cN -> theo mọi chuyển động nhấc / xoay): cầu gai hai lớp quanh người
  K.wrap=(n,o={})=>{
    const G=K.ballGeom(n,HT*(o.k||1.3)),{f,u}=G,w=f.w*u,h=f.h*u,cx_=IMG.l+IMG.w*BODY.fx,cy_=IMG.t+IMG.h*BODY.fy,hole=o.hole??0;
    const mk=z=>{const e=new Image();e.src=f.src;e.draggable=false;
      e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${z};width:${w}px;height:${h}px;left:${cx_-G.bx*u}px;top:${cy_-G.by*u}px;opacity:0;transform-origin:${G.bx*u}px ${G.by*u}px;filter:drop-shadow(0 0 5px rgba(170,90,250,.85))`;
      T.appendChild(e);made.push(e);return e};
    const back=mk(-1),front=mk(3),rr=HT*(o.k||1.3)*.3;
    front.style.webkitMaskImage=front.style.maskImage=`radial-gradient(ellipse ${rr}px ${rr*1.8}px at ${G.bx*u}px ${G.by*u}px,rgba(0,0,0,${hole}) 62%,#000 100%)`;
    const op=o.op??.88,els=[back,front];
    for(const e of els)e.animate([{opacity:0,transform:'scale(.55) rotate(-30deg)'},{opacity:op,transform:'scale(1.06) rotate(6deg)',offset:.55},{opacity:op,transform:'scale(1) rotate(0deg)'}],{duration:o.ms||380,delay:o.delay||0,fill:'forwards',easing:'cubic-bezier(.2,.8,.3,1)'});
    return els};
  // ---- DÂY GAI quấn thân kẻ địch (vẽ canvas: nhiều sợi xoắn ốc có gai nhọn, mọc dần từ chân lên đầu rồi siết chặt, có hào quang tím).
  //      Hai lớp (sau dưới kẻ địch / trước đè lên) -> thấy sợi vòng qua lưng và qua ngực.  Con của #cN -> theo mọi chuyển động.
  K.thorn=(o={})=>{
    const N=o.vines||4,turns=o.turns||2.3,gms=o.ms||620,NT=o.thorns||24,t0=performance.now(),dpr=Math.min(2,window.devicePixelRatio||1);
    const bw=IMG.w*BODY.w,bh=IMG.h*BODY.h,cx0=IMG.l+IMG.w*BODY.fx,cy0=IMG.t+IMG.h*BODY.fy,Rb=Math.max(bw*.52,bh*.22)+HT*.06,Lh=bh*1.16,
      CW=Math.ceil(2*(Rb*1.6+HT*.16)),CH=Math.ceil(Lh+HT*.34),mk=z=>{const c=document.createElement('canvas');c.width=Math.round(CW*dpr);c.height=Math.round(CH*dpr);
        c.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${z};width:${CW}px;height:${CH}px;left:${cx0-CW/2}px;top:${cy0-CH/2}px;filter:drop-shadow(0 0 7px rgba(176,92,255,.9)) drop-shadow(0 0 2px rgba(240,200,255,.7))`;
        T.appendChild(c);made.push(c);return c};
    const back=mk(-1),front=mk(3),bx=back.getContext('2d'),fx_=front.getContext('2d'),hash=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
    let dead=false,hitAt=-1e9;const op=o.op??.97;back.style.opacity=front.style.opacity=op;
    const ease=p=>1-Math.pow(1-p,3);
    const draw=now=>{
      if(!back.isConnected){dead=true;return}
      const el=now-t0,g=ease(Math.min(1,el/gms)),tg=ease(Math.min(1,el/(gms*1.7))),tm=el/1000,
        crush=Math.exp(-(now-hitAt)/170),mult=1+.42*(1-tg)-.13*crush+.025*Math.sin(tm*5);
      for(const [c,x_] of [[back,bx],[front,fx_]]){x_.setTransform(dpr,0,0,dpr,0,0);x_.clearRect(0,0,CW,CH)}
      // hào quang tím sau lưng
      {const gr=bx.createRadialGradient(CW/2,CH/2,Rb*.2,CW/2,CH/2,Rb*1.9);gr.addColorStop(0,`rgba(170,70,255,${.30*g})`);gr.addColorStop(1,'rgba(170,70,255,0)');bx.fillStyle=gr;bx.fillRect(0,0,CW,CH)}
      const wv=HT*(o.w||.042),spin=tm*1.25,STEP=100;
      for(let i=0;i<N;i++){
        const ph0=i*Math.PI*2/N+hash(i,3)*.5,pts=[];
        const at=s=>{const sh=Math.sin(Math.PI*(.06+.88*s)),R_=Rb*mult*(.72+.34*sh)*(1+.035*Math.sin(s*10+tm*3+i)),ph=ph0+turns*Math.PI*2*s-spin*(i%2?1:.8),y=CH/2+(s-.5)*Lh;
          return {x:CW/2+R_*Math.sin(ph)+Math.sin(s*43+i*2)*wv*.28,y:y+Math.cos(s*37+i)*wv*.25,dp:Math.cos(ph),sn:Math.sin(ph),ph}};
        const m=Math.max(2,Math.floor(STEP*g));for(let k=0;k<=m;k++)pts.push(at(k/STEP));
        // thân sợi: gom các đoạn liên tiếp cùng lớp (trước / sau) thành MỘT nét liền -> không bị "hạt xích"
        const flush=(cv,run,front)=>{if(run.length<2)return;const w=wv*(front?1.12:.82);cv.lineCap='round';cv.lineJoin='round';
          cv.beginPath();cv.moveTo(run[0].x,run[0].y);for(let k=1;k<run.length;k++)cv.lineTo(run[k].x,run[k].y);
          cv.strokeStyle='#0d0218';cv.lineWidth=w*1.5;cv.stroke();
          cv.strokeStyle=front?'#6a2bc4':'#33105f';cv.lineWidth=w;cv.stroke();
          if(front){cv.strokeStyle='rgba(168,100,236,.9)';cv.lineWidth=w*.55;cv.stroke();
            cv.beginPath();cv.moveTo(run[0].x-w*.16,run[0].y-w*.18);for(let k=1;k<run.length;k++)cv.lineTo(run[k].x-w*.16,run[k].y-w*.18);cv.strokeStyle='rgba(238,205,255,.8)';cv.lineWidth=w*.2;cv.stroke()}};
        {let run=[],fr=null;for(let k=0;k<pts.length;k++){const q=pts[k],f=q.dp>=0;if(fr!==null&&f!==fr){run.push(q);flush(fr?fx_:bx,run,fr);run=[q]}else run.push(q);fr=f}
         if(fr!==null)flush(fr?fx_:bx,run,fr)}
        // gai nhọn
        const nt=Math.floor(NT*g);
        for(let j=0;j<nt;j++){const s=(j+.5+hash(i,j)*.3)/NT,p=at(Math.min(s,g)),dp=p.dp,cv=dp>=0?fx_:bx,
            len=HT*(o.tl||.15)*(.55+.9*hash(j,i+7))*(1+.5*Math.max(0,dp))*(1+.25*crush),ox=p.sn,ang=Math.atan2(-.9+1.25*hash(i,j+5)+(j%2?.35:-.2),ox*.95+(ox>=0?.2:-.2)*(.4+hash(j,i)));
          const fs=.5+.5*Math.abs(ox),L=len*(dp>=0?(.55+.45*fs):.75),tx=p.x+Math.cos(ang)*L,ty=p.y+Math.sin(ang)*L,bwid=wv*(.5+.22*Math.max(0,dp)),nx=-Math.sin(ang),ny=Math.cos(ang);
          const gr=cv.createLinearGradient(p.x,p.y,tx,ty);gr.addColorStop(0,'#1b0630');gr.addColorStop(.5,dp>=0?'#7a2fd0':'#3c1275');gr.addColorStop(1,dp>=0?'#f6e2ff':'#a478dc');
          const bias=(hash(i+9,j)-.5)*L*.55,mxp=p.x+Math.cos(ang)*L*.5+nx*bias,myp=p.y+Math.sin(ang)*L*.5+ny*bias;     // gai cong nhẹ (móc)
          cv.fillStyle=gr;cv.beginPath();cv.moveTo(p.x+nx*bwid,p.y+ny*bwid);cv.quadraticCurveTo(mxp+nx*bwid*.45,myp+ny*bwid*.45,tx,ty);cv.quadraticCurveTo(mxp-nx*bwid*.45,myp-ny*bwid*.45,p.x-nx*bwid,p.y-ny*bwid);cv.closePath();cv.fill();
          cv.strokeStyle=dp>=0?'rgba(222,176,255,.9)':'rgba(120,70,190,.6)';cv.lineWidth=1.1;cv.stroke()}
      }};
    const rm=K.frame(now=>{if(dead){setTimeout(rm,0);return}draw(now)});draw(performance.now());
    return {els:[back,front],hit(){hitAt=performance.now()},remove(){dead=true;back.remove();front.remove()}}};
  // ---- VỤ NỔ (ảnh vẽ tay xp = gai tím / xs = đầu lâu): n = tên ảnh, (cx,cy) = tâm, dia = đường kính hiển thị; o.skull = rung nhẹ như gầm
  K.boom=(n,cx_,cy_,dia,o={})=>{
    const f=NXF[n],u=dia/(2*f.br),mk=(z,s=1)=>K.fx(n,cx_,cy_,{h:f.h*u*s,ax:f.bx,ay:f.by,flip:1,z,glow:0}),ms=o.ms||800,els=[];
    // quầng sáng nhoè phía sau + lõi
    const halo=mk(11,1.45);halo.style.filter='blur(14px) brightness(1.7) saturate(1.3)';halo.style.mixBlendMode='screen';
    K.an(halo,[{opacity:0,transform:'scale(.3)'},{opacity:.85,transform:'scale(.95)',offset:.2},{opacity:.5,transform:'scale(1.15)',offset:.6},{opacity:0,transform:'scale(1.4)'}],{duration:ms*1.05,easing:'ease-out'}).then(()=>halo.remove());
    const main=mk(12);
    const jit=o.skull?[0,1,-1,1,-1,0].map(v=>`${(v*dia*.006).toFixed(1)}px ${(-v*dia*.004).toFixed(1)}px`):null;
    K.an(main,[{opacity:0,transform:'scale(.18) rotate(-10deg)',filter:'brightness(3.2) saturate(.6)'},
      {opacity:1,transform:`scale(${o.skull?.88:.92}) rotate(2deg)`,filter:'brightness(2)',offset:.14},
      {opacity:1,transform:'scale(1)',filter:'brightness(1.25)',offset:.45},
      {opacity:1,transform:`scale(${o.skull?1.06:1.04})`,filter:'brightness(1.1)',offset:.7},
      {opacity:0,transform:`scale(${o.skull?1.2:1.3}) rotate(${o.skull?0:6}deg)`,filter:'brightness(1)'}],{duration:ms,easing:'cubic-bezier(.1,.85,.3,1)'}).then(()=>main.remove());
    if(o.skull)main.animate([{translate:'0 0'},{translate:jit[1]},{translate:jit[2]},{translate:jit[3]},{translate:jit[4]},{translate:'0 0'}],{duration:ms*.5,delay:ms*.18,iterations:2});
    // gai phụ xoay ngược (lớp thứ hai nhỏ hơn, tạo chiều sâu)
    const sp=mk(12,.72);sp.style.mixBlendMode='screen';
    K.an(sp,[{opacity:0,transform:'scale(.2) rotate(0deg)'},{opacity:.9,transform:'scale(.9) rotate(-35deg)',offset:.25},{opacity:0,transform:'scale(1.35) rotate(-70deg)'}],{duration:ms*.9,easing:'ease-out'}).then(()=>sp.remove());
    // sóng xung kích (2 vòng) + tia lửa văng
    const ring=(delay,s,w)=>{const r=dia*s/2,e=K.add(document.createElement('i'));
      e.style.cssText=`position:absolute;pointer-events:none;z-index:13;left:${cx_-r}px;top:${cy_-r}px;width:${2*r}px;height:${2*r}px;border-radius:50%;border:${w}px solid rgba(225,180,255,.95);box-shadow:0 0 18px 4px rgba(176,92,255,.75),inset 0 0 18px 2px rgba(176,92,255,.5);opacity:0`;
      K.an(e,[{opacity:.95,transform:'scale(.12)'},{opacity:.7,transform:'scale(.7)',offset:.5},{opacity:0,transform:'scale(1)'}],{duration:ms*.75,delay,easing:'cubic-bezier(.1,.7,.3,1)'}).then(()=>e.remove())};
    ring(0,1.3,5);ring(110,1.75,3);
    const NP=o.skull?22:16;
    for(let i=0;i<NP;i++){const a=Math.random()*Math.PI*2,dist=dia*(.38+Math.random()*.55),sz=3+Math.random()*5,e=K.add(document.createElement('i'));
      e.style.cssText=`position:absolute;pointer-events:none;z-index:13;left:${cx_-sz/2}px;top:${cy_-sz/2}px;width:${sz}px;height:${sz*(1.4+Math.random())}px;background:linear-gradient(#fff,#d9a0ff);border-radius:50% 50% 50% 50%/70% 70% 30% 30%;rotate:${(a*180/Math.PI+90).toFixed(0)}deg;box-shadow:0 0 8px 2px rgba(190,110,255,.9);opacity:0`;
      K.an(e,[{opacity:1,translate:'0 0'},{opacity:1,translate:`${(Math.cos(a)*dist*.7).toFixed(0)}px ${(Math.sin(a)*dist*.7).toFixed(0)}px`,offset:.4},{opacity:0,translate:`${(Math.cos(a)*dist).toFixed(0)}px ${(Math.sin(a)*dist+dia*.08).toFixed(0)}px`}],{duration:ms*(.6+Math.random()*.45),delay:Math.random()*60,easing:'cubic-bezier(.1,.8,.3,1)'}).then(()=>e.remove())}
    return {done:new Promise(r=>setTimeout(r,ms))}};
  K.done=()=>{rafOn=false;for(const k of ['translate','rotate','scale'])T.style[k]='';
    made.forEach(e=>e.isConnected&&e.remove());T.style.zIndex=K.savedZ;document.body.classList.remove('ult');hid(A,0)};
  return K;
}
