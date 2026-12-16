/* =====================================================================
 *  NYXARIA – ĐÒN LIÊN KÍCH "LIÊN KÍCH BÓNG ĐÊM"  (36 khung theo kịch bản, gom thành 8 giai đoạn)
 *  Thiết kế lại chỉ từ ảnh do tác giả vẽ; KHÔNG vẽ canvas / xích tự chế. Dựa trên nxKit (nyxaria-kit.js).
 *  Dây leo gai (vn), cuộn gai quanh kẻ địch (sp1/sp3), vết nứt có gai (ck1-3), cầu gai + ma pháp trận + gai trồi + nổ (sr1-6) và cầu nạp sét (sq1-6) là ảnh độ phân giải cao (build_nyxaria_fx2.py).
 *   A  Rình mồi       khung 1-4    c1 c2 c3 c4         lùi thấp, gai roi sáng tím, vòng phép ở tay, kéo roi ra sau (chậm)
 *   B  Quất & trói    khung 5-7    c5 c6 c7 + k11 k12 k7 k8 k9 k10   roi lướt sát đất, đầu roi xoè, XÍCH GAI (ảnh) quấn kẻ địch từ chân lên vai
 *   C  Giật & nhấc    khung 8-10   c8 c9 c10 + k26     kẻ địch bị giật bật khỏi đất, nâng lên cao, xoay ngang trên không
 *   D  Quật           khung 11-14  c11 c12 c10 c9 + k11 k12 k13 k14   quất ngang (nhịp 1) -> trở tay -> hất lên (nhịp 2)
 *   E  Hai nhánh      khung 15-18  c12 c21 c19 c22 + k15 k16 k17 k18  chữ X (nhịp 3), xoắn ốc, hai đòn đối xứng (nhịp 4)
 *   F  Kẹp & quăng    khung 19-24  c19..c24 + vn sp3 cw1 cw2       móc kẹp (nhịp 5), giật quăng, vòng gai xoáy co lại, nổ (nhịp 6)
 *   G  Ma pháp & lồng khung 25-30  c25..c30 + sr1..sr4             kẻ địch lơ lửng, ma pháp trận, gai trồi -> CẦU GAI, kẻ địch nằm ở TÂM
 *   H  Siết & nổ      khung 31-36  c27 c29 c28 c30 c27 c25 + sq2..sq6 sr5 sr6  cầu nạp sét sáng dần -> nổ (nhịp 7) -> cầu vỡ, gai trồi, khói (nhịp cuối, KO) -> thu roi
 *  Sân được hạ sáng để ánh tím nổi; mỗi nhịp chỉ một ảnh hiệu ứng lớn, rõ nét. Chân chỉ bước 1 lần (foot-lock).
 *  Sát thương chia 8 nhịp (nhịp cuối nhận phần còn lại + KO). Hit-stop qua impact(): 38 ms/nhịp, nhịp cuối 70-110 ms.
 * ===================================================================== */
