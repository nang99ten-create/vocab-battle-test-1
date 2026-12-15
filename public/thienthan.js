/* =====================================================================
 *  THIÊN THẦN ÁNH SÁNG – thiên thần đôi cánh trắng, tóc bạc dài, vòng hào quang vàng
 *  - Nhân vật này KHÔNG có dạng tiến hoá: hai "dạng" dùng chung một hình.
 *  - Lúc đứng: ảnh động (idle.webp, cắt từ video) – tóc bay, aura trắng cuộn, hào quang sáng.
 *  - Đòn thường (đã xong): hội tụ ánh sáng -> LƯỚT tới kẻ địch -> chém -> lông vũ bung ra ngay chỗ
 *    kẻ địch rồi tàn dần -> LƯỚT về chỗ cũ.
 *  - Liên kích (đã xong): lao tới -> lông vũ xoáy thành cánh-kiếm -> chém lên -> vung mạnh ->
 *    chém chữ X -> bổ xuống -> lùi về, lông vũ tan -> vòng phép lớn hiện dưới chân kẻ địch, mũi sáng đâm lên.
 *  - Kết liễu: CHƯA THIẾT KẾ (chủ game đang làm). Hiện chỉ để trống: ttFin() chỉ trả đòn
 *    (sát thương / K.O.) chứ không có hoạt ảnh. Muốn làm tiếp thì viết vào ttFin.
 *  Ảnh nằm ở /sprites/thienthan/*.webp ; đổi TTV khi thay ảnh để trình duyệt tải lại.
 * ===================================================================== */
const TTV='d41d8cd9';
const TTU=n=>`/sprites/thienthan/${n}.webp?v=${TTV}`;
const TT=(()=>{
  const u=n=>`/sprites/thienthan/${n}.webp?v=${TTV}`;
  return {
    w:590,h:595,        // mọi khung (idle + tư thế) cùng một khổ ảnh, cùng điểm đặt chân
    ax:446,gy:561,      // điểm đặt chân (px trong ảnh): ax = giữa hai bàn chân, gy = mũi giày chạm đất
    idle:u('idle'),nho:u('nho'),
    pose:{idle:u('idle'),p1:u('p1'),p2:u('p2'),p3:u('p3'),p4:u('p4'),p5:u('p5'),p6:u('p6')},
    // lông vũ ở chỗ kẻ địch: f1 xoáy lớn -> f2 xoáy thưa -> f3 lông bay tản
    fx:{f1:{src:u('f1'),w:503,h:511},f2:{src:u('f2'),w:364,h:394},f3:{src:u('f3'),w:444,h:425}}};
})();
Object.assign(TT.pose,{q0:TTU('q0'),q1:TTU('q1'),q2:TTU('q2'),j1:TTU('j1'),j2:TTU('j2'),j3:TTU('j3')});
// khung hình từng tư thế: w,h = cỡ ảnh; ax,gy = điểm đặt chân (căn theo đầu/hào quang cho tư thế bay); k = tỉ lệ so với tư thế đứng
const TTPM={
 idle:{w:590,h:595,ax:446,gy:561,k:1},
 p1:{w:590,h:595,ax:446,gy:561,k:1},
 p2:{w:590,h:595,ax:446,gy:561,k:1},
 p3:{w:590,h:595,ax:446,gy:561,k:1},
 p4:{w:590,h:595,ax:446,gy:561,k:1},
 p5:{w:590,h:595,ax:446,gy:561,k:1},
 p6:{w:590,h:595,ax:446,gy:561,k:1},
 q0:{w:591,h:614,ax:447.6,gy:570.6,k:1.0},
 q1:{w:591,h:614,ax:421.0,gy:546.4,k:1.0811},
 q2:{w:591,h:614,ax:349.3,gy:559.5,k:1.2121},
 j1:{w:614,h:614,ax:370.1,gy:556.4,k:1.3333},
 j2:{w:614,h:614,ax:339.4,gy:556.4,k:1.3333},
 j3:{w:614,h:614,ax:335.1,gy:524.2,k:1.4286},
};
// hiệu ứng liên kích: ox,oy = góc trái-trên của ảnh trong khung gốc 614x614 (tâm khung = 307,307)
const TTX={
 w1:{src:TTU('w1'),w:563,h:562,ox:23.4,oy:33.6},
 w3:{src:TTU('w3'),w:562,h:518,ox:26.4,oy:43.2},
 w4:{src:TTU('w4'),w:533,h:493,ox:44.4,oy:58.2},
 s2:{src:TTU('s2'),w:533,h:493,ox:44.4,oy:58.2},
 s3:{src:TTU('s3'),w:580,h:440,ox:7.2,oy:69.6},
 s4:{src:TTU('s4'),w:568,h:474,ox:25.2,oy:62.4},
 s5:{src:TTU('s5'),w:506,h:590,ox:57.0,oy:0.0},
 s6:{src:TTU('s6'),w:506,h:577,ox:56.4,oy:0.0},
 s7:{src:TTU('s7'),w:506,h:563,ox:56.4,oy:7.2},
 s8:{src:TTU('s8'),w:506,h:548,ox:57.0,oy:12.6},
 r1:{src:TTU('r1'),w:598,h:510,ox:0.0,oy:49.2},
 r2:{src:TTU('r2'),w:557,h:571,ox:28.8,oy:26.4},
 r3:{src:TTU('r3'),w:529,h:598,ox:45.0,oy:16.8},
 r4:{src:TTU('r4'),w:515,h:568,ox:46.2,oy:0.0},
 r5:{src:TTU('r5'),w:592,h:560,ox:17.4,oy:0.6},
 r6:{src:TTU('r6'),w:592,h:560,ox:17.4,oy:1.2},
 r7:{src:TTU('r7'),w:592,h:547,ox:17.4,oy:1.2},
};
// tâm vòng phép trong từng khung gốc 1024x1024 (x,y) và hệ số chỉnh cỡ vòng để các khung liền nhau khớp
const TTR={r1:[505,750,1],r2:[510,865,1],r3:[520,895,1],r4:[490,870,1.2],r5:[555,815,1.12],r6:[555,815,1.12],r7:[555,825,1.12]};

