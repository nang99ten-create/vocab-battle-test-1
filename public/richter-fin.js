/* =====================================================================
 *  RICHTER – ĐÒN KẾT LIỄU "THIÊN THẠCH ĐỊA LONG"
 *  Ảnh Gemini: 32 tư thế z01..z32 (z15 trùng z14 nên bỏ) + 24 khung hiệu ứng e01..e24 (ảnh riêng, nền đen -> trong suốt)
 *   A  Gọi đất     z01..z08  kéo mũ, ngẩng lên, dang tay, siết nắm đấm, quỳ đấm hai tay xuống đất
 *                            -> e01..e06 đất nứt dung nham quanh chân, đá vụn bay lên
 *   B  Thiên thạch z09..z16  giơ hai tay -> đá xoáy tụ trên đầu e07, e08 -> khối cầu e09 quay chậm, lớn dần -> ngả người lấy đà
 *                            -> NÉM: sao chổi e11 bay theo đường cong, luôn xoay theo hướng bay -> NỔ e13..e18 ở kẻ địch (nhịp 1, ~40% sát thương)
 *   C  Lao xuống   z17..z22  ngồi lấy đà, bật nhảy lên cao, lao xuống -> tiếp đất kiểu siêu anh hùng (rung sân, vệt nứt chạy tới kẻ địch)
 *   D  Địa long    z23..z26  hất tay gọi từ lòng đất, chỉ trời, chỉ kẻ địch, siết nắm đấm
 *      + KẾT       z27..z32  RỒNG ĐÁ e19..e24 trồi lên dưới chân kẻ địch trong lúc Richter quay lưng bước đi;
 *                            rồng gầm (nhịp cuối + KO) khi anh chạm vành mũ, nhếch mép nhìn lại; rồng vỡ vụn thành bụi
 *  Chân neo theo (ax,gy) từng tư thế; cú nhảy dùng me.move (mượt, không dịch chuyển tức thời).
 * ===================================================================== */