async function nxCombo(a,t,r){
  const K=nxKit(a,t),{T,d,IH,HT,kid,footY,X,pt,gT,me,R,tween,P,sfx,A}=K,c=F(a);
  const DIST=HT*.3+300*kid,want=pt.x-d*DIST,stopX=(want-X)*d>0?want:X;
  const share=[.06,.07,.09,.09,.10,.12,.13],part=[];let left=r.dmg;
  for(const v of share){const x=Math.max(0,Math.min(left,Math.round(r.dmg*v)));part.push(x);left-=x}part.push(Math.max(0,left));
  let finalDone=false;
  const hitN=(i,big)=>{const fin=i===7;if(fin)finalDone=true;impact(t,r,c.c2,'-'+part[i],fin?1:0);if(big)shakeStage()};
  const LIFT=Math.max(HT*.3,Math.min(HT*.95,gT-HT-40)),HOVER=Math.min(HT*.22,LIFT*.5);
  const W_=(n,x,y,w,o={})=>K.fx(n,x,y,{h:w*NXF[n].h/NXF[n].w,blend:'screen',anchor:'c',...o});    // đặt theo bề rộng
  const H_=(n,x,y,h,o={})=>K.fx(n,x,y,{h,blend:'screen',anchor:'c',...o});                         // đặt theo chiều cao
  const ex=K.ex,ey=K.ey,pulse=K.pulse;
  const gripX=()=>me.x+d*IH*.3;
  // dây leo gai quất từ tay tới kẻ địch (ảnh vn): hiện nhanh rồi tan; burst = nổ gai xích (cw1/cw2) tại kẻ địch
  const vine=K.vine('vn');
  const lash=(ms=140,hold=170)=>{vine.shoot(ms);K.later(ms+hold,()=>vine.fade(200))};
  let bi=0;
  const burst=(k=1.15,ang=0,x=ex(),y=ey(),ms=380)=>{const n=(bi++%2)?'cw1':'cw2',f=NXF[n],e=K.fx(n,x,y,{h:HT*k*f.h/f.w*(f.w/f.h)*(n==='cw1'?1.15:1),ax:f.w/2,ay:f.h/2,flip:1,z:12,glow:0});
    e.style.filter='drop-shadow(0 0 4px rgba(190,100,255,.9))';e.style.rotate=ang+'deg';pulse(e,ms,1,.8,1.15)};
  let binds=[],finalFx=null;
  try{
    shout(a,c.ult,1);bigText('✦ LIÊN KÍCH BÓNG ĐÊM ✦','#e2b8ff',1500);
    document.body.classList.add('ult');T.style.zIndex=10;
    await me.show('idle',1);hid(A,1);K.dim(1,520);

    // ========== A. RÌNH MỒI (khung 1-4, chậm) ==========
    sfx('charge');
    me.move(stopX,footY,560,'cubic-bezier(.3,.1,.2,1)');me.lean(-2,320);me.squash(.03);
    await me.show('c1',90,1);await P(260);
    me.lean(-5,220);me.glow(.5,220);
    await me.show('c2',90,1);await P(240);
    me.glow(1,240);me.lean(-6,220);
    await me.show('c3',90,1);await P(250);
    me.lean(-9,240,'cubic-bezier(.2,.6,.3,1)');me.squash(.04);
    await me.show('c4',90,1);await P(280);

    // ========== B. QUẤT & TRÓI (khung 5-7) ==========
    sfx('whoosh');me.squash(0);me.lean(7,70,'cubic-bezier(.5,0,.9,.3)');
    vine.shoot(230);
    await me.show('c5',1,1);me.smear(80,1.3,.65,3);await P(90);
    sfx('slash');me.lean(4,60);
    await me.show('c6',80,1);
    burst(1.25,0,pt.x,gT-HT*.45,420);
    // dây leo quấn kẻ địch: cuộn gai + xích hai lớp (ảnh sp1, gắn vào kẻ địch -> theo mọi chuyển động nhấc / xoay) + nứt đất có gai dưới chân
    binds.push(...K.wrap('sp1',{k:1.2,cy:.55}));
    K.cracks(pt.x,gT+HT*.012,-d,Math.abs(pt.x-X)*.55,{h:HT*.46,delay:40});
    sfx('charge');await P(230);
    me.lean(2,120);
    await me.show('c7',80,1);await P(230);

    // ========== C. GIẬT & NHẤC (khung 8-10) ==========
    me.lean(9,90,'cubic-bezier(.4,0,.8,.3)');sfx('whoosh');
    tween('y',LIFT*.14,110,'ease-out');tween('x',-d*HT*.12,110,'ease-out');tween('rot',-d*8,110);
    vine.fade(260);
    await me.show('c8',60,1);me.smear(80,1.3,.65,3);await P(110);
    me.lean(-6,260,'cubic-bezier(.2,.7,.3,1)');sfx('fly');
    tween('y',LIFT*.62,430);tween('x',-d*HT*.04,430);tween('rot',-d*4,430);
    await me.show('c9',80,1);await P(300);
    tween('y',LIFT*.82,380,'ease-in-out');tween('rot',0,300);R.spinW=0;tween('spinW',9,380,'ease-in');tween('spinK',1,300);
    await me.show('c10',80,1);await P(360);

    // ========== D. QUẬT (khung 11-14) ==========
    me.lean(5,60);sfx('slash');tween('spinW',3,200);
    await me.show('c11',60,1);await P(60);
    hitN(0,0);lash(110,150);burst(1.2,-14);
    tween('x',d*HT*.2,150,'ease-out');tween('rot',d*16,150,'ease-out');
    await me.show('c12',60,1);me.smear(70,1.25,.6,3);await P(140);
    me.lean(-3,100);sfx('whoosh');tween('x',-d*HT*.06,200);tween('rot',-d*6,200);R.spinW=5;
    lash(110,150);
    await me.show('c10',1,1);me.smear(80,1.3,.65,3);await P(100);
    me.lean(6,70);sfx('slash');tween('y',LIFT,260,'cubic-bezier(.1,.8,.3,1)');
    await me.show('c9',60,1);await P(50);
    hitN(1,0);burst(1.3,22,ex()+d*HT*.05,ey()+HT*.1,440);
    tween('rot',d*8,140);tween('x',d*HT*.06,140);await P(140);

    // ========== E. HAI NHÁNH (khung 15-18) ==========
    me.lean(-2,100);tween('rot',0,200);R.spinW=6;
    lash(110,170);
    await me.show('c12',60,1);await P(170);
    sfx('slash');me.lean(4,60);
    await me.show('c21',60,1);await P(45);
    hitN(2,1);burst(1.4,-30);me.glow(1,100);K.flash(220);
    await P(140);
    lash(110,170);
    await me.show('c19',60,1);await P(170);
    sfx('slash');me.lean(5,60);
    await me.show('c22',60,1);await P(45);
    hitN(3,1);burst(1.35,35);burst(1.2,-35,ex(),ey(),360);
    tween('x',d*HT*.05,120);await P(155);

    // ========== F. KẸP & QUĂNG (khung 19-24) ==========
    me.lean(-3,120);tween('x',0,200);
    lash(110,170);
    await me.show('c20',80,1);await P(180);
    me.lean(4,70);sfx('slash');
    await me.show('c21',60,1);await P(42);
    hitN(4,1);K.flash(240);burst(1.5,0);
    await P(130);
    me.lean(-7,130,'cubic-bezier(.2,.7,.3,1)');sfx('fly');
    tween('y',LIFT,280,'cubic-bezier(.1,.8,.3,1)');tween('spinW',14,260);
    await me.show('c22',60,1);me.smear(80,1.2,.5,2.5);await P(160);
    // vòng gai xoáy khổng lồ quanh kẻ địch (cầu gai xích sp3 xoay + co lại)
    sfx('charge');me.lean(2,150);
    {const o=K.orb('sp3',ex(),ey(),HT*1.85,{hole:.05});
     o.anim([{opacity:0,transform:'scale(.7) rotate(0deg)'},{opacity:1,transform:'scale(1.05) rotate(220deg)',offset:.5},{opacity:0,transform:'scale(.5) rotate(500deg)'}],{duration:560,easing:'cubic-bezier(.4,0,.8,.5)'}).then(()=>o.remove())}
    await me.show('c23',70,1);await P(290);
    me.lean(6,60,'cubic-bezier(.4,0,.8,.3)');
    await me.show('c24',60,1);me.smear(70,1.2,.6,2.5);await P(100);
    sfx('boom');hitN(5,1);K.flash(320,'rgba(210,150,255,.6)');burst(1.7,10,ex(),ey(),460);
    tween('y',LIFT*.95,200);await P(190);

    // ========== G. TREO, MA PHÁP TRẬN, CẦU GAI (khung 25-30) ==========
    // cầu gai xích ở tâm (kẻ địch nằm Ở TÂM cầu: lớp sau dưới người, lớp trước khoét mờ ở giữa); vòng ma pháp dưới đất, gai trồi lên quanh cầu (ảnh sr1-sr4)
    const baseY=gT+HT*.02,cx0=pt.x,DIA=Math.min(HT*1.34,(baseY-10)/1.22),G0=K.ballGeom('sr1',DIA),cyb=baseY-G0.dy,CAGE_Y=pt.y-cyb;
    tween('spinW',0,260);tween('spinK',0,300);tween('rot',0,260);tween('x',0,260);tween('y',CAGE_Y,560,'cubic-bezier(.3,.1,.2,1)');R.hover=1;
    me.lean(0,260);me.glow(.4,260);
    await me.show('c25',80,1);await P(220);
    me.lean(-2,160);
    let orb=K.orb('sr1',cx0,cyb,DIA);orb.anim([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)'}],{duration:300,easing:'cubic-bezier(.2,.8,.3,1)'});sfx('cast');
    const swap=(n,ms,o)=>{const nc=K.orb(n,cx0,cyb,o&&o.dia||DIA);nc.set(1,ms,0);const old=orb;old.set(0,ms).then(()=>old.remove());orb=nc;return nc};
    await me.show('c26',80,1);await P(170);
    swap('sr2',220);
    await me.show('c27',80,1);await P(180);
    sfx('fly');me.lean(2,120);swap('sr3',220);
    await me.show('c28',80,1);await P(160);
    shakeStage();swap('sr4',240);
    await me.show('c29',80,1);await P(190);
    me.glow(.8,200);sfx('charge');
    await me.show('c30',80,1);await P(210);

    // ========== H. SIẾT & NỔ (khung 31-36) ==========
    // trận / gai tan dần, cầu nạp sét sáng dần (sq2 -> sq6), nhịp 7 ở sq5, nhịp cuối nổ (sr5) + khói / nứt đất (sr6)
    swap('sq2',240);me.lean(-3,200);
    await me.show('c27',80,1);await P(180);
    swap('sq3',240);me.lean(-4,200);
    await me.show('c29',80,1);await P(190);
    me.lean(9,70,'cubic-bezier(.4,0,.8,.3)');me.squash(.04);sfx('whoosh');swap('sq4',110);
    await me.show('c28',60,1);me.smear(70,1.2,.6,2.5);await P(90);
    me.squash(0);sfx('boom');hitN(6,1);K.flash(300,'rgba(210,150,255,.55)');
    swap('sq5',90).anim([{translate:'0 0'},{translate:`${HT*.014}px 0`},{translate:`${-HT*.014}px ${HT*.006}px`},{translate:`${HT*.01}px 0`},{translate:'0 0'}],{duration:300,fill:'none'});
    tween('rot',d*4,100);
    await me.show('c30',60,1);tween('rot',0,200);await P(170);
    swap('sq6',110);await P(110);
    // nhịp cuối: cầu nổ tung (sr5: gai trồi + sét toả), khói và nứt đất (sr6)
    me.lean(-5,100);sfx('boom');
    {const nb=K.orb('sr5',cx0,cyb,DIA*1.25,{hole:0});
     nb.anim([{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'scale(1)',offset:.28},{opacity:.85,transform:'scale(1.12)',offset:.6},{opacity:0,transform:'scale(1.28)'}],{duration:760,easing:'ease-out'}).then(()=>nb.remove());
     orb.set(0,120).then(()=>orb.remove());
     const g6=K.ballGeom('sr6',DIA*1.5),sm=K.fx('sr6',cx0,baseY,{h:g6.f.h*g6.u,ax:g6.f.bx,ay:g6.f.gy,flip:1,z:8,glow:0});
     K.an(sm,[{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'scale(1)',offset:.3},{opacity:.7,offset:.6},{opacity:0,transform:'scale(1.12)'}],{duration:1100,delay:120}).then(()=>sm.remove())}
    hitN(7,1);K.flash(420,'rgba(225,175,255,.7)');
    K.unbind(binds,260);binds=[];
    tween('y',0,480,'cubic-bezier(.5,0,.9,.6)');R.hover=0;
    await me.show('c27',70,1);await P(300);
    // 36: dây leo thu ngược về tay
    lash(160,120);
    me.glow(1.3,200);sfx('charge');
    await me.show('c25',80,1);await P(380);
    // thu hồi
    me.glow(0,300);me.lean(0,260);me.squash(0);sfx('whoosh');
    K.dim(0,420);me.move(X,footY,330,'cubic-bezier(.25,.1,.15,1)');
    await me.show('idle',170);await P(170);
    hid(A,0);
  }catch(e){
    if(e!==EVAB){console.error('Lỗi liên kích Nyxaria:',e);if(!finalDone&&K.live())impact(t,r,c.c2,'-'+r.dmg,1)}
  }
  finally{me.end(240);K.done()}
}
