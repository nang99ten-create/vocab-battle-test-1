/* =====================================================================
 *  VOLTRA – thanh niên tóc vàng, song giáo thiên lôi (số 12). Không có dạng tiến hoá: hai "dạng" dùng chung một hình.
 *  Ảnh ở /sprites/voltra/ ; số đo ở public/vldata.js (sinh bởi tools/build_voltra.py, đừng sửa tay).
 *  Mọi hiệu ứng điện là ảnh do tác giả vẽ (vệt lướt, luồng chưởng, quả cầu, vòng nổ) – nét điện rõ, không có khoảng tối.
 *
 *  ĐÒN THƯỜNG – xen kẽ hai dạng:
 *   Dạng 1 "Lướt Sét":  l1 chuẩn bị -> r1 LƯỚT TỚI TRƯỚC mặt kẻ địch (vệt điện vr1) -> s1 lấy đà -> s2 CHÉM TỪ DƯỚI LÊN -> r2 lướt LÙI về (vệt vr2) -> idle
 *   Dạng 2 "Chưởng Sét": l1..l6 HẠ HAI VŨ KHÍ cắm đất -> g1 g2 g3 TỤ LỰC -> g4 g5 BẮN CHƯỞNG (luồng bm) -> nhặt vũ khí = l6..l1 ngược lại -> idle
 *  LIÊN KÍCH "Thiên Lôi Liên Hoàn":
 *   A r3 đâm XUYÊN RA SAU lưng kẻ địch (vệt vr3 kéo qua người)  B n0 quay đầu (đổi hướng)  C m1..m12 đâm liên hoàn (6 nhịp)
 *   D r3 lướt ngược về (cũng trúng)  E hạ vũ khí l1..l6  F q1..q6 tụ quả cầu điện  G t1..t6 bắn cầu (o3..o6 bay) -> nổ vòng điện r1..r6  H nhặt vũ khí lên
 *  Chân Voltra neo theo điểm (ax,gy) của từng tư thế -> không trượt khi đổi khung; hit-stop qua impact(); smear khi chuyển động nhanh.
 * ===================================================================== */
const VLV=VLD.v;
const VLU=(n,v)=>`/sprites/voltra/${n}.webp?v=${v||VLV}`;   // ảnh vẽ thêm (Gemini) có mã phiên bản riêng: v
// Chiều cao đồng đều giữa các khung: tư thế chờ trong trận (idle.webp) lấy từ chính bảng tư thế (l1: thế sẵn sàng, cùng tỉ lệ với mọi khung đòn),
// nên chuyển idle <-> đòn không bị co/giật chiều cao. VLS = px trên đơn vị ảnh (cùng một tỉ lệ cho idle và mọi tư thế).
const VLS=1.07;
const VLP={idle:{src:VLU('idle'),...VLD.idle,k:1}};
for(const n in VLD.pose)VLP[n]={src:VLU(n,VLD.pose[n].v),...VLD.pose[n],k:1};
const VL={w:VLD.idle.w,h:VLD.idle.h,ax:VLD.idle.ax,gy:VLD.idle.gy,nho:VLU('nho')};
const VLF={};
for(const n in VLD.fx)VLF[n]={src:VLU('fx/'+n,VLD.fx[n].v),...VLD.fx[n]};
VLF.wp={src:VLU('wp'),...VLD.wp};
let VLN=0;                                   // đếm lượt đòn thường (xen kẽ hai dạng)

// ---------- đăng ký nhân vật ----------
(()=>{
  const so=CHS.length,TW=Math.round(VL.w*VLS);
  SPR.vl1=SPR.vl2=VLP.idle.src;NHO.vl1=NHO.vl2=VL.nho;
  HOMEAX.vl1=HOMEAX.vl2=VL.ax/VL.w;CARDBB.vl1=CARDBB.vl2=[0,1];
  const sk=['Lướt Sét!','Chưởng Sét!'],ult='THIÊN LÔI LIÊN HOÀN!';
  CHS.push({n:'Voltra',F:[
    {img:'vl1',vl:1,w:TW,t:'Voltra',u:'orb',c1:'#fff3a8',c2:'#ffc928',sk,ult},
    {img:'vl2',vl:2,w:TW,t:'Voltra',u:'orb',c1:'#fffbd0',c2:'#ffd84a',sk,ult}]});
  NHOM_NV[so]='voltra';
  NHOM.voltra=[...Object.values(VLP).map(f=>f.src),...Object.values(VLF).map(f=>f.src),VL.nho];
  CARDS[so]={src:VLP.g5.src,c1:'#fff3a8',c2:'#ffc928',zap:'#fffbe0',title:'Thiên Lôi Giáng Thế!',r:.75};ganAnhThe(CARDS[so]);
  const c=CHS[so];
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${NHO.vl1}" alt="" draggable="false" style="--w:${Math.round(216*VLD.nho.w/VLD.nho.h)}"></div><b>${c.n}</b><small>Không có dạng tiến hóa</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
})();
// lúc đứng: thở nhẹ + quầng điện nhấp nháy (ảnh tĩnh nên thêm chuyển động bằng CSS)
{const st=document.createElement('style');
 st.textContent='@keyframes vlIdle{0%,100%{transform:scale(1,1);filter:drop-shadow(0 0 5px rgba(255,214,64,.5)) drop-shadow(0 2px 2px rgba(16,26,40,.42))}'+
  '50%{transform:scale(1.006,1.014);filter:drop-shadow(0 0 11px rgba(255,226,96,.85)) drop-shadow(0 2px 2px rgba(16,26,40,.42))}}'+
  '.in img[src*="/sprites/voltra/idle"]{transform-origin:50% 100%;animation:vlIdle 2.6s ease-in-out infinite}';
 document.head.appendChild(st)}

