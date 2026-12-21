/* =====================================================================
 *  RICHTER – ĐÒN KẾT LIỄU "CỰ NHÂN SA MẠC"
 *   1. Lùi lại một chút, CHỈ TAY (p1..p6). Cùng lúc hai chuyện xảy ra:
 *      a) kẻ địch bị nhấc lên lơ lửng; ĐẤT ĐÁ (ro1..ro21) từ mọi phía màn hình lao vào, DÍNH CHẶT vào người kẻ địch
 *         như bị một lực hút khổng lồ – mỗi viên trúng gây một ít sát thương;
 *      b) NGƯỜI CÁT KHỔNG LỒ trồi lên (gi1..gi7): thân nằm giữa nền sân và hai nhân vật, hai bàn tay đặt trên mặt sàn.
 *   2. Người khổng lồ giơ tay trái ĐẬP xuống kẻ địch đang bọc trong đá (gs1..gs5) -> đá vụn (db*) văng tung toé -> KO.
 *   3. Người khổng lồ nhấc tay lên: kẻ địch giờ chỉ còn là một ĐỐNG CÁT VỤN (pile) to bằng bàn tay; người khổng lồ chìm xuống.
 *  Tay giơ lên (gs2,gs3) nằm sau kẻ địch; khung vung xuống/đập (gs4,gs5) có thêm bản sao phần cánh tay ở lớp trước để bàn tay đè lên kẻ địch.
 * ===================================================================== */
