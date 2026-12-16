/* =====================================================================
 *  SELINA (trước đây: Thiên Thần Ánh Sáng) – thiên thần đôi cánh trắng, tóc bạc dài, vòng hào quang vàng
 *  - Nhân vật này KHÔNG có dạng tiến hoá: hai "dạng" dùng chung một hình.
 *  - Lúc đứng: ảnh động (idle.webp, cắt từ video) – tóc bay, aura trắng cuộn, hào quang sáng.
 *  - Đòn thường (đã xong): hội tụ ánh sáng -> LƯỚT tới kẻ địch -> chém -> lông vũ bung ra ngay chỗ
 *    kẻ địch rồi tàn dần -> LƯỚT về chỗ cũ.
 *  - Liên kích: lao tới -> lông vũ lơ lửng, vệt sáng cuốn lông vũ thành cánh-kiếm (video "lông vũ hoá kiếm") -> chém lên -> vung mạnh ->
 *    chém chữ X -> bổ xuống -> lùi về, lông vũ tan -> VỤ NỔ LIÊN KÍCH dưới chân kẻ địch (video "vụ nổ mạnh mẽ lông":
 *    mũi sáng đâm lên, cột sáng hội tụ, giáo nở như vương miện, lốc lông vũ).
 *  - Kết liễu (ttFin): lướt ra giữa sân -> HOÁ HÌNH (video: vòng phép vàng, lông vũ xoáy, cánh giương rộng, hào quang bùng sáng) ->
 *    quả cầu sáng bay tới chân kẻ địch -> VỤ NỔ KẾT LIỄU (video: vòng phép nở, kiếm giáng xuống cắm quanh, cổng sáng mở, chớp nổ toả tia).
 *  - Bốn đoạn từ video là chuỗi khung RGBA ở /sprites/thienthan/fx/<tr|fb|fs|cb>/, sinh bởi tools/build_selina_fx.py
 *    (kèm public/ttseq.js). Mép khung mờ dần theo hình bầu dục nên không còn vạch cắt thẳng; không có lớp nền tối.
 *  - Kết liễu có lông vũ rơi phủ màn hình (tw1..tw7 + lông nhỏ rơi) và giọng hoá hình selina_tf.mp3 (cắt từ video hoá hình).
 *  Ảnh nằm ở /sprites/thienthan/*.webp ; đổi TTV khi thay ảnh để trình duyệt tải lại.
 * ===================================================================== */
