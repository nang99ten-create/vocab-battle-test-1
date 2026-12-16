/* =====================================================================
 *  NYXARIA – ĐÒN KẾT LIỄU "BÓNG ĐÊM NUỐT CHỬNG"  (~11 s)  – thiết kế lại chỉ từ ảnh của tác giả, dựa trên nxKit
 *   0  Mở màn      hai dây gai đan chéo toàn màn hình -> nút thắt -> ĐẦU LÂU, mắt sáng, sét (v28-v35), rồi tắt, trả lại sàn đấu
 *   1  Dậm chân    f1 f2 f3 f4   tụ phép -> dậm xuống (nứt đất z1->z3 lan tới kẻ địch) -> gai trồi quanh chân
 *   2  Ngai vàng   f5 f6 t1      ngai trồi lên sau lưng (rung sân, loé tím)
 *   3  Dải gai     t2            vòng tím ở tay, dải gai (z4) bắn tới, xích gai (k7-k10) quấn kẻ địch rồi KÉO lại gần ngai (ảnh tàn), kẻ địch quỳ
 *   4  Ngồi ngai   t3 t4 t5 t6   Nyxaria quay lưng đi, hạ người từ từ ngồi xuống ngai, sét sau ngai
 *   5  Nhấc bổng   w1 w2 w3 w4   quất roi ngồi: kẻ địch rời đất, bị trói treo lơ lửng
 *   6  Lồng gai    w5 w7 w8 w6   cầu gai b1->b3->b6 bao lấy (kẻ địch NẰM Ở TÂM: lớp sau dưới người, lớp trước khoét lỗ), vòng phép + gai trồi (e1-e4), co lại
 *   7  Nổ          e5 e6         nổ (nhịp cuối: hit-stop dài + KO), khói tàn
 *  Kẻ địch: giàn JS điều khiển translate/rotate/scale riêng của #cN (không đụng transform của impact()). Xích quấn = ảnh của tác giả gắn vào #cN.
 *  Không "dịch chuyển tức thời": mọi bước nhảy có vệt ảnh tàn. Sân hạ sáng cho ánh tím nổi bật.
 * ===================================================================== */
