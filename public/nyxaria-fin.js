/* =====================================================================
 *  NYXARIA – ĐÒN KẾT LIỄU "BÓNG ĐÊM NUỐT CHỬNG"  (~11 s)
 *   0  Mở màn      hai dây gai đan chéo toàn màn hình -> nút thắt -> ĐẦU LÂU, mắt sáng, sét (vl.28-35), rồi tắt, trả lại sàn đấu
 *   1  Dậm chân    f1 f2 f3 f4   tụ phép -> dậm xuống (nứt đất z1->z3 lan tới kẻ địch, gai nhỏ mọc) -> gai trồi quanh chân
 *   2  Ngai vàng   f5 f6 t1      ngai trồi lên sau lưng (rung sân, loé tím)
 *   3  Dải gai     t2            vòng tím ở tay, dải gai (z4) bắn tới, xích quấn kẻ địch rồi KÉO lại gần ngai (vệt ảnh tàn + bụi), kẻ địch quỳ
 *   4  Ngồi ngai   t3 t4 t5 t6   Nyxaria quay lưng đi, hạ người từ từ ngồi xuống ngai, sét sau ngai
 *   5  Nhấc bổng   w1 w2 w3 w4   quất roi ngồi: kẻ địch rời đất, bị trói treo lơ lửng
 *   6  Lồng gai    w5 w7 w8 w6   vương miện sáng: cầu gai b1->b3->b6 bao lấy (kẻ địch NẰM TRONG tâm cầu: lớp sau dưới người, lớp trước
 *                                khoét lỗ), vòng phép + gai trồi lên (e1-e4), cầu co lại
 *   7  Nổ          e5 e6         nổ (nhịp cuối: hit-stop dài + KO), khói tàn, Nyxaria mỉm cười trên ngai
 *  Kẻ địch: giàn JS điều khiển translate/rotate/scale riêng của #cN (không đụng transform của impact()); xích quấn vẽ canvas cùng ma trận.
 *  Không "dịch chuyển tức thời": mọi bước nhảy đều có vệt (ảnh tàn tím, nhòe, vệt sáng, bụi).
 * ===================================================================== */
