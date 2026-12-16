/* =====================================================================
 *  NYXARIA – ác quỷ tím, sừng cong, đuôi gai, roi xích gai
 *  - Không có dạng tiến hoá: hai "dạng" dùng chung một hình.
 *  - Lúc đứng: ảnh ĐỘNG (idle.webp, cắt từ video aura) – tóc, tà váy, đuôi, dải lụa tím và roi lay liên tục.
 *  - Đòn thường (nxHit), 8 khung theo kịch bản:
 *      1 Chờ (p3)  2 Lấy đà (p2, ngả vai ra sau)  3 Tích lực (p4, gai roi sáng tím dần, người ngả sau, khuỵu nhẹ)
 *      4 Bắt đầu vung (xoay hông, lao lên, ngả về trước, khung nhòe)  5 Tăng tốc (khung nhòe + vệt sáng tím theo đường roi)
 *      6 Va chạm (p1, roi duỗi theo đường chéo từ trên-trái xuống dưới-phải; tại kẻ địch: tia lửa -> VẾT CHÉM -> chữ X + sét
 *        phân nhánh -> nổ gai tím -> sét tản -> khói tàn)  7 Dư chấn (roi rung, nghiêng về trước, bóng tàn)
 *      8 Thu hồi (p4 roi cuộn bên người -> p5 buông tay, ngẩng cằm -> lùi về chỗ cũ -> idle)
 *    Thời gian: anticipation chậm (~410 ms) -> vung rất nhanh (~110 ms) -> giữ ở đỉnh (~140 ms, gồm hit-stop 38 ms) -> dư chấn -> thu hồi.
 *  - Liên kích và Kết liễu CHƯA thiết kế: tạm dùng đòn chung của game (không có engine riêng).
 *  Ảnh nằm ở /sprites/nyxaria/ ; số đo ảnh ở public/nxdata.js (sinh bởi tools/build_nyxaria.py, đừng sửa tay).
 * ===================================================================== */
const NXV=NXD.v;
const NXU=(n,v)=>`/sprites/nyxaria/${n}.webp?v=${v||NXV}`;   // ảnh vẽ thêm (Gemini) có mã phiên bản riêng: v
// bảng tư thế: w,h = cỡ ảnh (đơn vị idle); ax = giữa hai bàn chân; gy = mũi giày chạm đất; k = tỉ lệ so với idle
const NXP={idle:{src:NXU('idle'),...NXD.idle,k:1}};
for(const n in NXD.pose)NXP[n]={src:NXU(n,NXD.pose[n].v),...NXD.pose[n],k:1};
const NX={w:NXD.idle.w,h:NXD.idle.h,ax:NXD.idle.ax,gy:NXD.idle.gy,nho:NXU('nho')};
// hiệu ứng chém tại kẻ địch: cx,cy = tâm vùng sáng trong ảnh
const NXF={};
for(const n in NXD.fx)NXF[n]={src:NXU('fx/'+n,NXD.fx[n].v),...NXD.fx[n]};
const NXMS=NXD.idle.ms;