// ---------- đăng ký nhân vật ----------
(()=>{
  const so=CHS.length,TW=400;
  SPR.tt1=SPR.tt2=TT.idle;NHO.tt1=NHO.tt2=TT.nho;
  HOMEAX.tt1=HOMEAX.tt2=TT.ax/TT.w;CARDBB.tt1=CARDBB.tt2=[0,1];
  const sk=['Thiên Quang Lướt Trảm!'],ult='LIÊN KÍCH ÁNH SÁNG!';
  CHS.push({n:'Thiên Thần Ánh Sáng',F:[
    {img:'tt1',tt:1,w:TW,t:'Thiên Thần Ánh Sáng',u:'orb',c1:'#fff6cf',c2:'#ffcf5a',sk,ult},
    {img:'tt2',tt:2,w:TW,t:'Thiên Thần Ánh Sáng',u:'orb',c1:'#ffffff',c2:'#ffd65a',sk,ult}]});
  NHOM_NV[so]='thienthan';
  NHOM.thienthan=[...Object.values(TT.pose),...Object.values(TT.fx).map(f=>f.src),...Object.values(TTX).map(f=>f.src),TT.nho];
  // ảnh thẻ kết liễu: tạm dùng tư thế đứng (liên kích/kết liễu chưa thiết kế)
  CARDS[so]={src:TT.pose.p6,c1:'#fff2b8',c2:'#ffcf5a',zap:'#fff8d8',title:'Thiên Quang Giáng Thế!',r:.75};ganAnhThe(CARDS[so]);
  const c=CHS[so];
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${NHO.tt1}" alt="" draggable="false" style="--w:${c.F[0].w*.62}"></div><b>${c.n}</b><small>Không có dạng tiến hóa</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
})();