// ---------- diễn viên: như nxActor, thêm face() đổi hướng mặt (quay đầu) ----------
function vlActor(o){
  const {x,y,kid,d,ground}=o,AURA='drop-shadow(0 0 6px rgba(255,214,64,.55))';
  let fd=1;
  const b=document.createElement('div');
  b.style.cssText=`position:absolute;left:0;top:0;z-index:8;pointer-events:none;transform-origin:0 0;filter:${AURA}`;
  const sh=document.createElement('i');
  sh.style.cssText=`position:absolute;left:${-kid*150}px;top:${-kid*20}px;z-index:6;pointer-events:none;width:${kid*300}px;height:${kid*40}px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.4),transparent 70%);transform-origin:50% 50%;opacity:0`;
  $('#fx').appendChild(sh);$('#fx').appendChild(b);
  let px=x,py=y,tw=null,tl=null,cur=null,alive=true,swapT=-1e9,tilt=0,seq=0,shown=0,lastV='',squash=0;
  const step=()=>{
    if(!alive)return;const now=performance.now();
    if(now<HSV.until){const dtf=now-(step.l||now);step.l=now;if(tw)tw.t0+=dtf;if(tl)tl.t0+=dtf;requestAnimationFrame(step);return}step.l=now;
    if(tw){const p=Math.min(1,(now-tw.t0)/tw.ms);px=tw.x0+(tw.x1-tw.x0)*tw.f(p);py=tw.y0+(tw.y1-tw.y0)*tw.f(p);if(p>=1)tw=null}
    if(tl){const p=Math.min(1,(now-tl.t0)/tl.ms);tilt=tl.a+(tl.b-tl.a)*tl.f(p);if(p>=1)tl=null}
    const q=Math.min(1,Math.max(0,1-(now-swapT)/150)),sq=squash*q*q;
    const v=`${px.toFixed(1)}px ${py.toFixed(1)}px|scale(${(1+sq*.5).toFixed(4)},${(1-sq).toFixed(4)})|${(tilt*d*fd).toFixed(2)}deg|${px.toFixed(1)}px ${ground}px`;
    if(v!==lastV){lastV=v;const z=v.split('|');
      b.style.translate=z[0];b.style.transform=z[1];b.style.rotate=z[2];sh.style.translate=z[3];sh.style.opacity=.9}
    requestAnimationFrame(step)};
  requestAnimationFrame(step);
  const A={
    get x(){return px},get y(){return py},get cur(){return cur},get tilt(){return tilt},
    get dir(){return d*fd},                              // hướng thế giới mà nhân vật đang quay mặt (1 = sang phải)
    face(v){fd=v},
    async show(name,ms=90,long){
      ms=long?ms:Math.min(ms,90);const f=VLP[name],k=kid*f.k,i=new Image(),n=++seq,dd=d*fd;i.src=f.src;i.draggable=false;
      i.style.cssText=`position:absolute;max-width:none;width:${f.w*k}px;height:${f.h*k}px;left:${-(dd>0?f.ax:f.w-f.ax)*k}px;top:${-f.gy*k}px;scale:${dd} 1;opacity:0;transform-origin:${(dd>0?f.ax:f.w-f.ax)*k}px ${f.gy*k}px`;
      b.appendChild(i);try{await i.decode()}catch(e){}
      if(!alive||n<shown){i.remove();return}
      shown=n;const old=cur;cur=i;swapT=performance.now();i.dataset.pose=name;
      // dọn ảnh sót lại (khung giữa / tư thế đang hoà dở) – chỉ giữ ảnh ngay trước để hoà => không bao giờ hiện 2 thân cùng lúc
      for(const e of [...b.children])if(e!==i&&e!==old&&!e.dataset.fx){e.getAnimations().forEach(x=>x.cancel());e.remove()}
      if(!old||ms<=1){i.style.opacity=1;if(old)old.remove();return i}
      i.style.zIndex=2;old.style.zIndex=1;
      i.animate([{opacity:0},{opacity:1}],{duration:ms,easing:'ease-out',fill:'forwards'}).finished.then(()=>{i.style.opacity=1;old.remove()},()=>old.remove());
      return i},
    move(nx,ny,ms,ease){tw={x0:px,y0:py,x1:nx,y1:ny,t0:performance.now(),ms:Math.max(1,ms),f:easeFn(ease||'cubic-bezier(.45,0,.2,1)')}},
    lean(v,ms=0,ease){if(ms<=0){tl=null;tilt=v;return}tl={a:tilt,b:v,t0:performance.now(),ms,f:easeFn(ease||'cubic-bezier(.3,.1,.3,1)')}},
    squash(v){squash=v},
    smear(ms=90,stretch=1.22,op=.6,blur=2.6){if(!cur||!b.isConnected)return;const c=cur.cloneNode(false);c.dataset.fx=1;
      c.style.opacity=op;c.style.zIndex=3;c.style.filter=`blur(${blur}px) brightness(1.35) saturate(1.5)`;b.appendChild(c);
      c.animate([{transform:'scaleX(1) translateX(0)',opacity:op},{transform:`scaleX(${stretch}) translateX(${kid*10*fd}px)`,opacity:0}],{duration:ms,easing:'ease-out'}).finished.then(()=>c.remove(),()=>c.remove())},
    glow(lv,ms=200){const cs=b.style.filter||AURA;
      b.animate([{filter:cs},{filter:lv?`drop-shadow(0 0 ${6+lv*16}px rgba(255,214,64,${Math.min(1,.55+lv*.45)})) drop-shadow(0 0 ${3+lv*5}px rgba(255,250,210,${lv*.7})) brightness(${1+lv*.12})`:AURA}],{duration:ms,fill:'forwards',easing:'ease-out'})},
    ghost(op=.4,ms=300,col='#ffd84a'){if(!cur||!b.isConnected)return;const g=document.createElement('div');
      g.style.cssText=`position:absolute;left:0;top:0;z-index:7;pointer-events:none;translate:${b.style.translate};rotate:${b.style.rotate};transform-origin:0 0;opacity:${op}`;
      const c=cur.cloneNode(false);c.style.opacity=1;c.style.filter=`brightness(1.4) saturate(1.3) drop-shadow(0 0 10px ${col})`;g.appendChild(c);$('#fx').appendChild(g);
      g.animate([{opacity:op},{opacity:0}],{duration:ms,easing:'ease-out'}).finished.then(()=>g.remove(),()=>g.remove())},
    end(ms=220){alive=false;for(const x of [...b.children])if(x!==cur){x.getAnimations().forEach(y=>y.cancel());x.remove()}
      if(cur){cur.getAnimations().forEach(y=>y.cancel());cur.style.opacity=1}
      if(cur&&cur.dataset.pose==='idle'){b.remove();sh.remove();return}   // đã về dáng đứng = trùng ảnh gốc -> đổi ngay, không để 2 hình chồng nhau
      for(const e of [b,sh])e.animate([{opacity:+getComputedStyle(e).opacity||1},{opacity:0}],{duration:ms,fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove())},
    kill(){alive=false;b.remove();sh.remove()}};
  return MID.wrapShow(A,n=>{const f=VLP[n];return f&&{s:f.src,w:f.w,h:f.h,ax:f.ax,gy:f.gy,k:f.k}},
    (n,dd)=>{VLP[n]={src:dd.s,w:dd.w,h:dd.h,ax:dd.ax,gy:dd.gy,k:dd.k??1}})}

// ---------- bối cảnh một đòn: kích thước, hiệu ứng ảnh (vệt lướt, luồng chưởng, cầu, vòng nổ, vũ khí cắm đất) ----------
function vlCtx(a,t){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,IH=ih(A),HT=ih(T),kid=IH/VL.h,footY=gnd(A)-(VL.h-VL.gy)*kid,X=homeX(A,a),pt=pos(T),gT=gnd(T),made=[],ticks=[];
  const C={g,A,T,d,IH,HT,kid,footY,X,pt,gT,made};
  C.P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  C.live=()=>g===gen;
  C.add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  C.sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
  C.later=(ms,fn)=>setTimeout(()=>{if(g===gen)try{fn()}catch(e){console.error(e)}},ms);
  C.me=vlActor({x:X,y:footY,kid,d,ground:footY});
  const me=C.me;
  // bộ chạy mỗi khung hình
  let raf=true;const loop=()=>{if(!raf)return;for(let i=ticks.length-1;i>=0;i--){try{if(ticks[i]()===false)ticks.splice(i,1)}catch(e){ticks.splice(i,1);console.error(e)}}requestAnimationFrame(loop)};
  requestAnimationFrame(loop);C.tick=fn=>ticks.push(fn);
  C.stopLoop=()=>{raf=false};
  // ảnh hiệu ứng đặt theo (px,py) = điểm neo (cx,cy mặc định của ảnh); h = chiều cao hiển thị (px)
  C.fx=(n,px,py,o={})=>{const f=VLF[n],e=new Image();e.src=f.src;e.draggable=false;
    const u=o.h/f.h,ax=o.ax!==undefined?o.ax:f.cx,ay=o.ay!==undefined?o.ay:f.cy,fl=o.flip===undefined?1:o.flip;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||11};width:${f.w*u}px;height:${f.h*u}px;left:${px-ax*u}px;top:${py-ay*u}px;opacity:0;transform-origin:${ax*u}px ${ay*u}px;scale:${fl} 1;`+(o.glow===0?'':`filter:drop-shadow(0 0 ${o.glow||7}px rgba(255,205,40,.8));`)+(o.css||'');
    e._u=u;e._f=f;return C.add(e)};
  C.an=(e,kf,o={})=>e.animate(kf,{fill:'forwards',easing:'ease-out',...o}).finished.catch(()=>{});
  C.flash=(x,y,ms=240,pk=.55,col='255,236,150')=>{const e=C.add(document.createElement('i'));const fr=$('#fx').getBoundingClientRect();
    e.style.cssText=`position:absolute;inset:0;z-index:13;pointer-events:none;background:radial-gradient(circle at ${(x/fr.width*100).toFixed(0)}% ${(y/fr.height*100).toFixed(0)}%,#fff,rgba(${col},.6) 40%,rgba(0,0,0,0) 72%);opacity:0`;
    return C.an(e,[{opacity:0},{opacity:pk,offset:.2},{opacity:0}],{duration:ms}).then(()=>e.remove())};
  // vòng điện nổ (52: r1..r6) + tia lửa (o2) tại (x,y); hh = đường kính vòng lớn nhất (px)
  C.ring=(x,y,hh,o={})=>{
    const ms=o.ms||60,sc=hh/VLF.r5.h;let done=[];
    const seq=[['r1',.9],['r2',.95],['r3',1],['r4',1],['r5',1],['r6',.9]];
    seq.forEach(([n,op],i)=>{const f=VLF[n],e=C.fx(n,x,y,{h:f.h*sc*(.85+i*.04),z:12,glow:0,css:'mix-blend-mode:normal;'});
      done.push(C.an(e,[{opacity:0,transform:'scale(.78)'},{opacity:op,transform:'scale(1)',offset:.35},{opacity:0,transform:'scale(1.12)'}],{duration:ms*2.1,delay:i*ms*.9}).then(()=>e.remove()))});
    if(o.spark!==0){const e=C.fx('o2',x,y,{h:hh*.55,z:12,glow:0});done.push(C.an(e,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.3},{opacity:0,transform:'scale(1.35)'}],{duration:260}).then(()=>e.remove()))}
    return Promise.all(done)};
  // ---- CHÙM TIA SÉT + AURA theo sau Voltra mỗi khi lướt: vẽ canvas, đầu chùm LUÔN dính lưng (đi theo nhân vật), hướng chùm = ngược hướng di chuyển thật.
  //  Gồm: quầng aura lớn bao thân + đuôi sáng, 9 tia sét răng cưa nhấp nháy (lõi trắng, viền vàng) + tia rẽ nhánh, hồ quang bò quanh thân, tia lửa văng ra sau.
  //  Dài ra theo quãng đã lướt; NHÂN VẬT DỪNG LÀ CHÙM THU NGAY về lưng và tắt (~0.25 s) – không để sót lại sau khi di chuyển xong.
  //  o: dir = hướng chùm lúc đầu (vector thế giới, ngược hướng lướt), cap = độ dài tối đa (tỉ lệ bề rộng sân), n = số tia
  C.streak=(o={})=>{
    const SWd=$('#fx').clientWidth,SHd=$('#fx').clientHeight,dpr=Math.min(1.5,window.devicePixelRatio||1),cv=document.createElement('canvas');
    cv.width=Math.round(SWd*dpr);cv.height=Math.round(SHd*dpr);
    cv.style.cssText=`position:absolute;left:0;top:0;width:${SWd}px;height:${SHd}px;pointer-events:none;z-index:7;filter:drop-shadow(0 0 9px rgba(255,176,30,.95)) drop-shadow(0 0 3px rgba(255,252,220,.95))`;
    C.add(cv);const cx=cv.getContext('2d'),NB=o.n||9,cap=Math.min(SWd*(o.cap||.55),IH*5.6);
    let dx=o.dir?o.dir[0]:-me.dir,dy=o.dir?o.dir[1]:0,px=me.x,py=me.y,x0=me.x,y0=me.y,die=null,Lc=IH*.9,lastB=-1,seeds=[],lastMove=performance.now(),prevT=performance.now(),parts=[];
    const nz=(i,b)=>{const v=Math.sin(i*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},bodyY=()=>me.y-IH*.5;
    C.tick(()=>{
      const now=performance.now(),dt=Math.max(1,Math.min(50,now-prevT));prevT=now;
      if(!cv.isConnected)return false;
      const vx=me.x-px,vy=me.y-py,sp=Math.hypot(vx,vy)/dt*1000;px=me.x;py=me.y;
      if(now<HSV.until||sp>IH*1.0)lastMove=now;                       // đang lướt (hoặc đang khựng đòn) -> còn sống
      if(!die&&now-lastMove>80)die={t0:now,ms:260};                    // đã dừng -> thu chùm và tắt ngay
      let k=1,sh=1;if(die){const q=Math.min(1,(now-die.t0)/die.ms);if(q>=1){cv.remove();return false}k=1-q*q;sh=1-q*q*q*.92}
      if(sp>IH*1.0){const ux=-vx/Math.hypot(vx,vy),uy=-vy/Math.hypot(vx,vy);dx=dx*.6+ux*.4;dy=dy*.6+uy*.4;const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m}
      const tgt=Math.min(cap,IH*.95+Math.hypot(me.x-x0,me.y-y0)*1.3);Lc+=(tgt-Lc)*.3;
      const hx=me.x+dx*IH*.08,hy=bodyY()+dy*IH*.08,L=Lc*sh,nx=-dy,ny=dx,b=Math.floor(now/50),bcx=me.x,bcy=bodyY();
      if(b!==lastB){lastB=b;seeds=Array.from({length:NB},(_,i)=>nz(i,b))}
      cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,SWd,SHd);cx.lineCap='round';cx.lineJoin='round';
      // ---- AURA: quầng lớn bao thân + đuôi sáng dài
      cx.globalCompositeOperation='lighter';
      {const R=IH*.78,g=cx.createRadialGradient(bcx,bcy,IH*.08,bcx,bcy,R);g.addColorStop(0,`rgba(255,230,120,${.55*k})`);g.addColorStop(.45,`rgba(255,170,30,${.28*k})`);g.addColorStop(1,'rgba(255,150,20,0)');
       cx.fillStyle=g;cx.beginPath();cx.arc(bcx,bcy,R,0,7);cx.fill();
       const g2=cx.createLinearGradient(hx,hy,hx+dx*L,hy+dy*L);g2.addColorStop(0,`rgba(255,196,50,${.42*k})`);g2.addColorStop(.6,`rgba(255,170,30,${.16*k})`);g2.addColorStop(1,'rgba(255,170,30,0)');
       cx.strokeStyle=g2;cx.lineWidth=IH*.62;cx.beginPath();cx.moveTo(hx,hy);cx.lineTo(hx+dx*L,hy+dy*L);cx.stroke();
       cx.lineWidth=IH*.26;cx.strokeStyle=g2;cx.stroke()}
      cx.globalCompositeOperation='source-over';
      // ---- TIA SÉT chính
      for(let i=0;i<NB;i++){
        const f=i/(NB-1),off=(f-.5)*IH*.42,spread=(f-.5)*.5,len=L*(.5+.5*nz(i,3.7)),segs=Math.max(10,Math.round(len/16)),
          sx=hx+nx*off,sy=hy+ny*off,ca=Math.cos(spread),sa=Math.sin(spread),bx=dx*ca-dy*sa,by=dx*sa+dy*ca,amp=IH*(.09+.08*nz(i,9));
        const pts=[];
        for(let j=0;j<=segs;j++){const t=j/segs,tt=t*len,env=Math.sin(Math.PI*Math.min(1,t*1.15))**.7*(.35+.65*t),jr=(nz(i*31+j,b+i*7)-.5)*2*amp*env;
          pts.push([sx+bx*tt+(-by)*jr,sy+by*tt+bx*jr])}
        const big=(i%3===0)?1.35:1;
        for(const [wm,col] of [[3.0,[255,170,20,.55]],[1.7,[255,205,60,.95]],[.7,[255,255,235,1]]]){
          for(let j=0;j<segs;j++){const t=j/segs,a=Math.pow(1-t,.7)*k,w=(IH*.04)*(1-t*.68)*big;
            cx.beginPath();cx.moveTo(pts[j][0],pts[j][1]);cx.lineTo(pts[j+1][0],pts[j+1][1]);
            cx.strokeStyle=`rgba(${col[0]},${col[1]},${col[2]},${(a*col[3]).toFixed(3)})`;cx.lineWidth=w*wm;cx.stroke()}}
        if(seeds[i]>.4){const j=1+Math.floor(nz(i,b*1.3)*(segs-2)),p=pts[j],ang=(nz(i+3,b)-.5)*1.6,fl=IH*(.16+.2*nz(i+5,b)),sg=seeds[i]>.7?1:-1,
          fx2=p[0]+(bx*Math.cos(ang)-by*Math.sin(ang))*fl+nx*sg*fl*.55,fy2=p[1]+(bx*Math.sin(ang)+by*Math.cos(ang))*fl+ny*sg*fl*.55,t=j/segs,a=Math.pow(1-t,.7)*k;
          cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo((p[0]+fx2)/2+(nz(i,b+2)-.5)*fl*.4,(p[1]+fy2)/2+(nz(i,b+4)-.5)*fl*.4);cx.lineTo(fx2,fy2);
          cx.strokeStyle=`rgba(255,226,120,${(a*.9).toFixed(3)})`;cx.lineWidth=IH*.022;cx.stroke();cx.strokeStyle=`rgba(255,255,240,${(a*.9).toFixed(3)})`;cx.lineWidth=IH*.008;cx.stroke()}
      }
      // ---- HỒ QUANG bò quanh thân (aura điện)
      for(let i=0;i<6;i++){const a0=nz(i,b+11)*Math.PI*2,rx=IH*.24,ry=IH*.5,x1=bcx+Math.cos(a0)*rx,y1=bcy+Math.sin(a0)*ry,a1=a0+(nz(i,b+13)-.5)*1.4,x2=bcx+Math.cos(a1)*rx*1.25,y2=bcy+Math.sin(a1)*ry*1.2,
          xm=(x1+x2)/2+(nz(i,b+17)-.5)*IH*.2,ym=(y1+y2)/2+(nz(i,b+19)-.5)*IH*.2;
        cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(xm,ym);cx.lineTo(x2,y2);
        cx.strokeStyle=`rgba(255,200,50,${(.8*k).toFixed(3)})`;cx.lineWidth=IH*.026;cx.stroke();cx.strokeStyle=`rgba(255,255,235,${(.95*k).toFixed(3)})`;cx.lineWidth=IH*.009;cx.stroke()}
      // ---- TIA LỬA văng ra sau
      if(!die&&sp>IH*1.0){for(let q=0;q<3;q++)parts.push({x:hx+nx*(Math.random()-.5)*IH*.4,y:hy+ny*(Math.random()-.5)*IH*.4,vx:dx*IH*(1.2+Math.random()*2.2)+nx*IH*(Math.random()-.5)*1.4,vy:dy*IH*(1.2+Math.random()*2.2)+ny*IH*(Math.random()-.5)*1.4,life:0,max:260+Math.random()*260})}
      for(let q=parts.length-1;q>=0;q--){const p=parts[q];p.life+=dt;if(p.life>p.max){parts.splice(q,1);continue}
        p.x+=p.vx*dt/1000;p.y+=p.vy*dt/1000;const a=(1-p.life/p.max)*k,l=IH*.05;
        cx.beginPath();cx.moveTo(p.x,p.y);cx.lineTo(p.x-p.vx*.035,p.y-p.vy*.035);cx.strokeStyle=`rgba(255,235,150,${a.toFixed(3)})`;cx.lineWidth=IH*.012;cx.stroke()}
      return true});
    return {stop(ms=260){if(!die)die={t0:performance.now(),ms:Math.min(ms,320)}}}};
  // tương thích tên cũ: C.trail(sprite,trail,sdir,maxgr,o) -> chùm tia sét ngược hướng lướt (sdir = hướng lướt ±1; o.ang = góc nghiêng, độ)
  C.trail=(sprite,trail,sdir,maxgr=.5,o={})=>{const ang=(+o.ang||0)*Math.PI/180;
    return C.streak({dir:[-sdir*Math.cos(ang),sdir*Math.sin(ang)],cap:maxgr})};
  // luồng chưởng từ (px,py) tới (qx): phóng nhanh rồi tan
  C.beam=(px,py,qx,ms=300)=>{
    const f=VLF.bm,u=f.len/f.w,s=u*kid,dd=me.dir,L=Math.abs(qx-px)*1.04,e=C.fx('bm',px,py,{h:f.h*s,ax:0,ay:f.cy,flip:dd,z:12,glow:0});
    e.style.width=L+'px';e.style.transformOrigin=`0px ${f.cy*s}px`;
    C.an(e,[{opacity:0,transform:'scaleX(.15)'},{opacity:1,transform:'scaleX(1)',offset:.22},{opacity:1,transform:'scaleX(1)',offset:.6},{opacity:0,transform:'scaleX(1) scaleY(.6)'}],{duration:ms}).then(()=>e.remove());return e};
  // quả cầu điện bay từ (x0,y0) tới (x1,y1) trong ms; dia = đường kính cầu (px); trả về lời hứa khi tới nơi
  C.ball=(x0,y0,x1,y1,ms,dia)=>new Promise(res=>{
    const dd=me.dir,names=['o3','o4','o5','o6'],t0=performance.now(),els=names.map(n=>{const f=VLF[n],sc=dia/(VLF.o1.h*.78),e=C.fx(n,x0,y0,{h:f.h*sc,ax:f.bx,ay:f.by,flip:dd,z:12,glow:0});return {e,f,sc}});
    let last=-1,hs=0;
    C.tick(()=>{
      const now=performance.now();if(now<HSV.until){hs+=0;}
      const p=Math.min(1,(now-t0)/ms),k=p*p*(3-2*p)*.35+p*.65,x=x0+(x1-x0)*k,y=y0+(y1-y0)*k,i=Math.floor(now/45)%4;
      els.forEach(({e,f,sc},j)=>{e.style.left=(x-f.bx*sc)+'px';e.style.top=(y-f.by*sc)+'px';e.style.transformOrigin=`${f.bx*sc}px ${f.by*sc}px`;e.style.opacity=j===i?1:0});
      if(p>=1){els.forEach(({e})=>e.remove());res();return false}
      return true})});
  // hai vũ khí cắm đất (ảnh 42) – đặt cố định theo chân Voltra lúc cắm; fade vào / ra
  C.wp=null;
  C.wpOn=(ms=90)=>{if(C.wp)return;const f=VLF.wp,dd=me.dir,u=1,e=new Image();e.src=f.src;e.draggable=false;
    const w=f.w*kid,h=f.h*kid,ox=f.ox*kid,oy=f.oy*kid,gx=me.x+dd*f.dx*kid,gy=footY+f.dy*kid;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:5;width:${w}px;height:${h}px;left:${gx-(dd>0?ox:w-ox)}px;top:${gy-oy}px;scale:${dd} 1;opacity:0;filter:drop-shadow(0 0 4px rgba(255,205,40,.5))`;
    C.add(e);C.wp=e;C.an(e,[{opacity:0},{opacity:1}],{duration:ms})};
  C.wpOff=(ms=90)=>{const e=C.wp;if(!e)return;C.wp=null;C.an(e,[{opacity:1},{opacity:0}],{duration:ms}).then(()=>e.remove())};
  C.done=()=>{raf=false;made.forEach(e=>e.isConnected&&e.remove());hid(A,0)};
  return C;
}

// ---------- chia sát thương ----------
function vlShares(total,sh){const part=[];let left=total;for(const v of sh){const x=Math.max(0,Math.min(left,Math.round(total*v)));part.push(x);left-=x}part.push(Math.max(0,left));return part}


// ---------- chuỗi khung hiệu ứng (ảnh Gemini, nền đen đã tách) ----------
// at: {x,y} hoặc hàm -> {x,y}; names/ms: các khung và thời lượng; hh: cỡ khung lớn nhất (px); d: hướng (lật ngang)
// hoà chồng hai khung liền kề (không nhảy), dừng theo hit-stop, khung cuối mờ dần rồi tự xoá. Trả về {stop()}.
function vlSeq(at,names,ms,hh,d){
  const big=Math.max(...names.map(n=>VLF[n].h)),u=hh/big,els=[],tot=ms.reduce((s,v)=>s+v,0);let alive=true,t0=performance.now(),lt=t0;
  for(const n of names){const f=VLF[n],e=new Image();e.src=f.src;e.draggable=false;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:12;width:${f.w*u}px;height:${f.h*u}px;opacity:0;mix-blend-mode:screen;scale:${d} 1;transform-origin:${f.cx*u}px ${f.cy*u}px;filter:drop-shadow(0 0 9px rgba(255,205,40,.8))`;
    $('#fx').appendChild(e);els.push([e,f])}
  const step=()=>{if(!alive)return;const now=performance.now();if(now<HSV.until){t0+=now-lt;lt=now;requestAnimationFrame(step);return}lt=now;
    const p=now-t0,q=typeof at==='function'?at():at;let acc=0;
    els.forEach(([e,f],i)=>{const s=acc,L=ms[i];acc+=L;
      let o=0;if(p>=s-L*.3&&p<s+L)o=p<s?1-(s-p)/(L*.3):1;
      if(i<els.length-1&&p>s+L*.7)o*=Math.max(0,1-(p-s-L*.7)/(L*.3));
      if(i===els.length-1&&p>s)o*=Math.max(0,1-(p-s)/L);
      e.style.opacity=o.toFixed(3);e.style.left=(q.x-f.cx*u)+'px';e.style.top=(q.y-f.cy*u)+'px'});
    if(p>tot){stop();return}requestAnimationFrame(step)};
  const stop=()=>{if(!alive)return;alive=false;els.forEach(([e])=>e.remove())};
  requestAnimationFrame(step);return{stop}}

