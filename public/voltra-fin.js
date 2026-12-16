/* =====================================================================
 *  VOLTRA – ĐÒN KẾT LIỄU "THIÊN LÔI GIÁNG THẾ"   (dựa trên vlCtx / vlActor của voltra.js; ảnh 53..67 của tác giả)
 *   1  GIẢI PHÓNG SỨC MẠNH  f1 f2 f3 (cột sét từ trời, ảnh 55) f4 (bùng nổ + vòng điện TOẢ RA HẾT MAP, gây sát thương) f5 f6
 *   2  BỐN CÚ ĐÂM          d1 x3: trái->phải (ngang) · phải->trái (chéo từ dưới lên) · trái->phải (chéo từ dưới lên) – mỗi cú hất kẻ địch bay lên một chút
 *                           u1: cú thứ 4 đâm thẳng từ dưới lên (vệt dọc) – hất kẻ địch lên lần cuối, Voltra bay vọt lên trên kẻ địch
 *   3  GHÉP GIÁO + XOAY     j1..j6 ghép hai vũ khí (tia lửa)  k1 k2 k3 x2 xoay giáo  k4 k5 k6 dựng giáo thẳng
 *                           p1 ĐÂM THẲNG XUỐNG (cột sét phía trên) kéo kẻ địch đang lơ lửng xuống đất, vòng điện to nổ ra
 *   4  GIÁO CẮM LẠI         Voltra buông giáo (sw) cắm trong người kẻ địch, điện quấn liên tục (e1..e6 lặp), phóng điện gây sát thương
 *                           d2 lướt về không vũ khí
 *   5  PHẨY TAY + SÉT TRỜI  c1..c6 phẩy tay -> sét khổng lồ giáng thẳng xuống (a1..a6) – nhịp cuối + KO. Voltra GIỮ nguyên dạng (c6), không về dạng cũ.
 *  Vệt điện dài được CẮT dần từ đầu xa nhân vật cho vừa trận đánh (không co/kéo giãn ảnh).
 *  Kẻ địch: giàn JS (vlRig) điều khiển translate/rotate riêng của #cN (impact() dùng transform nên không đụng nhau).
 * ===================================================================== */
function vlRig(C){
  const {T,HT}=C,R={x:0,y:0,rot:0,jit:0},tw=[];let on=true,last=performance.now();
  const tween=(k,to,ms,e='cubic-bezier(.2,.7,.3,1)')=>{const i=tw.findIndex(q=>q.k===k);if(i>=0)tw.splice(i,1);
    tw.push({k,a:R[k],b:to,t0:performance.now(),ms:Math.max(1,ms),f:easeFn(e)})};
  const loop=now=>{
    if(!on||!T.isConnected)return;
    const dt=Math.min(40,now-last);last=now;
    if(now<HSV.until){for(const q of tw)q.t0+=dt;requestAnimationFrame(loop);return}
    for(let i=tw.length-1;i>=0;i--){const q=tw[i],p=Math.min(1,(now-q.t0)/q.ms);R[q.k]=q.a+(q.b-q.a)*q.f(p);if(p>=1)tw.splice(i,1)}
    const jx=R.jit?(Math.random()-.5)*R.jit:0,fl=R.y>4?Math.sin(now/300)*HT*.01:0;
    T.style.translate=`${(R.x+jx).toFixed(1)}px ${(-(R.y+fl)).toFixed(1)}px`;T.style.rotate=`${R.rot.toFixed(2)}deg`;
    requestAnimationFrame(loop)};
  requestAnimationFrame(loop);
  return {R,tween,stop(){on=false;T.style.translate='';T.style.rotate=''}};
}

