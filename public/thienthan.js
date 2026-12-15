/* =====================================================================
 *  SELINA (trước đây: Thiên Thần Ánh Sáng) – thiên thần đôi cánh trắng, tóc bạc dài, vòng hào quang vàng
 *  - Nhân vật này KHÔNG có dạng tiến hoá: hai "dạng" dùng chung một hình.
 *  - Lúc đứng: ảnh động (idle.webp, cắt từ video) – tóc bay, aura trắng cuộn, hào quang sáng.
 *  - Đòn thường (đã xong): hội tụ ánh sáng -> LƯỚT tới kẻ địch -> chém -> lông vũ bung ra ngay chỗ
 *    kẻ địch rồi tàn dần -> LƯỚT về chỗ cũ.
 *  - Liên kích (đã xong): lao tới -> lông vũ xoáy thành cánh-kiếm -> chém lên -> vung mạnh ->
 *    chém chữ X -> bổ xuống -> lùi về, lông vũ tan -> vòng phép lớn hiện dưới chân kẻ địch, mũi sáng đâm lên.
 *  - Kết liễu (ttFin): lông vũ rơi phủ màn hình -> biến hình dần mạnh hơn -> bước lên một bước, đưa tay ->
 *    vòng phép nhỏ dưới chân kẻ địch nở dần -> bốn thanh kiếm giáng xuống, cắm xuống, cổng sáng mở -> lông vũ xoáy, bùng nổ.
 *  Ảnh nằm ở /sprites/thienthan/*.webp ; đổi TTV khi thay ảnh để trình duyệt tải lại.
 * ===================================================================== */
const TTV='10baa4eb';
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
 wq0:{src:TTU('wq0'),w:563,h:562,ox:23.4,oy:33.6},
  wq1:{src:TTU('wq1'),w:558,h:553,ox:23.4,oy:35.4},
  wq2:{src:TTU('wq2'),w:563,h:547,ox:26.4,oy:37.8},
  wq3:{src:TTU('wq3'),w:562,h:518,ox:26.4,oy:43.2},
  wq4:{src:TTU('wq4'),w:556,h:506,ox:26.4,oy:49.2},
  wq5:{src:TTU('wq5'),w:554,h:524,ox:26.4,oy:31.8},
  wq6:{src:TTU('wq6'),w:532,h:493,ox:44.4,oy:58.2},
  wq7:{src:TTU('wq7'),w:534,h:518,ox:42.0,oy:58.2},
  wq8:{src:TTU('wq8'),w:532,h:515,ox:44.4,oy:58.2},
  wq9:{src:TTU('wq9'),w:533,h:493,ox:44.4,oy:58.2},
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
  const so=CHS.length,TW=380;
  SPR.tt1=SPR.tt2=TT.idle;NHO.tt1=NHO.tt2=TT.nho;
  HOMEAX.tt1=HOMEAX.tt2=TT.ax/TT.w;CARDBB.tt1=CARDBB.tt2=[0,1];
  const sk=['Thiên Quang Lướt Trảm!'],ult='LIÊN KÍCH ÁNH SÁNG!';
  CHS.push({n:'Selina',F:[
    {img:'tt1',tt:1,w:TW,t:'Selina',u:'orb',c1:'#fff6cf',c2:'#ffcf5a',sk,ult},
    {img:'tt2',tt:2,w:TW,t:'Selina',u:'orb',c1:'#ffffff',c2:'#ffd65a',sk,ult}]});
  NHOM_NV[so]='thienthan';
  NHOM.thienthan=[...Object.values(TT.pose),...Object.values(TT.fx).map(f=>f.src),...Object.values(TTX).map(f=>f.src),TT.nho];
  // ảnh thẻ kết liễu: tạm dùng tư thế đứng (liên kích/kết liễu chưa thiết kế)
  CARDS[so]={src:TT.pose.p6,c1:'#fff2b8',c2:'#ffcf5a',zap:'#fff8d8',title:'Thiên Quang Giáng Thế!',r:.75};ganAnhThe(CARDS[so]);
  const c=CHS[so];
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${NHO.tt1}" alt="" draggable="false" style="--w:${c.F[0].w*.62}"></div><b>${c.n}</b><small>Không có dạng tiến hóa</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
})();