// ---------- đăng ký nhân vật ----------
(()=>{
  const so=CHS.length,TW=452;
  SPR.nx1=SPR.nx2=NXP.idle.src;NHO.nx1=NHO.nx2=NX.nho;
  HOMEAX.nx1=HOMEAX.nx2=NX.ax/NX.w;CARDBB.nx1=CARDBB.nx2=[0,1];
  const sk=['Roi Gai Huyền Dạ!'],ult='LIÊN KÍCH BÓNG ĐÊM!';
  CHS.push({n:'Nyxaria',F:[
    {img:'nx1',nx:1,w:TW,t:'Nyxaria',u:'orb',c1:'#e2b8ff',c2:'#a855f7',sk,ult},
    {img:'nx2',nx:2,w:TW,t:'Nyxaria',u:'orb',c1:'#f1d4ff',c2:'#b86bff',sk,ult}]});
  NHOM_NV[so]='nyxaria';
  NHOM.nyxaria=[...Object.values(NXP).map(f=>f.src),...Object.values(NXF).map(f=>f.src),NX.nho];
  // ảnh thẻ kết liễu: tạm dùng tư thế vung roi (liên kích/kết liễu chưa thiết kế)
  CARDS[so]={src:NXP.p1.src,c1:'#e2b8ff',c2:'#a855f7',zap:'#f1d4ff',title:'Bóng Đêm Nuốt Chửng!',r:.75};ganAnhThe(CARDS[so]);
  const c=CHS[so];
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${NHO.nx1}" alt="" draggable="false" style="--w:${c.F[0].w*.62}"></div><b>${c.n}</b><small>Không có dạng tiến hóa</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
})();
// quầng aura tím quanh nhân vật (ảnh động từ video đã tách nền nên quầng sáng của video không còn: thêm quầng nhẹ bằng bóng đổ)
{const st=document.createElement('style');
 st.textContent='.in img[src*="/sprites/nyxaria/idle"]{filter:drop-shadow(0 0 7px rgba(168,85,247,.55)) drop-shadow(0 2px 2px rgba(16,26,40,.42))}';
 document.head.appendChild(st)}