// ---------- ĐÒN THƯỜNG dạng 1: LƯỚT SÉT ----------
async function vlHit1(a,t,r){
  const C=vlCtx(a,t),{A,d,IH,HT,kid,footY,X,pt,me,P,sfx}=C,c=F(a);
  const reach=(VLP.v4.w-VLP.v4.ax)*kid,gap=HT*.16+reach*.52,want=pt.x-d*gap,stopX=(want-X)*d>0?want:X;
  let tr=null;
  try{
    shout(a,c.sk[0],1);
    await me.show('idle',1);hid(A,1);
    // (bản mới: thân người v1..v6 do Gemini vẽ riêng, vệt chém sl1..sl6 là lớp hiệu ứng tách rời; khung giữa RIFE giữa các tư thế)
    // 1) CHUẨN BỊ – hạ thấp, ngả người ra sau (chậm), rồi khuỵu sâu, hai giáo kéo ra sau sẵn sàng bật
    sfx('charge');me.lean(-4,170);me.squash(.03);me.glow(.8,170);
    await me.show('l1',90,1);await P(150);
    me.lean(2,90);
    await me.show('v1',80,1);await P(110);
    // 2) LƯỚT TỚI – người đổ về trước, hai giáo kéo sau lưng, vệt điện phía sau
    sfx('whoosh');me.lean(0,60);me.squash(0);
    await me.show('v2',60,1);me.smear(80,1.25,.6,3);
    tr=C.trail('v2','vr1',d,.55);
    me.move(stopX,footY,Math.max(150,Math.min(260,Math.abs(stopX-X)*.55)),'cubic-bezier(.25,.7,.25,1)');
    await P(Math.max(160,Math.min(270,Math.abs(stopX-X)*.57)));
    tr.stop(420);
    // 3) PHANH – chân trước cắm xuống, khuỵu sâu, mũi giáo hạ sát đất phía sau
    me.lean(-3,70);
    await me.show('v3',60,1);await P(100);
    // 4) CHÉM TỪ DƯỚI LÊN – xoay người, giáo quét từ thấp lên ngang ngực; vệt chém vàng (sl1..sl6) tại kẻ địch, hit-stop
    sfx('slash');me.lean(3,50);
    await me.show('v4',1);me.smear(70,1.2,.55,2.6);
    vlSeq({x:pt.x,y:pt.y-HT*.1},['sl1','sl2','sl3','sl4','sl5','sl6'],[30,40,60,110,120,170],HT*1.35,d);
    await P(45);
    impact(t,r,c.c2,'-'+r.dmg,0);
    C.ring(pt.x,pt.y-HT*.05,HT*1.25,{ms:48});
    // 5) VUNG HẾT ĐÀ – tay giơ cao, giáo chỉ lên trời, nhón chân
    me.lean(1,90);
    await me.show('v5',70,1);await P(170);
    // 6) LÙI VỀ – chạy ngược lại, vệt điện phía sau, nhảy lùi nhẹ rồi đáp xuống
    sfx('whoosh');me.lean(0,80);me.glow(0,200);
    await me.show('r2',60);
    tr=C.trail('r2','vr2',-d,.5);
    me.move(X,footY,Math.max(170,Math.min(300,Math.abs(me.x-X)*.62)),'cubic-bezier(.3,.6,.3,1)');
    await P(Math.max(180,Math.min(310,Math.abs(me.x-X)*.64)));
    tr.stop(300);
    await me.show('v6',80,1);await P(130);
    await me.show('idle',150);await P(150);
    hid(A,0);
  }catch(e){if(e!==EVAB)throw e}
  finally{hid(A,0);me.end(240);C.done()}
}