const TTV='b7d40e21';
const TTU=n=>`/sprites/thienthan/${n}.webp?v=${TTV}`;
const TT=(()=>{
  const u=n=>`/sprites/thienthan/${n}.webp?v=${TTV}`;
  return {
    w:590,h:595,        // mọi khung (idle + tư thế) cùng một khổ ảnh, cùng điểm đặt chân
    ax:446,gy:561,      // điểm đặt chân (px trong ảnh): ax = giữa hai bàn chân, gy = mũi giày chạm đất
    // idle.webp: 46 khung, thu về 75% cỡ (442x446) cho nhẹ giải mã; vẫn hiển thị cùng kích thước (giữ tỉ lệ)
    idle:u('idle')+'i75',nho:u('nho'),
    pose:{idle:u('idle')+'i75',p1:u('p1'),p2:u('p2'),p3:u('p3'),p4:u('p4'),p5:u('p5'),p6:u('p6')},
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
// hiệu ứng liên kích còn dùng: ox,oy = góc trái-trên của ảnh trong khung gốc 614x614 (tâm khung = 307,307)
// (lông vũ hoá cánh-kiếm và vụ nổ liên kích nay là chuỗi khung từ video: xem ttSeq bên dưới)
const TTX={
 s3:{src:TTU('s3'),w:580,h:440,ox:7.2,oy:69.6},
 s4:{src:TTU('s4'),w:568,h:474,ox:25.2,oy:62.4},
 s5:{src:TTU('s5'),w:506,h:590,ox:57.0,oy:0.0},
 s6:{src:TTU('s6'),w:506,h:577,ox:56.4,oy:0.0},
 s7:{src:TTU('s7'),w:506,h:563,ox:56.4,oy:7.2},
 s8:{src:TTU('s8'),w:506,h:548,ox:57.0,oy:12.6},
};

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


// tw*: lông vũ rơi phủ màn hình lúc mở đầu kết liễu (thưa -> dày)
const TWF=[1,2,3,4,5,6,7].map(i=>TTU('tw'+i));
NHOM.thienthan.push(...TWF);

// ---------- tải trước các chuỗi khung từ video (hoá hình, vụ nổ kết liễu, lông vũ hoá cánh-kiếm, vụ nổ liên kích) ----------
// chỉ tải về (chưa giải mã) để không giữ hàng trăm MB ảnh đã giải mã trong bộ nhớ; ttSeq giải mã dần lúc chiếu
{const prev=SAU_NAP.thienthan;SAU_NAP.thienthan=()=>Promise.all([prev&&prev(),TTBM?ttPrefetch():Promise.all(Object.keys(TTSEQ).flatMap(k=>Array.from({length:TTSEQ[k].n},(_,i)=>anhKho(ttSqUrl(k,i)).p)))])}

// ---------- diễn viên: một nhân vật, đổi tư thế bằng hoà chồng, bay lướt trên mặt đất ----------
function ttActor(o){
  const {x,y,kid,d,ground}=o;
  const b=document.createElement('div');
  b.style.cssText='position:absolute;left:0;top:0;z-index:8;pointer-events:none;transform-origin:0 0';
  const sh=document.createElement('i');
  sh.style.cssText=`position:absolute;left:${-kid*150}px;top:${-kid*20}px;z-index:6;pointer-events:none;width:${kid*300}px;height:${kid*40}px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.4),transparent 70%);transform-origin:50% 50%;opacity:0`;
  $('#fx').appendChild(sh);$('#fx').appendChild(b);
  let px=x,py=y,lift=0,tw=null,lw=null,cur=null,alive=true,swapT=-1e9,tilt=0,seq=0,shown=0,lastV="";const born=performance.now();
  const step=()=>{
    if(!alive)return;const now=performance.now();
    if(now<HSV.until){const dtf=now-(step.l||now);step.l=now;if(tw)tw.t0+=dtf;if(lw)lw.t0+=dtf;requestAnimationFrame(step);return}step.l=now;
    if(tw){const p=Math.min(1,(now-tw.t0)/tw.ms);px=tw.x0+(tw.x1-tw.x0)*tw.f(p);py=tw.y0+(tw.y1-tw.y0)*tw.f(p);if(p>=1)tw=null}
    if(lw){const p=Math.min(1,(now-lw.t0)/lw.ms);lift=lw.a+(lw.b-lw.a)*lw.f(p);if(p>=1)lw=null}
    const air=Math.min(1,lift/(kid*40)),bob=Math.sin((now-born)/230)*kid*3*air,
      q=Math.min(1,Math.max(0,1-(now-swapT)/160));
    // chỉ ghi style khi giá trị thật sự đổi (đứng yên thì trình duyệt không phải tính lại bố cục mỗi khung)
    const hh=Math.min(1,lift/(kid*120)),
      v=`${px.toFixed(1)}px ${(py-lift-bob).toFixed(1)}px|scale(${(1+q*q*.025).toFixed(4)},${(1-q*q*.02).toFixed(4)})|${tilt*d}deg|${px.toFixed(1)}px ${ground}px|${(1-.35*hh).toFixed(3)}|${(.9-.4*hh).toFixed(3)}`;
    if(v!==lastV){lastV=v;const z=v.split('|');
      b.style.translate=z[0];b.style.transform=z[1];b.style.rotate=z[2];
      sh.style.translate=z[3];sh.style.scale=z[4];sh.style.opacity=z[5]}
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
    // làm mờ cả diễn viên (nhường chỗ cho khung hình từ video, rồi hiện lại)
    fade(op,ms=240){b.animate([{opacity:+getComputedStyle(b).opacity},{opacity:op}],{duration:ms,fill:'forwards',easing:'ease-in-out'})},
    // ảnh tàn: để lại bóng sáng của tư thế hiện tại
    ghost(op=.4,ms=300,col='#fff1b8'){if(!cur||!b.isConnected)return;const g=document.createElement('div');
      g.style.cssText=`position:absolute;left:0;top:0;z-index:7;pointer-events:none;translate:${b.style.translate};rotate:${b.style.rotate};transform-origin:0 0;opacity:${op}`;
      const c=cur.cloneNode(false);c.style.opacity=1;c.style.filter=`brightness(1.5) saturate(.6) drop-shadow(0 0 10px ${col})`;g.appendChild(c);$('#fx').appendChild(g);
      g.animate([{opacity:op},{opacity:0}],{duration:ms,easing:'ease-out'}).finished.then(()=>g.remove(),()=>g.remove())},
    end(ms=220){alive=false;for(const e of [b,sh])e.animate([{opacity:+getComputedStyle(e).opacity||1},{opacity:0}],{duration:ms,fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove())},
    kill(){alive=false;b.remove();sh.remove()}};
  return MID.wrapShow(A,n=>{const f=TTPM[n],u=TT.pose[n];return f&&u&&{s:u,w:f.w,h:f.h,ax:f.ax,gy:f.gy,k:f.k}},
    (n,d)=>{TT.pose[n]=d.s;TTPM[n]={w:d.w,h:d.h,ax:d.ax,gy:d.gy,k:d.k}})}

// ---------- CHUỖI KHUNG TỪ VIDEO (hoá hình / vụ nổ / lông vũ hoá cánh-kiếm) ----------
// Mỗi chuỗi = các khung webp RGBA (nền đen của video đã đổi thành alpha, mép đã mờ để không bị "cắt khung")
// + thời điểm của khung trong video (TTSEQ[k].t, ms). Sinh bởi tools/build_selina_fx.py -> public/ttseq.js.
// ttSeq vẽ lên canvas, hoà tuyến tính hai khung liền kề (hoà cộng trên ảnh nhân alpha) nên chuyển động vẫn mượt
// dù chỉ giữ ~10-20 khung/giây. Điểm neo (ax,ay trong khung video) đặt đúng tại (x,y) trên sân; s = px sân / px video.
// ttClock = đồng hồ chung của một đoạn: dừng khi trúng đòn (HSV), bản đồ [[ms game, ms video],...] cho từng chuỗi,
// và các sự kiện (sát thương, âm thanh, rung màn hình) gắn đúng vào khung đang chiếu.
const ttSqUrl=(k,i)=>TTU(`fx/${k}/${String(i).padStart(2,'0')}`);
// Khung được giải mã thành ImageBitmap ở luồng nền (không chặn luồng chính), chỉ giữ một "cửa sổ" vài khung quanh khung
// đang chiếu rồi giải phóng ngay -> không khựng vì giải mã, không ngốn hàng trăm MB bộ nhớ.
const TTBM=typeof createImageBitmap==='function'&&typeof fetch==='function';
const TTBLOB=new Map();   // url -> Promise<Blob> (tải trước bằng ttPrefetch, chưa giải mã)
const ttBlob=u=>{let p=TTBLOB.get(u);if(!p){p=fetch(u).then(r=>{if(!r.ok)throw r.status;return r.blob()});p.catch(()=>TTBLOB.delete(u));TTBLOB.set(u,p)}return p};
const ttPrefetch=()=>Promise.all(Object.keys(TTSEQ).flatMap(k=>Array.from({length:TTSEQ[k].n},(_,i)=>ttBlob(ttSqUrl(k,i)).catch(()=>0))));
function ttSeq(k,x,y,s,o={}){
  const Q=TTSEQ[k],n=Q.n,cv=document.createElement('canvas');cv.width=Q.w;cv.height=Q.h;
  cv.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||11};left:${x-Q.ax*s}px;top:${y-Q.ay*s}px;width:${Q.vw*s}px;height:${Q.vh*s}px;`+
    `transform-origin:${Q.ax*s}px ${Q.ay*s}px;scale:${o.flip||1} 1;opacity:${o.op??0}`;
  if(o.add)o.add(cv);
  const cx=cv.getContext('2d');let key='',drawn=0,freed=0;
  const AHEAD=8;
  let get,want,ready,free=()=>{};
  if(TTBM){
    const bm=new Array(n).fill(null),pend=new Array(n).fill(null);
    want=i=>{if(i<0||i>=n||bm[i]||pend[i]||freed)return pend[i]||Promise.resolve();
      return pend[i]=ttBlob(ttSqUrl(k,i)).then(b=>createImageBitmap(b)).then(b=>{pend[i]=null;if(freed)b.close();else bm[i]=b},()=>{pend[i]=null})};
    get=i=>bm[i];
    // bỏ các khung đã chiếu qua (giữ lại 1 khung trước để còn hoà)
    const drop=lo=>{for(let m=0;m<lo;m++)if(bm[m]){bm[m].close();bm[m]=null}};
    ready=()=>Promise.race([Promise.all(Array.from({length:Math.min(n,AHEAD)},(_,i)=>want(i))),new Promise(r=>setTimeout(r,3000))]);
    free=()=>{freed=1;for(let m=0;m<n;m++)if(bm[m]){bm[m].close();bm[m]=null}};
    get.drop=drop;
  }else{
    const im=Array.from({length:n},(_,i)=>{const e=new Image();e.decoding='async';e.src=ttSqUrl(k,i);return e}),ok=e=>e.complete&&e.naturalWidth>0;
    want=i=>{const e=im[i];if(e&&ok(e)&&e.decode)e.decode().catch(()=>{})};
    get=i=>ok(im[i])?im[i]:null;
    ready=()=>Promise.race([Promise.all(im.map(e=>ok(e)?0:new Promise(r=>{e.onload=e.onerror=r}))),new Promise(r=>setTimeout(r,3000))]);
  }
  // tự giải phóng khi canvas đã bị gỡ khỏi sân
  const watch=setInterval(()=>{if(drawn&&!cv.isConnected){clearInterval(watch);free()}},1000);
  const S={el:cv,Q,ready,free,
    // vẽ tại thời điểm video tv (ms)
    draw(tv){
      const t=Q.t;let i=0;
      if(tv>=t[n-1])i=n-1;else if(tv>t[0]){let lo=0,hi=n-1;while(hi-lo>1){const m=(lo+hi)>>1;t[m]<=tv?lo=m:hi=m}i=lo}
      const j=Math.min(n-1,i+1),f=j===i?0:Math.min(1,Math.max(0,(tv-t[i])/(t[j]-t[i])));
      for(let m=i;m<=Math.min(n-1,i+AHEAD);m++)want(m);   // giải mã trước vài khung tới (luồng nền)
      if(get.drop)get.drop(i-1);
      const A=get(i),B=f>0?get(j):null;
      if(!A&&drawn)return;                                // khung chưa sẵn sàng: giữ hình cũ thay vì nháy trống
      const kk=i+':'+(B?Math.round(f*24):0)+(A?'':'x');
      if(kk===key)return;key=kk;drawn=1;
      cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.clearRect(0,0,Q.w,Q.h);cx.globalCompositeOperation='lighter';
      if(A){cx.globalAlpha=B?1-f:1;cx.drawImage(A,0,0)}
      if(B){cx.globalAlpha=f;cx.drawImage(B,0,0)}}};
  return S}
// sao chép ảnh đang hiện trên canvas (để làm vệt mờ bám theo lưỡi chém)
function ttCopy(cv){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.style.cssText=cv.style.cssText;c.getContext('2d').drawImage(cv,0,0);return c}
function ttClock(g){
  const C={gt:0,ev:[],sq:[]};
  const lerp=(m,t)=>{if(t<=m[0][0])return m[0][1];for(let i=1;i<m.length;i++)if(t<=m[i][0]){const a=m[i-1],b=m[i];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0])}return m[m.length-1][1]};
  C.at=(ms,fn)=>{C.ev.push({ms,fn,done:0})};
  C.seq=(S,start,map)=>{C.sq.push({S,start,map})};
  C.run=total=>new Promise((res,rej)=>{let prev=performance.now();
    const tick=now=>{
      if(g!==gen){rej(EVAB);return}
      const dt=Math.min(66,now-prev);prev=now;
      if(now>=HSV.until)C.gt+=dt;                                   // trúng đòn: cả chuỗi khung lẫn sự kiện đứng yên
      for(const s of C.sq){const t=C.gt-s.start;if(t>=0&&s.S.el.isConnected)s.S.draw(lerp(s.map,t))}
      for(const e of C.ev)if(!e.done&&C.gt>=e.ms){e.done=1;try{e.fn()}catch(err){console.error(err)}}
      if(C.gt>=total){res();return}
      requestAnimationFrame(tick)};
    requestAnimationFrame(tick)});
  return C}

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
// 8 lùi về, lông vũ tan  9 vụ nổ liên kích dưới chân kẻ địch (đòn kết)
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
  let liftH=0,liftX=0,liftAn=null;
  // nhấc kẻ địch lên h px; x = dời ngang (kéo kẻ địch vào đúng tâm vụ nổ)
  const liftTo=(h,ms,ease='cubic-bezier(.2,.7,.3,1)',x=liftX)=>{const from=liftH,fx0=liftX;liftH=h;liftX=x;const prev=liftAn;
    liftAn=T.animate([{translate:`${fx0}px ${-from}px`},{translate:`${x}px ${-h}px`}],{duration:ms,easing:ease,fill:'forwards'});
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

    // 3) TRIỆU HỒI (video "lông vũ hoá kiếm"): lông vũ lơ lửng -> vệt sáng vàng cuộn lông vũ -> cánh-kiếm thành hình, sáng rực chờ chém
    // chậm ở đầu (dễ nhìn), nhanh ở lúc vệt sáng cuốn lông vũ, giữ ngắn khi cánh đã rõ
    const S={x:stopX+d*DIST*.62,y:footY-IH*.56},sFS=IH*1.3/TTSEQ.fs.ref;
    me.show('q1',120,1);sfx('charge');
    glow(S.x,S.y,IH*.34,1700,{peak:.85,s0:.3});
    const FS=ttSeq('fs',S.x,S.y,sFS,{flip:d,add});await FS.ready();
    FS.draw(TTSEQ.fs.t[0]);an(FS.el,[{opacity:0},{opacity:1}],{duration:260});
    const C1=ttClock(g);C1.seq(FS,0,[[0,667],[330,1042],[900,1800],[1300,2400],[1750,3042],[1950,3292]]);
    C1.at(300,()=>sfx('cast'));
    C1.at(800,()=>ring(S.x,S.y,'#fff3b0'));
    C1.at(1300,()=>{sfx('cast');ring(S.x,S.y,'#fff3b0');glow(S.x,S.y,IH*.5,640,{peak:.85,s0:.5})});
    C1.at(1850,()=>an(FS.el,[{filter:'brightness(1)'},{filter:'brightness(1.5)',offset:.5},{filter:'brightness(1.1)'}],{duration:420,easing:'ease-in-out'}));
    await C1.run(2300);

    // 4) CHÉM LÊN
    me.show('q2',60);me.move(stopX+d*IH*.05,footY,140,'cubic-bezier(.2,.8,.3,1)');
    const s2=FS.el,dx=E.x-S.x,dy=E.y-S.y;
    sfx('fly');me.ghost(.4,300,'#ffe9a0');
    // vệt mờ bám theo lưỡi chém để không bị giật
    {const tv=setInterval(()=>{if(!s2.isConnected)return clearInterval(tv);const c=ttCopy(s2);c.style.transform=getComputedStyle(s2).transform;c.style.opacity=.5;c.style.filter='blur(2px) brightness(1.2)';c.style.zIndex=10;add(c);an(c,[{opacity:.5},{opacity:0}],{duration:240,easing:'ease-out'}).then(()=>c.remove())},34);setTimeout(()=>clearInterval(tv),360)}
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

    // 9) VỤ NỔ LIÊN KÍCH (video "vụ nổ mạnh mẽ lông"): vòng phép mờ dưới chân kẻ địch -> mũi sáng đâm lên -> các cột hội tụ, giáo nở như vương miện -> lốc lông vũ
    // vụ nổ TO HẾT CỠ mà vẫn trọn trong khung: trải từ sát Selina tới mép sân phía kẻ địch (tính cả lúc K.O. máy quay phóng 1.3 lần, lệch 65px),
    // kẻ địch được kéo vào đúng tâm. CBW = nửa bề rộng phần hình thấy được (px video). Chậm ở lúc vòng hiện, đúng nhịp video khi mũi sáng/vương miện bùng ra
    const CBW=610,Zc=r.fatal?1.3:1,Sc=r.fatal?65:0,OXc=SW/2,
      far=OXc+((d>0?SW-6:6)+d*Sc-OXc)/Zc,near=X+d*IH*.12,
      sCB=Math.max(HT*.5/TTSEQ.cb.ref,Math.min(HT*3/TTSEQ.cb.ref,Math.abs(far-near)/2/CBW));
    const G={x:far-d*CBW*sCB,y:gT-HT*.03},pullC=G.x-E.x;
    const CB=ttSeq('cb',G.x,G.y,sCB,{op:1,add});
    const C2=ttClock(g);C2.seq(CB,0,[[0,208],[700,875],[1000,1300],[1500,1800],[1900,2300],[2900,3600]]);
    glow(me.x+d*IH*.2,footY-IH*.55,IH*.16,520,{peak:.8});
    await CB.ready();
    C2.at(0,()=>{sfx('charge');ring(G.x,G.y,'#fff3b0');T.style.zIndex='14';   // kẻ địch nằm TRÊN lớp vụ nổ: đứng giữa vòng phép mà không bị ánh sáng che mất
      liftTo(HT*.03,520,'cubic-bezier(.3,.7,.3,1)',pullC);if(Math.abs(pullC)>8)streak(E.x,G.x,480)});   // ánh sáng kéo kẻ địch vào giữa vòng phép
    C2.at(450,()=>liftTo(HT*.05,400,'ease-out'));
    C2.at(700,()=>{sfx('fly');ring(G.x,G.y,'#fff3b0')});                                  // mũi sáng đâm lên
    C2.at(1000,()=>{liftTo(HT*.14,300,'ease-out');glow(G.x,G.y-HT*.2,HT*.7,500,{peak:.8})});
    C2.at(1430,()=>{hitN(5,1);sfx('boom');flashW(320,.5);glow(G.x,G.y-HT*.3,HT*.9,600,{peak:1});puff(G.x,gT-4,6,60);burst(G.x,G.y-HT*.3,'#fff3b0');liftTo(HT*.34,260)});   // vương miện giáo bùng ra
    C2.at(1900,()=>{sfx('whoosh');ttBits(G.x,G.y-HT*.4,HT,30,0,2)});
    C2.at(2150,()=>liftTo(0,460,'cubic-bezier(.5,0,.9,.6)'));
    C2.at(2650,()=>{an(CB.el,[{opacity:1},{opacity:0}],{duration:420,easing:'ease-in'}).then(()=>CB.el.remove())});
    await C2.run(3050);
    if(liftX)liftTo(0,520,'cubic-bezier(.3,.1,.2,1)',0);                                   // kẻ địch trượt về chỗ cũ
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
// 1 lướt ra giữa sân, ánh sáng hội tụ
// 2 HOÁ HÌNH (video): vòng phép vàng hiện dưới chân, hạt sáng bay lên -> lông vũ xoáy, cánh run -> cánh giương rộng, hào quang bùng sáng
//   (đoạn dựng thời gian: dạo đầu chậm, cánh giương nhanh, rồi giữ dáng cuối)
// 3 quả cầu sáng từ ngực cô bay tới chân kẻ địch
// 4 VỤ NỔ KẾT LIỄU (video): vòng phép nở, kiếm giáng xuống cắm quanh, cổng sáng mở, tụ sáng -> chớp nổ toả tia
// 5 ánh sáng lắng, cô trở về dạng thường và lướt về chỗ cũ
// Mốc thời gian dưới đây là ms của đồng hồ chung C (dừng khi trúng đòn); video hoá hình chạy suốt 0..7600, vụ nổ bắt đầu ở FB0.
async function ttFin(a,t,r){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,c=F(a),
    IH=ih(A),HT=ih(T),kid=IH/TT.h,footY=gnd(A)-(TT.h-TT.gy)*kid,X=homeX(A,a),pt=pos(T),gT=gnd(T),
    st=$('#stage'),SW=st.clientWidth,SH=st.clientHeight,made=[];
  const P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  const add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  // lớp "sàn" nằm DƯỚI nhân vật: lớp tối nền
  const FL=document.createElement('div');FL.className='tt-floor';FL.style.cssText='position:absolute;inset:0;pointer-events:none';
  $('#cam').insertBefore(FL,$('#c0'));made.push(FL);
  const addF=el=>{FL.appendChild(el);made.push(el);return el};
  const sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
  const E={x:pt.x,y:pt.y};
  // chia sát thương: kiếm đầu chạm đất, cổng mở, tụ sáng, chớp nổ (nhịp cuối nhận phần còn lại + K.O.)
  const share=[.16,.2,.2],part=[];let left=r.dmg;
  for(const v of share){const x=Math.max(0,Math.min(left,Math.round(r.dmg*v)));part.push(x);left-=x}part.push(Math.max(0,left));
  let finalDone=false;
  const hitN=(i,big)=>{const fin=i===3;if(fin)finalDone=true;impact(t,r,c.c2,'-'+part[i],fin?1:0);if(big)shakeStage()};
  const an=(e,kf,o={})=>e.animate(kf,{fill:'forwards',easing:'ease-out',...o}).finished.catch(()=>{});
  const glow=(x,y,rad,ms=460,o={})=>{const e=add(document.createElement('i'));
    e.style.cssText=`position:absolute;left:${x-rad}px;top:${y-rad}px;width:${2*rad}px;height:${2*rad}px;border-radius:50%;pointer-events:none;z-index:${o.z||10};background:radial-gradient(circle,#fff 0%,#fff4bd 22%,rgba(255,200,80,.5) 48%,rgba(255,170,40,0) 72%);opacity:0`;
    return an(e,[{opacity:0,transform:`scale(${o.s0??.2})`},{opacity:o.peak??1,transform:'scale(1)',offset:.35},{opacity:0,transform:`scale(${o.s2??1.35})`}],{duration:ms}).then(()=>e.remove())};
  const flashW=(ms=260,op=.55)=>{const e=add(document.createElement('i'));
    e.style.cssText='position:absolute;inset:0;z-index:15;pointer-events:none;background:radial-gradient(circle at 50% 55%,#fff,#fff6cf 60%,rgba(255,235,160,.6));opacity:0';
    return an(e,[{opacity:0},{opacity:op,offset:.18},{opacity:0}],{duration:ms,easing:'ease-out'}).then(()=>e.remove())};
  const ring2=(x,y,col)=>{try{ring(x,y,col)}catch(e){}};
  let liftH=0,liftX=0,liftAn=null;
  // nhấc kẻ địch lên h px; x = dời ngang (kéo kẻ địch vào đúng tâm vụ nổ)
  const liftTo=(h,ms,ease='cubic-bezier(.2,.7,.3,1)',x=liftX)=>{const from=liftH,fx0=liftX;liftH=h;liftX=x;const prev=liftAn;
    liftAn=T.animate([{translate:`${fx0}px ${-from}px`},{translate:`${x}px ${-h}px`}],{duration:ms,easing:ease,fill:'forwards'});
    if(prev)liftAn.ready.then(()=>prev.cancel()).catch(()=>{})};
  const me=ttActor({x:X,y:footY,kid,d,ground:footY});
  const trail=(ms,every=34,op=.3,col)=>{const iv=setInterval(()=>me.ghost(op,300,col),every);setTimeout(()=>clearInterval(iv),ms)};
  // vệt sáng kéo dài sau lưng lúc lướt (khung nhòe chuyển động)
  const streak=(x0,x1,ms)=>{const L=Math.abs(x1-x0),e=add(document.createElement('i'));
    e.style.cssText=`position:absolute;left:${Math.min(x0,x1)}px;top:${footY-IH*.5}px;width:${L}px;height:${IH*.24}px;z-index:7;pointer-events:none;border-radius:50%;filter:blur(4px);transform-origin:${x1>x0?'0':'100%'} 50%;`+
      `background:linear-gradient(${x1>x0?90:270}deg,rgba(255,244,190,0),rgba(255,244,190,.55) 60%,rgba(255,255,255,.95))`;
    an(e,[{opacity:0,scale:'.05 1'},{opacity:.95,scale:'1 1',offset:.55},{opacity:0,scale:'1 .4'}],{duration:ms}).then(()=>e.remove())};

  // ----- bố cục: mọi thứ phải nằm gọn trong khung SAU KHI đòn cuối phóng máy quay; đòn này chỉ phóng nhẹ 1.15 lần, giữ giữa (camKO) để vụ nổ to vẫn trọn khung -----
  const Z=1.15,SHIFT=0,OX=SW/2,uOf=x=>d>0?x:SW-x,xOf=u=>d>0?u:SW-u,uE=uOf(E.x);       // u = khoảng cách tính từ phía người đánh
  const KC=1,sTR=IH*KC/TTSEQ.tr.ref,GROW=1.06,halfW=.78*IH*KC*GROW;   // KC=1: người lúc hoá hình cao bằng lúc đứng yên (đầu tới chân ≈ 0.81 khung idle), không bé đi                                  // sải cánh ≈ 1.56 lần cao người
  const uT=Math.max(uOf(X),halfW+OX+(6+SHIFT-OX)/Z);                                       // chỗ hoá hình: lùi sát mép sân nhất có thể (cánh vừa chạm mép sau khi phóng), cách xa vụ nổ
  const XT=xOf(uT);
  // vụ nổ: to hết cỡ mà vẫn nằm TRỌN trong khung (từ sát cánh Selina tới mép sân phía kẻ địch, không bị mép cắt);
  // kẻ địch được kéo vào đúng tâm vòng phép. FBW = nửa bề rộng phần hình thấy được / bán kính vòng phép
  const FBW=1.02,uN=uT+IH*.12,uF=OX+(SW-6+SHIFT-OX)/Z,
    R=Math.max(HT*.9,Math.min(HT*3.6,(uF-uN)/2/FBW)),sFB=R/TTSEQ.fb.ref,uB=uF-R*FBW;
  const cx=xOf(uB),cy=gT+HT*.12,pullX=cx-E.x;   // hạ vòng phép xuống: tâm vòng nằm ngay dưới chân kẻ địch
  // chỉ nhấc kẻ địch rất ít để chân vẫn chạm vòng phép (người vẫn nằm trong quầng sáng)
  const hTop=HT*.12,lk=hTop/(HT*.36);
  // máy quay lúc K.O.: thay cú phóng 1.3 lần (lệch về phía kẻ địch, cắt mất vụ nổ) bằng phóng nhẹ, giữ giữa
  const camKO=()=>{if(!r.fatal)return;const cm=$('#cam');
    cm.getAnimations().filter(x=>{try{return JSON.stringify(x.effect.getKeyframes()).includes('scale(1.3)')}catch(e){return 0}}).forEach(x=>x.cancel());
    cm.animate([{transform:'scale(1)'},{transform:`scale(${Z}) translateX(${-d*SHIFT/Z}px)`}],{duration:900,fill:'forwards'})};
  // lông vũ nhỏ rơi từ trên xuống khắp màn hình
  const rain=(n,ms0=1300,delay=0)=>{for(let i=0;i<n;i++){
    const e=add(document.createElement('i')),sz=(.035+Math.random()*.045)*SH,x0=Math.random()*SW,sway=(Math.random()-.5)*SW*.12,rot=(Math.random()-.5)*600,ms=ms0+Math.random()*1100;
    e.style.cssText=`position:absolute;left:${x0}px;top:${-sz*2}px;width:${sz*.36}px;height:${sz}px;z-index:14;pointer-events:none;opacity:0;border-radius:50% 50% 50% 50%/85% 85% 15% 15%;background:linear-gradient(170deg,#fff 10%,#fff4c8 55%,#ffd96a);box-shadow:0 0 8px 2px rgba(255,226,140,.8)`;
    e.animate([{opacity:0,transform:'translate(0,0) rotate(0deg)'},{opacity:1,transform:`translate(${sway*.3}px,${SH*.2}px) rotate(${rot*.3}deg)`,offset:.15},
      {opacity:.9,transform:`translate(${sway*.7}px,${SH*.7}px) rotate(${rot*.7}deg)`,offset:.7},{opacity:0,transform:`translate(${sway}px,${SH*1.05}px) rotate(${rot}deg)`}],
      {duration:ms,delay:delay+Math.random()*900,easing:'linear',fill:'backwards'}).finished.then(()=>e.remove(),()=>e.remove())}};
  const savedZ=T.style.zIndex;
  try{
    shout(a,c.ult.replace('LIÊN KÍCH ÁNH SÁNG!','THIÊN QUANG GIÁNG THẾ!'),1);
    document.body.classList.add('ult');
    await me.show('idle',1);hid(A,1);
    const TR=ttSeq('tr',XT,footY,sTR,{flip:d,add}),FB=ttSeq('fb',cx,cy,sFB,{flip:1,op:1,add,z:12});
    // (không còn lớp nền tối như phông video: hiệu ứng đặt thẳng lên sân)

    // ===== 1) LÔNG VŨ RƠI PHỦ MÀN HÌNH + LƯỚT RA GIỮA SÂN =====
    const fl=add(document.createElement('div'));fl.style.cssText='position:absolute;inset:0;z-index:14;pointer-events:none;overflow:hidden;opacity:.7';
    const fi=TWF.map(src=>{const e=new Image();e.src=src;e.draggable=false;e.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;will-change:opacity,transform';fl.appendChild(e);return e});
    fl.animate([{transform:`translateY(${-SH*.07}px)`},{transform:`translateY(${SH*.02}px)`,offset:.6},{transform:`translateY(${SH*.1}px)`}],{duration:3200,easing:'linear',fill:'forwards'});
    (async()=>{try{for(let i=0;i<fi.length;i++){const e=fi[i];
      e.animate([{opacity:0,transform:`translateY(${-SH*.04}px) scale(1.02)`},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:260,fill:'forwards',easing:'ease-out'});
      if(i>0)fi[i-1].animate([{opacity:1},{opacity:0}],{duration:380,fill:'forwards',easing:'ease-in'});
      await P(i<3?210:190)}}catch(e){}})();
    rain(18,1500);
    bigText('✦ THIÊN QUANG GIÁNG THẾ ✦','#fff0b0',2300);
    sfx('cast');
    if(Math.abs(XT-X)>6){sfx('whoosh');streak(X,XT,480);me.move(XT,footY,480,'cubic-bezier(.35,0,.2,1)');trail(460,36,.28,'#fff3b0')}
    glow(XT,footY-IH*.5,IH*.4,700,{peak:.5,s0:.5});
    await Promise.all([TR.ready(),FB.ready(),P(520)]);

    // ===== 2..4) HOÁ HÌNH -> QUẢ CẦU SÁNG -> VỤ NỔ: một đồng hồ chung =====
    const FB0=4100,C=ttClock(g);
    TR.draw(TTSEQ.tr.t[0]);
    // bản đồ [ms game, ms video]: đứng yên -> vòng phép/hạt sáng (chậm) -> lông vũ xoáy -> cánh giương (đúng nhịp video) -> giữ dáng cuối chậm hơn một chút
    // từ lúc cô cất giọng (video 6.15 s) chuỗi chạy đúng tốc độ thật để khớp giọng nói, tới hết video (9.96 s)
    const VOT=4520;
    C.seq(TR,0,[[0,1000],[300,1250],[1500,2700],[2650,4400],[3650,5400],[3900,5600],[VOT,6150],[VOT+3808,9958]]);
    // vụ nổ: vòng phép nở (hơi nhanh) -> kiếm rơi (đúng nhịp) -> tụ sáng ở cổng (nén lại) -> chớp nổ + tia (chậm lại để thấy)
    C.seq(FB,FB0,[[0,167],[700,1000],[900,1250],[1650,2000],[2150,2800],[2250,2950],[2650,3333],[3300,3917]]);
    an(TR.el,[{opacity:0},{opacity:1}],{duration:260});me.fade(0,260);
    glow(XT,footY-IH*.4,IH*.5,520,{peak:.6,s0:.4});
    const chest={x:XT+d*IH*.04,y:footY-IH*.55};
    // -- lông vũ phủ màn hình tan dần khi vòng phép sáng lên; lông vũ nhỏ vẫn rơi suốt đòn
    C.at(700,()=>an(fl,[{opacity:.7},{opacity:0}],{duration:900,easing:'ease-in',fill:'forwards'}).then(()=>fl.remove()));
    C.at(1900,()=>rain(10,1400));C.at(3500,()=>rain(12,1200));C.at(FB0+2200,()=>rain(14,1100));C.at(VOT+2000,()=>rain(10,1400));
    // -- giọng hoá hình (cắt từ video hoá hình), phát đúng lúc cánh giương hết cỡ
    C.at(VOT,()=>{try{VO.play(voCh(a),'selina_tf',{max:1200})}catch(e){}});
    // -- hoá hình
    C.at(80,()=>sfx('charge'));
    C.at(1000,()=>{ring2(XT,footY-IH*.04,'#fff3b0');glow(XT,footY-IH*.1,IH*.5,600,{peak:.55,s0:.4})});          // vòng phép sáng lên
    C.at(1900,()=>{sfx('cast');ring2(chest.x,chest.y,'#fff3b0')});                                                  // lông vũ bắt đầu xoáy
    C.at(2650,()=>{sfx('charge');shakeStage();an(TR.el,[{transform:'scale(1)'},{transform:`scale(${GROW})`}],{duration:1250,easing:'cubic-bezier(.4,0,.2,1)'})});   // cánh bắt đầu nâng -> người lớn dần
    C.at(3500,()=>{sfx('boom');shakeStage();flashW(300,.4);glow(chest.x,chest.y-IH*.1,IH*1.0,640,{peak:.75,s0:.4});ring2(chest.x,chest.y,'#ffffff');ttBits(XT,chest.y,IH,26,0,1.6)});  // cánh giương hết cỡ
    // -- quả cầu sáng bay tới chân kẻ địch
    C.at(3850,()=>{
      sfx('cast');me.ghost(.3,300,'#fff3b0');
      const o=add(document.createElement('i')),rr=Math.max(10,IH*.09);
      o.style.cssText=`position:absolute;left:${chest.x-rr}px;top:${chest.y-rr}px;width:${2*rr}px;height:${2*rr}px;border-radius:50%;z-index:12;pointer-events:none;background:radial-gradient(circle,#fff 0%,#fff6c8 35%,rgba(255,210,90,.55) 62%,rgba(255,190,60,0) 75%);opacity:0`;
      an(o,[{opacity:0,translate:'0 0',scale:.4},{opacity:1,translate:`${(cx-chest.x)*.3}px ${(cy-chest.y)*.2}px`,scale:1.1,offset:.25},{opacity:1,translate:`${cx-chest.x}px ${cy-chest.y}px`,scale:1,offset:.92},{opacity:0,translate:`${cx-chest.x}px ${cy-chest.y}px`,scale:.3}],
        {duration:330,easing:'cubic-bezier(.5,0,.8,.5)'}).then(()=>o.remove());
      streak(chest.x,cx,330)});
    // -- vụ nổ kết liễu
    C.at(FB0,()=>{sfx('charge');T.style.zIndex='14';ring2(cx,cy,'#fff3b0');   // kẻ địch nằm TRÊN lớp vụ nổ: ở giữa vòng phép mà không bị ánh sáng che mất
      glow(cx,cy,R*.3,500,{peak:.7,s0:.3,z:13})});
    C.at(FB0+60,()=>{liftTo(HT*.03,560,'cubic-bezier(.3,.7,.3,1)',pullX);if(Math.abs(pullX)>8)streak(E.x,cx,520)});   // ánh sáng kéo kẻ địch vào giữa vòng phép
    C.at(FB0+880,()=>{sfx('hit');hitN(0,1);liftTo(HT*.13*lk,260);zap(cx-R*.45,cy-HT*.1,3,HT*.4,'#fff3b0',3);puff(cx-R*.45,gT-4,3,40)});   // hai thanh kiếm đầu chạm đất
    C.at(FB0+1090,()=>{sfx('hit');shakeStage();zap(cx+R*.45,cy-HT*.1,3,HT*.4,'#fff3b0',3);puff(cx+R*.45,gT-4,3,40)});
    C.at(FB0+1650,()=>{sfx('boom');flashW(300,.35);hitN(1,1);liftTo(HT*.17*lk,300,'ease-out');glow(cx,cy-HT*.5,HT*1.05,620,{peak:.8,z:13})});   // kiếm cắm đủ, cổng sáng mở
    C.at(FB0+2020,()=>{sfx('charge');hitN(2,1);liftTo(HT*.24*lk,300,'ease-out');burst(cx,cy-HT*.3,'#fff3b0')});                            // tụ sáng
    C.at(FB0+2200,()=>{                                                                                                              // CHỚP NỔ
      sfx('boom');hitN(3,1);camKO();liftTo(hTop,160,'ease-out');flashW(640,.9);
      glow(cx,cy-HT*.5,HT*1.7,720,{peak:1,z:14});ring2(cx,cy,'#ffffff');puff(cx,gT-4,6,60);ttBits(cx,cy-HT*.5,HT*1.2,34,0)});
    C.at(FB0+2700,()=>liftTo(0,520,'cubic-bezier(.5,0,.9,.6)'));
    C.at(FB0+3000,()=>{an(FB.el,[{opacity:1},{opacity:0}],{duration:360,easing:'ease-in'}).then(()=>FB.el.remove())});
    await C.run(VOT+3808+150);

    // ===== 5) ÁNH SÁNG LẮNG, VỀ DẠNG THƯỜNG, LƯỚT VỀ CHỖ CŨ =====
    an(TR.el,[{opacity:1},{opacity:0}],{duration:450,easing:'ease-in'}).then(()=>TR.el.remove());
    me.fade(1,450);me.ghost(.35,420,'#fff3b0');
    if(liftX)liftTo(0,620,'cubic-bezier(.3,.1,.2,1)',0);                                  // kẻ địch trượt về chỗ cũ
    await P(300);
    if(Math.abs(XT-X)>6){sfx('whoosh');streak(XT,X,480);me.move(X,footY,480,'cubic-bezier(.3,.1,.2,1)');trail(440,38,.24,'#fff3b0');await P(520)}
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