async function nxFin(a,t,r){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,c=F(a),
    IH=ih(A),HT=ih(T),kid=IH/NX.h,footY=gnd(A)-(NX.h-NX.gy)*kid,X=homeX(A,a),pt=pos(T),gT=gnd(T),
    fxr=$('#fx').getBoundingClientRect(),SW=fxr.width,SH=fxr.height,made=[];
  const P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  const live=()=>g===gen;
  const add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  const sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
  const ring2=(x,y,col)=>{try{ring(x,y,col)}catch(e){}};
  const later=(ms,fn)=>setTimeout(()=>{if(live())try{fn()}catch(e){console.error(e)}},ms);
  // ---- chỗ kẻ địch quỳ (cạnh ngai, phía trước) + chia sát thương 5 nhịp (nhịp cuối nhận phần còn lại + KO)
  const KX=X+d*NXD.kx*kid+d*HT*.12,kneelDX=KX-pt.x;
  const share=[.07,.09,.12,.14],part=[];let left=r.dmg;
  for(const v of share){const x=Math.max(0,Math.min(left,Math.round(r.dmg*v)));part.push(x);left-=x}part.push(Math.max(0,left));
  let finalDone=false;
  const hitN=(i,big)=>{const fin=i===4;if(fin)finalDone=true;impact(t,r,c.c2,'-'+part[i],fin?1:0);if(big)shakeStage()};
  const LIFT=Math.max(HT*.34,Math.min(HT*.58,gT-HT-30));
  const me=nxActor({x:X,y:footY,kid,d,ground:footY});
  const bb=T.getBoundingClientRect(),PV={x:bb.left+bb.width/2-fxr.left,y:bb.top-fxr.top+bb.height/2};
  const savedZ=T.style.zIndex;
  // =========================================================== GIÀN KẺ ĐỊCH
  const R={x:0,y:0,rot:0,sy:1,spinK:0,spin:0,spinW:0,wrap:0,tight:0,band:0,bl:0,hover:0,t:0},tw=[];
  const tween=(k,to,ms,ease='cubic-bezier(.2,.7,.3,1)')=>{const i=tw.findIndex(q=>q.k===k);if(i>=0)tw.splice(i,1);
    tw.push({k,a:R[k],b:to,t0:performance.now(),ms:Math.max(1,ms),f:easeFn(ease)})};
  const cv=add(document.createElement('canvas')),DPR=Math.min(1.5,window.devicePixelRatio||1);
  cv.width=Math.round(SW*DPR);cv.height=Math.round(SH*DPR);cv.className='nx-fxc';
  cv.style.cssText=`position:absolute;left:0;top:0;width:${SW}px;height:${SH}px;pointer-events:none;z-index:12`;
  const cx=cv.getContext('2d');
  let rafOn=true,lastT=performance.now(),ghostAt=0,trail=false;
  // ---- ảnh hiệu ứng DOM
  const fxImg=(n,px,py,u,o={})=>{const f=NXF[n],e=new Image();e.src=f.src;e.draggable=false;
    const ax=o.ax!==undefined?o.ax:(o.anchor==='b'?f.w/2:f.cx),ay=o.ay!==undefined?o.ay:(o.anchor==='b'?f.h:f.cy),fl=o.flip===undefined?d:o.flip;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||11};width:${f.w*u}px;height:${f.h*u}px;left:${px-ax*u}px;top:${py-ay*u}px;opacity:0;transform-origin:${ax*u}px ${ay*u}px;scale:${fl} 1;`+(o.css===undefined?'filter:drop-shadow(0 0 8px rgba(168,85,247,.75))':o.css);
    return add(e)};
  const an=(e,kf,o={})=>e.animate(kf,{fill:'forwards',easing:'ease-out',...o}).finished.catch(()=>{});
  const ex=()=>pt.x+R.x,ey=()=>pt.y-R.y+HT*(1-R.sy)/2;
  const flashL=(ms=300,col='rgba(200,140,255,.55)',pk=.55)=>{const e=add(document.createElement('i'));
    e.style.cssText=`position:absolute;inset:0;z-index:13;pointer-events:none;background:radial-gradient(circle at ${(ex()/SW*100).toFixed(0)}% ${(ey()/SH*100).toFixed(0)}%,#fff,${col} 45%,rgba(0,0,0,0) 75%);opacity:0`;
    return an(e,[{opacity:0},{opacity:pk,offset:.2},{opacity:0}],{duration:ms}).then(()=>e.remove())};
  const ghostT=(op=.38,ms=300)=>{const im=T.querySelector('.in img');if(!im||!live())return;const b=im.getBoundingClientRect();
    const e=add(new Image());e.src=im.src;e.draggable=false;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:9;left:${b.left-fxr.left}px;top:${b.top-fxr.top}px;width:${b.width}px;height:${b.height}px;opacity:${op};`+
      `filter:brightness(1.4) saturate(1.5) drop-shadow(0 0 9px #b86bff)`+(t===1&&!T.classList.contains('dummy')?';scale:-1 1':'');
    an(e,[{opacity:op},{opacity:0}],{duration:ms}).then(()=>e.remove())};
  const hand=()=>({x:me.x+d*IH*.3,y:footY-IH*.47});
  // dải gai: ảnh z4 (vòng tím ở trái, mũi phải) kéo từ tay tới kẻ địch, cập nhật theo từng khung hình
  const bf=NXF.z4,band=add(new Image());band.src=bf.src;band.draggable=false;
  band.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:11;opacity:0;filter:drop-shadow(0 0 7px rgba(168,85,247,.8))`;
  const RINGX=70,TIPX=bf.x1-4,BCY=bf.h*.5;
  const drawBand=(tx,ty)=>{
    if(R.band<=0||R.bl<=0){band.style.opacity=0;return}
    const h0=hand(),ex_=pt.x+tx-d*HT*.04,ey_=pt.y+ty-HT*.02,dx=ex_-h0.x,dy=ey_-h0.y,L=Math.max(14,Math.hypot(dx,dy)*R.bl),
      su=L/(TIPX-RINGX),sv=IH/185*.24,ang=Math.atan2(dy,dx);
    band.style.opacity=R.band;band.style.width=bf.w*su+'px';band.style.height=bf.h*sv+'px';
    band.style.left=(h0.x-RINGX*su)+'px';band.style.top=(h0.y-BCY*sv)+'px';
    band.style.transformOrigin=`${RINGX*su}px ${BCY*sv}px`;band.style.transform=`rotate(${ang}rad)`};
  const frame=now=>{
    if(!rafOn||!cv.isConnected)return;
    const dt=Math.min(40,now-lastT);lastT=now;
    if(now<HSV.until){for(const q of tw)q.t0+=dt;requestAnimationFrame(frame);return}
    R.t+=dt;
    for(let i=tw.length-1;i>=0;i--){const q=tw[i],p=Math.min(1,(now-q.t0)/q.ms);R[q.k]=q.a+(q.b-q.a)*q.f(p);if(p>=1)tw.splice(i,1)}
    R.spin+=R.spinW*dt/1000;
    const fl=R.hover?Math.sin(R.t/330)*HT*.012*R.hover:0,sxv=1+(Math.max(.3,Math.abs(Math.cos(R.spin)))-1)*R.spinK,
      tx=R.x,ty=-(R.y+fl)+HT*(1-R.sy)/2;
    T.style.translate=`${tx.toFixed(1)}px ${ty.toFixed(1)}px`;T.style.rotate=`${R.rot.toFixed(2)}deg`;T.style.scale=`${sxv.toFixed(3)} ${R.sy.toFixed(3)}`;
    if(trail&&now-ghostAt>46){ghostAt=now;ghostT(.32,280)}
    cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,SW,SH);cx.globalCompositeOperation='lighter';
    if(R.wrap>0){
      cx.save();cx.translate(PV.x+tx,PV.y+ty);cx.rotate(R.rot*Math.PI/180);cx.scale(sxv,R.sy);cx.translate(-PV.x,-PV.y);
      const n=150,top=pt.y-HT*.42,bot=pt.y+HT*.5,H=bot-top,pts=[],ph=R.spin*.9+R.t/900;
      for(let i=0;i<n;i++){const u=i/(n-1);if(u>R.wrap)break;
        const th=ph+u*Math.PI*2*3.6,body=.14+.17*Math.sin(Math.PI*Math.min(1,u*1.05)),rx=HT*body*(1-.28*R.tight)*(1+.05*Math.sin(u*17+R.t/160));
        pts.push({x:pt.x+Math.sin(th)*rx,y:bot-u*H+Math.cos(th)*rx*.16,z:Math.cos(th)})}
      const w=Math.max(2.6,HT*.02);
      nxChainDraw(cx,pts,false,{w,a:.9,every:5});nxChainDraw(cx,pts,true,{w,a:1,every:4});
      if(R.wrap<1&&pts.length){const p=pts[pts.length-1],gr=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,HT*.09);gr.addColorStop(0,'rgba(255,240,255,.95)');gr.addColorStop(1,'rgba(168,85,247,0)');cx.fillStyle=gr;cx.fillRect(p.x-HT*.1,p.y-HT*.1,HT*.2,HT*.2)}
      cx.restore()}
    cx.globalCompositeOperation='source-over';
    drawBand(tx,ty);
    requestAnimationFrame(frame)};
  requestAnimationFrame(frame);
  // =========================================================== MỞ MÀN: dây gai đan chéo + đầu lâu
  const intro=async()=>{
    const ov=add(document.createElement('div'));
    ov.style.cssText='position:absolute;inset:0;z-index:20;pointer-events:none;overflow:hidden;opacity:0';
    const dim=document.createElement('i');dim.style.cssText='position:absolute;inset:0;background:radial-gradient(ellipse at 50% 52%,rgba(26,6,48,.62),rgba(3,0,9,.9))';ov.appendChild(dim);
    const box=document.createElement('div');box.style.cssText='position:absolute;inset:0;transform-origin:50% 50%';ov.appendChild(box);
    // dây: kéo giãn phủ kín màn; đầu lâu: giữ tỉ lệ
    const wide=(n,o={})=>{const f=NXF[n],e=new Image();e.src=f.src;e.draggable=false;const w=SW*1.18,h=SH*1.42;
      e.style.cssText=`position:absolute;max-width:none;left:${(SW-w)/2}px;top:${(SH-h)/2}px;width:${w}px;height:${h}px;opacity:0;filter:drop-shadow(0 0 10px rgba(150,70,235,.75))`+(o.flip?';scale:-1 1':'');box.appendChild(e);return e};
    const sk=(n)=>{const f=NXF[n],e=new Image();e.src=f.src;e.draggable=false;const h=SH*1.16,w=f.w*h/f.h;
      e.style.cssText=`position:absolute;max-width:none;left:${(SW-w)/2}px;top:${(SH-h)/2+SH*.01}px;width:${w}px;height:${h}px;opacity:0;filter:drop-shadow(0 0 14px rgba(160,80,255,.85))`;box.appendChild(e);return e};
    const vA=wide('v28'),vB=wide('v28',{flip:1}),vX=wide('v29'),vT=wide('v30'),s1=sk('v31'),s2=sk('v33'),s3=sk('v34'),s4=sk('v35');
    ov.animate([{opacity:0},{opacity:1}],{duration:220,fill:'forwards'});
    box.animate([{transform:'scale(1)'},{transform:'scale(1.07)'}],{duration:2500,easing:'linear',fill:'forwards'});
    const wipe=(e,ms,delay)=>{e.style.opacity=1;an(e,[{clipPath:'inset(0 100% 100% 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:ms,delay,easing:'cubic-bezier(.3,.1,.2,1)'})};
    const fade=(e,to,ms,delay=0)=>an(e,[{opacity:+getComputedStyle(e).opacity||0},{opacity:to}],{duration:ms,delay,easing:'ease-in-out'});
    sfx('cast');
    later(230,()=>{me.show('f1',1);hid(A,1)});
    wipe(vA,420,200);later(260,()=>{sfx('whoosh');shakeStage()});
    wipe(vB,420,520);later(580,()=>{sfx('whoosh');shakeStage()});
    later(980,()=>{sfx('charge');fade(vX,1,160);fade(vA,0,160);fade(vB,0,160)});
    later(1180,()=>{fade(vT,1,260);fade(vX,0,260)});
    later(1500,()=>{sfx('cast');fade(s1,1,300);s1.animate([{transform:'scale(.86)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.2,.8,.3,1)'});fade(vT,.55,300)});
    later(1820,()=>{fade(s2,1,200);fade(s1,0,200);sfx('charge')});
    later(2050,()=>{fade(s3,1,160);fade(s2,0,160);shakeStage()});
    later(2220,()=>{fade(s4,1,120);fade(s3,0,120);sfx('boom');shakeStage();
      const e=add(document.createElement('i'));e.style.cssText='position:absolute;inset:0;z-index:21;pointer-events:none;background:radial-gradient(circle at 50% 50%,#fff,rgba(214,160,255,.8) 40%,rgba(0,0,0,0) 78%);opacity:0';
      an(e,[{opacity:0},{opacity:.85,offset:.25},{opacity:0}],{duration:420}).then(()=>e.remove())});
    try{bigText('✦ BÓNG ĐÊM NUỐT CHỬNG ✦','#e2b8ff',1800)}catch(e){}
    await P(2520);
    ov.animate([{opacity:1},{opacity:0}],{duration:380,fill:'forwards'});
    await P(380);ov.remove()};
  // =========================================================== KỊCH BẢN
  const cracks=(delay=0)=>{                      // z1 -> z2 -> z3 : vết nứt + gai nhỏ lan từ chân tới kẻ địch
    const D=Math.abs(pt.x-X)+HT*.15,els=[];
    const seq=[['z1',0,150],['z2',110,230],['z3',280,400]];
    for(const [n,dl,ms] of seq){
      const f=NXF[n],u=D/NXF.z3.w,e=fxImg(n,X,footY+IH*.012,u,{ax:0,ay:f.cy,flip:d,css:'filter:drop-shadow(0 0 7px rgba(168,85,247,.8))'});els.push(e);
      an(e,[{opacity:1,clipPath:'inset(0 100% 0 0)',transform:'scaleY(.45)'},{opacity:1,clipPath:'inset(0 0 0 0)',transform:'scaleY(1)'}],{duration:ms,delay:delay+dl,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});
      if(n!=='z3')an(e,[{opacity:1},{opacity:0}],{duration:160,delay:delay+dl+ms,fill:'forwards'}).then(()=>{})}
    return els};
  try{
    shout(a,'Bóng Đêm Nuốt Chửng!',1);
    T.style.zIndex=10;document.body.classList.add('ult');
    // ===== 0. MỞ MÀN
    await intro();
    // ===== 1. DẬM CHÂN
    sfx('cast');me.lean(-2,260);me.glow(.6,260);
    await me.show('f2',90,1);await P(300);
    me.lean(-4,150);me.glow(1,150);ring2(me.x+d*IH*.3,footY-IH*.52,'#c58bff');
    await P(190);
    // dậm xuống: cú dập + rung + vết nứt lan tới kẻ địch
    sfx('thud');me.squash(.06);me.lean(3,50);me.glow(.4,200);
    await me.show('f3',1);me.smear(70,1.12,.5,2);
    shakeStage();ring2(me.x,footY,'#b86bff');ring2(me.x+d*IH*.2,footY,'#d9b2ff');puff(me.x,footY,5,34);
    const crk=cracks(40);
    later(420,()=>{hitN(0,0);ring2(pt.x,gT,'#b86bff');puff(pt.x,gT,4,30)});
    await P(130);me.squash(0);me.lean(0,200);
    for(let i=0;i<3;i++)later(i*130,()=>puff(X+d*(IH*.3+i*(Math.abs(pt.x-X)-IH*.3)/3),footY,2,24));
    await P(200);
    sfx('fly');
    await me.show('f4',80,1);await P(330);
    // ===== 2. NGAI VÀNG TRỒI LÊN
    sfx('boom');shakeStage();flashL(300,'rgba(190,120,255,.5)',.45);
    me.glow(.5,200);
    await me.show('f5',260,1);puff(X-d*IH*.2,footY,6,40);puff(X+d*IH*.35,footY,4,36);await P(280);
    ring2(X-d*IH*.15,footY-IH*.5,'#c58bff');sfx('charge');
    await me.show('f6',130,1);await P(210);
    await me.show('t1',200,1);me.glow(0,300);await P(160);
    // ===== 3. DẢI GAI BẮN TỚI, QUẤN, KÉO LẠI
    sfx('cast');
    await me.show('t2',100,1);
    {const h=hand();ring2(h.x,h.y,'#c58bff');ring2(h.x,h.y,'#e8d2ff')}
    me.lean(3,120);R.band=1;tween('bl',1,260,'cubic-bezier(.2,.8,.3,1)');
    sfx('whoosh');
    await P(230);
    // chạm: xích quấn dần kẻ địch, giật
    sfx('slash');hitN(1,0);tween('wrap',1,430,'cubic-bezier(.35,.1,.3,1)');tween('tight',.7,300);
    ring2(pt.x,pt.y,'#a855f7');
    tween('x',-d*HT*.04,90,'ease-out');tween('rot',d*5,90);
    await P(130);
    me.lean(-6,260,'cubic-bezier(.3,.1,.3,1)');sfx('fly');
    trail=true;
    tween('x',kneelDX,560,'cubic-bezier(.45,.05,.25,1)');tween('rot',-d*10,300);tween('y',HT*.03,200);
    const dust=setInterval(()=>{if(!live())return clearInterval(dust);puff(pt.x+R.x,gT,2,26)},70);
    await P(520);
    clearInterval(dust);trail=false;
    // tới nơi: quỳ sụp xuống
    sfx('thud');shakeStage();puff(KX,gT,5,34);ring2(KX,gT,'#b86bff');
    tween('y',0,130,'ease-in');tween('sy',.74,170,'cubic-bezier(.2,.9,.3,1.2)');tween('rot',-d*7,200);tween('tight',1,160);
    tween('band',0,260);
    me.lean(0,220);
    await P(260);
    // ===== 4. QUAY LƯNG, NGỒI XUỐNG NGAI
    me.glow(0,200);
    await me.show('t3',140,1);me.lean(-1,300);await P(330);
    await me.show('t4',140,1);await P(360);
    sfx('whoosh');
    await me.show('t5',160,1);await P(240);
    // sét sau ngai
    sfx('charge');
    await me.show('t6',70,1);flashL(220,'rgba(190,120,255,.4)',.3);await P(260);
    await me.show('t5',110,1);await P(150);
    // ===== 5. NHẤC BỔNG
    sfx('cast');
    await me.show('w1',90,1);tween('wrap',1,100);await P(240);
    sfx('whoosh');
    await me.show('w2',70,1);me.smear(70,1.08,.5,2);await P(160);
    sfx('fly');
    tween('y',LIFT,720,'cubic-bezier(.3,.1,.2,1)');tween('sy',1,420,'cubic-bezier(.3,.8,.3,1)');tween('rot',0,420);tween('tight',.5,420);
    R.hover=0;tween('hover',1,700);tween('spinK',1,300);tween('spinW',2.4,700);
    trail=true;later(400,()=>{trail=false});
    await me.show('w3',60,1);me.smear(80,1.2,.6,2.5);
    await P(240);
    await me.show('w4',60,1);hitN(2,1);flashL(260);ring2(ex(),ey(),'#e2b8ff');
    try{zap(ex(),ey(),4,60,'#e0b8ff',3)}catch(e){}
    await P(330);
    // ===== 6. LỒNG GAI: cầu gai bao kẻ địch (kẻ địch ở TÂM), vòng phép + gai trồi, co lại
    const ballU=HT*1.3/(NXF.b1.x1-NXF.b1.x0);
    const mk=(n,o={})=>{   // một khung cầu/lồng: lớp SAU (dưới kẻ địch) + lớp TRƯỚC (khoét lỗ giữa để thấy kẻ địch)
      const f=NXF[n],isE=n[0]==='e',bcx=(f.x0+f.x1)/2,bcy=isE?f.y0+(f.y1-f.y0)*.43:(f.y0+f.y1)/2,u=(o.u||ballU)*(isE?(NXF.b1.x1-NXF.b1.x0)/(f.x1-f.x0)*.62:1);
      const mkE=z=>fxImg(n,ex(),ey(),u,{ax:bcx,ay:bcy,flip:1,z,css:o.css||'filter:drop-shadow(0 0 10px rgba(168,85,247,.7))'});
      const back=mkE(9),front=mkE(11);
      const rx=HT*.32,ry=HT*.58,mask=`radial-gradient(ellipse ${rx}px ${ry}px at ${bcx*u}px ${bcy*u}px,transparent 58%,#000 100%)`;
      front.style.webkitMaskImage=front.style.maskImage=mask;
      return {back,front,els:[back,front],u,f}};
    const lay=(L,kf,o)=>Promise.all(L.els.map(e=>an(e,kf,o)));
    me.glow(.5,200);
    await me.show('w5',90,1);
    tween('wrap',0,320);sfx('charge');
    const B1=mk('b1');await lay(B1,[{opacity:0,transform:'scale(.35)'},{opacity:1,transform:'scale(1)'}],{duration:340,easing:'cubic-bezier(.2,.8,.3,1)'});
    ring2(ex(),ey(),'#c58bff');
    await me.show('w7',70,1);
    const B3=mk('b3');lay(B3,[{opacity:0},{opacity:1}],{duration:220});await lay(B1,[{opacity:1},{opacity:0}],{duration:220});
    hitN(3,1);flashL(240,'rgba(190,120,255,.4)',.35);me.glow(1,160);
    await me.show('w8',60,1);me.smear(70,1.15,.5,2.2);
    const B6=mk('b6');lay(B6,[{opacity:0},{opacity:1}],{duration:200});lay(B3,[{opacity:1},{opacity:0}],{duration:200});
    sfx('whoosh');await P(230);
    // vòng phép dưới chân + gai trồi lên bao quanh
    const base=gT+HT*.02;
    const mkc=(n)=>{const f=NXF[n],u=ballU*(NXF.b1.x1-NXF.b1.x0)/(f.x1-f.x0)*.62,bcx=(f.x0+f.x1)/2,bcy=f.y0+(f.y1-f.y0)*.43;
      const e1=fxImg(n,ex(),ey(),u,{ax:bcx,ay:bcy,flip:1,z:9,css:'filter:drop-shadow(0 0 8px rgba(168,85,247,.7))'}),
            e2=fxImg(n,ex(),ey(),u,{ax:bcx,ay:bcy,flip:1,z:11,css:'filter:drop-shadow(0 0 8px rgba(168,85,247,.7))'});
      const rx=HT*.32,ry=HT*.58,mask=`radial-gradient(ellipse ${rx}px ${ry}px at ${bcx*u}px ${bcy*u}px,transparent 58%,#000 100%)`;
      e2.style.webkitMaskImage=e2.style.maskImage=mask;return {els:[e1,e2],u}};
    sfx('cast');
    const E1=mkc('e1');lay(E1,[{opacity:0},{opacity:1}],{duration:180});await lay(B6,[{opacity:1},{opacity:0}],{duration:180});
    await me.show('w6',70,1);ring2(ex(),base,'#b86bff');await P(60);
    const E2=mkc('e2');lay(E2,[{opacity:0},{opacity:1}],{duration:150});lay(E1,[{opacity:1},{opacity:0}],{duration:150});sfx('fly');shakeStage();await P(150);
    const E3=mkc('e3');lay(E3,[{opacity:0},{opacity:1}],{duration:150});lay(E2,[{opacity:1},{opacity:0}],{duration:150});await P(150);
    const E4=mkc('e4');lay(E4,[{opacity:0},{opacity:1}],{duration:170});lay(E3,[{opacity:1},{opacity:0}],{duration:170});flashL(200);
    await me.show('w8',60,1);me.smear(60,1.12,.5,2);
    me.glow(1.4,200);sfx('charge');await P(260);
    // co lại ("chụm" gai vào kẻ địch) rồi nổ
    sfx('whoosh');
    lay(E4,[{transform:'scale(1) rotate(0deg)'},{transform:'scale(.52) rotate(' + (d*14) + 'deg)'}],{duration:340,easing:'cubic-bezier(.5,0,.9,.4)'});
    tween('spinW',9,340,'ease-in');
    await me.show('w4',60,1);await P(340);
    // ===== 7. NỔ
    sfx('boom');
    document.body.classList.add('ult');
    const fl=ey();
    {const f=NXF.e5,u=HT*2.6/(f.x1-f.x0),bcx=(f.x0+f.x1)/2,bcy=f.y0+(f.y1-f.y0)*.48,e=fxImg('e5',ex(),fl,u,{ax:bcx,ay:bcy,flip:1,z:12,css:'mix-blend-mode:screen;opacity:.9'});
     an(e,[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1)',offset:.3},{opacity:.8,transform:'scale(1.15)',offset:.6},{opacity:0,transform:'scale(1.3)'}],{duration:620}).then(()=>e.remove())}
    for(const L of [E4])lay(L,[{opacity:1},{opacity:0}],{duration:120});
    hitN(4,1);flashL(480,'rgba(230,180,255,.6)',.55);
    for(let i=0;i<3;i++)later(i*80,()=>ring2(ex(),ey(),['#fff','#e2b8ff','#b86bff'][i]));
    try{zap(ex(),ey(),7,110,'#e8c8ff',3);burst(ex(),ey(),'#c58bff')}catch(e){}
    tween('wrap',0,100);tween('spinW',0,120);tween('spinK',0,160);tween('hover',0,100);tween('tight',0,100);
    tween('y',0,300,'cubic-bezier(.5,0,.9,.6)');tween('rot',0,200);tween('sy',1,200);tween('x',0,360,'cubic-bezier(.3,.1,.2,1)');
    await me.show('w5',100,1);me.glow(0,400);
    // khói + hố nứt tại chỗ kẻ địch rơi xuống
    {const f=NXF.e6,u=HT*2.2/(f.x1-f.x0),bcx=(f.x0+f.x1)/2,e=fxImg('e6',KX,gT+HT*.03,u,{ax:bcx,ay:f.y1,flip:1,z:8,css:''});
     an(e,[{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'scale(1)',offset:.25},{opacity:.7,offset:.6},{opacity:0,transform:'scale(1.1)'}],{duration:1100}).then(()=>e.remove())}
    for(let i=0;i<4;i++)later(i*70,()=>puff(KX+(Math.random()-.5)*HT*.6,gT,3,36));
    await P(650);
    // Nyxaria mỉm cười trên ngai rồi trở lại idle (đã chồng sẵn ảnh idle bên dưới)
    hid(A,0);
    for(const k of crk)an(k,[{opacity:+getComputedStyle(k).opacity||0},{opacity:0}],{duration:400});
    await P(200);
  }catch(e){
    if(e!==EVAB){console.error('Lỗi kết liễu Nyxaria:',e);if(!finalDone&&g===gen)impact(t,r,c.c2,'-'+r.dmg,1)}
  }
  finally{
    rafOn=false;trail=false;hid(A,0);me.end(480);
    for(const k of ['translate','rotate','scale'])T.style[k]='';
    made.forEach(e=>e.isConnected&&e.remove());T.style.zIndex=savedZ;document.body.classList.remove('ult')}
}