// ---------- ĐÒN THƯỜNG dạng 2: CHƯỞNG SÉT ----------
async function vlHit2(a,t,r){
  const C=vlCtx(a,t),{A,d,IH,HT,kid,footY,X,pt,me,P,sfx}=C,c=F(a);
  try{
    shout(a,c.sk[1],1);
    await me.show('idle',1);hid(A,1);
    // 1) HẠ HAI VŨ KHÍ XUỐNG ĐẤT (ảnh 5): chuẩn bị -> dang rộng -> cắm xuống (bụi) -> buông tay, vũ khí đứng lại
    me.lean(-2,110);await me.show('l1',90,1);await P(100);
    await me.show('l2',80,1);await P(115);
    sfx('thud');me.squash(.04);
    await me.show('l3',1);shakeStage();me.squash(0);await P(95);
    await me.show('l4',70,1);await P(90);
    await me.show('l5',70,1);C.wpOn(70);await P(95);
    await me.show('l6',80,1);await P(70);
    // 2) TỤ LỰC (ảnh 7): đứng thẳng, vung tay ra sau, đưa tay về trước; điện toả ra quanh người
    sfx('charge');me.glow(1,380);
    await me.show('g1',80,1);await P(110);
    me.lean(-4,140);await me.show('g2',80,1);await P(170);
    me.lean(2,90);await me.show('g3',70,1);await P(130);
    // 3) BẮN CHƯỞNG: g4 (vòng sáng ở lòng bàn tay) -> g5, luồng điện (ảnh 8) bắn tới kẻ địch
    sfx('slash');me.lean(5,50);
    await me.show('g4',1);me.smear(70,1.2,.55,2.6);
    const gp=VLP.g4,palm={x:me.x+d*(gp.gx-gp.ax)*kid,y:footY+(gp.gz-gp.gy)*kid};
    C.beam(palm.x,palm.y,pt.x-d*HT*.1,330);
    await P(95);
    await me.show('g5',60,1);
    await P(40);
    impact(t,r,c.c2,'-'+r.dmg,0);
    C.ring(pt.x,pt.y-HT*.05,HT*1.25,{ms:48});
    await P(190);
    // 4) NHẶT VŨ KHÍ LÊN = ngược lại ảnh 5
    me.lean(0,150);me.glow(0,260);
    await me.show('g2',80,1);await P(90);
    await me.show('g1',80,1);await P(90);
    await me.show('l6',80,1);await P(70);
    await me.show('l5',70,1);await P(70);
    await me.show('l4',70,1);C.wpOff(80);await P(70);
    sfx('whoosh');
    await me.show('l3',70,1);await P(70);
    await me.show('l2',70,1);await P(80);
    await me.show('l1',80,1);await P(70);
    await me.show('idle',150);await P(150);
    hid(A,0);
  }catch(e){if(e!==EVAB)throw e}
  finally{hid(A,0);me.end(240);C.done()}
}