async function nxFin(a,t,r){
  const K=nxKit(a,t),{T,d,IH,HT,kid,footY,X,pt,gT,SW,SH,me,R,tween,P,sfx,later,A}=K,c=F(a);
  const KX=X+d*NXD.kx*kid+d*HT*.12,kneelDX=(KX-pt.x)*.38; // kéo kẻ địch tới vừa đủ gần (không che Nyxaria)
  const share=[.07,.09,.12,.14],part=[];let left=r.dmg;
  for(const v of share){const x=Math.max(0,Math.min(left,Math.round(r.dmg*v)));part.push(x);left-=x}part.push(Math.max(0,left));
  let finalDone=false;
  const hitN=(i,big)=>{const fin=i===4;if(fin)finalDone=true;impact(t,r,c.c2,'-'+part[i],fin?1:0);if(big)shakeStage()};
  const LIFT=Math.max(HT*.34,Math.min(HT*.58,gT-HT-30));
  const ex=K.ex,ey=K.ey,an=K.an;
  // bàn tay Nyxaria khi NGỒI trên ngai (pose w2: lòng bàn tay mở sang phía kẻ địch)
  const hand=()=>({x:me.x+d*(364-NXD.pose.w2.ax)*kid,y:footY-(NXD.pose.w2.gy-296)*kid});
  // dải dây leo gai (ảnh vn của tác giả, vòng phép ở tay -> mũi dây tới kẻ địch): giữ nguyên tỉ lệ ảnh, quá dài thì cắt đầu xa
  const vine=K.vine('vn',{hand,tgt:()=>({x:ex()-d*HT*.04,y:ey()-HT*.02})});
  // =========================================================== MỞ MÀN: dây gai đan chéo + đầu lâu
  const intro=async()=>{
    const ov=K.add(document.createElement('div'));
    ov.style.cssText='position:absolute;inset:0;z-index:20;pointer-events:none;overflow:hidden;opacity:0';
    const dim=document.createElement('i');dim.style.cssText='position:absolute;inset:0;background:radial-gradient(ellipse at 50% 52%,rgba(26,6,48,.62),rgba(3,0,9,.9))';ov.appendChild(dim);
    const box=document.createElement('div');box.style.cssText='position:absolute;inset:0;transform-origin:50% 50%';ov.appendChild(box);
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
      const e=K.add(document.createElement('i'));e.style.cssText='position:absolute;inset:0;z-index:21;pointer-events:none;background:radial-gradient(circle at 50% 50%,#fff,rgba(214,160,255,.8) 40%,rgba(0,0,0,0) 78%);opacity:0';
      an(e,[{opacity:0},{opacity:.85,offset:.25},{opacity:0}],{duration:420}).then(()=>e.remove())});
    try{bigText('✦ BÓNG ĐÊM NUỐT CHỬNG ✦','#e2b8ff',1800)}catch(e){}
    later(2100,()=>K.dim(1,700));
    await P(2520);
    ov.animate([{opacity:1},{opacity:0}],{duration:380,fill:'forwards'});
    await P(380);ov.remove()};
  // vết nứt có gai ck1 -> ck2 -> ck3 lan từ chân Nyxaria tới kẻ địch (cụm gai lớn ở chân, nứt cắt cho vừa khoảng cách)
  const cracks=(delay=0)=>K.cracks(X+d*IH*.04,footY+IH*.012,d,Math.abs(pt.x-X)+HT*.12,{delay});
  let binds=[];
  try{
    shout(a,'Bóng Đêm Nuốt Chửng!',1);
    T.style.zIndex=10;document.body.classList.add('ult');
    // ===== 0. MỞ MÀN
    await intro();
    // ===== 1. DẬM CHÂN
    sfx('cast');me.lean(-2,260);me.glow(.6,260);
    await me.show('f2',90,1);await P(300);
    me.lean(-4,150);me.glow(1,150);
    await P(190);
    sfx('thud');me.squash(.06);me.lean(3,50);me.glow(.4,200);
    await me.show('f3',1);me.smear(70,1.12,.5,2);
    shakeStage();
    const crk=cracks(40);
    later(420,()=>hitN(0,0));
    await P(130);me.squash(0);me.lean(0,200);
    await P(200);
    sfx('fly');
    await me.show('f4',80,1);await P(330);
    // ===== 2. NGAI VÀNG TRỒI LÊN
    sfx('boom');shakeStage();K.flash(300,'rgba(190,120,255,.5)',.45);
    me.glow(.5,200);
    await me.show('f5',260,1);await P(280);
    sfx('charge');
    await me.show('f6',130,1);await P(210);
    await me.show('t1',200,1);me.glow(0,300);await P(160);
    // ===== 3. QUAY LƯNG, NGỒI XUỐNG NGAI (từ đây tới hết đòn Nyxaria NGỒI trên ngai vương)
    me.glow(0,200);
    await me.show('t3',140,1);me.lean(-1,300);await P(300);
    await me.show('t4',140,1);await P(320);
    sfx('whoosh');
    await me.show('t5',160,1);await P(200);
    sfx('charge');
    await me.show('t6',70,1);K.flash(220,'rgba(190,120,255,.4)',.3);await P(240);
    await me.show('t5',110,1);await P(120);
    // ===== 4. NGỒI TRÊN NGAI: DÂY LEO GAI BẮN TỚI, XÍCH QUẤN, KÉO LẠI QUỲ TRƯỚC NGAI
    sfx('cast');
    await me.show('w2',100,1);me.glow(.5,200);
    vine.shoot(300);
    sfx('whoosh');
    await P(240);
    sfx('slash');hitN(1,0);
    binds.push(...K.wrap('sp1',{k:1.18,cy:.55}));
    {const e=K.fx('cw2',ex(),ey(),{h:HT*1.25,ax:NXF.cw2.w/2,ay:NXF.cw2.h/2,flip:1,z:12,glow:0});K.pulse(e,420,1,.8,1.1)}
    tween('x',-d*HT*.04,90,'ease-out');tween('rot',d*5,90);
    await P(130);
    await me.show('w3',70,1);me.smear(70,1.1,.5,2);sfx('fly');
    K.ghost(true);
    tween('x',kneelDX,560,'cubic-bezier(.45,.05,.25,1)');tween('rot',-d*10,300);tween('y',HT*.03,200);
    await P(520);
    K.ghost(false);
    // tới nơi: quỳ sụp xuống trước ngai
    sfx('thud');shakeStage();
    tween('y',0,130,'ease-in');tween('sy',.74,170,'cubic-bezier(.2,.9,.3,1.2)');tween('rot',-d*7,200);
    vine.fade(300);
    await me.show('w2',90,1);me.glow(0,300);
    await P(300);
    // ===== 5. NHẤC BỔNG
    sfx('cast');
    await me.show('w1',90,1);await P(240);
    sfx('whoosh');
    await me.show('w2',70,1);me.smear(70,1.08,.5,2);await P(160);
    sfx('fly');
    tween('y',LIFT,720,'cubic-bezier(.3,.1,.2,1)');tween('sy',1,420,'cubic-bezier(.3,.8,.3,1)');tween('rot',0,420);
    R.hover=0;tween('hover',1,700);tween('spinK',1,300);tween('spinW',2.4,700);
    K.ghost(true);later(400,()=>K.ghost(false));
    await me.show('w3',60,1);me.smear(80,1.2,.6,2.5);
    await P(240);
    await me.show('w4',60,1);hitN(2,1);K.flash(260);
    await P(330);
    // ===== 6. CẦU GAI: cầu nạp sét bao kẻ địch đang lơ lửng (kẻ địch ở TÂM cầu: lớp sau dưới người, lớp trước khoét mờ ở giữa),
    //        rồi hạ kẻ địch vào TÂM cầu gai trên ma pháp trận (vòng phép dưới đất, gai trồi quanh), co lại và nổ (ảnh sq / sr độ phân giải cao)
    const baseY=gT+HT*.02,DIA=Math.min(HT*1.34,(baseY-10)/1.22),G0=K.ballGeom('sr1',DIA),cyb=baseY-G0.dy,CAGE_Y=pt.y-cyb,cxE=ex();
    let orb=null;
    const swapTo=(n,ms,cy,dia)=>{const nc=K.orb(n,cxE,cy,dia||DIA);nc.set(1,ms,0);const old=orb;if(old)old.set(0,ms).then(()=>old.remove());orb=nc;return nc};
    me.glow(.5,200);
    await me.show('w5',90,1);
    sfx('charge');
    orb=K.orb('sq2',cxE,ey(),DIA);orb.anim([{opacity:0,transform:'scale(.35)'},{opacity:1,transform:'scale(1)'}],{duration:340,easing:'cubic-bezier(.2,.8,.3,1)'});await P(340);
    await me.show('w7',70,1);
    swapTo('sq4',220,ey());await P(220);
    hitN(3,1);K.flash(240,'rgba(190,120,255,.4)',.35);me.glow(1,160);
    await me.show('w8',60,1);me.smear(70,1.15,.5,2.2);
    swapTo('sq6',200,ey());
    sfx('whoosh');await P(230);
    sfx('cast');
    tween('y',CAGE_Y,360,'cubic-bezier(.3,.1,.2,1)');
    swapTo('sr1',180,cyb);await P(180);
    await me.show('w6',70,1);await P(60);
    swapTo('sr2',150,cyb);sfx('fly');shakeStage();await P(150);
    swapTo('sr3',150,cyb);await P(150);
    swapTo('sr4',170,cyb);K.flash(200);
    await me.show('w8',60,1);me.smear(60,1.12,.5,2);
    me.glow(1.4,200);sfx('charge');await P(260);
    // co lại ("chụm" gai vào kẻ địch ở tâm) rồi nổ
    sfx('whoosh');
    orb.anim([{transform:'scale(1)'},{transform:'scale(.6)'}],{duration:340,easing:'cubic-bezier(.5,0,.9,.4)'});
    tween('spinW',9,340,'ease-in');
    await me.show('w4',60,1);await P(340);
    // ===== 7. NỔ
    sfx('boom');
    {const nb=K.orb('sr5',cxE,cyb,DIA*1.25,{hole:0});
     nb.anim([{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1)',offset:.3},{opacity:.8,transform:'scale(1.12)',offset:.6},{opacity:0,transform:'scale(1.28)'}],{duration:640}).then(()=>nb.remove());
     orb.set(0,120).then(()=>orb.remove())}
    hitN(4,1);K.flash(480,'rgba(230,180,255,.6)',.55);
    K.unbind(binds,200);binds=[];
    tween('spinW',0,120);tween('spinK',0,160);tween('hover',0,100);
    K.ghost(true);later(360,()=>K.ghost(false));
    tween('y',0,300,'cubic-bezier(.5,0,.9,.6)');tween('rot',0,200);tween('sy',1,200);tween('x',0,360,'cubic-bezier(.3,.1,.2,1)');
    await me.show('w5',100,1);me.glow(0,400);
    // khói + nứt đất tại chỗ kẻ địch rơi xuống (ảnh sr6)
    {const g6=K.ballGeom('sr6',DIA*1.5),sm=K.fx('sr6',cxE,baseY,{h:g6.f.h*g6.u,ax:g6.f.bx,ay:g6.f.gy,flip:1,z:8,glow:0});
     an(sm,[{opacity:0,transform:'scale(.7)'},{opacity:1,transform:'scale(1)',offset:.25},{opacity:.7,offset:.6},{opacity:0,transform:'scale(1.1)'}],{duration:1100}).then(()=>sm.remove())}
    await P(650);
    K.dim(0,500);
    hid(A,0);
    crk.fade(400);
    await P(200);
  }catch(e){
    if(e!==EVAB){console.error('Lỗi kết liễu Nyxaria:',e);if(!finalDone&&K.live())impact(t,r,c.c2,'-'+r.dmg,1)}
  }
  finally{me.end(480);K.done()}
}