// ---------- phần mở rộng ngữ cảnh: sàn tối, cột sét, vòng điện toả hết map, sét trời, vệt dọc, giáo cắm ----------
function vlFinExt(C){
  const {kid,me,SW,SH}=C;
  let DIM=null;
  C.dim=(v,ms=400)=>{
    if(!DIM){DIM=document.createElement('i');DIM.className='tt-floor vl-dim';
      DIM.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 60%,rgba(30,22,0,.30),rgba(3,3,14,.74));opacity:0';
      $('#cam').insertBefore(DIM,$('#c0'));C.made.push(DIM)}
    return C.an(DIM,[{opacity:+getComputedStyle(DIM).opacity||0},{opacity:v}],{duration:ms,easing:'ease-in-out'})};
  // ảnh hiệu ứng với hai hệ số tỉ lệ riêng (kx,ky), neo (cx,cy) của ảnh tại (px,py)
  C.fxs=(n,px,py,kx,ky,o={})=>{const f=VLF[n],e=new Image();e.src=f.src;e.draggable=false;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||12};width:${f.w*kx}px;height:${f.h*ky}px;left:${px-f.cx*kx}px;top:${py-f.cy*ky}px;opacity:0;transform-origin:${f.cx*kx}px ${f.cy*ky}px;scale:${o.flip===undefined?1:o.flip} 1;`+(o.css||'');
    e._f=f;return C.add(e)};
  // cột sét từ trời (ảnh 55) + bùng nổ toả tia (ảnh 54) tại chân (x,gy)
  C.col=(x,gy,ms=520)=>{const f=VLF.fc,k=C.HT*1.7/f.w,e=C.fxs('fc',x,gy,k,k,{z:6});
    return C.an(e,[{opacity:0,transform:'scaleX(.3)'},{opacity:1,transform:'scaleX(1)',offset:.2},{opacity:1,offset:.7},{opacity:0,transform:'scaleX(1.25)'}],{duration:ms}).then(()=>e.remove())};
  C.burst=(x,gy,ms=620,wd)=>{const f=VLF.fb,k=(wd||SW*1.25)/f.w,e=C.fxs('fb',x,gy+8,k,k,{z:5});
    return C.an(e,[{opacity:0,transform:'scale(.55)'},{opacity:1,transform:'scale(1)',offset:.22},{opacity:.9,transform:'scale(1.04)',offset:.6},{opacity:0,transform:'scale(1.1)'}],{duration:ms}).then(()=>e.remove())};
  // vòng điện nổ TO toả ra hết map: r1..r6 kéo giãn thành elip ngang phủ hết bề ngang sân
  C.wave=(x,y,ms=62,o={})=>{
    const f5=VLF.r5,kx=(o.wd||SW*2.1)/f5.w,ky=(o.ht||C.HT*2.1)/f5.h,done=[];
    ['r1','r2','r3','r4','r5','r6'].forEach((n,i)=>{const e=C.fxs(n,x,y,kx,ky,{z:12});
      done.push(C.an(e,[{opacity:0,transform:'scale(.7)'},{opacity:i===5?.8:1,transform:'scale(1)',offset:.35},{opacity:0,transform:'scale(1.1)'}],{duration:ms*2.3,delay:i*ms*.9}).then(()=>e.remove()))});
    return Promise.all(done)};
  // sét giáng từ trời (a1..a6): đáy ở (x,gy), rộng wd; phần trên bị cắt bởi mép sân
  C.bolt=(n,x,gy,wd)=>{const f=VLF[n],k=wd/f.w,e=C.fxs(n,x,gy,k,k,{z:12});e.style.opacity=1;return e};
  // vệt dọc (u1/p1): cắt dần từ đầu xa nhân vật
  C.vtrail=(sprite,trail,maxfr=.8)=>{
    const P0=VLP[sprite],f=VLF[trail],u=f.len/f.h,s=u*kid,y0=me.y;
    const e=C.fx(trail,0,0,{h:f.h*s,ax:f.cx,ay:f.cy,flip:1,z:7,glow:0});e.style.opacity=.95;e.style.mixBlendMode='normal';
    const down=f.side==='d',nat=(down?f.h-f.cy:f.cy)*s,cap=Math.min(nat,SH*maxfr);
    let die=null;
    C.tick(()=>{
      let k=1;if(die){const q=Math.min(1,(performance.now()-die.t0)/die.ms);if(q>=1){e.remove();return false}k=1-q*q*q}
      const jy=me.y+P0.tdy*kid,Lv=Math.max(4,Math.min(cap,70+Math.abs(me.y-y0)*1.35)),fd=Math.min(200,Lv*.6),jc=f.cy*s;
      e.style.left=(me.x-f.cx*s)+'px';e.style.top=(jy-jc)+'px';e.style.opacity=(.95*k).toFixed(3);
      const m=down?`linear-gradient(to bottom,#000 ${jc+Lv-fd}px,transparent ${jc+Lv}px)`:`linear-gradient(to bottom,transparent ${jc-Lv}px,#000 ${jc-Lv+fd}px)`;
      e.style.maskImage=m;e.style.webkitMaskImage=m;return true});
    return {stop(ms=300){if(!die)die={t0:performance.now(),ms:Math.min(Math.max(ms*2.5,700),1300)}}}};
  // cây giáo cắm lại (ảnh 62): mũi dưới ở (x,y); điện quấn quanh quả cầu (ảnh 64, e1..e6 lặp)
  C.spear=(x,y)=>{
    const f=VLF.sw,s=f.u*kid,sp=new Image();sp.src=f.src;sp.draggable=false;
    sp.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:9;width:${f.w*s}px;height:${f.h*s}px;left:${x-f.cx*s}px;top:${y-f.cy*s}px;opacity:0;filter:drop-shadow(0 0 7px rgba(255,214,64,.75))`;
    C.add(sp);
    const ox=x-f.cx*s+f.ox*s,oy=y-f.cy*s+f.oy*s,els=[1,2,3,4,5,6].map(i=>{const g=VLF['e'+i],k=g.u*kid,e=new Image();e.src=g.src;e.draggable=false;
      e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:10;width:${g.w*k}px;height:${g.h*k}px;left:${ox-g.cx*k}px;top:${oy-g.cy*k}px;opacity:0;filter:drop-shadow(0 0 8px rgba(255,236,150,.95))`;C.add(e);return e});
    let on=true,shown=false;
    C.tick(()=>{if(!on){els.forEach(e=>e.remove());return false}
      const i=Math.floor(performance.now()/70)%6;els.forEach((e,j)=>e.style.opacity=(j===i&&shown)?1:0);return true});
    return {x:ox,y:oy,on(ms=160){shown=true;C.an(sp,[{opacity:0},{opacity:1}],{duration:ms})},off(ms=260){shown=false;on=false;C.an(sp,[{opacity:1},{opacity:0}],{duration:ms}).then(()=>sp.remove())}}};
}