// ---------- LIÊN KÍCH: THIÊN LÔI LIÊN HOÀN ----------
async function vlCombo(a,t,r){
  const C=vlCtx(a,t),{A,d,IH,HT,kid,footY,X,pt,me,P,sfx}=C,c=F(a);
  // chia sát thương: A xuyên(8%) | đâm liên hoàn 6 nhịp | lướt về(8%) | cầu điện (phần còn lại, nhịp cuối + KO)
  const part=vlShares(r.dmg,[.08,.055,.06,.065,.07,.08,.095,.08]);
  let finalDone=false;
  const hitN=(i,big)=>{const fin=i===8;if(fin)finalDone=true;impact(t,r,c.c2,'-'+part[i],fin?1:0);if(big)shakeStage()};
  const reach=(VLP.m7.ax)*kid,behind=pt.x+d*(HT*.16+reach*.5),backX=behind;
  // cú đâm xuyên đầu tiên đi TẬN SAU LƯNG kẻ địch (xa hơn chỗ đứng đâm liên hoàn), vẫn nằm trong sân
  const SWc=$('#fx').clientWidth,deepX=Math.max(IH*.35,Math.min(SWc-IH*.35,pt.x+d*(HT*.85+reach*.4)));
  const dashMs=x=>Math.max(190,Math.min(330,Math.abs(x)*.62));
  let tr=null;
  try{
    shout(a,c.ult,1);try{bigText('✦ THIÊN LÔI LIÊN HOÀN ✦','#ffe680',1400)}catch(e){}
    await me.show('idle',1);hid(A,1);
    // ===== A. ĐÂM XUYÊN RA SAU LƯNG KẺ ĐỊCH =====
    sfx('charge');me.lean(-5,200);me.squash(.03);me.glow(1,200);
    await me.show('m3',90,1);await P(220);
    sfx('whoosh');me.lean(0,60);me.squash(0);
    await me.show('r3',1);me.smear(80,1.3,.65,3);
    tr=C.trail('r3','vr3',d,.5);
    {let hit=false;C.tick(()=>{if(!hit&&d*(me.x-pt.x)>=0){hit=true;hitN(0,1);C.ring(pt.x,pt.y,HT*1.5,{ms:44});C.flash(pt.x,pt.y,260,.6)}return !hit});
     const ms=dashMs(deepX-X);me.move(deepX,footY,ms,'cubic-bezier(.35,.1,.2,1)');await P(ms+20)}
    tr.stop(520);
    me.lean(3,70);await me.show('m4',70,1);await P(150);
    // ===== B. QUAY ĐẦU =====
    sfx('whoosh');me.lean(0,100);
    await me.show('n0',80,1);await P(210);
    me.face(-1);                                              // quay mặt lại phía kẻ địch (đâm liên hoàn từ PHẢI sang TRÁI)
    me.move(backX,footY,170,'cubic-bezier(.3,.6,.3,1)');      // bước lại sát kẻ địch để đâm liên hoàn
    me.lean(-3,90);await me.show('m3',90,1);await P(170);
    // ===== C. ĐÂM LIÊN HOÀN (m1..m12, 6 nhịp) =====
    // (bản mới: thân người w1..w6 do Gemini vẽ riêng – thủ thế, đâm tay phải, thu về, đâm tay trái, gồng xoắn, hai giáo cùng đâm;
    //  tia đâm + vòng điện th1..th6 là lớp hiệu ứng riêng tại kẻ địch)
    const seq=[['w1',-1],['w2',1],['w3',-1],['w4',2],['w3',-1],['w2',3],['w3',-1],['w4',4],['w5',-1],['w6',5],['w5',-1],['w6',6]];
    // [tư thế, nhịp sát thương (>=1) hoặc -1 nếu không có nhịp]  – mỗi nhịp là một cú đâm
    for(let i=0;i<seq.length;i++){
      const [n,k]=seq[i],hitF=k>0;
      me.lean(hitF?4:1,45);
      await me.show(n,hitF?1:45,1);if(hitF)me.smear(55,1.18,.5,2.4);
      if(hitF){sfx('slash');hitN(k,k>=5);
        vlSeq({x:pt.x,y:pt.y-HT*(k%2?.12:.02)},['th1','th2','th3','th4','th5','th6'],[20,30,45,70,80,110],HT*(k>=5?1:.72),me.dir)}
      await P(hitF?(k>=5?120:85):(n==='w5'?110:60))}
    await P(40);
    // ===== D. LƯỚT NGƯỢC VỀ (ảnh 9 lật hướng), xuyên qua kẻ địch lần nữa =====
    sfx('whoosh');me.lean(0,60);
    await me.show('r3',1);me.smear(80,1.3,.65,3);
    tr=C.trail('r3','vr3',-d,.5);
    {let hit=false;C.tick(()=>{if(!hit&&d*(me.x-pt.x)<=0){hit=true;hitN(7,1);C.ring(pt.x,pt.y,HT*1.4,{ms:44});C.flash(pt.x,pt.y,240,.55)}return !hit});
     const ms=dashMs(backX-X);me.move(X,footY,ms,'cubic-bezier(.35,.1,.2,1)');await P(ms+20)}
    tr.stop(480);
    me.face(1);me.lean(0,80);
    await me.show('l1',90,1);await P(150);
    // ===== E. HẠ VŨ KHÍ XUỐNG =====
    await me.show('l2',80,1);await P(100);
    sfx('thud');await me.show('l3',1);shakeStage();await P(90);
    await me.show('l4',70,1);await P(85);
    await me.show('l5',70,1);C.wpOn(70);await P(90);
    await me.show('l6',80,1);await P(60);
    // ===== F. TỤ QUẢ CẦU ĐIỆN (q1..q6) =====
    sfx('charge');me.glow(1.1,900);
    const qs=[['q1',130],['q2',130],['q3',130],['q4',140],['q5',150],['q6',200]];
    for(const [n,ms] of qs){await me.show(n,70,1);if(n==='q6')shakeStage();await P(ms)}
    // ===== G. BẮN CẦU (t1..t4 đẩy ra, t5,t6 dư chấn) =====
    me.lean(4,60);me.glow(.4,200);
    await me.show('t1',70,1);await P(110);
    // quả cầu điện là lớp RIÊNG (không còn dính liền vào tư thế): rời tay ngay từ lúc đẩy (t2) rồi bay tới kẻ địch
    sfx('slash');
    let fly=null;
    {const f=VLP.t2,bx=me.x+d*(f.gx-f.ax)*kid,by=footY+(f.gz-f.gy)*kid,dia=HT*.62,tx=pt.x-d*HT*.12,ty=pt.y-HT*.02;
     await me.show('t2',60,1);fly=C.ball(bx,by,tx,ty,470,dia)}
    await P(80);
    await me.show('t3',60,1);me.smear(60,1.15,.5,2.2);await P(70);
    await me.show('t4',50,1);
    await P(70);await me.show('t5',60,1);await P(90);await me.show('t6',70,1);
    await fly
    // ===== quả cầu đập vào kẻ địch: vòng điện nổ (nhịp cuối + KO) =====
    sfx('boom');hitN(8,1);
    C.ring(pt.x,pt.y,HT*2.0,{ms:62});C.flash(pt.x,pt.y,420,.7);
    {const e=C.fx('o2',pt.x,pt.y,{h:HT*1.1,z:12,glow:0});C.an(e,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.25},{opacity:0,transform:'scale(1.5)'}],{duration:420}).then(()=>e.remove())}
    me.glow(0,400);me.lean(0,200);
    await P(420);
    // ===== H. NHẶT VŨ KHÍ LÊN (ngược lại ảnh 5) =====
    await me.show('l6',80,1);await P(70);
    await me.show('l5',70,1);await P(70);
    await me.show('l4',70,1);C.wpOff(80);await P(70);
    await me.show('l3',70,1);await P(70);
    await me.show('l2',70,1);await P(80);
    await me.show('l1',80,1);await P(70);
    await me.show('idle',150);await P(150);
    hid(A,0);
  }catch(e){
    if(e!==EVAB){console.error('Lỗi liên kích Voltra:',e);if(!finalDone&&C.live())impact(t,r,c.c2,'-'+r.dmg,1)}
  }
  finally{hid(A,0);me.end(240);C.done()}
}
function vlPlay(a,t,r,kind){return kind==='fin'&&typeof vlFin==='function'?vlFin(a,t,r):kind==='combo'?vlCombo(a,t,r):(VLN++%2?vlHit2(a,t,r):vlHit1(a,t,r))}