async function rcFin(a,t,r){
  const C=rcCtx(a,t),{A,d,IH,HT,kid,footY,X,pt,gT,me,P,sfx}=C,c=F(a),fl=d;
  const part=rcShares(r.dmg,[.4]);                         // thiên thạch 40% | rồng đá phần còn lại + KO
  let finalDone=false;
  const hitN=(i,big)=>{const fin=i===1;if(fin)finalDone=true;impact(t,r,c.c2,'-'+part[i],fin?1:0);if(big)shakeStage()};
  const has=n=>!!RCF[n],E=(...ns)=>ns.filter(has);
  // tỉ lệ ảnh hiệu ứng (px màn hình / đơn vị ảnh) theo chiều cao nhân vật
  const u1=IH*1.25/RCF.e05.w, u2=IH*.78/RCF.e09.w,
        u3=IH*2.3/RCF.e15.w;
  // các ảnh dùng neo "tâm ô" như Gemini vẽ => mọi khung của một chuỗi chung một điểm neo; đáy hiệu ứng đặt sát mặt đất
  const yFeet=footY+IH*.08-(RCF.e05.h-RCF.e05.cy)*u1;
  const yBoom=gT+IH*.05-(RCF.e15.h-RCF.e15.cy)*u3;
  // RỒNG ĐÁ: cỡ vừa khung sân – mọi khung (kể cả rồng vươn cao nhất e23) phải thấy trọn đầu và thân,
  // không chui lên sau thanh máu (TOP px) và không tràn ra hai mép sân
  const fxR=$('#fx').getBoundingClientRect(),TOP=78,gD=gT+IH*.08,DR=E('e19','e20','e21','e22','e23','e24');
  let u4=IH*1.55/RCF.e21.h;
  for(const n of DR){const f=RCF[n];
    u4=Math.min(u4,(gD-TOP)/((RCF.e21.h-RCF.e21.cy)+f.cy),                        // đỉnh khung không vượt TOP
      2*Math.min(pt.x,fxR.width-pt.x)/(f.w*.62))}                                // thân rồng (giữa ảnh) nằm trọn trong sân
  const yDragon=gD-(RCF.e21.h-RCF.e21.cy)*u4;
  const run=[];                                             // các chuỗi hiệu ứng đang chạy -> chờ hết trước khi dọn
  try{
    shout(a,'Thiên Thạch Địa Long!',1);try{bigText('✦ THIÊN THẠCH ĐỊA LONG ✦','#ffcf86',1600)}catch(e){}
    await me.show('idle',1);hid(A,1);
    // ================= A. GỌI ĐẤT =================
    await me.show('z01',120,1);await P(300);                                  // kéo mũ xuống
    await me.show('z02',110,1);await P(240);                                  // ngẩng lên, mắt loé
    sfx('charge');me.glow(.4,300);await me.show('z03',100,1);await P(220);     // dang tay
    me.shake(2);await me.show('z04',90,1);await P(260);me.shake(0);           // siết nắm đấm
    await me.show('z05',90,1);me.lean(-2,140);await P(140);                   // ngồi thấp, kéo nắm đấm
    sfx('stomp');me.lean(0,50);me.squash(.07);await me.show('z06',50,1);shakeStage();   // ĐẤM HAI TAY XUỐNG ĐẤT
    C.crack(me.x-IH*.45,me.x+IH*.45,footY+2,240,5);C.flash(me.x,footY,260,.4);
    run.push(C.seq(E('e01','e02','e03','e04','e05','e06'),me.x,yFeet,u1,120,{flip:fl,z:7,hold:2,fade:420,
      at:{1:()=>sfx('rumble'),3:()=>{sfx('boom');me.glow(.9,240)}}}));
    await P(380);
    await me.show('z07',110,1);await P(260);                                  // đứng dậy, ngửa hai bàn tay
    await me.show('z08',100,1);await P(180);                                  // giơ hai tay lên trời
    // ================= B. THIÊN THẠCH =================
    const hx=X+d*IH*.06,hy=footY-IH*1.32;                                     // tâm khối đá: ngay trên đầu
    sfx('rumble');await me.show('z09',110,1);
    // đá xoáy tụ lại (e07, e08) rồi thành KHỐI CẦU e09: khối cầu này được giữ nguyên làm thiên thạch
    // (tròn, không có hướng) -> không đổi sang ảnh sao chổi nghiêng lệch góc lúc vừa gọi ra
    run.push(C.seq(E('e07','e08'),hx,hy,u2,170,{flip:fl,z:12,hold:.6,fade:200,xf:.35}));
    await P(250);
    const met=C.img('e09',hx,hy,u2,{z:12,css:'opacity:0'});met.decode().catch(()=>{});
    C.an(met,[{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'scale(1)'}],{duration:220});
    // khối đá quay chậm + phập phồng ánh lửa suốt lúc giữ trên đầu
    const spin=met.animate([{rotate:'0deg'},{rotate:(fl*360)+'deg'}],{duration:2600,iterations:Infinity});
    await P(120);
    me.shake(1.5);await me.show('z10',110,1);await P(260);                    // khuỵu gối vì sức nặng
    // lớn dần lên trên đầu (giữ tâm), sáng rực
    let mY=hy,mS=1;const grow=(s,y,ms)=>{C.an(met,[{transform:`translateY(${mY-hy}px) scale(${mS})`},{transform:`translateY(${y-hy}px) scale(${s})`}],{duration:ms,easing:'cubic-bezier(.3,.7,.4,1)'});mS=s;mY=y};
    grow(1.22,hy-IH*.08,420);met.style.filter='drop-shadow(0 0 14px rgba(255,140,40,.85))';
    sfx('charge');await me.show('z11',100,1);await P(260);me.shake(0);
    me.lean(-5,220);await me.show('z12',110,1);grow(1.22,hy-IH*.12,220);await P(200);   // ngả người lấy đà: khối đá theo tay lùi lên
    me.lean(-8,180);await me.show('z13',100,1);grow(1.25,hy-IH*.14,200);await P(200);
    sfx('whoosh');me.lean(4,90);await me.show('z14',60,1);await P(70);        // vung tay qua đầu
    me.lean(6,70);me.squash(.05);await me.show('z16',60,1);                   // NÉM
    // bay: ảnh sao chổi e11 (đầu cầu bên phải, đuôi lửa bên trái) luôn xoay theo hướng bay -> đuôi lửa
    // luôn kéo sau quả cầu, không đổi góc đột ngột; quả cầu to bằng khối đá vừa giữ, xuất hiện đúng chỗ đó
    const D=RCF.e09.w*u2*.96*mS, F11=RCF.e11, uF=D/(F11.h*.97);
    const bx=F11.w*.76*uF, by=F11.h*.5*uF;                                   // tâm quả cầu trong ảnh sao chổi
    const cm=C.img('e11',0,0,uF,{z:12,css:'opacity:0;left:0;top:0;transform-origin:'+bx+'px '+by+'px'});
    await cm.decode().catch(()=>{});
    const x0=hx,y0=mY,x1=pt.x,y1=pt.y-HT*.1,cxp=(x0+x1)/2,cyp=Math.min(y0,y1)-HT*.55;   // đường cong bậc hai
    const flyMs=560;let hold=0;const t0=performance.now();
    C.an(met,[{opacity:1},{opacity:0}],{duration:110}).then(()=>{spin.cancel();met.remove()});
    await new Promise(res=>{let first=true;const step=()=>{if(!C.live()){cm.remove();res();return}
      const now=performance.now();if(now<HSV.until){hold+=16;requestAnimationFrame(step);return}
      const p=Math.min(1,(now-t0-hold)/flyMs),q=p*p*(1.6-.6*p),m=1-q;
      const x=m*m*x0+2*m*q*cxp+q*q*x1,y=m*m*y0+2*m*q*cyp+q*q*y1;
      const vx=2*m*(cxp-x0)+2*q*(x1-cxp),vy=2*m*(cyp-y0)+2*q*(y1-cyp),ang=Math.atan2(vy,vx)*180/Math.PI;
      const sc=1+.12*q;
      cm.style.translate=`${(x-bx).toFixed(1)}px ${(y-by).toFixed(1)}px`;
      cm.style.transform=`rotate(${ang.toFixed(1)}deg) scale(${sc.toFixed(3)},${(vx<0?-sc:sc).toFixed(3)})`;
      if(first){first=false;C.an(cm,[{opacity:0},{opacity:1}],{duration:110})}
      if(p<1)requestAnimationFrame(step);else{cm.remove();res()}};requestAnimationFrame(step)});
    if(C.live()){
      sfx('boom');hitN(0,1);C.flash(pt.x,pt.y,480,.9);
      run.push(C.seq(E('e13','e14','e15','e16','e17','e18'),pt.x,yBoom,u3,105,{flip:fl,z:12,fade:380,at:{2:()=>shakeStage()}}))}
    me.lean(2,160);await P(260);
    me.lean(0,200);await me.show('z05',130,1);await P(260);
    // ================= C. BẬT NHẢY – LAO XUỐNG =================
    me.squash(.08);await me.show('z17',90,1);await P(200);                    // ngồi lấy đà
    sfx('whoosh');await me.show('z18',60,1);
    me.move(X,footY-IH*.75,300,'cubic-bezier(.2,.8,.3,1)');await P(240);      // bật lên cao
    await me.show('z19',90,1);me.move(X,footY-IH*.95,180,'ease-out');await P(220);   // đỉnh cú nhảy, kéo nắm đấm
    sfx('whoosh');me.lean(10,80);await me.show('z20',60,1);
    me.move(X,footY,170,'cubic-bezier(.6,0,1,.6)');await P(170);              // lao thẳng xuống
    me.lean(0,40);me.squash(.1);await me.show('z21',1);                       // TIẾP ĐẤT SIÊU ANH HÙNG
    sfx('boom');shakeStage();C.flash(me.x,footY,320,.55);
    C.crack(me.x-IH*.5,me.x+IH*.5,footY+2,220,7);C.crack(me.x+d*IH*.3,pt.x,footY+2,260,9);
    run.push(C.seq(E('e01','e02','e03'),me.x,yFeet,u1*1.15,90,{flip:fl,z:7,fade:300}));
    await P(420);
    await me.show('z22',140,1);await P(360);                                  // giữ dáng, poncho rủ xuống
    // ================= D. ĐỊA LONG =================
    me.glow(1,400);sfx('rumble');
    me.lean(-3,200);await me.show('z23',100,1);                              // hất tay gọi từ lòng đất
    C.crack(me.x+d*IH*.35,pt.x,footY+2,300,11);await P(260);
    me.lean(0,150);await me.show('z24',100,1);await P(200);                   // chỉ thẳng lên trời
    await me.show('z25',100,1);await P(300);                                  // chỉ vào kẻ địch, chạm vành mũ
    me.shake(1.5);await me.show('z26',100,1);await P(220);me.shake(0);       // siết nắm đấm
    // RỒNG ĐÁ trồi lên dưới chân kẻ địch trong lúc Richter thản nhiên quay lưng bước đi;
    // rồng gầm (nhịp cuối + KO) đúng lúc anh chạm vành mũ – camera KO zoom vào kẻ địch nên dáng cuối vẫn kịp hiện
    run.push(C.seq(DR,pt.x,yDragon,u4,430,{flip:fl,z:12,hold:1.3,fade:520,xf:.25,at:{
      0:()=>{sfx('stomp');shakeStage();C.flash(pt.x,gT,260,.45)},
      1:()=>{sfx('boom');shakeStage()},
      2:()=>{sfx('boom');hitN(1,1);C.flash(pt.x,pt.y,620,.95)},             // RỒNG GẦM – KO
      3:()=>shakeStage(),4:()=>sfx('sand')}}));
    me.glow(0,600);
    // ================= KẾT: quay lưng bước đi, chạm mũ, nhếch mép =================
    await me.show('z27',120,1);await P(200);
    await me.show('z28',130,1);await P(230);
    await me.show('z29',130,1);await P(230);
    await me.show('z30',120,1);await P(260);
    await me.show('z31',120,1);sfx('sand');await P(480);
    await me.show('z32',140,1);await P(900);
    await Promise.all(run);
    await me.show('idle',150);await P(120);   // về tư thế đứng trước khi trả lại ảnh gốc: không bị giật hình
  }catch(e){
    if(e!==EVAB){console.error('Lỗi kết liễu Richter:',e);if(!finalDone&&C.live()){finalDone=true;impact(t,r,c.c2,'-'+part[1],1)}}
  }
  finally{if(C.live()&&!finalDone)impact(t,r,c.c2,'-'+part[1],1);hid(A,0);me.end(260);C.done()}
}