async function rcFin(a,t,r){
  const C=rcExt(rcCtx(a,t)),{A,T,d,IH,HT,kid,footY,X,pt,me,P,sfx,SW,SH,FY}=C,c=F(a),rig=rcRig(C);
  const NR=26;                                               // số viên đất đá bị hút vào
  const part=rcShares(r.dmg,Array(NR).fill(.018));           // ~47% từ đất đá, phần còn lại ở cú đập + KO
  let finalDone=false,nHit=0;
  const hitR=(x,y)=>{const i=nHit++;if(i>=NR)return;
    try{pop('-'+part[i],x+(Math.random()-.5)*HT*.3,y-HT*.3-Math.random()*HT*.2,24,'#ffe36b');burst(x,y,'#b98a52')}catch(e){}
    if(!rcSound('da_hut',{rate:.9+Math.random()*.25,gain:.8})&&i%3===0)sfx('thud');if(i%6===5){try{shakeStage()}catch(e){}}
    rig.R.jit=5;setTimeout(()=>{rig.R.jit=0},80)};
  // ---- NGƯỜI CÁT KHỔNG LỒ ----
  const G=RCF.gi7,ug=SH*.6/G.hh,HAND=88;                    // HAND: bàn tay đập cách tâm ảnh 88 đv (đo ở gs5)
  const gx=pt.x-d*HAND*ug;
  const gBack=C.back(C.div(`left:${gx}px;top:${FY}px;width:0;height:0;scale:${d} 1`,document.createDocumentFragment()));
  const gFront=C.div(`left:${gx}px;top:${FY}px;width:0;height:0;z-index:13;scale:${d} 1`);
  const GN=['gi1','gi2','gi3','gi4','gi5','gi6','gi7','gs1','gs2','gs3','gs4','gs5'],SLAM=['gs4','gs5'];   // tay giơ lên (gs2,gs3) ở SAU kẻ địch; chỉ lúc vung xuống/đập mới đè lên trước
  const mk=(n,par,front)=>{const f=RCF[n];const cut=front?`clip-path:inset(0 0 0 ${((f.cx+52)/f.w*100).toFixed(1)}%);`:'';
    return C.pic(n,`left:${-f.cx*ug}px;top:${-f.cy*ug}px;width:${f.w*ug}px;height:${f.h*ug}px;opacity:0;${cut}filter:drop-shadow(0 6px 6px rgba(40,20,0,.45))`,par)};
  const gb={},gf={};GN.forEach(n=>gb[n]=mk(n,gBack));SLAM.forEach(n=>gf[n]=mk(n,gFront,1));
  let gCur=null;
  const gShow=(n,xf=70)=>{const prev=gCur;gCur=n;
    for(const k of GN){const on=k===n;if(on){gb[k].style.opacity=1;if(gf[k])gf[k].style.opacity=1}}
    if(prev&&prev!==n){const pb=gb[prev],pf=gf[prev];
      if(xf>0){C.an(pb,[{opacity:1},{opacity:0}],{duration:xf});if(pf)C.an(pf,[{opacity:1},{opacity:0}],{duration:xf})}
      else{pb.getAnimations().forEach(x=>x.cancel());pb.style.opacity=0;if(pf){pf.getAnimations().forEach(x=>x.cancel());pf.style.opacity=0}}}
    for(const k of GN)if(k!==n&&k!==prev){gb[k].getAnimations().forEach(x=>x.cancel());gb[k].style.opacity=0;if(gf[k]){gf[k].getAnimations().forEach(x=>x.cancel());gf[k].style.opacity=0}}};
  // ---- vỏ đá bám theo kẻ địch ----
  const shell=C.div(`left:${pt.x}px;top:${pt.y}px;width:0;height:0;z-index:12`);rig.follow(shell);
  const rocks=[];
  const RO=Array.from({length:RCD.n_ro||21},(_,i)=>'ro'+(i+1)).filter(n=>RCF[n]);
  const suck=async(i)=>{
    const n=RO[i%RO.length],f=RCF[n],wpx=HT*(i<8?.46:.26+Math.random()*.2),u=wpx/f.w;
    // điểm dính: trong elip quanh thân, viên to vào giữa trước
    const ang=Math.random()*Math.PI*2,rr=Math.pow(Math.random(),.7)*(i<8?.45:1),lx=Math.cos(ang)*HT*.26*rr,ly=Math.sin(ang)*HT*.4*rr;
    // điểm xuất phát: một điểm ngoài mép màn hình (mọi phía)
    const side=i%4,m=wpx;let sx,sy;
    if(side===0){sx=-m;sy=Math.random()*SH*.9}else if(side===1){sx=SW+m;sy=Math.random()*SH*.9}
    else if(side===2){sx=Math.random()*SW;sy=-m}else{sx=Math.random()<.5?-m:SW+m;sy=SH*.2+Math.random()*SH*.5}
    const ox=pt.x+rig.R.x,oy=pt.y-rig.R.y,x0=sx-ox,y0=sy-oy,rot0=Math.random()*360,rot1=rot0+(Math.random()<.5?-1:1)*(240+Math.random()*300);
    const e=C.pic(n,`left:${-f.cx*u}px;top:${-f.cy*u}px;width:${f.w*u}px;height:${f.h*u}px;transform-origin:${f.cx*u}px ${f.cy*u}px;filter:drop-shadow(0 3px 3px rgba(30,15,0,.5))`,shell);
    rocks.push(e);
    const ms=420+Math.random()*180;
    await C.tw(ms,q=>{e.style.translate=`${(x0+(lx-x0)*q).toFixed(1)}px ${(y0+(ly-y0)*q).toFixed(1)}px`;e.style.rotate=`${(rot0+(rot1-rot0)*q).toFixed(1)}deg`},'cubic-bezier(.55,0,.95,.55)');
    if(!C.live())return;
    hitR(pt.x+rig.R.x+lx,pt.y-rig.R.y+ly);
    C.an(e,[{scale:'1.18 .82'},{scale:'1 1'}],{duration:140})};
  // ---- đá vụn văng tung toé ----
  const DB=Array.from({length:Math.min(54,RCD.n_db||54)},(_,i)=>'db'+(i+1)).filter(n=>RCF[n]);
  const debris=(x,y,N)=>{const ps=[];
    for(let i=0;i<N;i++){const n=DB[(Math.random()*DB.length)|0],f=RCF[n],wpx=HT*(.07+Math.random()*.16)*(i<6?1.6:1),u=wpx/f.w;
      const e=C.pic(n,`left:${-f.cx*u}px;top:${-f.cy*u}px;width:${f.w*u}px;height:${f.h*u}px;z-index:14;transform-origin:${f.cx*u}px ${f.cy*u}px`);
      const an=-Math.PI*(.06+.88*Math.random()),sp=SH*(.9+Math.random()*1.5);
      ps.push({e,x,y:y-Math.random()*HT*.2,vx:Math.cos(an)*sp*(.6+Math.random()*.7),vy:Math.sin(an)*sp,rot:Math.random()*360,vr:(Math.random()-.5)*900,life:900+Math.random()*700,t:0})}
    let last=performance.now();
    const st=now=>{if(!C.live()){ps.forEach(p=>p.e.remove());return}const dt=Math.min(40,now-last)/1000;last=now;
      if(now<HSV.until){requestAnimationFrame(st);return}
      let alive=0;
      for(const p of ps){if(!p.e.isConnected)continue;p.t+=dt*1000;p.vy+=SH*2.6*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;
        if(p.y>FY+SH*.05&&p.vy>0){p.y=FY+SH*.05;p.vy*=-.32;p.vx*=.6;p.vr*=.5}
        const k=p.t>p.life-300?Math.max(0,(p.life-p.t)/300):1;
        p.e.style.translate=`${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`;p.e.style.rotate=`${p.rot.toFixed(0)}deg`;p.e.style.opacity=k.toFixed(2);
        if(p.t>=p.life)p.e.remove();else alive++}
      if(alive)requestAnimationFrame(st)};
    requestAnimationFrame(st)};
  try{
    shout(a,'Cự Nhân Sa Mạc!',1);try{bigText('✦ CỰ NHÂN SA MẠC ✦','#ffcf86',1600)}catch(e){}
    await me.show('idle',1);hid(A,1);
    // ===== 1. LÙI LẠI MỘT CHÚT =====
    const BX=X-d*IH*.42;
    me.lean(-4,160);await me.show('s2',90,1);me.move(BX,footY,360,'cubic-bezier(.3,.6,.35,1)');await P(240);
    await me.show('s6',90,1);await P(140);me.lean(0,140);
    await me.show('idle',100,1);await P(220);
    // ===== 2. CHỈ TAY =====
    await me.show('p2',100,1);await P(120);
    sfx('charge');await me.show('p3',90,1);await P(90);
    await me.show('p4',80,1);await P(70);
    await me.show('p5',80,1);await P(60);
    await me.show('p6',90,1);me.glow(.9,300);shakeStage();rcSound('chi_tay');
    // a) kẻ địch bị nhấc lên + đất đá bị hút vào
    const lift=Math.max(HT*.3,Math.min(HT*.55,pt.y-HT*.6-SH*.14));
    rig.tween('y',lift,900,'cubic-bezier(.3,.1,.3,1)');rig.tween('rot',d*-6,900);
    const sucks=[];
    const rockRun=(async()=>{for(let i=0;i<NR;i++){sucks.push(suck(i));await P(i<6?120:78)}await Promise.all(sucks)})();
    // b) người cát khổng lồ trồi lên
    const giantRun=(async()=>{await P(900+2000);rcSound('cu_nhan')||sfx('rumble');   // kẻ địch bay lên (900ms) rồi lơ lửng đủ 2 giây mới trồi lên
      for(const [n,ms] of [['gi1',260],['gi2',300],['gi3',300],['gi4',300],['gi5',320],['gi6',320],['gi7',260]]){gShow(n,120);if(n>'gi3')try{shakeStage()}catch(e){};await P(ms)}})();
    me.shake(1);
    await Promise.all([rockRun,giantRun]);
    me.shake(0);rig.tween('rot',0,300);
    // ===== 3. NGƯỜI KHỔNG LỒ ĐẬP TAY =====
    gShow('gs1',90);await P(200);
    sfx('charge');gShow('gs2',90);await P(220);
    gShow('gs3',80);rig.R.jit=3;await P(420);
    sfx('whoosh');gShow('gs4',0);
    rig.tween('y',0,110,'cubic-bezier(.6,0,1,.6)');await P(110);
    gShow('gs5',0);if(!rcSound('cu_nhan_dap')){sfx('boom');sfx('stomp')}rig.R.jit=0;
    finalDone=true;impact(t,r,c.c2,'-'+part[NR],1);
    try{VO.play('richter#'+a,'richter_fin',{max:600})}catch(e){}
    // kẻ địch biến mất (thành đống cát): như các đòn tan biến khác – reset() của game trả lại
    if(r.fatal){T.classList.add('down');T.animate([{opacity:0},{opacity:0}],{duration:1,fill:'forwards'})}else T.style.opacity='0';
    // vỏ đá vỡ tung + đá vụn văng khắp nơi
    const hx=pt.x,hy=FY+SH*.03;
    rocks.forEach(e=>C.an(e,[{opacity:1},{opacity:0}],{duration:120}).then(()=>e.remove()));
    debris(hx,hy,46);setTimeout(()=>C.live()&&debris(hx,hy,18),140);
    C.flash(hx,hy-HT*.3,420,.75,'255,226,170');C.crack(hx-HT*1.2,hx+HT*1.2,FY+SH*.04,260,9);
    // đống cát vụn nằm dưới bàn tay (lộ ra khi nhấc tay)
    const PF=RCF.pile,uP=HAND*1.25*ug/PF.w*1.0,pile=C.pic('pile',`left:${hx-PF.cx*uP}px;top:${C.gT-PF.cy*uP}px;width:${PF.w*uP}px;height:${PF.h*uP}px;z-index:6`);
    if(r.fatal){const i=C.made.indexOf(pile);if(i>=0)C.made.splice(i,1)}
    await P(1100);
    // ===== 4. NHẤC TAY LÊN: chỉ còn một đống cát =====
    gShow('gs3',160);await P(380);
    rcSound('dong_cat')||sfx('sand');C.an(pile,[{scale:'1 .92'},{scale:'1 1'}],{duration:260});
    await P(700);
    gShow('gs2',160);await P(260);gShow('gs1',160);await P(320);
    // người khổng lồ chìm xuống đất
    me.glow(0,400);
    for(const n of ['gi7','gi6','gi5','gi4','gi3','gi2','gi1']){gShow(n,110);await P(130)}
    C.an(gb.gi1,[{opacity:1},{opacity:0}],{duration:200});
    // Richter thu tay, bước về chỗ cũ
    await me.show('p4',100,1);await P(90);await me.show('p2',100,1);await P(90);await me.show('idle',110,1);await P(160);
    me.move(X,footY,300,'cubic-bezier(.3,.6,.35,1)');await P(320);
    await P(400);
  }catch(e){
    if(e!==EVAB){console.error('Lỗi kết liễu Richter:',e);if(!finalDone&&C.live()){finalDone=true;impact(t,r,c.c2,'-'+part[NR],1)}}
  }
  finally{rig.stop();T.style.opacity='';hid(A,0);me.end(240);C.done()}
}
