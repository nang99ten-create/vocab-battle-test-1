/* =====================================================================
 *  THIÊN THẦN ÁNH SÁNG – thiên thần đôi cánh trắng, tóc bạc dài, vòng hào quang vàng
 *  - Nhân vật này KHÔNG có dạng tiến hoá: hai "dạng" dùng chung một hình.
 *  - Lúc đứng: ảnh động (idle.webp, cắt từ video) – tóc bay, aura trắng cuộn, hào quang sáng.
 *  - Đòn thường (đã xong): hội tụ ánh sáng -> LƯỚT tới kẻ địch -> chém -> lông vũ bung ra ngay chỗ
 *    kẻ địch rồi tàn dần -> LƯỚT về chỗ cũ.
 *  - Liên kích + Kết liễu: CHƯA THIẾT KẾ (chủ game đang làm). Hiện chỉ để trống: ttPlay() chỉ trả
 *    đòn (sát thương / K.O.) chứ không có hoạt ảnh. Muốn làm tiếp thì viết vào ttCombo / ttFin.
 *  Ảnh nằm ở /sprites/thienthan/*.webp ; đổi TTV khi thay ảnh để trình duyệt tải lại.
 * ===================================================================== */
const TTV='180e1851';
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
  NHOM.thienthan=[...Object.values(TT.pose),...Object.values(TT.fx).map(f=>f.src),TT.nho];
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
      ms=Math.min(ms,90);const src=TT.pose[name],k=kid,i=new Image(),n=++seq;i.src=src;i.draggable=false;
      i.style.cssText=`position:absolute;max-width:none;width:${TT.w*k}px;height:${TT.h*k}px;left:${-(d>0?TT.ax:TT.w-TT.ax)*k}px;top:${-TT.gy*k}px;scale:${d} 1;opacity:0`;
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

// ---------- LIÊN KÍCH / KẾT LIỄU: CHƯA THIẾT KẾ – để trống ----------
// Chủ game đang tự thiết kế hai đòn này. Hiện chỉ trả đòn (sát thương, K.O.) để trận không bị kẹt, KHÔNG có hoạt ảnh.
async function ttCombo(a,t,r){impact(t,r,F(a).c2,'-'+r.dmg,1)}
async function ttFin(a,t,r){impact(t,r,F(a).c2,'-'+r.dmg,1)}

function ttPlay(a,t,r,kind){return({hit:ttHit,combo:ttCombo,fin:ttFin})[kind](a,t,r)}