// ---------- diễn viên: một nhân vật, đổi tư thế bằng hoà chồng, bay lướt trên mặt đất ----------
function ttActor(o){
  const {x,y,kid,d,ground}=o;
  const b=document.createElement('div');
  b.style.cssText='position:absolute;left:0;top:0;z-index:8;pointer-events:none;transform-origin:0 0';
  const sh=document.createElement('i');
  sh.style.cssText=`position:absolute;left:${-kid*150}px;top:${-kid*20}px;z-index:6;pointer-events:none;width:${kid*300}px;height:${kid*40}px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.4),transparent 70%);transform-origin:50% 50%;opacity:0`;
  $('#fx').appendChild(sh);$('#fx').appendChild(b);
  let px=x,py=y,lift=0,tw=null,lw=null,cur=null,alive=true,swapT=-1e9,tilt=0,seq=0,shown=0;const born=performance.now();
  const step=()=>{
    if(!alive)return;const now=performance.now();
    if(tw){const p=Math.min(1,(now-tw.t0)/tw.ms);px=tw.x0+(tw.x1-tw.x0)*tw.f(p);py=tw.y0+(tw.y1-tw.y0)*tw.f(p);if(p>=1)tw=null}
    if(lw){const p=Math.min(1,(now-lw.t0)/lw.ms);lift=lw.a+(lw.b-lw.a)*lw.f(p);if(p>=1)lw=null}
    const air=Math.min(1,lift/(kid*40)),bob=Math.sin((now-born)/230)*kid*3*air,
      q=Math.min(1,Math.max(0,1-(now-swapT)/160));
    b.style.translate=`${px}px ${py-lift-bob}px`;
    b.style.transform=`scale(${1+q*q*.025},${1-q*q*.02})`;
    b.style.rotate=`${tilt*d}deg`;
    const hh=Math.min(1,lift/(kid*120));
    sh.style.translate=`${px}px ${ground}px`;sh.style.scale=`${1-.35*hh}`;sh.style.opacity=`${.9-.4*hh}`;
    requestAnimationFrame(step)};
  requestAnimationFrame(step);
  const A={
    get x(){return px},get y(){return py},get lift(){return lift},get cur(){return cur},
    async show(name,ms=90){
      ms=Math.min(ms,90);const src=TT.pose[name],f=TTPM[name],k=kid*f.k,i=new Image(),n=++seq;i.src=src;i.draggable=false;
      i.style.cssText=`position:absolute;max-width:none;width:${f.w*k}px;height:${f.h*k}px;left:${-(d>0?f.ax:f.w-f.ax)*k}px;top:${-f.gy*k}px;scale:${d} 1;opacity:0`;
      b.appendChild(i);try{await i.decode()}catch(e){}
      if(!alive||n<shown){i.remove();return}
      shown=n;const old=cur;cur=i;swapT=performance.now();i.dataset.pose=name;
      if(!old||ms<=1){i.style.opacity=1;if(old)old.remove();return i}
      i.style.zIndex=2;old.style.zIndex=1;
      i.animate([{opacity:0},{opacity:1}],{duration:ms,easing:'ease-out',fill:'forwards'}).finished.then(()=>{i.style.opacity=1;old.remove()},()=>old.remove());
      return i},
    move(nx,ny,ms,ease){tw={x0:px,y0:py,x1:nx,y1:ny,t0:performance.now(),ms:Math.max(1,ms),f:easeFn(ease||'cubic-bezier(.45,0,.2,1)')}},
    rise(h,ms,ease){lw={a:lift,b:h,t0:performance.now(),ms:Math.max(1,ms),f:easeFn(ease||'cubic-bezier(.4,0,.2,1)')}},
    tilt(v){tilt=v},
    // ảnh tàn: để lại bóng sáng của tư thế hiện tại
    ghost(op=.4,ms=300,col='#fff1b8'){if(!cur||!b.isConnected)return;const g=document.createElement('div');
      g.style.cssText=`position:absolute;left:0;top:0;z-index:7;pointer-events:none;translate:${b.style.translate};rotate:${b.style.rotate};transform-origin:0 0;opacity:${op}`;
      const c=cur.cloneNode(false);c.style.opacity=1;c.style.filter=`brightness(1.5) saturate(.6) drop-shadow(0 0 10px ${col})`;g.appendChild(c);$('#fx').appendChild(g);
      g.animate([{opacity:op},{opacity:0}],{duration:ms,easing:'ease-out'}).finished.then(()=>g.remove(),()=>g.remove())},
    end(ms=220){alive=false;for(const e of [b,sh])e.animate([{opacity:+getComputedStyle(e).opacity||1},{opacity:0}],{duration:ms,fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove())},
    kill(){alive=false;b.remove();sh.remove()}};
  return A}

// ---------- lông vũ bung ra tại chỗ kẻ địch rồi tàn dần ----------
// (cx,cy) = tâm kẻ địch, hh = chiều cao kẻ địch. Trả về lời hứa khi mọi thứ đã tan hết (~1.5 giây)
function ttFeathers(cx,cy,hh,d){
  const fxl=$('#fx'),done=[];
  const layer=(f,s,t0,ms,o={})=>{
    const e=new Image();e.src=f.src;e.draggable=false;const w=f.w*s,h=f.h*s;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:11;width:${w}px;height:${h}px;left:${cx-w/2+(o.dx||0)}px;top:${cy-h/2+(o.dy||0)}px;opacity:0;filter:drop-shadow(0 0 8px rgba(255,226,140,.8)) brightness(${o.br||1.1})`;
    fxl.appendChild(e);
    const rot=o.rot||0;
    done.push(e.animate([
      {opacity:0,transform:`scale(${o.s0??.45}) rotate(${-rot*.5*d}deg)`,offset:0},
      {opacity:o.peak??1,transform:`scale(${o.s1??1}) rotate(${rot*.25*d}deg)`,offset:o.at??.3},
      {opacity:(o.peak??1)*.7,transform:`scale(${(o.s1??1)*1.05}) rotate(${rot*.6*d}deg)`,offset:.65},
      {opacity:0,transform:`translateY(${o.drift||0}px) scale(${o.s2??1.2}) rotate(${rot*d}deg)`,offset:1}],
      {duration:ms,delay:t0,easing:'ease-out',fill:'backwards'}).finished.then(()=>e.remove(),()=>e.remove()));
    return e};
  // xoáy lớn nổi lên -> thưa dần -> bay tản
  layer(TT.fx.f1,hh*1.2/TT.fx.f1.h,0,760,{rot:70,s0:.35,s1:1,at:.28});
  layer(TT.fx.f2,hh*1.1/TT.fx.f2.h,240,880,{rot:-60,s0:.7,s1:1,peak:1,at:.3,drift:-14,br:1.7});
  layer(TT.fx.f3,hh*1.3/TT.fx.f3.h,480,1050,{rot:30,s0:.8,s1:1.05,peak:1,at:.3,s2:1.3,drift:-40,br:1.9});
  // từng chiếc lông nhỏ rơi / lượn
  for(let i=0;i<22;i++){
    const e=document.createElement('i'),sz=(.09+Math.random()*.08)*hh,a=Math.random()*Math.PI*2,r0=hh*(.05+Math.random()*.18),
      x0=cx+Math.cos(a)*r0,y0=cy+Math.sin(a)*r0*.9,ms=900+Math.random()*700,dl=Math.random()*320,sway=(Math.random()-.5)*hh*.5,
      fall=hh*(.15+Math.random()*.35)*(Math.random()<.5?-1:1),rot=(Math.random()-.5)*540;
    e.style.cssText=`position:absolute;left:${x0}px;top:${y0}px;width:${sz*.34}px;height:${sz}px;z-index:12;pointer-events:none;opacity:0;`+
      'border-radius:50% 50% 50% 50%/85% 85% 15% 15%;background:linear-gradient(170deg,#fff 10%,#fff4c8 55%,#ffd96a);box-shadow:0 0 8px 2px rgba(255,226,140,.8)';
    fxl.appendChild(e);
    done.push(e.animate([
      {opacity:0,transform:'translate(0,0) rotate(0deg) scale(.3)'},
      {opacity:1,transform:`translate(${sway*.3}px,${fall*.2}px) rotate(${rot*.25}deg) scale(1)`,offset:.2},
      {opacity:.9,transform:`translate(${sway*.8}px,${fall*.7}px) rotate(${rot*.7}deg) scale(1)`,offset:.65},
      {opacity:0,transform:`translate(${sway}px,${fall}px) rotate(${rot}deg) scale(.6)`}],
      {duration:ms,delay:dl,easing:'ease-out',fill:'backwards'}).finished.then(()=>e.remove(),()=>e.remove()))}
  return Promise.all(done)}

// ---------- đòn thường: hội tụ -> lướt tới -> chém -> lông vũ -> lướt về ----------
async function ttHit(a,t,r){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,c=F(a),
    IH=ih(A),HT=ih(T),kid=IH/TT.h,footY=gnd(A)-(TT.h-TT.gy)*kid,X=homeX(A,a),pt=pos(T),made=[];
  const P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  const add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  // đứng cách kẻ địch một khoảng: cánh tay chém vươn tới người địch
  const stopX=pt.x-d*(HT*.16+138*kid);
  const me=ttActor({x:X,y:footY,kid,d,ground:footY});
  const ring2=(x,y,col)=>{try{ring(x,y,col)}catch(e){}};
  // vệt sáng kéo dài sau lưng lúc lướt
  const streak=(x0,x1,ms)=>{
    const L=Math.abs(x1-x0),e=add(document.createElement('i'));
    e.style.cssText=`position:absolute;left:${Math.min(x0,x1)}px;top:${footY-IH*.5}px;width:${L}px;height:${IH*.24}px;z-index:7;pointer-events:none;border-radius:50%;filter:blur(4px);transform-origin:${d>0?'0':'100%'} 50%;`+
      `background:linear-gradient(${d>0?90:270}deg,rgba(255,244,190,0),rgba(255,244,190,.55) 60%,rgba(255,255,255,.95))`;
    e.animate([{opacity:0,scale:'.05 1'},{opacity:.95,scale:'1 1',offset:.55},{opacity:0,scale:'1 .4'}],{duration:ms,easing:'ease-out',fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove())};
  const trail=(ms,every=36,op=.34)=>{const iv=setInterval(()=>me.ghost(op,260),every);setTimeout(()=>clearInterval(iv),ms)};
  try{
    shout(a,c.sk[0],1);
    await me.show('idle',1);hid(A,1);
    // 1) hội tụ ánh sáng, hơi lùi lấy đà
    SFX.cast&&SFX.cast();
    me.move(X-d*IH*.03,footY,220,'cubic-bezier(.3,0,.3,1)');
    ring2(X+d*IH*.02,footY-IH*.45,'#fff3b0');
    await me.show('p1',100);await P(190);
    // 2) lướt tới kẻ địch (người nhẹ nghiêng, không chạm đất)
    SFX.whoosh&&SFX.whoosh();
    me.rise(IH*.04,170);me.tilt(6);
    streak(me.x,stopX,420);
    me.move(stopX,footY,300,'cubic-bezier(.55,0,.8,.45)');
    trail(300);
    await me.show('p2',70);await P(120);
    await me.show('p4',60);await P(150);
    // 3) chém trúng
    me.tilt(0);
    await me.show('p3',50);
    SFX.fly&&SFX.fly();
    impact(t,r,c.c2,'-'+r.dmg,0);
    me.ghost(.5,320,'#ffe9a0');
    const fe=ttFeathers(pt.x,pt.y-HT*.04,HT,d);
    await P(160);
    // 4) thu tay, lông vũ tàn dần
    await me.show('p5',100);await P(300);
    // 5) lướt về chỗ cũ
    SFX.whoosh&&SFX.whoosh();
    me.show('p6',90);me.rise(0,430,'cubic-bezier(.3,.1,.2,1)');me.tilt(-3);
    streak(me.x,X,420);trail(380,44,.26);
    me.move(X,footY,420,'cubic-bezier(.25,.1,.15,1)');
    await P(430);me.tilt(0);
    await me.show('idle',160);
    await P(60);
    hid(A,0);
    await Promise.race([fe,P(900)]);
  }catch(e){if(e!==EVAB)throw e}
  finally{hid(A,0);me.end(240);made.forEach(e=>e.isConnected&&e.remove())}
}

// ---------- lông vũ nhỏ rơi / lượn (dùng khi lông vũ tan ra) ----------
function ttBits(cx,cy,hh,n=22,delay=0){
  const fxl=$('#fx'),done=[];
  for(let i=0;i<n;i++){
    const e=document.createElement('i'),sz=(.08+Math.random()*.09)*hh,a=Math.random()*Math.PI*2,r0=hh*(.05+Math.random()*.4),
      x0=cx+Math.cos(a)*r0,y0=cy+Math.sin(a)*r0*.9,ms=1000+Math.random()*800,dl=delay+Math.random()*420,sway=(Math.random()-.5)*hh*.6,
      fall=hh*(.15+Math.random()*.4),rot=(Math.random()-.5)*540;
    e.style.cssText=`position:absolute;left:${x0}px;top:${y0}px;width:${sz*.34}px;height:${sz}px;z-index:12;pointer-events:none;opacity:0;`+
      'border-radius:50% 50% 50% 50%/85% 85% 15% 15%;background:linear-gradient(170deg,#fff 10%,#fff4c8 55%,#ffd96a);box-shadow:0 0 8px 2px rgba(255,226,140,.8)';
    fxl.appendChild(e);
    done.push(e.animate([
      {opacity:0,transform:'translate(0,0) rotate(0deg) scale(.3)'},
      {opacity:1,transform:`translate(${sway*.3}px,${-fall*.25}px) rotate(${rot*.25}deg) scale(1)`,offset:.2},
      {opacity:.85,transform:`translate(${sway*.8}px,${fall*.3}px) rotate(${rot*.7}deg) scale(1)`,offset:.6},
      {opacity:0,transform:`translate(${sway}px,${fall}px) rotate(${rot}deg) scale(.5)`}],
      {duration:ms,delay:dl,easing:'ease-out',fill:'backwards'}).finished.then(()=>e.remove(),()=>e.remove()))}
  return Promise.all(done)}

// ---------- LIÊN KÍCH ----------
// 1 hội tụ  2 lao tới  3 lông vũ xoáy thành cánh-kiếm  4 chém lên  5 vung mạnh  6 chém chữ X  7 bổ xuống
// 8 lùi về, lông vũ tan  9 vòng phép lớn hiện dưới chân kẻ địch, mũi sáng đâm lên (đòn kết)
async function ttCombo(a,t,r){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,c=F(a),
    IH=ih(A),HT=ih(T),kid=IH/TT.h,footY=gnd(A)-(TT.h-TT.gy)*kid,X=homeX(A,a),pt=pos(T),gT=gnd(T),
    st=$('#stage'),SW=st.clientWidth,SH=st.clientHeight,made=[];
  const P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  const add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  const sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
  const E={x:pt.x,y:pt.y},DIST=HT*.32+190*kid,stopX=pt.x-d*DIST;   // đứng xa hơn đòn thường: các tư thế bay của cô to hơn
  // chia sát thương cho 6 nhịp: chém lên, vung, X, X, bổ xuống, vòng phép (nhịp cuối nhận phần còn lại)
  const share=[.10,.14,.09,.09,.20],part=[];let left=r.dmg;
  for(const v of share){const x=Math.max(0,Math.min(left,Math.round(r.dmg*v)));part.push(x);left-=x}part.push(Math.max(0,left));
  let step=0,finalDone=false;
  const hitN=(i,big)=>{const fin=i===5;if(fin)finalDone=true;impact(t,r,c.c2,'-'+part[i],fin?1:0);if(big)shakeStage()};
  const an=(e,kf,o={})=>e.animate(kf,{fill:'forwards',easing:'ease-out',...o}).finished.catch(()=>{});
  const out=(e,ms=160)=>an(e,[{opacity:+getComputedStyle(e).opacity||1},{opacity:0}],{duration:ms,easing:'ease-in'}).then(()=>e.remove());
  // sprite hiệu ứng: điểm (ax,ay) của khung 614x614 đặt tại (px,py) trên sân; cs = tỉ lệ; lật theo hướng đánh
  const fx=(n,px,py,cs,o={})=>{const f=TTX[n],ax=o.ax??307,ay=o.ay??307,e=new Image();e.src=f.src;e.draggable=false;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||11};width:${f.w*cs}px;height:${f.h*cs}px;left:${px+(f.ox-ax)*cs}px;top:${py+(f.oy-ay)*cs}px;transform-origin:${(ax-f.ox)*cs}px ${(ay-f.oy)*cs}px;scale:${o.flip??d} 1;opacity:0;`+(o.css||'');
    return add(e)};
  // quầng sáng
  const glow=(x,y,rad,ms=460,o={})=>{const e=add(document.createElement('i'));
    e.style.cssText=`position:absolute;left:${x-rad}px;top:${y-rad}px;width:${2*rad}px;height:${2*rad}px;border-radius:50%;pointer-events:none;z-index:${o.z||10};background:radial-gradient(circle,#fff 0%,#fff4bd 22%,rgba(255,200,80,.5) 48%,rgba(255,170,40,0) 72%);opacity:0`;
    return an(e,[{opacity:0,transform:`scale(${o.s0??.2})`},{opacity:o.peak??1,transform:'scale(1)',offset:.35},{opacity:0,transform:`scale(${o.s2??1.35})`}],{duration:ms}).then(()=>e.remove())};
  const flashW=(ms=260,op=.55)=>{const e=add(document.createElement('i'));
    e.style.cssText='position:absolute;inset:0;z-index:13;pointer-events:none;background:radial-gradient(circle at 50% 55%,#fff,#fff6cf 60%,rgba(255,235,160,.6));opacity:0';
    return an(e,[{opacity:0},{opacity:op,offset:.18},{opacity:0}],{duration:ms,easing:'ease-out'}).then(()=>e.remove())};
  // kẻ địch bị hất lên / rơi xuống êm (dùng thuộc tính translate riêng, không đụng animation của impact)
  let liftH=0,liftAn=null;
  const liftTo=(h,ms,ease='cubic-bezier(.2,.7,.3,1)')=>{const from=liftH;liftH=h;const prev=liftAn;
    liftAn=T.animate([{translate:`0 ${-from}px`},{translate:`0 ${-h}px`}],{duration:ms,easing:ease,fill:'forwards'});
    if(prev)liftAn.ready.then(()=>prev.cancel()).catch(()=>{})};
  const me=ttActor({x:X,y:footY,kid,d,ground:footY});
  const streak=(x0,x1,ms)=>{const L=Math.abs(x1-x0),e=add(document.createElement('i'));
    e.style.cssText=`position:absolute;left:${Math.min(x0,x1)}px;top:${footY-IH*.5}px;width:${L}px;height:${IH*.24}px;z-index:7;pointer-events:none;border-radius:50%;filter:blur(4px);transform-origin:${d>0?'0':'100%'} 50%;`+
      `background:linear-gradient(${d>0?90:270}deg,rgba(255,244,190,0),rgba(255,244,190,.55) 60%,rgba(255,255,255,.95))`;
    an(e,[{opacity:0,scale:'.05 1'},{opacity:.95,scale:'1 1',offset:.55},{opacity:0,scale:'1 .4'}],{duration:ms}).then(()=>e.remove())};
  const trail=(ms,every=36,op=.34)=>{const iv=setInterval(()=>me.ghost(op,260),every);setTimeout(()=>clearInterval(iv),ms)};
  const savedZ=T.style.zIndex;
  try{
    shout(a,c.ult,1);bigText('✦ LIÊN KÍCH ÁNH SÁNG ✦','#fff0b0',1500);document.body.classList.add('ult');
    await me.show('idle',1);hid(A,1);

    // 1) HỘI TỤ: lùi nhẹ, nắm tay, ánh sáng dồn vào lòng bàn tay
    sfx('cast');
    me.move(X-d*IH*.03,footY,300,'cubic-bezier(.3,0,.3,1)');
    await me.show('q0',90);
    glow(X+d*IH*.16,footY-IH*.42,IH*.2,620,{peak:.9});ring(X+d*IH*.1,footY-IH*.4,'#fff3b0');
    await P(480);

    // 2) LAO TỚI (không chạm đất)
    sfx('whoosh');
    me.rise(IH*.05,180);me.tilt(6);
    streak(me.x,stopX,420);
    me.move(stopX,footY,320,'cubic-bezier(.55,0,.8,.45)');trail(320);
    await me.show('p4',60);await P(320);
    me.tilt(0);

    // 3) TRIỆU HỒI: lông vũ xoáy lại, dần thành hình cánh như lưỡi kiếm trước mặt cô
    const S={x:stopX+d*DIST*.62,y:footY-IH*.56},csW=IH*1.05/614;
    me.show('q1',90);sfx('charge');
    glow(S.x,S.y,IH*.3,900,{peak:.8,s0:.3});
    const w1=fx('w1',S.x,S.y,csW),w3=fx('w3',S.x,S.y,csW),w4=fx('w4',S.x,S.y,csW);
    an(w1,[{opacity:0,transform:'scale(.3) rotate(-120deg)'},{opacity:1,transform:'scale(.9) rotate(-20deg)',offset:.55},{opacity:1,transform:'scale(1) rotate(20deg)'}],{duration:560});
    await P(340);
    an(w3,[{opacity:0,transform:'scale(.82)'},{opacity:1,transform:'scale(.96)',offset:.6},{opacity:1,transform:'scale(1)'}],{duration:380});
    out(w1,300);
    await P(300);
    an(w4,[{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'scale(1.02)',offset:.6},{opacity:1,transform:'scale(1)'}],{duration:300});
    out(w3,260);ring(S.x,S.y,'#fff3b0');
    await P(420);                                   // cánh-kiếm thành hình, rung nhẹ chờ chém
    an(w4,[{transform:'scale(1)',filter:'brightness(1)'},{transform:'scale(1.04)',filter:'brightness(1.5)'},{transform:'scale(1)',filter:'brightness(1)'}],{duration:260,easing:'ease-in-out'});
    await P(220);

    // 4) CHÉM LÊN
    me.show('q2',60);me.move(stopX+d*IH*.05,footY,140,'cubic-bezier(.2,.8,.3,1)');
    const s2=fx('s2',S.x,S.y,csW);
    const dx=E.x-S.x,dy=E.y-S.y;
    s2.style.opacity=1;w4.remove();
    sfx('fly');me.ghost(.4,300,'#ffe9a0');
    setTimeout(()=>{if(g===gen){hitN(0);liftTo(HT*.12,220)}},95);
    await an(s2,[{transform:'translate(0,0) rotate(0deg) scale(1)',opacity:1},
      {transform:`translate(${dx*.55}px,${dy*.55+HT*.22}px) rotate(8deg) scale(1.12)`,opacity:1,offset:.45},
      {transform:`translate(${dx}px,${dy-HT*.5}px) rotate(-26deg) scale(1.25)`,opacity:1,offset:.8},
      {transform:`translate(${dx*1.05}px,${dy-HT*.65}px) rotate(-32deg) scale(1.3)`,opacity:0}],{duration:300,easing:'cubic-bezier(.3,.1,.3,1)'}).then(()=>s2.remove());

    // 5) VUNG MẠNH
    me.show('j1',60);me.move(stopX+d*IH*.09,footY,140);me.rise(IH*.08,140);
    const cs3=HT*2.0/614,s3=fx('s3',E.x-d*HT*.05,E.y,cs3);
    sfx('whoosh');me.ghost(.4,300,'#fff1b8');
    setTimeout(()=>{if(g===gen){hitN(1,1);liftTo(HT*.2,200);glow(E.x,E.y,HT*.5,420,{peak:.8})}},125);
    await an(s3,[{opacity:0,transform:'scale(.7) rotate(-40deg)'},{opacity:1,transform:'scale(1) rotate(-6deg)',offset:.35},
      {opacity:1,transform:'scale(1.1) rotate(16deg)',offset:.68},{opacity:0,transform:'scale(1.2) rotate(26deg)'}],{duration:340}).then(()=>s3.remove());
    await P(40);

    // 6) CHÉM HAI HƯỚNG (chữ X)
    me.show('j2',60);me.move(stopX+d*IH*.06,footY,120);
    const cs4=HT*1.9/614,s4=fx('s4',E.x,E.y,cs4);
    sfx('fly');
    setTimeout(()=>{if(g===gen)hitN(2)},60);
    setTimeout(()=>{if(g===gen){hitN(3,1);sfx('whoosh');me.ghost(.35,260);zap(E.x,E.y,6,HT*.35,'#fff3b0',3)}},170);
    await an(s4,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1.02)',offset:.25},{opacity:1,transform:'scale(1.08)',offset:.62},{opacity:0,transform:'scale(1.16)'}],{duration:380}).then(()=>s4.remove());

    // 7) BỔ XUỐNG: bay vút lên, dồn lực, rồi chém một đường dọc xuyên kẻ địch
    me.show('j3',70);me.rise(IH*.34,260,'cubic-bezier(.2,.8,.3,1)');me.move(stopX+d*IH*.03,footY,260);
    liftTo(HT*.3,280);sfx('charge');
    glow(me.x+d*IH*.1,footY-IH*.34-IH*.6,IH*.25,520,{peak:.9});
    await P(420);
    const csD=Math.min(HT*2.3/614,(gT+HT*.2)/(590*1.0));          // chùm sáng dài từ trên xuống, không vượt quá sân
    const TIP={x:E.x,y:gT-HT*.04},beam=[fx('s5',TIP.x,TIP.y,csD,{ax:384,ay:576,css:'-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 16%);mask-image:linear-gradient(to bottom,transparent 0,#000 16%);'}),
      fx('s6',TIP.x,TIP.y,csD,{ax:384,ay:576,css:'-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 16%);mask-image:linear-gradient(to bottom,transparent 0,#000 16%);'}),
      fx('s7',TIP.x,TIP.y,csD,{ax:384,ay:576,css:'-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 16%);mask-image:linear-gradient(to bottom,transparent 0,#000 16%);'}),
      fx('s8',TIP.x,TIP.y,csD,{ax:384,ay:576,css:'-webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 16%);mask-image:linear-gradient(to bottom,transparent 0,#000 16%);'})];
    sfx('fly');
    beam[0].style.clipPath='inset(0 0 100% 0)';beam[0].style.opacity=1;
    me.ghost(.45,320,'#ffe9a0');
    await an(beam[0],[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0% 0)'}],{duration:110,easing:'cubic-bezier(.5,0,.9,.5)'});
    liftTo(0,110,'ease-in');
    hitN(4,1);sfx('boom');flashW(300,.5);glow(TIP.x,TIP.y-HT*.2,HT*.7,520,{peak:.95});
    puff(TIP.x,gT-4,6,50);
    me.show('j1',70);me.rise(IH*.12,260);
    await P(120);
    // chùm sáng vỡ thành lông vũ rồi tan: s5 -> s6 -> s7 -> s8
    an(beam[1],[{opacity:0},{opacity:1}],{duration:130});await P(110);out(beam[0],150);
    an(beam[2],[{opacity:0},{opacity:1}],{duration:150});await P(130);out(beam[1],150);
    an(beam[3],[{opacity:0},{opacity:1}],{duration:160});await P(130);out(beam[2],150);

    // 8) LÙI VỀ, lông vũ dần tan ra
    sfx('whoosh');
    me.show('p6',90);me.rise(0,440,'cubic-bezier(.3,.1,.2,1)');me.tilt(-3);
    streak(me.x,X,440);trail(400,44,.26);
    me.move(X,footY,440,'cubic-bezier(.25,.1,.15,1)');
    ttBits(E.x,E.y,HT,30,0);
    out(beam[3],700);
    await P(450);me.tilt(0);
    await me.show('q1',90);                       // đứng tại chỗ, giơ tay ra lệnh
    await P(260);

    // 9) VÒNG PHÉP LỚN hiện dưới chân kẻ địch, rồi mũi sáng đâm lên từ dưới
    const G={x:E.x,y:gT-HT*.13},ringW=Math.min(HT*1.9,SW*.5),csR=Math.min(ringW/528,(SH*1.05)/598);
    const rg=(n,o={})=>{const f=TTX[n],[rx,ry,cc]=TTR[n],s=csR*cc,ax=rx*.6,ay=ry*.6,e=new Image();e.src=f.src;e.draggable=false;
      e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||11};width:${f.w*s}px;height:${f.h*s}px;left:${G.x+(f.ox-ax)*s}px;top:${G.y+(f.oy-ay)*s}px;transform-origin:${(ax-f.ox)*s}px ${(ay-f.oy)*s}px;opacity:0;`;
      return add(e)};
    const R=['r1','r2','r3','r4','r5','r6','r7'].map(n=>rg(n));
    glow(me.x+d*IH*.2,footY-IH*.55,IH*.16,520,{peak:.8});sfx('charge');
    // vòng phép nở ra, xoay tụ ánh sáng
    await an(R[0],[{opacity:0,transform:'scale(.25,.1)'},{opacity:1,transform:'scale(.9,.8)',offset:.55},{opacity:1,transform:'scale(1,1)'}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)'});
    ring(G.x,G.y,'#fff3b0');
    await P(260);
    // cột sáng trồi lên
    an(R[1],[{opacity:0,transform:'scaleY(.35)'},{opacity:1,transform:'scaleY(1)'}],{duration:230,easing:'cubic-bezier(.2,.9,.3,1)'});
    out(R[0],230);sfx('fly');liftTo(HT*.06,230);
    await P(230);
    // mũi giáo ánh sáng đâm lên, hất kẻ địch lên không
    an(R[2],[{opacity:0,transform:'scaleY(.6)'},{opacity:1,transform:'scaleY(1)'}],{duration:150,easing:'cubic-bezier(.2,.9,.3,1)'});
    out(R[1],150);liftTo(HT*.34,260);
    await P(150);
    // nổ tung
    an(R[3],[{opacity:0,transform:'scale(.85)'},{opacity:1,transform:'scale(1)'}],{duration:130});
    out(R[2],140);hitN(5,1);sfx('boom');flashW(380,.65);glow(G.x,G.y-HT*.3,HT*.9,600,{peak:1});
    puff(G.x,gT-4,6,60);burst(G.x,G.y-HT*.3,'#fff3b0');
    await P(150);
    liftTo(0,420,'cubic-bezier(.5,0,.9,.6)');
    an(R[4],[{opacity:0},{opacity:1}],{duration:150});out(R[3],150);
    await P(170);
    an(R[5],[{opacity:0},{opacity:1}],{duration:160});out(R[4],160);
    ttBits(G.x,G.y-HT*.4,HT,26,0);
    await P(180);
    an(R[6],[{opacity:0},{opacity:1}],{duration:160});out(R[5],160);
    await P(220);
    out(R[6],420);
    await P(300);
    await me.show('idle',160);await P(60);hid(A,0);
  }catch(e){
    if(e!==EVAB){console.error('Lỗi liên kích Thiên Thần:',e);if(!finalDone&&g===gen)impact(t,r,c.c2,'-'+r.dmg,1)}
  }
  finally{
    hid(A,0);me.end(240);made.forEach(e=>e.isConnected&&e.remove());
    try{liftAn&&liftAn.cancel()}catch(e){}
    T.style.zIndex=savedZ;document.body.classList.remove('ult')}
}

// ---------- KẾT LIỄU: CHƯA THIẾT KẾ – để trống ----------
// Chủ game đang tự thiết kế đòn này. Hiện chỉ trả đòn (sát thương, K.O.) để trận không bị kẹt, KHÔNG có hoạt ảnh.
async function ttFin(a,t,r){impact(t,r,F(a).c2,'-'+r.dmg,1)}

function ttPlay(a,t,r,kind){return({hit:ttHit,combo:ttCombo,fin:ttFin})[kind](a,t,r)}