// ---------- KẾT LIỄU: ảnh biến hình / vòng phép / kiếm rơi / lông vũ ----------
// tf*: các khung biến hình (k = hệ số so với ảnh đứng, ax,gy = điểm đặt chân trong ảnh)
const TTF={tf1:[591,614,279,561,1.2667],tf2:[591,614,279,561,1.2667],tf3:[591,614,279,561,1.2667],tf5:[591,614,279,561,1.2667],
  tf6:[591,614,279,561,1.2667],tf7:[591,614,279,561,1.2667],tf8:[591,614,279,561,1.2667],tf10:[591,614,279,561,1.2667],
  tf11:[864,1152,418,832,1.46],tf12:[734,979,327.25,726.75,1.3765]};
for(const [n,[w,h,ax,gy,k]] of Object.entries(TTF)){TT.pose[n]=TTU(n);TTPM[n]={w,h,ax,gy,k}}
// tc*: vòng phép dưới chân kẻ địch. ax,ay = tâm vòng, rx = bán kính ngang của vòng (px ảnh)
const TTC={tc13:{w:864,h:668,ax:426,ay:541.5,rx:111},tc14:{w:864,h:668,ax:414,ay:558,rx:313},tc15:{w:864,h:668,ax:424.5,ay:450,rx:186},
  tc16b:{w:864,h:667,ax:424.5,ay:561,rx:304},tc17:{w:864,h:667,ax:424.5,ay:561,rx:304},tc18:{w:864,h:667,ax:424.5,ay:561,rx:304},
  tc19:{w:864,h:668,ax:421.5,ay:559.5,rx:307},tc20:{w:864,h:668,ax:417,ay:558.8,rx:330}};
for(const [n,f] of Object.entries(TTC))f.src=TTU(n);
// tsw*: bốn thanh kiếm rơi (toạ độ trong khung tc16); dx,dy = quãng từ vị trí trong khung tới chỗ cắm ở khung tc17
const TSW={A:{w:82,h:398,x0:210,y0:45,dx:50,dy:123},B:{w:53,h:225,x0:324,y0:30,dx:-5,dy:264},
  C:{w:54,h:225,x0:486,y0:75,dx:-3,dy:212},D:{w:78,h:371,x0:556.5,y0:67.5,dx:-48,dy:135}};