async function vlFin(a,t,r){
  const C=vlCtx(a,t),{A,T,d,IH,HT,kid,footY,X,pt,gT,me,P,sfx}=C,c=F(a),g=C.g;
  const fr=$('#fx').getBoundingClientRect();C.SW=fr.width;C.SH=fr.height;
  vlFinExt(C);
  const SW=C.SW,SH=C.SH,rig=vlRig(C),R=rig.R;
  // chia sát thương: sóng(10) | 4 cú đâm (9/9/10/12) | đâm xuống(10) | phóng điện từ giáo (4/4) | sét trời (phần còn lại + KO)
  const part=vlShares(r.dmg,[.10,.09,.09,.10,.12,.10,.04,.04]);
  let finalDone=false;
  const hitN=(i,big)=>{const fin=i===8;if(fin)finalDone=true;impact(t,r,c.c2,'-'+part[i],fin?1:0);if(big)shakeStage()};
  // độ cao kẻ địch bị hất lên (đủ chỗ cho Voltra phía trên, nhưng không quá nhiều)
  const LMAX=Math.max(30,Math.min(HT*.55,gT-HT-IH*.75)),L=[.3,.52,.74,1].map(v=>LMAX*v);
  const reachD=(VLP.d1.w-VLP.d1.ax)*kid*.78;
  let finished=false;
  const burstAt=(x,y,hh,ms=46)=>{C.ring(x,y,hh,{ms});C.flash(x,y,240,.55)};
  try{
    shout(a,c.ult,1);try{bigText('✦ THIÊN LÔI GIÁNG THẾ ✦','#ffe680',1900)}catch(e){}
    await me.show('idle',1);hid(A,1);
    C.dim(.55,500);
    // ===== 1. GIẢI PHÓNG SỨC MẠNH =====
    sfx('charge');me.glow(.7,300);me.lean(-2,200);
    await me.show('f1',90,1);await P(300);
    me.squash(.04);await me.show('f2',80,1);shakeStage();await P(340);me.squash(0);me.lean(0,100);
    me.glow(1.1,260);
    await me.show('f3',60,1);sfx('boom');C.col(me.x,footY,560);shakeStage();await P(330);
    // f4: bùng nổ + vòng điện toả hết map
    await me.show('f4',1);sfx('boom');shakeStage();
    C.flash(me.x,footY-IH*.4,460,.8);C.burst(me.x,footY,640);
    C.wave(me.x,footY-IH*.28,64,{wd:SW*2.2,ht:HT*2.0});
    C.later(Math.min(420,Math.abs(pt.x-me.x)/SW*520),()=>{hitN(0,1);burstAt(pt.x,pt.y,HT*1.4)});
    await P(420);
    await me.show('f5',70,1);await P(260);
    await me.show('f6',80,1);await P(240);
    // ===== 2. BỐN CÚ ĐÂM =====
    const thrust=async(w,xe,ye,hitIdx,liftK,wind=150)=>{
      const xs=me.x,ys=me.y,dist=Math.hypot(xe-xs,ye-ys),ang=Math.atan2(ys-ye,Math.abs(xe-xs))*180/Math.PI,ms=Math.max(180,Math.min(300,dist*.5));
      me.face(w*d);me.lean(-4,70);await me.show('f6',60,1);await P(wind);
      sfx('whoosh');me.lean(-ang,30);
      await me.show('d1',1);me.smear(70,1.3,.6,3);
      const tr=C.trail('d1','vd1',w,.5,{ang});
      let hit=false;
      C.tick(()=>{if(hit)return false;if((me.x+w*reachD-pt.x)*w>=0){hit=true;sfx('slash');hitN(hitIdx,1);burstAt(pt.x,pt.y-HT*.05,HT*1.2,44);
        rig.tween('y',L[liftK],280,'cubic-bezier(.2,.8,.3,1)');rig.tween('rot',(w>0?1:-1)*6,280)}return true});
      me.move(xe,ye,ms,'cubic-bezier(.35,.1,.2,1)');await P(ms+20);
      tr.stop(420);me.lean(0,100);me.glow(1.1,100)};
    const farX=pt.x+d*Math.max(HT*.6,reachD*.5);                 // phía sau kẻ địch (tính từ Voltra)
    const nearX=pt.x-d*(HT*.7+reachD*.8);                        // phía trước kẻ địch
    await thrust(d,farX,footY,1,0);                               // 1) trái -> phải (ngang)
    // Voltra BAY LÊN DẦN theo kẻ địch bị hất: cú 2 cao hơn cú 1, giữa hai cú vẫn lơ lửng trên không (không hạ xuống đất), cú 3 cao hơn nữa
    const yMin=IH*1.08+26,fy=h=>Math.max(yMin,footY-h);
    await thrust(-d,nearX,fy(HT*.55+L[1]),2,1,130);              // 2) phải -> trái, chéo từ dưới lên (bay lên theo kẻ địch)
    sfx('whoosh');me.lean(0,60);await me.show('j4',1);me.smear(60,1.2,.5,2.5);
    me.move(nearX,fy(HT*.3+L[1]*.8),190,'cubic-bezier(.5,0,.9,.5)');await P(210);   // lượn xuống thấp vừa phải, vẫn ở trên không
    await thrust(d,farX,fy(HT*.85+L[2]),3,2,110);                // 3) trái -> phải, chéo từ dưới lên (cao hơn nữa)
    // lao xuống dưới kẻ địch
    sfx('whoosh');await me.show('j4',1);me.smear(60,1.2,.5,2.5);me.face(d);
    me.move(pt.x,footY,190,'cubic-bezier(.5,0,.9,.5)');await P(200);
    // 4) đâm thẳng từ dưới lên (u1 + vệt dọc), hất kẻ địch lên lần cuối, vọt lên trên kẻ địch
    const apexY=Math.max(gT-HT-L[3]-20,IH*1.08+26,VLP.u1.gy*kid+8);
    me.lean(0,60);await me.show('u1',70,1);await P(110);
    sfx('charge');
    const tipH=(VLP.u1.gy)*kid,vt=C.vtrail('u1','vu1',.8);
    {let hit=false;C.tick(()=>{if(hit)return false;if(me.y-tipH*.9<=gT-R.y-HT*.15){hit=true;sfx('slash');hitN(4,1);burstAt(pt.x,pt.y,HT*1.3,44);
        rig.tween('y',L[3],320,'cubic-bezier(.2,.8,.3,1)');rig.tween('rot',0,200)}return true});
     me.move(pt.x,apexY,300,'cubic-bezier(.3,.1,.2,1)');await P(320)}
    vt.stop(420);
    // ===== 3. GHÉP HAI VŨ KHÍ + XOAY GIÁO =====
    me.face(d);me.glow(1.2,200);
    await me.show('j1',70,1);me.move(pt.x,apexY-14,900,'ease-in-out');await P(120);
    sfx('charge');await me.show('j2',60,1);await P(110);
    await me.show('j3',50,1);sfx('boom');C.flash(me.x+d*kid*40,me.y-IH*.45,260,.55);await P(140);
    await me.show('j4',60,1);await P(100);await me.show('j5',60,1);await P(100);await me.show('j6',60,1);await P(110);
    sfx('whoosh');
    for(let i=0;i<2;i++)for(const n of ['k1','k2','k3']){await me.show(n,1);me.smear(50,1.12,.45,2);await P(66)}
    await me.show('k4',60,1);await P(130);
    await me.show('k5',60,1);await P(110);
    await me.show('k6',60,1);sfx('charge');await P(150);
    // ĐÂM THẲNG XUỐNG, kéo theo kẻ địch đang lơ lửng xuống đất
    const tipEnd=gT-HT*.32;
    await me.show('p1',1);me.smear(70,1.25,.6,3);
    {const vp=C.vtrail('p1','vp1',.9);
     sfx('whoosh');
     rig.tween('y',0,250,'cubic-bezier(.5,0,.9,.4)');rig.tween('rot',0,200);
     me.move(pt.x,tipEnd,250,'cubic-bezier(.5,0,.9,.4)');await P(255);
     sfx('boom');hitN(5,1);shakeStage();
     C.burst(pt.x,gT,700,SW*1.15);C.wave(pt.x,gT-HT*.25,66,{wd:SW*2.2,ht:HT*2.0});C.flash(pt.x,gT-HT*.4,520,.8);
     vp.stop(520)}
    await P(200);
    // ===== 4. VOLTRA BUÔNG GIÁO – GIÁO CẮM LẠI TOẢ ĐIỆN, LƯỚT VỀ =====
    const sp=C.spear(pt.x,tipEnd);sp.on(120);R.jit=5;
    await P(120);
    sfx('whoosh');me.glow(.8,200);me.lean(0,60);
    me.move(me.x,me.y-18*kid,1);
    await me.show('d2',1);me.smear(80,1.25,.6,3);
    const tr=C.trail('d2','vd2',-d,.5);
    const back=Math.max(240,Math.min(380,Math.abs(me.x-X)*.62));
    me.move(X,footY,back,'cubic-bezier(.3,.6,.3,1)');
    C.later(180,()=>{hitN(6,0);C.flash(sp.x,sp.y,200,.5)});
    await P(back+10);tr.stop(320);
    // ===== 5. PHẨY TAY -> SÉT KHỔNG LỒ GIÁNG XUỐNG =====
    me.face(1);me.lean(0,80);
    await me.show('c1',80,1);await P(200);
    C.later(120,()=>{hitN(7,0);C.flash(sp.x,sp.y,200,.5)});
    sfx('charge');await me.show('c2',70,1);me.glow(1.3,200);await P(190);
    await me.show('c3',60,1);sfx('whoosh');await P(110);
    await me.show('c4',1);me.smear(60,1.2,.55,2.5);
    const bw=HT*2.2,bx=pt.x;
    const b1=C.bolt('a1',bx,gT+6,bw);C.an(b1,[{opacity:0},{opacity:1,offset:.3},{opacity:.9}],{duration:130});
    await P(130);
    await me.show('c5',1);shakeStage();sfx('boom');R.jit=0;sp.off(200);
    b1.remove();
    const b2=C.bolt('a2',bx,gT+6,bw);
    hitN(8,1);C.flash(bx,gT-HT*.5,640,.95,'255,248,200');C.wave(bx,gT-HT*.2,70,{wd:SW*1.6,ht:HT*1.5});
    await P(120);
    const seq=[['a3',100],['a4',100],['a5',130],['a6',240]];
    let prev=b2;
    for(const [n,ms] of seq){const nb=C.bolt(n,bx,gT+6,bw);prev.remove();prev=nb;await P(ms)}
    C.an(prev,[{opacity:1},{opacity:0}],{duration:320}).then(()=>prev.remove());
    await me.show('c6',90,1);await P(420);
    finished=true;
  }catch(e){
    if(e!==EVAB){console.error('Lỗi kết liễu Voltra:',e);if(!finalDone&&C.live())impact(t,r,c.c2,'-'+r.dmg,1)}
  }
  finally{
    rig.stop();T.style.translate='';T.style.rotate='';
    // Voltra GIỮ nguyên dạng cuối (không về dạng cũ): đứng yên cho tới khi trận chuyển cảnh (gen đổi) rồi mới dọn
    if(finished&&C.live()){
      const w=setInterval(()=>{if(g!==gen||!me.cur||!me.cur.isConnected){clearInterval(w);me.kill();C.done()}},150);
    }else{hid(A,0);me.end(240);C.done()}
  }
}
