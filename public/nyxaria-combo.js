/* =====================================================================
 *  NYXARIA – ĐÒN LIÊN KÍCH "LIÊN KÍCH BÓNG ĐÊM"  (36 khung theo kịch bản, gom thành 8 giai đoạn)
 *  Thiết kế lại chỉ từ ảnh do tác giả vẽ (k7–k36); KHÔNG vẽ canvas / xích tự chế. Dựa trên nxKit (nyxaria-kit.js).
 *   A  Rình mồi       khung 1-4    c1 c2 c3 c4         lùi thấp, gai roi sáng tím, vòng phép ở tay, kéo roi ra sau (chậm)
 *   B  Quất & trói    khung 5-7    c5 c6 c7 + k11 k12 k7 k8 k9 k10   roi lướt sát đất, đầu roi xoè, XÍCH GAI (ảnh) quấn kẻ địch từ chân lên vai
 *   C  Giật & nhấc    khung 8-10   c8 c9 c10 + k26     kẻ địch bị giật bật khỏi đất, nâng lên cao, xoay ngang trên không
 *   D  Quật           khung 11-14  c11 c12 c10 c9 + k11 k12 k13 k14   quất ngang (nhịp 1) -> trở tay -> hất lên (nhịp 2)
 *   E  Hai nhánh      khung 15-18  c12 c21 c19 c22 + k15 k16 k17 k18  chữ X (nhịp 3), xoắn ốc, hai đòn đối xứng (nhịp 4)
 *   F  Kẹp & quăng    khung 19-24  c19..c24 + k15 k16 k10 k12         móc kẹp (nhịp 5), giật quăng, vòng gai xoáy co lại, nổ (nhịp 6)
 *   G  Ma pháp & lồng khung 25-30  c25..c30 + k26 k27 k28 k29 k30     kẻ địch lơ lửng, ma pháp trận, gai trồi -> LỒNG GAI, kẻ địch nằm ở TÂM
 *   H  Siết & nổ      khung 31-36  c27 c29 c28 c30 c27 c25 + k31..k36 lồng sáng gân tím -> gai chĩa vào -> nổ (nhịp 7) -> lồng vỡ xoáy mảnh (nhịp cuối, KO) -> hút về roi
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
    {const x0=me.x+d*IH*.2,x1=pt.x-d*HT*.1;pulse(W_('k11',(x0+x1)/2,footY-IH*.12,Math.abs(x1-x0)*1.05),300,1,.9,1.0)}
    await me.show('c5',1,1);me.smear(80,1.3,.65,3);await P(90);
    sfx('slash');me.lean(4,60);
    await me.show('c6',80,1);
    pulse(H_('k12',pt.x,gT-HT*.2,HT*.85),380,1,.7,1.15);
    // xích gai quấn từ chân lên người (ảnh của tác giả gắn vào kẻ địch, theo mọi chuyển động)
    binds.push(K.bind('k7',{cx:.5,cy:.8,h:.5,delay:0}),K.bind('k10',{cx:.5,cy:.62,h:.62,delay:130}),
               K.bind('k9',{cx:.5,cy:.5,h:.86,delay:260}),K.bind('k8',{cx:.5,cy:.3,h:.5,delay:390,flip:1}));
    sfx('charge');await P(230);
    me.lean(2,120);
    await me.show('c7',80,1);await P(230);

    // ========== C. GIẬT & NHẤC (khung 8-10) ==========
    me.lean(9,90,'cubic-bezier(.4,0,.8,.3)');sfx('whoosh');
    tween('y',LIFT*.14,110,'ease-out');tween('x',-d*HT*.12,110,'ease-out');tween('rot',-d*8,110);
    pulse(W_('k26',pt.x,gT,HT*2.0,{z:9,flip:1}),520,.95,.7,1.15);
    await me.show('c8',60,1);me.smear(80,1.3,.65,3);await P(110);
    me.lean(-6,260,'cubic-bezier(.2,.7,.3,1)');sfx('fly');
    tween('y',LIFT*.62,430);tween('x',-d*HT*.04,430);tween('rot',-d*4,430);
    await me.show('c9',80,1);await P(300);
    tween('y',LIFT*.82,380,'ease-in-out');tween('rot',0,300);R.spinW=0;tween('spinW',9,380,'ease-in');tween('spinK',1,300);
    await me.show('c10',80,1);await P(360);

    // ========== D. QUẬT (khung 11-14) ==========
    me.lean(5,60);sfx('slash');tween('spinW',3,200);
    await me.show('c11',60,1);await P(60);
    hitN(0,0);pulse(H_('k11',ex(),ey(),HT*1.15),340,1,.85,1.08);pulse(H_('k12',ex(),ey(),HT*.9),300,1,.7,1.2);
    tween('x',d*HT*.2,150,'ease-out');tween('rot',d*16,150,'ease-out');
    await me.show('c12',60,1);me.smear(70,1.25,.6,3);await P(140);
    me.lean(-3,100);sfx('whoosh');tween('x',-d*HT*.06,200);tween('rot',-d*6,200);R.spinW=5;
    pulse(H_('k13',ex(),ey(),HT*1.1),340,.95,.85,1.1);
    await me.show('c10',1,1);me.smear(80,1.3,.65,3);await P(100);
    me.lean(6,70);sfx('slash');tween('y',LIFT,260,'cubic-bezier(.1,.8,.3,1)');
    await me.show('c9',60,1);await P(50);
    hitN(1,0);pulse(H_('k14',ex()+d*HT*.05,ey()+HT*.1,HT*1.2),440,1,.85,1.1);pulse(H_('k12',ex(),ey(),HT*.9),300,1,.7,1.2);
    tween('rot',d*8,140);tween('x',d*HT*.06,140);await P(140);

    // ========== E. HAI NHÁNH (khung 15-18) ==========
    me.lean(-2,100);tween('rot',0,200);R.spinW=6;
    pulse(H_('k15',ex()-d*HT*.1,ey(),HT*1.3),380,.95,.8,1.05);
    await me.show('c12',60,1);await P(170);
    sfx('slash');me.lean(4,60);
    await me.show('c21',60,1);await P(45);
    hitN(2,1);pulse(H_('k16',ex(),ey(),HT*1.45),360,1,.7,1.15);me.glow(1,100);K.flash(220);
    await P(140);
    pulse(H_('k17',ex(),ey(),HT*1.5,{flip:1}),420,.95,.8,1.1);
    await me.show('c19',60,1);await P(170);
    sfx('slash');me.lean(5,60);
    await me.show('c22',60,1);await P(45);
    hitN(3,1);pulse(H_('k18',ex(),ey(),HT*1.35,{flip:d}),380,1,.8,1.1);pulse(H_('k18',ex(),ey(),HT*1.35,{flip:-d}),380,.9,.8,1.1,60);
    tween('x',d*HT*.05,120);await P(155);

    // ========== F. KẸP & QUĂNG (khung 19-24) ==========
    me.lean(-3,120);tween('x',0,200);
    pulse(H_('k15',ex()+d*HT*.05,ey(),HT*1.3,{flip:-d}),360,.9,.8,1.1);
    await me.show('c20',80,1);await P(180);
    me.lean(4,70);sfx('slash');
    await me.show('c21',60,1);await P(42);
    hitN(4,1);K.flash(240);pulse(H_('k16',ex(),ey(),HT*1.5),340,1,.7,1.15);pulse(H_('k12',ex(),ey(),HT),300,1,.7,1.2);
    await P(130);
    me.lean(-7,130,'cubic-bezier(.2,.7,.3,1)');sfx('fly');
    tween('y',LIFT,280,'cubic-bezier(.1,.8,.3,1)');tween('spinW',14,260);
    await me.show('c22',60,1);me.smear(80,1.2,.5,2.5);await P(160);
    // vòng gai xoáy khổng lồ quanh kẻ địch (ảnh k10 xoay + co lại)
    sfx('charge');me.lean(2,150);
    {const e=H_('k10',ex(),ey(),HT*1.6,{flip:1});
     K.an(e,[{opacity:0,transform:'scale(.7) rotate(0deg)'},{opacity:1,transform:'scale(1.05) rotate(220deg)',offset:.5},{opacity:0,transform:'scale(.45) rotate(500deg)'}],{duration:560,easing:'cubic-bezier(.4,0,.8,.5)'}).then(()=>e.remove())}
    await me.show('c23',70,1);await P(290);
    me.lean(6,60,'cubic-bezier(.4,0,.8,.3)');
    await me.show('c24',60,1);me.smear(70,1.2,.6,2.5);await P(100);
    sfx('boom');hitN(5,1);K.flash(320,'rgba(210,150,255,.6)');pulse(H_('k12',ex(),ey(),HT*1.5),420,1,.6,1.3);
    tween('y',LIFT*.95,200);await P(190);

    // ========== G. TREO, MA PHÁP TRẬN, LỒNG GAI (khung 25-30) ==========
    const CH=Math.min(HT*1.55,gT-6),baseY=gT+HT*.02,cx0=pt.x,CAGE_Y=CH/2-HT*.5+HT*.02;   // kẻ địch nằm ở TÂM lồng
    tween('spinW',0,260);tween('spinK',0,300);tween('rot',0,260);tween('x',0,260);tween('y',CAGE_Y,560,'cubic-bezier(.3,.1,.2,1)');R.hover=1;
    me.lean(0,260);me.glow(.4,260);
    await me.show('c25',80,1);await P(220);
    me.lean(-2,160);
    const circ=W_('k26',cx0,baseY,HT*2.3,{z:9,flip:1});K.an(circ,[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1)'}],{duration:260});sfx('cast');
    await me.show('c26',80,1);await P(170);
    const circ2=W_('k27',cx0,baseY,HT*2.5,{z:9,flip:1});
    K.an(circ2,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)'}],{duration:280});K.an(circ,[{opacity:1},{opacity:0}],{duration:260});
    await me.show('c27',80,1);await P(180);
    const sp=K.fx('k28',cx0,baseY,{h:HT*1.1,anchor:'b',flip:1,z:9,blend:'screen'});
    K.an(sp,[{opacity:0,transform:'scaleY(.2)'},{opacity:1,transform:'scaleY(1)'}],{duration:240,easing:'cubic-bezier(.2,.8,.3,1)'});
    sp.style.transformOrigin='50% 100%';sfx('fly');me.lean(2,120);
    await me.show('c28',80,1);await P(160);
    const th=K.fx('k29',cx0,baseY,{h:CH*.95,anchor:'b',flip:1,z:9,blend:'screen'});th.style.transformOrigin='50% 100%';
    K.an(th,[{opacity:0,transform:'scaleY(.3)'},{opacity:1,transform:'scaleY(1)'}],{duration:280,easing:'cubic-bezier(.2,.8,.3,1)'});
    K.an(sp,[{opacity:1},{opacity:0}],{duration:260});shakeStage();
    await me.show('c29',80,1);await P(190);
    // gai khép lại thành LỒNG – kẻ địch ở tâm, thấy sau song gai
    let cage=K.cage('k30',cx0,baseY,CH);cage.set(1,300,0);K.an(th,[{opacity:1},{opacity:0}],{duration:300});
    me.glow(.8,200);sfx('charge');
    await me.show('c30',80,1);await P(210);

    // ========== H. SIẾT & NỔ (khung 31-36) ==========
    const swap=(n,ms)=>{const nc=K.cage(n,cx0,baseY,CH);nc.set(1,ms,0);const old=cage;old.set(0,ms).then(()=>old.remove());cage=nc;return nc};
    swap('k31',220);me.lean(-3,200);
    await me.show('c27',80,1);await P(180);
    swap('k32',240);me.lean(-4,200);
    await me.show('c29',80,1);await P(190);
    me.lean(9,70,'cubic-bezier(.4,0,.8,.3)');me.squash(.04);sfx('whoosh');swap('k33',100);
    await me.show('c28',60,1);me.smear(70,1.2,.6,2.5);await P(90);
    me.squash(0);sfx('boom');hitN(6,1);K.flash(300,'rgba(210,150,255,.55)');
    swap('k34',90).anim([{translate:'0 0'},{translate:`${HT*.014}px 0`},{translate:`${-HT*.014}px ${HT*.006}px`},{translate:`${HT*.01}px 0`},{translate:'0 0'}],{duration:300,fill:'none'});
    tween('rot',d*4,100);
    await me.show('c30',60,1);tween('rot',0,200);await P(250);
    // 35: mở tay – lồng vỡ thành xoáy mảnh gai (nhịp cuối)
    me.lean(-5,100);sfx('boom');
    {const vh=HT*1.7,n=K.cage('k35',cx0,ey()+vh/2,vh,{hole:0});
     n.anim([{opacity:0,transform:'scale(.7) rotate(0deg)'},{opacity:1,transform:'scale(1) rotate(120deg)',offset:.4},{opacity:0,transform:'scale(1.25) rotate(260deg)'}],{duration:720,easing:'ease-out'}).then(()=>n.remove());
     cage.set(0,140).then(()=>cage.remove())}
    hitN(7,1);K.flash(420,'rgba(225,175,255,.7)');K.an(circ2,[{opacity:.7},{opacity:0}],{duration:620});
    K.unbind(binds,260);binds=[];
    tween('y',0,480,'cubic-bezier(.5,0,.9,.6)');R.hover=0;
    await me.show('c27',70,1);await P(300);
    // 36: vệt gai kéo ngược về roi
    {const gx=gripX(),dx=Math.abs(gx-pt.x);pulse(W_('k36',(gx+pt.x)/2,footY-IH*.55,Math.max(dx,HT),{flip:-d}),560,.9,.85,1.0)}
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