for(const [k,f] of Object.entries(TSW))f.src=TTU('tsw'+k);
// tw*: lông vũ rơi phủ màn hình (thưa -> dày)
const TWF=[1,2,3,4,5,6,7].map(i=>TTU('tw'+i));
NHOM.thienthan.push(...Array.from({length:10},(_,k)=>TTU('wq'+k)),...Object.keys(TTF).map(n=>TTU(n)),...Object.values(TTC).map(f=>f.src),...Object.values(TSW).map(f=>f.src),...TWF);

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
    if(now<HSV.until){const dtf=now-(step.l||now);step.l=now;if(tw)tw.t0+=dtf;if(lw)lw.t0+=dtf;requestAnimationFrame(step);return}step.l=now;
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
    async show(name,ms=90,long){
      ms=long?ms:Math.min(ms,90);const src=TT.pose[name],f=TTPM[name],k=kid*f.k,i=new Image(),n=++seq;i.src=src;i.draggable=false;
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
  return MID.wrapShow(A,n=>{const f=TTPM[n],u=TT.pose[n];return f&&u&&{s:u,w:f.w,h:f.h,ax:f.ax,gy:f.gy,k:f.k}},
    (n,d)=>{TT.pose[n]=d.s;TTPM[n]={w:d.w,h:d.h,ax:d.ax,gy:d.gy,k:d.k}})}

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
  layer(TT.fx.f1,hh*2.4/TT.fx.f1.h,0,760,{rot:70,s0:.35,s1:1,at:.28});
  layer(TT.fx.f2,hh*2.2/TT.fx.f2.h,240,880,{rot:-60,s0:.7,s1:1,peak:1,at:.3,drift:-14,br:1.7});
  layer(TT.fx.f3,hh*2.6/TT.fx.f3.h,480,1050,{rot:30,s0:.8,s1:1.05,peak:1,at:.3,s2:1.3,drift:-40,br:1.9});
  // từng chiếc lông nhỏ rơi / lượn
  for(let i=0;i<34;i++){
    const e=document.createElement('i'),sz=(.14+Math.random()*.12)*hh,a=Math.random()*Math.PI*2,r0=hh*(.1+Math.random()*.4),
      x0=cx+Math.cos(a)*r0,y0=cy+Math.sin(a)*r0*.9,ms=900+Math.random()*700,dl=Math.random()*320,sway=(Math.random()-.5)*hh*1.0,
      fall=hh*(.3+Math.random()*.6)*(Math.random()<.5?-1:1),rot=(Math.random()-.5)*540;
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
function ttBits(cx,cy,hh,n=22,delay=0,sc=1){
  hh*=sc;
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

    // 3) TRIỆU HỒI (chậm, dễ nhìn): lông vũ bị hút vào xoáy -> xoáy nở thành cánh -> cánh sáng rực
    // 10 khung liền mạch (4 khung gốc + 6 khung nội suy chuyển động) hoà chồng nhau, cánh lớn dần
    const S={x:stopX+d*DIST*.62,y:footY-IH*.56},csW=IH*1.05/614;
    me.show('q1',120,1);sfx('charge');
    glow(S.x,S.y,IH*.34,1700,{peak:.85,s0:.3});
    const WQ=Array.from({length:10},(_,k)=>fx('wq'+k,S.x,S.y,csW));
    // những chiếc lông nhỏ bay xoáy vào tâm
    for(let i=0;i<18;i++){
      const e=add(document.createElement('i')),sz=IH*(.05+Math.random()*.05),a0=Math.random()*Math.PI*2,r0=IH*(.5+Math.random()*.5),sp=d*(1.1+Math.random()*.6),
        at3=(rr,aa)=>`translate(${Math.cos(aa)*rr}px,${Math.sin(aa)*rr*.8}px)`;
      e.style.cssText=`position:absolute;left:${S.x}px;top:${S.y}px;width:${sz*.36}px;height:${sz}px;z-index:12;pointer-events:none;opacity:0;border-radius:50% 50% 50% 50%/85% 85% 15% 15%;background:linear-gradient(170deg,#fff 10%,#fff4c8 55%,#ffd96a);box-shadow:0 0 8px 2px rgba(255,226,140,.8)`;
      an(e,[{opacity:0,transform:`${at3(r0,a0)} rotate(0deg) scale(.6)`},{opacity:1,transform:`${at3(r0*.55,a0+sp)} rotate(${220*d}deg) scale(1)`,offset:.45},
        {opacity:.9,transform:`${at3(r0*.2,a0+sp*2)} rotate(${460*d}deg) scale(.8)`,offset:.85},{opacity:0,transform:`${at3(0,a0+sp*2.4)} rotate(${560*d}deg) scale(.4)`}],
        {duration:1000+Math.random()*500,delay:Math.random()*650,easing:'cubic-bezier(.4,0,.6,1)'}).then(()=>e.remove());
    }
    const scW=k=>.74+.26*Math.min(1,k/6);
    const STEP=185;
    for(let k=0;k<=6;k++){
      const e=WQ[k],ms=k?STEP*1.05:300;
      an(e,[{opacity:0,transform:`scale(${scW(k-.6)})`},{opacity:1,transform:`scale(${scW(k)})`}],{duration:ms,easing:'ease-out'});
      if(k===3){ring(S.x,S.y,'#fff3b0');sfx('cast')}
      await P(k?STEP:260);
      if(k)WQ[k-1].remove();
    }
    ring(S.x,S.y,'#fff3b0');glow(S.x,S.y,IH*.5,640,{peak:.85,s0:.5});
    // cánh-kiếm thành hình: sáng rực, rung nhẹ chờ chém
    an(WQ[6],[{transform:'scale(1)',filter:'brightness(1)'},{transform:'scale(1.05)',filter:'brightness(1.55)',offset:.5},{transform:'scale(1)',filter:'brightness(1.1)'}],{duration:420,easing:'ease-in-out'});
    await P(460);

    // 4) CHÉM LÊN
    me.show('q2',60);me.move(stopX+d*IH*.05,footY,140,'cubic-bezier(.2,.8,.3,1)');
    const s2=WQ[9],dx=E.x-S.x,dy=E.y-S.y;
    // cánh uốn dần sang thế chém (3 khung liền nhau), không bị đổi hình đột ngột
    for(const k of [7,8,9]){an(WQ[k],[{opacity:0},{opacity:1}],{duration:60,easing:'linear'});await P(50);WQ[k-1].remove()}
    sfx('fly');me.ghost(.4,300,'#ffe9a0');
    // vệt mờ bám theo lưỡi chém để không bị giật
    {const tv=setInterval(()=>{if(!s2.isConnected)return clearInterval(tv);const c=s2.cloneNode(false);c.style.transform=getComputedStyle(s2).transform;c.style.opacity=.5;c.style.filter='blur(2px) brightness(1.2)';c.style.zIndex=10;add(c);an(c,[{opacity:.5},{opacity:0}],{duration:240,easing:'ease-out'}).then(()=>c.remove())},34);setTimeout(()=>clearInterval(tv),360)}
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
    ttBits(E.x,E.y,HT,40,0,2);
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
    ttBits(G.x,G.y-HT*.4,HT,36,0,2);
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

// ---------- KẾT LIỄU: THIÊN QUANG GIÁNG THẾ ----------
// 1 lông vũ rơi phủ màn hình  2 biến hình dần mạnh hơn (kiếm hiện -> toả sáng -> bùng nổ -> dạng cuối)
// 3 bước lên MỘT bước, đưa tay về phía kẻ địch (không lại gần)  4 vòng phép nhỏ hiện dưới chân kẻ địch, nở dần
// 5 tinh thể trồi lên, bốn thanh kiếm giáng xuống  6 kiếm cắm xuống, cổng sáng mở  7 lông vũ xoáy, bùng nổ
async function ttFin(a,t,r){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,c=F(a),
    IH=ih(A),HT=ih(T),kid=IH/TT.h,footY=gnd(A)-(TT.h-TT.gy)*kid,X=homeX(A,a),pt=pos(T),gT=gnd(T),
    st=$('#stage'),SW=st.clientWidth,SH=st.clientHeight,made=[];
  const P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  const add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  // lớp "sàn" nằm DƯỚI nhân vật: vòng phép nhỏ/lớn và tinh thể vẽ ở đây để kẻ địch đứng trong tâm vòng; kiếm giáng xuống (lớp hiệu ứng) thì che lên kẻ địch
  const FL=document.createElement('div');FL.className='tt-floor';FL.style.cssText='position:absolute;inset:0;pointer-events:none';
  $('#cam').insertBefore(FL,$('#c0'));made.push(FL);
  const addF=el=>{FL.appendChild(el);made.push(el);return el};
  const sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
  const E={x:pt.x,y:pt.y};
  // chia sát thương: kiếm đầu chạm đất, kiếm cắm xong, lông vũ xoáy, nổ (nhịp cuối nhận phần còn lại + K.O.)
  const share=[.16,.2,.2],part=[];let left=r.dmg;
  for(const v of share){const x=Math.max(0,Math.min(left,Math.round(r.dmg*v)));part.push(x);left-=x}part.push(Math.max(0,left));
  let finalDone=false;
  const hitN=(i,big)=>{const fin=i===3;if(fin)finalDone=true;impact(t,r,c.c2,'-'+part[i],fin?1:0);if(big)shakeStage()};
  const an=(e,kf,o={})=>e.animate(kf,{fill:'forwards',easing:'ease-out',...o}).finished.catch(()=>{});
  const out=(e,ms=160)=>an(e,[{opacity:+getComputedStyle(e).opacity||1},{opacity:0}],{duration:ms,easing:'ease-in'}).then(()=>e.remove());
  const glow=(x,y,rad,ms=460,o={})=>{const e=add(document.createElement('i'));
    e.style.cssText=`position:absolute;left:${x-rad}px;top:${y-rad}px;width:${2*rad}px;height:${2*rad}px;border-radius:50%;pointer-events:none;z-index:${o.z||10};background:radial-gradient(circle,#fff 0%,#fff4bd 22%,rgba(255,200,80,.5) 48%,rgba(255,170,40,0) 72%);opacity:0`;
    return an(e,[{opacity:0,transform:`scale(${o.s0??.2})`},{opacity:o.peak??1,transform:'scale(1)',offset:.35},{opacity:0,transform:`scale(${o.s2??1.35})`}],{duration:ms}).then(()=>e.remove())};
  const flashW=(ms=260,op=.55)=>{const e=add(document.createElement('i'));
    e.style.cssText='position:absolute;inset:0;z-index:15;pointer-events:none;background:radial-gradient(circle at 50% 55%,#fff,#fff6cf 60%,rgba(255,235,160,.6));opacity:0';
    return an(e,[{opacity:0},{opacity:op,offset:.18},{opacity:0}],{duration:ms,easing:'ease-out'}).then(()=>e.remove())};
  const ring2=(x,y,col)=>{try{ring(x,y,col)}catch(e){}};
  let liftH=0,liftAn=null;
  const liftTo=(h,ms,ease='cubic-bezier(.2,.7,.3,1)')=>{const from=liftH;liftH=h;const prev=liftAn;
    liftAn=T.animate([{translate:`0 ${-from}px`},{translate:`0 ${-h}px`}],{duration:ms,easing:ease,fill:'forwards'});
    if(prev)liftAn.ready.then(()=>prev.cancel()).catch(()=>{})};
  const me=ttActor({x:X,y:footY,kid,d,ground:footY});
  const trail=(ms,every=34,op=.3,col)=>{const iv=setInterval(()=>me.ghost(op,300,col),every);setTimeout(()=>clearInterval(iv),ms)};
  // điểm trên người cô (fx,fy tính theo bề cao IH, từ chân lên)
  const at=(fx,fy)=>({x:me.x+d*fx*IH,y:footY-me.lift-fy*IH});
  // lông vũ nhỏ rơi xuống khắp màn hình
  const rain=(n,ms0=1300,delay=0)=>{for(let i=0;i<n;i++){
    const e=add(document.createElement('i')),sz=(.035+Math.random()*.045)*SH,x0=Math.random()*SW,sway=(Math.random()-.5)*SW*.12,rot=(Math.random()-.5)*600,ms=ms0+Math.random()*1100;
    e.style.cssText=`position:absolute;left:${x0}px;top:${-sz*2}px;width:${sz*.36}px;height:${sz}px;z-index:14;pointer-events:none;opacity:0;border-radius:50% 50% 50% 50%/85% 85% 15% 15%;background:linear-gradient(170deg,#fff 10%,#fff4c8 55%,#ffd96a);box-shadow:0 0 8px 2px rgba(255,226,140,.8)`;
    e.animate([{opacity:0,transform:'translate(0,0) rotate(0deg)'},{opacity:1,transform:`translate(${sway*.3}px,${SH*.2}px) rotate(${rot*.3}deg)`,offset:.15},
      {opacity:.9,transform:`translate(${sway*.7}px,${SH*.7}px) rotate(${rot*.7}deg)`,offset:.7},{opacity:0,transform:`translate(${sway}px,${SH*1.05}px) rotate(${rot}deg)`}],
      {duration:ms,delay:delay+Math.random()*900,easing:'linear',fill:'backwards'}).finished.then(()=>e.remove(),()=>e.remove())}};
  // sprite vòng phép: tâm vòng đặt tại (cx,cy), bán kính ngang = R px (ban đầu opacity 0)
  const rs=(n,cx,cy,R,o={})=>{const f=TTC[n],s=R/f.rx,e=new Image();e.src=f.src;e.draggable=false;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||11};width:${f.w*s}px;height:${f.h*s}px;left:${cx-f.ax*s}px;top:${cy-f.ay*s}px;transform-origin:${f.ax*s}px ${f.ay*s}px;opacity:0;`;
    return o.floor?addF(e):add(e)};
  const savedZ=T.style.zIndex;
  try{
    shout(a,c.ult.replace('LIÊN KÍCH ÁNH SÁNG!','THIÊN QUANG GIÁNG THẾ!'),1);
    document.body.classList.add('ult');
    await me.show('idle',1);hid(A,1);

    // ===== 1) LÔNG VŨ RƠI PHỦ KÍN MÀN HÌNH =====
    const dim=addF(document.createElement('i'));dim.style.cssText='position:absolute;inset:0;z-index:1;pointer-events:none;background:radial-gradient(circle at 50% 60%,rgba(20,12,40,.25),rgba(8,4,22,.62));opacity:0';
    an(dim,[{opacity:0},{opacity:1}],{duration:1500,easing:'ease-in-out'});
    bigText('✦ THIÊN QUANG GIÁNG THẾ ✦','#fff0b0',2300);
    sfx('cast');
    const fl=add(document.createElement('div'));fl.style.cssText='position:absolute;inset:0;z-index:14;pointer-events:none;overflow:hidden;opacity:.72';
    const fi=TWF.map((src,i)=>{const e=new Image();e.src=src;e.draggable=false;e.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;will-change:opacity,transform';fl.appendChild(e);return e});
    fl.animate([{transform:`translateY(${-SH*.07}px)`},{transform:`translateY(${SH*.02}px)`,offset:.6},{transform:`translateY(${SH*.1}px)`}],{duration:3000,easing:'linear',fill:'forwards'});
    rain(16,1500);
    // các khung lông vũ nối nhau bằng hoà chồng + trượt nhẹ -> cảm giác lông vũ cứ thế rơi dày dần
    for(let i=0;i<fi.length;i++){
      const e=fi[i];e.animate([{opacity:0,transform:`translateY(${-SH*.04}px) scale(1.02)`},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:260,fill:'forwards',easing:'ease-out'});
      if(i>0)fi[i-1].animate([{opacity:1},{opacity:0}],{duration:380,fill:'forwards',easing:'ease-in'});
      await P(i<3?210:190)}
    // cô khẽ nâng người, ánh sáng hội tụ trong lúc lông vũ phủ đầy
    me.rise(IH*.025,500,'ease-in-out');
    glow(at(.1,.6).x,at(.1,.6).y,IH*.35,700,{peak:.55,s0:.5});
    await P(260);
    // ===== 2) BIẾN HÌNH – mạnh dần lên =====
    sfx('charge');
    const sh=(n,ms,pulse)=>{me.show(n,ms,1);if(pulse){const b=at(0,.5);glow(b.x,b.y,IH*pulse,520,{peak:.8,s0:.5})}};
    fl.animate([{opacity:.72},{opacity:0}],{duration:900,delay:0,easing:'ease-in',fill:'forwards'});
    sh('tf1',280,.35);me.ghost(.35,360,'#fff3b0');await P(300);
    sh('tf2',240);ring2(at(.05,.78).x,at(.05,.78).y,'#fff3b0');await P(250);
    sh('tf3',240,.38);await P(250);
    sh('tf5',260);sfx('charge');me.rise(IH*.045,420,'ease-out');ring2(at(.05,.78).x,at(.05,.78).y,'#fff3b0');await P(300);
    sh('tf6',240,.5);shakeStage();me.ghost(.4,360,'#fff0a0');await P(240);
    sh('tf7',240,.55);ring2(me.x,footY-me.lift-IH*.1,'#ffe9a0');await P(220);
    // bùng nổ ánh sáng
    sh('tf8',200,.7);sfx('boom');shakeStage();glow(at(.05,.55).x,at(.05,.55).y,IH*.9,620,{peak:.85,s0:.3});await P(200);
    me.show('tf10',170,1);flashW(520,.8);ring2(at(.05,.55).x,at(.05,.55).y,'#ffffff');await P(170);
    me.show('tf11',230,1);me.rise(IH*.07,380,'ease-out');glow(at(.05,.6).x,at(.05,.6).y,IH*.8,700,{peak:.7,s0:.5});rain(8,1000);await P(300);
    me.show('tf12',260,1);sfx('charge');me.ghost(.35,420,'#fff3b0');await P(420);

    // ===== 3) BƯỚC LÊN MỘT BƯỚC (không lại gần kẻ địch), đưa tay về phía trước =====
    // bước NGẮN thôi: cô chỉ nhích lên một chút, luôn cách mép vòng phép một khoảng hở
    const D0=Math.abs(E.x-X),HALF=IH*.34,GAP=IH*.12,Rmin=HT*1.0,Rmax=Math.min(SW*.3,HT*2.0),
      stepLen=Math.max(0,Math.min(IH*.09,D0-HALF-GAP-Rmin)),
      stepX=X+d*stepLen;
    // vòng phép thu nhỏ vừa đủ để mép vòng không chạm tới cô
    const Rfit=Math.max(Rmin,Math.min(Rmax,D0-stepLen-HALF-GAP));
    sfx('whoosh');
    me.move(stepX,footY,360,'cubic-bezier(.35,0,.2,1)');me.tilt(3);trail(420,36,.26,'#ffe9a0');
    await P(stepLen>4?440:120);me.tilt(0);
    const hand=at(.62,.62);
    glow(hand.x,hand.y,IH*.2,620,{peak:.9,s0:.3});ring2(hand.x,hand.y,'#fff3b0');
    await P(160);

    // ===== 4) VÒNG PHÉP NHỎ HIỆN DƯỚI CHÂN KẺ ĐỊCH, NỞ DẦN =====
    const R=Rfit,cx=E.x,cy=gT-HT*.02;
    // tia sáng nối bàn tay cô tới tâm vòng
    const lk=add(document.createElement('i')),dxL=cx-hand.x,dyL=cy-hand.y,len=Math.hypot(dxL,dyL),ang=Math.atan2(dyL,dxL)*180/Math.PI;
    lk.style.cssText=`position:absolute;left:${hand.x}px;top:${hand.y-3}px;width:${len}px;height:6px;border-radius:3px;z-index:11;pointer-events:none;transform-origin:0 50%;rotate:${ang}deg;background:linear-gradient(90deg,rgba(255,255,255,.95),rgba(255,236,160,.8) 60%,rgba(255,220,120,0));filter:blur(1.2px);opacity:0`;
    an(lk,[{opacity:0,scale:'0 1'},{opacity:1,scale:'1 1',offset:.5},{opacity:.7,scale:'1 1',offset:.8},{opacity:0,scale:'1 .3'}],{duration:620,easing:'ease-out'}).then(()=>lk.remove());
    const c13=rs('tc13',cx,cy,R*.9,{floor:1,z:2}),c14=rs('tc14',cx,cy,R,{floor:1,z:2}),c15=rs('tc15',cx,cy,R,{floor:1,z:3}),c16=rs('tc16b',cx,cy,R),c17=rs('tc17',cx,cy,R),c18=rs('tc18',cx,cy,R),c19=rs('tc19',cx,cy,R),c20=rs('tc20',cx,cy,R*1.05);
    sfx('charge');glow(cx,cy,R*.3,500,{peak:.7,s0:.3,z:12});
    // vòng nhỏ lúc đầu: tc13 (vòng ~0.35R) phình dần
    an(c13,[{opacity:0,transform:'scale(.22)'},{opacity:1,transform:'scale(.34)',offset:.3},{opacity:1,transform:'scale(.55)'}],{duration:620,easing:'cubic-bezier(.2,.8,.3,1)'});
    await P(380);
    // vòng lớn dần: tc14 hoà vào trong lúc tc13 mờ đi – vòng cứ nở liền mạch
    an(c14,[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(.72)',offset:.35},{opacity:1,transform:'scale(.9)'}],{duration:640,easing:'cubic-bezier(.2,.8,.3,1)'});
    an(c13,[{opacity:1,transform:'scale(.55)'},{opacity:0,transform:'scale(.9)'}],{duration:360,easing:'ease-in'}).then(()=>c13.remove());
    liftTo(HT*.03,500,'ease-out');
    await P(520);
    ring2(cx,cy,'#fff3b0');
    an(c14,[{transform:'scale(.9)'},{transform:'scale(1)'}],{duration:280,easing:'ease-out'});
    await P(220);

    // ===== 5) TINH THỂ TRỒI LÊN, KIẾM GIÁNG XUỐNG =====
    an(c15,[{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'scale(1)'}],{duration:220,easing:'ease-out'});
    an(c14,[{opacity:1},{opacity:.0}],{duration:280,easing:'ease-in'}).then(()=>c14.remove());
    sfx('fly');liftTo(HT*.09,360,'ease-out');shakeStage();glow(cx,cy-HT*.2,HT*.8,520,{peak:.6,z:12});
    await P(300);
    // nền (không còn kiếm) + bốn thanh kiếm tách riêng rơi từ trên xuống
    const f16=TTC.tc16b,s16=R/f16.rx,sw=[];
    for(const k of ['A','D','B','C']){
      const f=TSW[k],w=f.w*s16,h=f.h*s16,left=cx+(f.x0-f16.ax)*s16,top=cy+(f.y0-f16.ay)*s16;
      const mk=(trailing)=>{const e=new Image();e.src=f.src;e.draggable=false;
        e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${trailing?11:12};width:${w}px;height:${h}px;left:${left}px;top:${top}px;transform-origin:50% 100%;opacity:0;`+(trailing?'filter:blur(2.5px) brightness(1.4);':'');return add(e)};
      sw.push({k,e:mk(0),tr:mk(1),w,h,left,top,dx:f.dx*s16,dy:f.dy*s16})}
    an(c16,[{opacity:0},{opacity:1}],{duration:200});an(c15,[{opacity:1},{opacity:0}],{duration:240,easing:'ease-in'}).then(()=>c15.remove());
    sfx('charge');
    const FALL=[430,420,400,390],DEL=[0,70,150,210];let landed=0;
    const landing=sw.map((o,i)=>(async()=>{
      await P(DEL[i]);
      const y0=-(o.top+o.h+30),kf=[{translate:`0 ${y0}px`,opacity:0,scale:'1 1.1'},{translate:`${o.dx*.15}px ${y0*.5}px`,opacity:1,scale:'1 1.3',offset:.25},
        {translate:`${o.dx*.5}px ${o.dy*.35}px`,opacity:1,scale:'1 1.2',offset:.8},{translate:`${o.dx}px ${o.dy}px`,opacity:1,scale:'1 1'}],
        opt={duration:FALL[i],easing:'cubic-bezier(.5,.05,.85,.5)',fill:'forwards'};
      o.tr.animate(kf.map(k=>({...k,opacity:k.opacity*.5})),{...opt,delay:26});o.tr.animate([{filter:'blur(2.5px)'}],{duration:1,fill:'forwards'});
      await o.e.animate(kf,opt).finished.catch(()=>{});
      if(g!==gen)return;
      const tx=o.left+o.w/2+o.dx,ty=o.top+o.h+o.dy;
      glow(tx,ty,HT*.45,420,{peak:.9,s0:.3,z:13});puff(tx,ty,3,40);zap(tx,ty-HT*.1,3,HT*.4,'#fff3b0',3);sfx('hit');
      o.tr.remove();landed++;
      if(landed===1){hitN(0,1);liftTo(HT*.13,260)}else if(landed<4){shakeStage()}
    })());
    await Promise.all(landing);

    // ===== 6) KIẾM CẮM XUỐNG – CỔNG SÁNG MỞ RA =====
    sfx('boom');flashW(380,.6);shakeStage();hitN(1,1);liftTo(HT*.17,300,'ease-out');
    an(c17,[{opacity:0,transform:'scale(.97)'},{opacity:1,transform:'scale(1)'}],{duration:170});
    sw.forEach(o=>out(o.e,150));out(c16,150);
    glow(cx,cy-HT*.45,HT*1.05,620,{peak:.9,z:13});ring2(cx,cy,'#fff3b0');
    await P(300);
    an(c18,[{opacity:0},{opacity:1}],{duration:200});out(c17,220);
    glow(cx,cy-HT*.6,HT*1.25,560,{peak:.8,z:13});
    await P(260);

    // ===== 7) LÔNG VŨ XOÁY, BÙNG NỔ =====
    an(c19,[{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'scale(1.02)'}],{duration:240});out(c18,260);
    sfx('charge');hitN(2,1);liftTo(HT*.22,300,'ease-out');
    burst(cx,cy-HT*.3,'#fff3b0');rain(6,1000);
    await P(300);
    an(c20,[{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'scale(1.12)'}],{duration:260,easing:'cubic-bezier(.2,.9,.3,1)'});out(c19,240);
    flashW(620,.92);sfx('boom');shakeStage();
    await P(110);
    hitN(3,1);liftTo(HT*.34,160,'ease-out');
    glow(cx,cy-HT*.5,HT*1.7,720,{peak:1,z:13});ring2(cx,cy,'#ffffff');
    ttBits(cx,cy-HT*.5,HT*1.2,34,0);puff(cx,gT-4,6,60);
    await P(240);
    liftTo(0,520,'cubic-bezier(.5,0,.9,.6)');
    an(c20,[{opacity:1,transform:'scale(1.12)'},{opacity:.0,transform:'scale(1.3)'}],{duration:900,easing:'ease-in'}).then(()=>c20.remove());
    // cô trở về dạng thường, lùi lại chỗ cũ, ánh sáng lắng xuống
    me.show('idle',360,1);me.ghost(.35,420,'#fff3b0');
    an(dim,[{opacity:1},{opacity:0}],{duration:900,easing:'ease-in-out'});
    me.rise(0,520,'cubic-bezier(.3,.1,.2,1)');
    await P(260);
    sfx('whoosh');me.move(X,footY,480,'cubic-bezier(.3,.1,.2,1)');trail(440,38,.24,'#fff3b0');
    await P(520);
    await me.show('idle',160);await P(80);hid(A,0);
  }catch(e){
    if(e!==EVAB){console.error('Lỗi kết liễu Selina:',e);if(!finalDone&&g===gen)impact(t,r,c.c2,'-'+r.dmg,1)}
  }
  finally{
    hid(A,0);me.end(240);made.forEach(e=>e.isConnected&&e.remove());
    try{liftAn&&liftAn.cancel()}catch(e){}
    T.style.zIndex=savedZ;document.body.classList.remove('ult')}
}

function ttPlay(a,t,r,kind){return({hit:ttHit,combo:ttCombo,fin:ttFin})[kind](a,t,r)}