// ---------- diễn viên: đổi tư thế bằng hoà chồng, tween di chuyển / nghiêng, khung nhòe, quầng sáng ----------
function nxActor(o){
  const {x,y,kid,d,ground}=o,AURA='drop-shadow(0 0 7px rgba(168,85,247,.55))';
  const b=document.createElement('div');
  b.style.cssText=`position:absolute;left:0;top:0;z-index:8;pointer-events:none;transform-origin:0 0;filter:${AURA}`;
  const sh=document.createElement('i');
  sh.style.cssText=`position:absolute;left:${-kid*150}px;top:${-kid*20}px;z-index:6;pointer-events:none;width:${kid*300}px;height:${kid*40}px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.4),transparent 70%);transform-origin:50% 50%;opacity:0`;
  $('#fx').appendChild(sh);$('#fx').appendChild(b);
  let px=x,py=y,tw=null,tl=null,cur=null,curP=null,alive=true,swapT=-1e9,tilt=0,seq=0,shown=0,lastV='',squash=0;
  const step=()=>{
    if(!alive)return;const now=performance.now();
    // hit-stop: dừng mọi tween (di chuyển, nghiêng) trong lúc trúng đòn
    if(now<HSV.until){const dtf=now-(step.l||now);step.l=now;if(tw)tw.t0+=dtf;if(tl)tl.t0+=dtf;requestAnimationFrame(step);return}step.l=now;
    if(tw){const p=Math.min(1,(now-tw.t0)/tw.ms);px=tw.x0+(tw.x1-tw.x0)*tw.f(p);py=tw.y0+(tw.y1-tw.y0)*tw.f(p);if(p>=1)tw=null}
    if(tl){const p=Math.min(1,(now-tl.t0)/tl.ms);tilt=tl.a+(tl.b-tl.a)*tl.f(p);if(p>=1)tl=null}
    // nhún nhẹ mỗi lần đổi tư thế (squash) – chỉ ghi style khi giá trị đổi
    const q=Math.min(1,Math.max(0,1-(now-swapT)/150)),sq=squash*q*q;
    const v=`${px.toFixed(1)}px ${py.toFixed(1)}px|scale(${(1+sq*.5).toFixed(4)},${(1-sq).toFixed(4)})|${(tilt*d).toFixed(2)}deg|${px.toFixed(1)}px ${ground}px`;
    if(v!==lastV){lastV=v;const z=v.split('|');
      b.style.translate=z[0];b.style.transform=z[1];b.style.rotate=z[2];sh.style.translate=z[3];sh.style.opacity=.9}
    requestAnimationFrame(step)};
  requestAnimationFrame(step);
  const A={
    get x(){return px},get y(){return py},get cur(){return cur},get tilt(){return tilt},
    async show(name,ms=90,long){
      ms=long?ms:Math.min(ms,90);const f=NXP[name],k=kid*f.k,i=new Image(),n=++seq;i.src=f.src;i.draggable=false;
      // căn chân: điểm (ax,gy) của MỌI tư thế trùng đúng điểm đặt của diễn viên -> không trượt / giật khi đổi khung
      i.style.cssText=`position:absolute;max-width:none;width:${f.w*k}px;height:${f.h*k}px;left:${-(d>0?f.ax:f.w-f.ax)*k}px;top:${-f.gy*k}px;scale:${d} 1;opacity:0;transform-origin:${(d>0?f.ax:f.w-f.ax)*k}px ${f.gy*k}px`;
      b.appendChild(i);try{await i.decode()}catch(e){}
      if(!alive||n<shown){i.remove();return}
      shown=n;const old=cur;cur=i;curP=f;swapT=performance.now();i.dataset.pose=name;
      if(!old||ms<=1){i.style.opacity=1;if(old)old.remove();return i}
      i.style.zIndex=2;old.style.zIndex=1;
      i.animate([{opacity:0},{opacity:1}],{duration:ms,easing:'ease-out',fill:'forwards'}).finished.then(()=>{i.style.opacity=1;old.remove()},()=>old.remove());
      return i},
    move(nx,ny,ms,ease){tw={x0:px,y0:py,x1:nx,y1:ny,t0:performance.now(),ms:Math.max(1,ms),f:easeFn(ease||'cubic-bezier(.45,0,.2,1)')}},
    // nghiêng người quanh bàn chân (dương = ngả về phía trước); ms>0: nghiêng mượt
    lean(v,ms=0,ease){if(ms<=0){tl=null;tilt=v;return}tl={a:tilt,b:v,t0:performance.now(),ms,f:easeFn(ease||'cubic-bezier(.3,.1,.3,1)')}},
    squash(v){squash=v},
    // khung nhòe: bản sao tư thế đang hiện, nhoè + kéo giãn theo hướng đòn rồi tan nhanh
    smear(ms=90,stretch=1.22,op=.6,blur=2.6){if(!cur||!b.isConnected)return;const c=cur.cloneNode(false);
      c.style.opacity=op;c.style.zIndex=3;c.style.filter=`blur(${blur}px) brightness(1.35) saturate(1.5)`;b.appendChild(c);
      c.animate([{transform:'scaleX(1) translateX(0)',opacity:op},{transform:`scaleX(${stretch}) translateX(${kid*10}px)`,opacity:0}],{duration:ms,easing:'ease-out'}).finished.then(()=>c.remove(),()=>c.remove())},
    // gai roi sáng tím dần (tích lực): lv 0..1 (0 = quầng aura thường)
    glow(lv,ms=200){const cs=b.style.filter||AURA;
      b.animate([{filter:cs},{filter:lv?`drop-shadow(0 0 ${7+lv*16}px rgba(190,110,255,${Math.min(1,.55+lv*.45)})) drop-shadow(0 0 ${3+lv*5}px rgba(235,200,255,${lv*.7})) brightness(${1+lv*.18})`:AURA}],{duration:ms,fill:'forwards',easing:'ease-out'})},
    // ảnh tàn tím của tư thế hiện tại
    ghost(op=.4,ms=300,col='#b86bff'){if(!cur||!b.isConnected)return;const g=document.createElement('div');
      g.style.cssText=`position:absolute;left:0;top:0;z-index:7;pointer-events:none;translate:${b.style.translate};rotate:${b.style.rotate};transform-origin:0 0;opacity:${op}`;
      const c=cur.cloneNode(false);c.style.opacity=1;c.style.filter=`brightness(1.4) saturate(1.3) drop-shadow(0 0 10px ${col})`;g.appendChild(c);$('#fx').appendChild(g);
      g.animate([{opacity:op},{opacity:0}],{duration:ms,easing:'ease-out'}).finished.then(()=>g.remove(),()=>g.remove())},
    end(ms=220){alive=false;for(const e of [b,sh])e.animate([{opacity:+getComputedStyle(e).opacity||1},{opacity:0}],{duration:ms,fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove())},
    kill(){alive=false;b.remove();sh.remove()}};
  return MID.wrapShow(A,n=>{const f=NXP[n];return f&&{s:f.src,w:f.w,h:f.h,ax:f.ax,gy:f.gy,k:f.k}},
    (n,dd)=>{NXP[n]={src:dd.s,w:dd.w,h:dd.h,ax:dd.ax,gy:dd.gy,k:dd.k??1}})}

// ---------- vết chém + sét + nổ tím tại chỗ kẻ địch ----------
// (cx,cy) = tâm kẻ địch, hh = chiều cao kẻ địch, d = hướng đòn (1: sang phải). Trả về lời hứa khi mọi khung đã tan (~0.6 s)
// Lịch (ms, tính từ lúc chạm): x1 tia lửa (-45) -> x2 lưỡi chém trên-trái xuống dưới-phải (0) -> x3 chữ X + sét (25) ->
//  x4 nổ gai tím (95) -> x5 sét tản (180) -> x6 khói tàn (290)
function nxSlash(cx,cy,hh,d,sc=1){
  const fxl=$('#fx'),done=[],u=hh*sc/NXF.x3.w;
  const T=[ // khung, trễ, thời lượng, tỉ lệ đầu/cuối, độ sáng đỉnh, vị trí đỉnh (0..1), trôi dọc (px)
    ['x1',-45,95,[.6,1.15],1,.45,0],['x2',0,150,[.82,1.08],1,.3,0],['x3',25,230,[.72,1.12],1,.28,0],
    ['x4',95,230,[.78,1.14],.95,.3,0],['x5',180,320,[.9,1.08],.85,.3,-hh*.03],['x6',290,330,[.95,1.15],.7,.3,-hh*.12]];
  for(const [n,dl,ms,[s0,s1],pk,at,dy] of T){
    const f=NXF[n],e=new Image();e.src=f.src;e.draggable=false;const w=f.w*u,h=f.h*u;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:11;width:${w}px;height:${h}px;left:${cx-f.cx*u}px;top:${cy-f.cy*u}px;opacity:0;`+
      `transform-origin:${f.cx*u}px ${f.cy*u}px;scale:${d} 1;filter:drop-shadow(0 0 8px rgba(168,85,247,.8))`;
    fxl.appendChild(e);
    done.push(e.animate([
      {opacity:0,transform:`translateY(0) scale(${s0})`,offset:0},
      {opacity:pk,transform:`translateY(0) scale(${(s0+s1)/2})`,offset:at},
      {opacity:pk*.6,transform:`translateY(${dy*.5}px) scale(${s1})`,offset:.65},
      {opacity:0,transform:`translateY(${dy}px) scale(${s1*1.04})`,offset:1}],
      {duration:ms,delay:Math.max(0,dl+45),easing:'ease-out',fill:'backwards'}).finished.then(()=>e.remove(),()=>e.remove()))}
  return Promise.all(done)}


// ---------- cầu sét tím (ảnh Gemini o1..o6, nền đen đã tách) ----------
// toạ độ bàn tay cầm roi so với điểm chân (đơn vị ảnh): [dx theo hướng mặt, dy]
const NXH={g3:[61,-399]};
// at: {x,y} hoặc hàm trả về {x,y} (bám theo tay); names: các khung chiếu nối tiếp; ms: thời lượng từng khung; hh: cỡ khung lớn nhất (px)
// hoà chồng hai khung liền kề (không nhảy); fade=1: khung cuối mờ dần rồi tự xoá. Trả về {stop()}.
function nxOrb(at,names,ms,hh,d,fade){
  const big=Math.max(...names.map(n=>NXF[n].h)),u=hh/big,els=[],t0=performance.now(),tot=ms.reduce((s,v)=>s+v,0);let alive=true;
  for(const n of names){const f=NXF[n],e=new Image();e.src=f.src;e.draggable=false;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:11;width:${f.w*u}px;height:${f.h*u}px;opacity:0;mix-blend-mode:screen;scale:${d} 1;transform-origin:${f.cx*u}px ${f.cy*u}px;filter:drop-shadow(0 0 10px rgba(168,85,247,.85))`;
    $('#fx').appendChild(e);els.push([e,f])}
  const step=()=>{if(!alive)return;const now=performance.now();if(now<HSV.until){requestAnimationFrame(step);return}
    const p=fade?now-t0:Math.min(now-t0,tot-1),q=typeof at==='function'?at():at;let acc=0;
    els.forEach(([e,f],i)=>{const s=acc,L=ms[i];acc+=L;
      let o=0;if(p>=s-L*.35&&p<s+L)o=p<s?1-(s-p)/(L*.35):1;
      if(i<els.length-1&&p>s+L*.65)o*=Math.max(0,1-(p-s-L*.65)/(L*.35));
      if(fade&&i===els.length-1&&p>s)o*=Math.max(0,1-(p-s)/L);
      e.style.opacity=o.toFixed(3);e.style.left=(q.x-f.cx*u)+'px';e.style.top=(q.y-f.cy*u)+'px'});
    if(fade&&p>tot){stop();return}requestAnimationFrame(step)};
  const stop=()=>{if(!alive)return;alive=false;els.forEach(([e])=>e.animate([{opacity:+e.style.opacity||0},{opacity:0}],{duration:120}).finished.then(()=>e.remove(),()=>e.remove()))};
  requestAnimationFrame(step);return{stop}}

// ---------- đòn thường: chờ -> lấy đà -> tích lực -> vung -> trúng (vết chém ở kẻ địch) -> dư chấn -> thu hồi ----------
async function nxHit(a,t,r){
  const g=gen,A=$('#c'+a),Tg=$('#c'+t),d=a?-1:1,c=F(a),
    IH=ih(A),HT=ih(Tg),kid=IH/NX.h,footY=gnd(A)-(NX.h-NX.gy)*kid,X=homeX(A,a),pt=pos(Tg),made=[];
  const P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  const add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  // tầm roi: p1 vươn qua bàn chân ~255 đơn vị; đứng cách kẻ địch sao cho đầu roi chạm người địch (đủ gần thì không bước)
  const reach=(NXP.g4.w-NXP.g4.ax)*kid,gapX=HT*.2+reach*.62,
    want=pt.x-d*gapX,stopX=(want-X)*d>0?want:X;
  const me=nxActor({x:X,y:footY,kid,d,ground:footY});
  const ring2=(x,y,col)=>{try{ring(x,y,col)}catch(e){}};
  // vệt sáng tím mỏng theo đường roi (khung 5): đường cong từ trên-trái xuống dưới-phải, dựng bằng khung hiệu ứng x2
  const swish=(x,y,ms,sc=.8,op=.9)=>{
    const f=NXF.x2,u=IH*sc/f.h,e=add(new Image());e.src=f.src;e.draggable=false;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:9;width:${f.w*u}px;height:${f.h*u}px;left:${x-f.cx*u}px;top:${y-f.cy*u}px;opacity:0;transform-origin:${f.cx*u}px ${f.cy*u}px;scale:${d} 1;filter:drop-shadow(0 0 10px rgba(168,85,247,.9)) brightness(1.2)`;
    e.animate([{opacity:0,transform:'scale(.7)'},{opacity:op,transform:'scale(1)',offset:.4},{opacity:0,transform:'scale(1.12)'}],{duration:ms,easing:'ease-out',fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove())};
  let fe=null,orb=null;
  try{
    shout(a,c.sk[0],1);
    await me.show('idle',1);hid(A,1);
    // (bản mới, ảnh Gemini vẽ riêng thân người g1..g6 + cầu sét o1..o6 tách rời; khung giữa RIFE chèn giữa các tư thế)
    // 1) CHỜ – thế sẵn sàng, roi buông thấp bên người
    await me.show('g1',80);await P(110);
    // 2) LẤY ĐÀ – ngả người ra sau, tay cầm roi kéo lên sau vai, roi cuộn sau lưng
    me.lean(-3.5,160);me.move(X-d*IH*.012,footY,160);
    await me.show('g2',80);await P(140);
    // 3) TÍCH LỰC – tay vung qua đầu, roi vắt dài phía sau; cầu sét tím tụ ở bàn tay (o1 -> o2 -> o3)
    SFX.cast&&SFX.cast();
    me.lean(-6,200,'cubic-bezier(.2,.6,.3,1)');me.squash(.03);me.move(X-d*IH*.03,footY,210);me.glow(1,220);
    await me.show('g3',80);
    const hand=()=>({x:me.x+d*NXH.g3[0]*kid,y:footY+NXH.g3[1]*kid});
    orb=nxOrb(hand,['o1','o2','o3'],[70,80,90],IH*.3,d);
    await P(215);
    // 4) VUNG + VA CHẠM – xoay hông lao lên, tay quất thẳng ra trước, roi duỗi ngang; khung nhòe + bóng tàn
    SFX.whoosh&&SFX.whoosh();
    me.glow(.6,60);me.squash(0);orb&&orb.stop();
    me.lean(5,70,'cubic-bezier(.5,0,.9,.3)');me.move(stopX,footY,150,'cubic-bezier(.5,0,.85,.45)');
    me.ghost(.35,240);
    swish(me.x+d*reach*.45,footY-IH*.5,170,.85);
    await me.show('g4',1);me.smear(80,1.32,.65,3.2);await P(95);
    // HIT-STOP 38 ms (impact), vết chém + sét tại kẻ địch, rồi cầu sét nổ tung (o4 -> o5 -> o6)
    me.lean(4,40);
    SFX.slash&&SFX.slash();
    impact(t,r,c.c2,'-'+r.dmg,0);
    fe=nxSlash(pt.x,pt.y-HT*.04,HT*1.05,d);
    nxOrb({x:pt.x,y:pt.y-HT*.05},['o4','o5','o6'],[90,150,260],HT*1.15,d,1);
    ring2(pt.x,pt.y,'#c58bff');
    await P(105);
    // 5) DƯ CHẤN – roi bật ngược thành đường chữ S trước mặt, người vẫn nghiêng tới trước
    me.ghost(.4,260);me.lean(6,110,'cubic-bezier(.2,.8,.3,1)');
    me.move(me.x+d*IH*.035,footY,120,'cubic-bezier(.2,.8,.3,1)');
    await me.show('g5',80);await P(150);
    // 6) THU HỒI – roi rơi xuống đất, đứng thẳng lại, lùi về chỗ cũ, trở lại idle
    me.lean(0,260);me.glow(0,260);
    SFX.whoosh&&SFX.whoosh();
    me.move(X,footY,320,'cubic-bezier(.25,.1,.15,1)');
    await me.show('g6',90);await P(200);
    await me.show('idle',160);
    await P(150);
    hid(A,0);
    await Promise.race([fe,P(500)]);
  }catch(e){if(e!==EVAB)throw e}
  finally{orb&&orb.stop();hid(A,0);me.end(240);made.forEach(e=>e.isConnected&&e.remove())}
}
function nxPlay(a,t,r,kind){return kind==='fin'&&typeof nxFin==='function'?nxFin(a,t,r):kind==='combo'&&typeof nxCombo==='function'?nxCombo(a,t,r):nxHit(a,t,r)}
