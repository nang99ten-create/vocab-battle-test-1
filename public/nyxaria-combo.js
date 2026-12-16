/* =====================================================================
 *  NYXARIA – ĐÒN LIÊN KÍCH "LIÊN KÍCH BÓNG ĐÊM"  (36 khung theo kịch bản, gom thành 9 giai đoạn)
 *  Ý tưởng chính: roi gai TRÓI kẻ địch, NHẤC BỔNG lên rồi quật / quay / kẹp / siết, cuối cùng nhốt vào LỒNG GAI và nổ tung.
 *   A  Rình mồi      khung 1-4    c1 c2 c3 c4   (chậm: ~1.0 s) lùi thấp, gai roi sáng tím, vòng phép ở tay trái, roi cuộn thành vòng lớn
 *   B  Quất & trói   khung 5-7    c5 c6 c7     roi quất sát đất tới kẻ địch, đầu roi xoè 3 nhánh, XÍCH GAI quấn từ chân lên người kẻ địch
 *   C  Giật & nhấc   khung 8-10   c8 c9 c10    giật tay: kẻ địch rời đất, bay lên cao, xoay ngang trên không
 *   D  Quật          khung 11-14  c11 c12 c10 c9  vung ngang (nhịp 1: văng sang phải) -> trở tay quất ngược -> hất từ dưới lên (nhịp 2)
 *   E  Hai nhánh     khung 15-18  c12 c21 c19 c22 hai nhánh mọc ra: chữ X (nhịp 3), xoắn ốc, hai đòn đối xứng (nhịp 4)
 *   F  Kẹp & quăng   khung 19-24  c19 c20 c21 c22 c23 c24  móc kẹp (nhịp 5) -> giật hai tay quăng lên xoáy -> vòng gai co lại, nổ (nhịp 6)
 *   G  Treo & ấn     khung 25-30  c25..c30     kẻ địch hạ xuống lơ lửng, dây roi vẫn giữ; vòng phép dưới chân -> gai trồi lên -> LỒNG GAI
 *   H  Siết & nổ     khung 31-36  c27 c29 c28 c30 c27 c25 lồng sáng gân tím -> gai chĩa vào trong -> nổ (nhịp 7) -> lồng vỡ thành mảnh (nhịp cuối, KO) -> mảnh hút về roi
 *  Kẻ địch: một "giàn" JS (rig) điều khiển translate/rotate/scale của #cN theo từng khung hình (tôn trọng hit-stop), còn dây xích quấn,
 *  dây roi nối tay – người, vòng gai, mảnh vỡ được vẽ canvas theo cùng ma trận nên luôn dính vào kẻ địch.
 *  Chân Nyxaria chỉ bước 1 lần ở khung 1 (foot-lock): mọi tư thế dùng chung điểm chân.
 *  Sát thương chia 8 nhịp (nhịp cuối nhận phần còn lại + KO). Hit-stop 38 ms/nhịp thường, nhịp cuối 70-110 ms (impact()).
 * ===================================================================== */
// dây xích gai: vẽ canvas theo từng đoạn (dùng chung cho Liên Kích và Kết Liễu)
function nxChainDraw(ctx,pts,front,o){
    const sel=p=>front?p.z>=0:p.z<0,a0=o.a*(front?1:.55),pathOf=()=>{ctx.beginPath();let on=false;
      for(let i=0;i<pts.length;i++){const p=pts[i];if(sel(p)){if(!on){ctx.moveTo(p.x,p.y);on=true}else ctx.lineTo(p.x,p.y)}else on=false}};
    ctx.lineCap='round';ctx.lineJoin='round';
    // 1) quầng sáng tím (cộng sáng)
    ctx.globalCompositeOperation='lighter';pathOf();ctx.setLineDash([]);ctx.lineWidth=o.w*3;ctx.strokeStyle=`rgba(150,70,235,${.28*a0})`;ctx.stroke();
    // 2) thân xích: các mắt xích tối viền sáng (đặc) – nét đứt tạo mắt xích
    ctx.globalCompositeOperation='source-over';
    pathOf();ctx.setLineDash([o.w*1.9,o.w*.75]);ctx.lineWidth=o.w*1.7;ctx.strokeStyle=`rgba(${front?'28,14,52':'20,10,38'},${.95*a0})`;ctx.stroke();
    pathOf();ctx.setLineDash([o.w*1.9,o.w*.75]);ctx.lineWidth=o.w*.95;ctx.strokeStyle=`rgba(${front?'176,120,255':'110,70,180'},${a0})`;ctx.stroke();
    ctx.globalCompositeOperation='lighter';pathOf();ctx.setLineDash([o.w*.55,o.w*2.1]);ctx.lineWidth=o.w*.5;ctx.strokeStyle=`rgba(245,230,255,${.8*a0})`;ctx.stroke();
    ctx.setLineDash([]);ctx.globalCompositeOperation='source-over';
    // 3) gai nhọn chĩa ra ngoài
    ctx.strokeStyle=`rgba(${front?'222,196,255':'150,110,215'},${.95*a0})`;ctx.lineWidth=Math.max(1.1,o.w*.5);ctx.beginPath();
    for(let i=2;i<pts.length-2;i+=o.every||4){const p=pts[i];if(!sel(p))continue;const q=pts[i-2],s=pts[i+2];let tx=s.x-q.x,ty=s.y-q.y;const L=Math.hypot(tx,ty)||1,sg=i%8<4?1:-1;
      ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-ty/L*sg*o.w*2.4,p.y+tx/L*sg*o.w*2.4)}
    ctx.stroke();ctx.globalCompositeOperation='lighter'}

async function nxCombo(a,t,r){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,c=F(a),
    IH=ih(A),HT=ih(T),kid=IH/NX.h,footY=gnd(A)-(NX.h-NX.gy)*kid,X=homeX(A,a),pt=pos(T),gT=gnd(T),
    fxr=$('#fx').getBoundingClientRect(),SW=fxr.width,SH=fxr.height,made=[];
  const P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  const live=()=>g===gen;
  const add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  const sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
  const ring2=(x,y,col)=>{try{ring(x,y,col)}catch(e){}};
  // ---- khoảng đứng: đầu roi (khung 12) chạm người kẻ địch; đủ gần thì không bước
  const DIST=HT*.3+300*kid,want=pt.x-d*DIST,stopX=(want-X)*d>0?want:X;
  // ---- chia sát thương 8 nhịp
  const share=[.06,.07,.09,.09,.10,.12,.13],part=[];let left=r.dmg;
  for(const v of share){const x=Math.max(0,Math.min(left,Math.round(r.dmg*v)));part.push(x);left-=x}part.push(Math.max(0,left));
  let finalDone=false;
  const hitN=(i,big)=>{const fin=i===7;if(fin)finalDone=true;impact(t,r,c.c2,'-'+part[i],fin?1:0);if(big)shakeStage()};
  // ---- giới hạn độ cao: không bay khỏi sân
  const LIFT=Math.max(HT*.3,Math.min(HT*.95,gT-HT-40)),HOVER=Math.min(HT*.22,LIFT*.5);
  const me=nxActor({x:X,y:footY,kid,d,ground:footY});
  // pivot của #cN (transform-origin mặc định = tâm hộp) để canvas dùng cùng ma trận với CSS translate/rotate/scale
  const bb=T.getBoundingClientRect(),PV={x:bb.left+bb.width/2-fxr.left,y:bb.top+bb.height/2-fxr.top};
  const savedZ=T.style.zIndex;
  // =========================================================== GIÀN KẺ ĐỊCH
  const R={x:0,y:0,rot:0,spinK:0,wrap:0,tight:0,cord:0,spin:0,spinW:0,thorn:0,thornR:1,hover:0,t:0},tw=[];
  const tween=(k,to,ms,ease='cubic-bezier(.2,.7,.3,1)')=>{const i=tw.findIndex(q=>q.k===k);if(i>=0)tw.splice(i,1);
    tw.push({k,a:R[k],b:to,t0:performance.now(),ms:Math.max(1,ms),f:easeFn(ease)})};
  const shards=[];let drain=null;
  const cv=add(document.createElement('canvas')),cvB=document.createElement('canvas');
  const DPR=Math.min(1.5,window.devicePixelRatio||1);
  for(const e of [cv,cvB]){e.width=Math.round(SW*DPR);e.height=Math.round(SH*DPR);e.style.cssText=`position:absolute;left:0;top:0;width:${SW}px;height:${SH}px;pointer-events:none`}
  cv.style.zIndex=12;cvB.style.zIndex=7;cvB.className='nx-fxc';cv.className='nx-fxc';
  $('#fx').insertBefore(cvB,$('#fx').firstChild);made.push(cvB);
  const cx=cv.getContext('2d'),cb=cvB.getContext('2d');
  let rafOn=true,lastT=performance.now(),holdL=0;
  // một khung dây xích gai: pts = [{x,y,z}] ; chỉ vẽ các đoạn có độ sâu cùng dấu với `front`
  const chainDraw=nxChainDraw;
  const frame=now=>{
    if(!rafOn||!cv.isConnected)return;
    const dt=Math.min(40,now-lastT);lastT=now;
    if(now<HSV.until){for(const q of tw)q.t0+=dt;requestAnimationFrame(frame);return}
    R.t+=dt;
    for(let i=tw.length-1;i>=0;i--){const q=tw[i],p=Math.min(1,(now-q.t0)/q.ms);R[q.k]=q.a+(q.b-q.a)*q.f(p);if(p>=1)tw.splice(i,1)}
    R.spin+=R.spinW*dt/1000;
    const fl=R.hover?Math.sin(R.t/330)*HT*.012*R.hover:0;
    // ---- kẻ địch: translate (nâng + dạt), rotate, scale ngang (xoay trên không)
    const sxv=1+(Math.max(.3,Math.abs(Math.cos(R.spin)))-1)*R.spinK;
    const tx=R.x,ty=-(R.y+fl);
    T.style.translate=`${tx.toFixed(1)}px ${ty.toFixed(1)}px`;T.style.rotate=`${R.rot.toFixed(2)}deg`;T.style.scale=`${sxv.toFixed(3)} 1`;
    // ---- canvas trước (xích quấn, vòng gai, mảnh vỡ)
    cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,SW,SH);cb.setTransform(DPR,0,0,DPR,0,0);cb.clearRect(0,0,SW,SH);
    cx.globalCompositeOperation='lighter';
    if(R.wrap>0){
      cx.save();cx.translate(PV.x+tx,PV.y+ty);cx.rotate(R.rot*Math.PI/180);cx.scale(sxv,1);cx.translate(-PV.x,-PV.y);
      const n=150,top=pt.y-HT*.42,bot=pt.y+HT*.5,H=bot-top,pts=[],ph=R.spin*.9+R.t/900;
      for(let i=0;i<n;i++){const u=i/(n-1);if(u>R.wrap)break;
        const th=ph+u*Math.PI*2*3.6,body=.14+.17*Math.sin(Math.PI*Math.min(1,u*1.05)),rx=HT*body*(1-.28*R.tight)*(1+.05*Math.sin(u*17+R.t/160));
        pts.push({x:pt.x+Math.sin(th)*rx,y:bot-u*H+Math.cos(th)*rx*.16,z:Math.cos(th)})}
      // chuyển động "đang quấn": đầu dây sáng loé
      chainDraw(cx,pts,false,{w:Math.max(2.6,HT*.02),a:.9,every:5});chainDraw(cx,pts,true,{w:Math.max(2.6,HT*.02),a:1,every:4});
      if(R.wrap<1&&pts.length){const p=pts[pts.length-1];const gr=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,HT*.09);gr.addColorStop(0,'rgba(255,240,255,.95)');gr.addColorStop(1,'rgba(168,85,247,0)');cx.fillStyle=gr;cx.fillRect(p.x-HT*.1,p.y-HT*.1,HT*.2,HT*.2)}
      // vòng gai xoáy quanh người (khung 23-24)
      if(R.thorn>0){
        for(let k=0;k<3;k++){const m=60,rp=[],rr=HT*(.36+.1*k)*R.thornR,yy=pt.y+(k-1)*HT*.2,sp=R.t/(260-k*50)*(k%2?-1:1);
          for(let i=0;i<=m;i++){const th=sp+i/m*Math.PI*2;rp.push({x:pt.x+Math.cos(th)*rr,y:yy+Math.sin(th)*rr*.3,z:Math.sin(th)})}
          cx.globalAlpha=R.thorn;chainDraw(cx,rp,false,{w:Math.max(2.8,HT*.02),a:.9,every:3});chainDraw(cx,rp,true,{w:Math.max(2.8,HT*.02),a:1,every:3});cx.globalAlpha=1}}
      cx.restore()}
    // ---- dây roi từ tay Nyxaria tới kẻ địch (vẽ SAU lưng cô: canvas sau, z thấp hơn diễn viên)
    if(R.cord>0&&me.cur){
      const f=NXP[me.cur.dataset.pose],k=kid*(f.k||1);
      if(f&&f.gx!=null){
        const gx0=me.x+d*(f.gx-f.ax)*k,gy0=me.y+(f.gz-f.gy)*k,tl=me.tilt*Math.PI/180,dx=gx0-me.x,dy=gy0-me.y,
          gx=me.x+dx*Math.cos(tl*d)-dy*Math.sin(tl*d),gy=me.y+dx*Math.sin(tl*d)+dy*Math.cos(tl*d);
        const ex=pt.x+tx-d*HT*.02,ey=pt.y+ty-HT*.2,L=Math.hypot(ex-gx,ey-gy),pts=[],m=64,sag=L*.09*(1-R.tight*.7),amp=HT*.025*(1-R.tight*.8);
        for(let i=0;i<=m;i++){const u=i/m,w=Math.sin(u*Math.PI);
          pts.push({x:gx+(ex-gx)*u+Math.sin(u*9-R.t/120)*amp*w*.4,y:gy+(ey-gy)*u+sag*Math.sin(u*Math.PI)+Math.sin(u*7+R.t/140)*amp*w,z:1})}
        cb.globalAlpha=R.cord;cb.globalCompositeOperation='lighter';
        chainDraw(cb,pts,true,{w:Math.max(2.4,HT*.017),a:1,every:5});
        // xung sáng chạy dọc dây
        const q=pts[Math.floor(((R.t/420)%1)*m)];const gr=cb.createRadialGradient(q.x,q.y,0,q.x,q.y,HT*.07);gr.addColorStop(0,'rgba(255,235,255,.9)');gr.addColorStop(1,'rgba(168,85,247,0)');cb.fillStyle=gr;cb.fillRect(q.x-HT*.08,q.y-HT*.08,HT*.16,HT*.16);
        cb.globalAlpha=1}}
    // ---- mảnh vỡ lồng gai
    if(shards.length){
      cx.globalCompositeOperation='lighter';
      for(let i=shards.length-1;i>=0;i--){const s=shards[i];s.age+=dt;
        if(drain){const gx=drain.x(),gy=drain.y(),dx=gx-s.x,dy=gy-s.y,L=Math.hypot(dx,dy)||1,ac=drain.k*(1+s.age/500);s.vx+=dx/L*ac*dt/16;s.vy+=dy/L*ac*dt/16;s.vx*=.95;s.vy*=.95;if(L<HT*.06&&drain.on){shards.splice(i,1);continue}}
        else{const rx=s.x-(pt.x+tx),ry=s.y-(pt.y+ty),L=Math.hypot(rx,ry)||1;s.vx+=-ry/L*.2*s.sw;s.vy+=rx/L*.2*s.sw;s.vx*=.985;s.vy*=.985;s.vy+=.02}
        s.x+=s.vx*dt/16;s.y+=s.vy*dt/16;s.a+=s.va*dt/16;
        const al=Math.max(0,Math.min(1,drain?1:(1-(s.age-s.life*.7)/(s.life*.3))));if(al<=0&&!drain){shards.splice(i,1);continue}
        cx.save();cx.translate(s.x,s.y);cx.rotate(s.a);cx.globalAlpha=al;cx.fillStyle=s.c;cx.shadowColor='#b86bff';cx.shadowBlur=8;
        cx.beginPath();cx.moveTo(s.l,0);cx.lineTo(-s.l*.5,s.l*.38);cx.lineTo(-s.l*.3,-s.l*.38);cx.closePath();cx.fill();cx.restore()}}
    cx.globalCompositeOperation='source-over';
    requestAnimationFrame(frame)};
  requestAnimationFrame(frame);
  // ---- ảnh hiệu ứng DOM: (px,py) = điểm neo trên sân; anchor 'c' tâm khối sáng, 'b' giữa-đáy; u = px / đơn vị ảnh
  const fxImg=(n,px,py,u,o={})=>{const f=NXF[n],e=new Image();e.src=f.src;e.draggable=false;
    const ax=o.anchor==='b'?f.w/2:f.cx,ay=o.anchor==='b'?f.h:f.cy,fl=o.flip===undefined?d:o.flip;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||11};width:${f.w*u}px;height:${f.h*u}px;left:${px-ax*u}px;top:${py-ay*u}px;opacity:0;transform-origin:${ax*u}px ${ay*u}px;scale:${fl} 1;filter:drop-shadow(0 0 8px rgba(168,85,247,.75))`+(o.css||'');
    return add(e)};
  const an=(e,kf,o={})=>e.animate(kf,{fill:'forwards',easing:'ease-out',...o}).finished.catch(()=>{});
  // hiện rồi tan: e.animate các mốc opacity
  const pulse=(e,ms,pk=1,s0=.8,s1=1.1,delay=0,hold=.35)=>an(e,[{opacity:0,transform:`scale(${s0})`},{opacity:pk,transform:`scale(${(s0+s1)/2})`,offset:hold},{opacity:pk*.55,transform:`scale(${s1})`,offset:.7},{opacity:0,transform:`scale(${s1*1.04})`}],{duration:ms,delay,fill:'both'}).then(()=>e.remove());
  const ex=()=>pt.x+R.x,ey=()=>pt.y-R.y;                       // tâm kẻ địch hiện tại (đã nhấc)
  const flashL=(ms=300,col='rgba(200,140,255,.55)')=>{const e=add(document.createElement('i'));
    e.style.cssText=`position:absolute;inset:0;z-index:13;pointer-events:none;background:radial-gradient(circle at ${(ex()/SW*100).toFixed(0)}% ${(ey()/SH*100).toFixed(0)}%,#fff,${col} 45%,rgba(0,0,0,0) 75%);opacity:0`;
    return an(e,[{opacity:0},{opacity:.55,offset:.2},{opacity:0}],{duration:ms}).then(()=>e.remove())};
  const burstAt=(x,y,k=1,delay=0)=>{const e=fxImg('k12',x,y,HT*1.05*k/NXF.k12.h);pulse(e,420,1,.55,1.2,delay)};
  const streak=(x0,x1,y,ms,hh=IH*.1)=>{const L=Math.abs(x1-x0),e=add(document.createElement('i'));
    e.style.cssText=`position:absolute;left:${Math.min(x0,x1)}px;top:${y-hh/2}px;width:${L}px;height:${hh}px;z-index:9;pointer-events:none;border-radius:50%;filter:blur(3px);transform-origin:${d>0?'0':'100%'} 50%;background:linear-gradient(${d>0?90:270}deg,rgba(168,85,247,0),rgba(200,140,255,.6) 60%,rgba(255,240,255,.95))`;
    an(e,[{opacity:0,scale:'.05 1'},{opacity:.95,scale:'1 1',offset:.5},{opacity:0,scale:'1 .4'}],{duration:ms}).then(()=>e.remove())};
  // ---- kịch bản
  const gripNow=()=>{const f=NXP[me.cur&&me.cur.dataset.pose];return f&&f.gx!=null?{x:me.x+d*(f.gx-f.ax)*kid,y:me.y+(f.gz-f.gy)*kid}:{x:me.x+d*IH*.3,y:me.y-IH*.5}};
  const cageU=HT*1.3/NXF.k30.h,baseX=pt.x,baseY=gT+HT*.02,cageEls=[];
  const cageImg=(n,o={})=>{const f=NXF[n],e=fxImg(n,baseX,baseY,cageU,{anchor:'b',flip:1,z:o.z||10});return e};
  try{
    shout(a,c.ult,1);bigText('✦ LIÊN KÍCH BÓNG ĐÊM ✦','#e2b8ff',1500);document.body.classList.add('ult');
    T.style.zIndex=2;
    await me.show('idle',1);hid(A,1);

    // ========== A. RÌNH MỒI (khung 1-4, chậm) ==========
    sfx('cast');
    me.move(stopX,footY,520,'cubic-bezier(.3,.1,.2,1)');me.lean(-2,300);me.squash(.03);
    await me.show('c1',80,1);await P(250);
    me.lean(-5,200);me.glow(.5,200);
    await me.show('c2',70,1);await P(230);
    sfx('charge');me.glow(1,220);me.lean(-6,200);
    ring2(me.x+d*IH*.42,footY-IH*.55,'#c58bff');
    await me.show('c3',70,1);await P(230);
    me.lean(-9,220,'cubic-bezier(.2,.6,.3,1)');me.squash(.04);
    ring2(pt.x,pt.y,'#a855f7');                                         // khoá mục tiêu
    await me.show('c4',70,1);await P(270);

    // ========== B. QUẤT & TRÓI (khung 5-7) ==========
    sfx('whoosh');me.squash(0);me.lean(7,70,'cubic-bezier(.5,0,.9,.3)');me.ghost(.35,240);
    streak(me.x+d*IH*.25,pt.x-d*HT*.1,footY-IH*.1,200,IH*.09);
    await me.show('c5',1,1);me.smear(80,1.3,.65,3);await P(86);
    sfx('slash');me.lean(4,60);
    await me.show('c6',70,1);
    // xích gai từ chân quấn lên người, 3 nhịp "vòng" xuất hiện kèm ảnh xích
    tween('wrap',1,520,'cubic-bezier(.35,.1,.3,1)');
    pulse(fxImg('k7',pt.x,gT-HT*.3,HT*.7/NXF.k7.h*1.35,{flip:1}),380,.9,.8,1.1,0);
    pulse(fxImg('k8',pt.x,pt.y,HT*.6/NXF.k8.h*1.3,{flip:1}),380,.9,.8,1.1,140);
    pulse(fxImg('k9',pt.x,pt.y-HT*.12,HT*.9/NXF.k9.h*1.2,{flip:1}),420,.9,.8,1.1,260);
    sfx('charge');await P(190);
    me.lean(2,120);tween('cord',1,260);
    await me.show('c7',70,1);await P(218);
    // ========== C. GIẬT & NHẤC (khung 8-10) ==========
    me.lean(9,90,'cubic-bezier(.4,0,.8,.3)');sfx('whoosh');
    tween('tight',1,110);tween('y',LIFT*.14,110,'ease-out');tween('x',-d*HT*.12,110,'ease-out');tween('rot',-d*8,110);
    await me.show('c8',60,1);me.smear(80,1.3,.65,3);await P(108);
    me.lean(-6,260,'cubic-bezier(.2,.7,.3,1)');sfx('fly');ring2(pt.x,gT,'#c58bff');
    tween('y',LIFT*.62,420);tween('x',-d*HT*.04,420);tween('rot',-d*4,420);tween('tight',.4,300);
    await me.show('c9',70,1);await P(288);
    tween('y',LIFT*.82,360,'ease-in-out');tween('rot',0,300);R.spinW=0;tween('spinW',9,380,'ease-in');tween('spinK',1,300);
    pulse(fxImg('k10',pt.x,pt.y-LIFT*.8,HT*.95/NXF.k10.h,{flip:1}),480,.95,.8,1.05,0);
    await me.show('c10',70,1);await P(342);
    // ========== D. QUẬT (khung 11-14) ==========
    me.lean(5,60);sfx('slash');tween('spinW',3,200);
    await me.show('c11',60,1);await P(63);
    hitN(0,0);burstAt(ex(),ey(),.9);pulse(fxImg('k11',ex(),ey(),HT*1.1/NXF.k11.h),300,1,.8,1.1);
    tween('x',d*HT*.2,150,'ease-out');tween('rot',d*16,150,'ease-out');
    await me.show('c12',60,1);me.smear(70,1.25,.6,3);await P(135);
    me.lean(-3,100);sfx('whoosh');tween('x',-d*HT*.06,200);tween('rot',-d*6,200);R.spinW=5;
    pulse(fxImg('k13',ex(),ey(),HT*1.0/NXF.k13.h),300,.95,.8,1.1);
    await me.show('c10',1,1);me.smear(80,1.3,.65,3);await P(99);
    me.lean(6,70);sfx('slash');tween('y',LIFT*1.0,260,'cubic-bezier(.1,.8,.3,1)');
    await me.show('c9',60,1);await P(50);
    hitN(1,0);pulse(fxImg('k14',ex()+d*HT*.05,ey()+HT*.1,HT*1.15/NXF.k14.h),420,1,.8,1.1);burstAt(ex(),ey(),.8);
    tween('rot',d*8,140);tween('x',d*HT*.06,140);await P(135);
    // ========== E. HAI NHÁNH (khung 15-18) ==========
    me.lean(-2,100);tween('rot',0,200);R.spinW=6;
    pulse(fxImg('k15',ex(),ey(),HT*1.05/NXF.k15.h),340,.95,.7,1.1);
    await me.show('c12',60,1);await P(171);
    sfx('slash');me.lean(4,60);
    await me.show('c21',60,1);await P(45);
    hitN(2,1);pulse(fxImg('k16',ex(),ey(),HT*1.3/NXF.k16.h,{flip:1}),340,1,.6,1.2);burstAt(ex(),ey(),.9);flashL(240);
    me.glow(1,100);tween('tight',.9,100);tween('tight',.3,240);await P(135);
    pulse(fxImg('k17',ex(),ey(),HT*1.15/NXF.k17.h),360,.95,.7,1.1);
    await me.show('c19',60,1);await P(171);
    sfx('slash');me.lean(5,60);
    await me.show('c22',60,1);await P(45);
    hitN(3,1);pulse(fxImg('k18',ex(),ey(),HT*1.3/NXF.k18.h),380,1,.8,1.1);pulse(fxImg('k18',ex(),ey(),HT*1.3/NXF.k18.h,{flip:-d}),380,.9,.8,1.1,60);burstAt(ex(),ey(),1);
    tween('x',d*HT*.05,120);await P(153);
    // ========== F. KẸP & QUĂNG (khung 19-24) ==========
    me.lean(-3,120);tween('x',0,200);
    await me.show('c20',70,1);await P(178);
    me.lean(4,70);sfx('slash');
    await me.show('c21',60,1);await P(42);
    hitN(4,1);flashL(260);burstAt(ex(),ey(),1.1);
    for(const f of [1,-1]){const e=fxImg('k11',ex()+f*HT*.5,ey(),HT*.9/NXF.k11.h,{flip:f});an(e,[{opacity:0,transform:`translateX(${-f*HT*.3}px)`},{opacity:1,transform:`translateX(${-f*HT*.5}px)`,offset:.4},{opacity:0,transform:`translateX(${-f*HT*.55}px)`}],{duration:340}).then(()=>e.remove())}
    tween('tight',1,100);await P(128);
    // quăng lên xoáy
    me.lean(-7,130,'cubic-bezier(.2,.7,.3,1)');sfx('fly');
    tween('y',LIFT*1.0,280,'cubic-bezier(.1,.8,.3,1)');tween('spinW',14,260);tween('tight',.2,200);
    await me.show('c22',60,1);me.smear(80,1.2,.5,2.5);await P(162);
    // vòng gai lớn quanh kẻ địch, xoáy
    sfx('charge');tween('thorn',1,260);R.thornR=1.2;me.lean(2,150);
    pulse(fxImg('k10',ex(),ey(),HT*1.5/NXF.k10.h*1.0,{flip:1}),520,.9,.7,1.15);
    await me.show('c23',70,1);await P(289);
    // siết vòng + nổ
    me.lean(6,60,'cubic-bezier(.4,0,.8,.3)');tween('thornR',.35,160,'cubic-bezier(.5,0,.9,.4)');tween('spinW',3,200);
    await me.show('c24',60,1);me.smear(70,1.2,.6,2.5);await P(102);
    sfx('boom');hitN(5,1);burstAt(ex(),ey(),1.4);flashL(340,'rgba(210,150,255,.6)');tween('thorn',0,220);
    try{zap(ex(),ey(),5,80,'#e0b8ff',3)}catch(e){}
    ring2(ex(),ey(),'#e2b8ff');tween('y',LIFT*.95,200);
    await P(187);
    // ========== G. TREO & ẤN (khung 25-30) ==========
    tween('spinW',0,260);tween('spinK',0,300);tween('rot',0,260);tween('x',0,260);tween('y',HOVER,520,'cubic-bezier(.3,.1,.2,1)');R.hover=1;
    me.lean(0,260);me.glow(.4,260);tween('tight',.7,300);
    await me.show('c25',80,1);await P(210);
    // vòng phép nhỏ dưới chân kẻ địch
    me.lean(-2,160);
    const circ=[];
    {const e=fxImg('k26',baseX,baseY+HT*.02,cageU,{anchor:'b',flip:1,z:6});circ.push(e);an(e,[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1)'}],{duration:240})}
    sfx('cast');
    await me.show('c26',70,1);await P(161);
    // vòng phép lớn, nhiều vòng đồng tâm
    {const e=fxImg('k27',baseX,baseY+HT*.02,cageU,{anchor:'b',flip:1,z:6});circ.push(e);an(e,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)'}],{duration:260});
     an(circ[0],[{opacity:1},{opacity:0}],{duration:260})}
    ring2(baseX,gT,'#b86bff');
    await me.show('c27',70,1);await P(168);
    // gai tinh thể trồi lên
    {const e=cageImg('k28');circ.push(e);an(e,[{opacity:0,transform:'scaleY(.2)',transformOrigin:'50% 100%'},{opacity:1,transform:'scaleY(1)',transformOrigin:'50% 100%'}],{duration:220,easing:'cubic-bezier(.2,.8,.3,1)'});
     an(circ[1],[{opacity:1},{opacity:0}],{duration:240})}
    sfx('fly');me.lean(2,120);
    await me.show('c28',70,1);await P(147);
    {const e=cageImg('k29');circ.push(e);an(e,[{opacity:0,transform:'scaleY(.3)',transformOrigin:'50% 100%'},{opacity:1,transform:'scaleY(1)',transformOrigin:'50% 100%'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'});
     an(circ[2],[{opacity:1},{opacity:0}],{duration:240})}
    shakeStage();
    await me.show('c29',70,1);await P(175);
    // gai nghiêng vào thành LỒNG
    {const e=cageImg('k30');circ.push(e);an(e,[{opacity:0},{opacity:1}],{duration:260});an(circ[3],[{opacity:1},{opacity:0}],{duration:260})}
    me.glow(.8,200);tween('tight',1,260);sfx('charge');
    await me.show('c30',70,1);await P(189);
    // ========== H. SIẾT & NỔ (khung 31-36) ==========
    // 31 lồng sáng gân tím
    {const e=cageImg('k31');circ.push(e);an(e,[{opacity:0},{opacity:1}],{duration:200});an(circ[4],[{opacity:1},{opacity:0}],{duration:200})}
    me.lean(-3,200);
    await me.show('c27',70,1);await P(161);
    // 32 nắm tay chậm, gai quay vào tâm (lồng xám)
    {const e=cageImg('k32');circ.push(e);an(e,[{opacity:0},{opacity:1}],{duration:220});an(circ[5],[{opacity:1},{opacity:0}],{duration:220})}
    me.lean(-4,200);
    await me.show('c29',70,1);await P(168);
    // 33 giật nắm đấm xuống: tất cả gai đâm vào tâm
    me.lean(9,70,'cubic-bezier(.4,0,.8,.3)');me.squash(.04);sfx('whoosh');
    {const e=cageImg('k33');circ.push(e);an(e,[{opacity:0},{opacity:1}],{duration:90});an(circ[6],[{opacity:1},{opacity:0}],{duration:90})}
    await me.show('c28',60,1);me.smear(70,1.2,.6,2.5);await P(77);
    // 34 nổ trong lồng (lồng rung nhưng không vỡ)
    me.squash(0);sfx('boom');hitN(6,1);flashL(300,'rgba(210,150,255,.55)');burstAt(ex(),ey(),1.3);
    {const e=cageImg('k34');circ.push(e);an(e,[{opacity:0},{opacity:1}],{duration:80});an(circ[7],[{opacity:1},{opacity:0}],{duration:80});
     e.animate([{translate:'0 0'},{translate:`${HT*.012}px 0`},{translate:`${-HT*.012}px ${HT*.006}px`},{translate:`${HT*.008}px 0`},{translate:'0 0'}],{duration:260})}
    for(let i=0;i<3;i++)setTimeout(()=>{if(live())ring2(baseX,baseY-HT*.45,'#d9b2ff')},i*90);
    tween('rot',d*4,100);tween('rot',0,200);
    await me.show('c30',60,1);await P(210);
    // 35 mở tay kéo ra: lồng vỡ thành vô số mảnh xoáy quanh kẻ địch; nhịp CUỐI (hit-stop dài + KO nếu hết máu)
    me.lean(-5,100);sfx('boom');
    {const e=cageImg('k35');circ.push(e);an(e,[{opacity:0},{opacity:1}],{duration:60});for(const q of circ.slice(0,-1))an(q,[{opacity:+getComputedStyle(q).opacity||1},{opacity:0}],{duration:90})}
    for(let i=0;i<44;i++){const ang=Math.random()*6.28,sp=2.2+Math.random()*4.2,rr=HT*(.1+Math.random()*.35);
      shards.push({x:pt.x+R.x+Math.cos(ang)*rr*.6,y:pt.y-R.y+(Math.random()-.5)*HT*.9,vx:Math.cos(ang)*sp,vy:Math.sin(ang)*sp*.6-1.2,a:Math.random()*6.28,va:(Math.random()-.5)*.5,l:HT*(.03+Math.random()*.05),age:0,life:1100,sw:Math.random()<.5?1:-1,c:Math.random()<.5?'#c9a0ff':'#9b5de5'})}
    hitN(7,1);flashL(420,'rgba(225,175,255,.7)');burstAt(ex(),ey(),1.6);
    document.body.classList.contains('slow')||0;
    tween('y',0,480,'cubic-bezier(.5,0,.9,.6)');tween('tight',0,300);tween('wrap',0,380);R.hover=0;
    await me.show('c27',60,1);await P(266);
    for(const q of circ)an(q,[{opacity:+getComputedStyle(q).opacity||1},{opacity:0}],{duration:260});
    // 36 mảnh vỡ hút ngược về roi, roi to và đầy sát khí
    tween('cord',0,200);
    drain={on:1,k:.55,x:()=>gripNow().x,y:()=>gripNow().y};
    me.glow(1.4,200);sfx('charge');
    {const g0=gripNow(),f=NXF.k36,W0=Math.max(HT,Math.abs(g0.x-pt.x)),u=W0/f.w,e=add(new Image());e.src=f.src;e.draggable=false;
     e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:12;width:${W0}px;height:${f.h*u}px;left:${(g0.x+pt.x)/2-W0/2}px;top:${(g0.y+pt.y)/2-f.h*u/2}px;opacity:0;scale:${d} 1;filter:drop-shadow(0 0 8px rgba(168,85,247,.75))`;
     pulse(e,520,.85,.8,1.0,0)}
    await me.show('c25',70,1);await P(364);
    drain=null;shards.length=0;
    // thu hồi
    me.glow(0,300);me.lean(0,260);me.squash(0);sfx('whoosh');
    me.move(X,footY,320,'cubic-bezier(.25,.1,.15,1)');
    await me.show('idle',160);await P(154);
    hid(A,0);
  }catch(e){
    if(e!==EVAB){console.error('Lỗi liên kích Nyxaria:',e);if(!finalDone&&g===gen)impact(t,r,c.c2,'-'+r.dmg,1)}
  }
  finally{
    rafOn=false;hid(A,0);me.end(240);
    for(const k of ['translate','rotate','scale'])T.style[k]='';
    made.forEach(e=>e.isConnected&&e.remove());T.style.zIndex=savedZ;document.body.classList.remove('ult')}
}
