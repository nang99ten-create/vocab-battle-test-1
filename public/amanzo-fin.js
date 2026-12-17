/* =====================================================================
 *  AMANZO – KẾT LIỄU "CỔ THỤ THỨC TỈNH" (32 tư thế, 26 khung hiệu ứng; hiệu ứng lớn 1 khung/ảnh, nhỏ 3 khung/ảnh)
 *   1 ĐÁNH THỨC   c01 f01-f03     cắm đũa xuống đất, mắt loé xanh -> pháp trận rừng cổ dưới chân địch (fb1)
 *   2 TRÓI        c20 c21         dây leo quấn địch (cs11-13)
 *   3 RỄ CỔ       f04-f06         hai cột dây leo trồi lên hai bên địch (cv1-3)
 *   4 CÂY THẾ GIỚI c22 f07-f09    cây thế giới khổng lồ mọc lên, nhấc địch lên tán cây (fb3)
 *   5 NẮM ĐẤM CỔ THỤ c10-c12 f10-f12 h1_07  kéo căng như giương cung -> nắm đấm gỗ khổng lồ đấm thẳng vào địch (fb2)
 *   6 DẬP ĐẤT     f13 f14 c08 c09 giáng đũa -> địch rơi xuống, rễ gai bùng nổ (rt1-6)
 *   7 SÓNG RỪNG   h2_06 h2_07 f16-f18 c23  sóng rừng quét ngang màn hình (fb4) -> NỔ LỤC QUANG (cb3) + sen nở (cs21-23)
 *   8 THU THẾ     f15 c24         vác đũa lên vai
 * ===================================================================== */
const AMFIN=['c01','f01','f02','f03','c20','c21','f04','f05','f06','c22','f07','f08','f09','c10','c11','c12',
  'f10','f11','f12','h1_07','f13','f14','c08','c09','h2_06','h2_07','f16','f17','f18','c23','f15','c24'];
async function amFin(a,t,r){
  if(!AMFIN.every(n=>AMP[n]))return amCombo(a,t,r);
  const C=amCtx(a,t),{A,d,IH,HT,pt,gT,X,footY,me,P,sfx,SW,SH}=C,c=F(a),fl=d;
  const parts=amShares(r.dmg,[.06,.07,.1,.12,.1,.12]);
  let hi=0,finalDone=false;
  const hit=(final=false,big=0)=>{if(final)finalDone=true;impact(t,r,c.c2,'-'+(final?parts[parts.length-1]:parts[Math.min(hi++,parts.length-2)]),final?1:0);if(big)shakeStage()};
  const rig=amRig(C),R=rig.R,G=amGlue(R),ex=()=>pt.x+R.x,ey=()=>pt.y-R.y;
  const uW=(n,w)=>w/AMF[n].w,uH=(n,h)=>h/AMF[n].h;
  const big=Math.min(SW*.62,SH*1.05);
  try{
    shout(a,'CỔ THỤ THỨC TỈNH!',1);try{bigText('❀ CỔ THỤ THỨC TỈNH ❀','#d8ffb8',1600)}catch(e){}
    await me.show('idle');hid(A,1);
    // 1. ĐÁNH THỨC: cắm đũa, quỳ, mắt loé -> pháp trận rừng cổ dưới chân địch
    await me.show('c01');await P(140);
    sfx('charge');await me.show('f01');C.dim(.6,600);await P(150);
    me.squash(.05);await me.show('f02');sfx('stomp');await P(140);
    await me.show('f03');me.glow(.9,300);
    const hh=C.hand(.1,.5);C.seq(['ch1','ch2','ch3'],hh.x,hh.y,IH*.5/AMF.ch2.w,100,{z:12,fade:200});
    C.pop('fb1',pt.x,gT+HT*.06,uW('fb1',big*1.15),{ms:5200,s0:.15,s1:1.04,in:.12,out:.86,pk:.95,z:7,css:'transform-origin:50% 92%'});
    sfx('rumble');await P(420);
    // 2. TRÓI: dây leo quấn địch
    await me.show('c20');await P(150);
    await me.show('c21');sfx('whoosh');
    C.seq(['cs11','cs12','cs13'],ex(),ey(),uW('cs12',HT*1.4),120,{z:12,hold:3,fade:400,stick:G.stick,at:[null,()=>{hit();R.jit=4}]});
    await P(380);R.jit=0;
    // 3. RỄ CỔ: hai cột dây leo trồi lên hai bên địch
    await me.show('f04');await P(130);
    await me.show('f05');sfx('rumble');C.leaves(14,1500);
    for(const s of [-1,1])C.seq(['cv1','cv2','cv3'],pt.x+s*HT*.55,gT+HT*.03,uH('cv3',HT*2.1),120,{z:s<0?9:12,hold:3.4,fade:420,sc:[.72,.9,1]});
    await P(250);
    await me.show('f06');me.shake(1);await P(220);me.shake(0);hit(false,1);
    // 4. CÂY THẾ GIỚI: mọc lên dưới địch, nhấc địch lên tán cây
    C.dim(.9,500);await me.show('c22');sfx('charge');await P(150);
    await me.show('f07');me.glow(1,300);
    const treeH=Math.min(SH*.98,HT*3.4),uT=uH('fb3',treeH);
    const tree=C.img('fb3',pt.x,gT+HT*.04,uT,{z:6,css:'opacity:0;transform-origin:50% 96%'});
    C.an(tree,[{opacity:0,transform:'scale(.2,.05)'},{opacity:1,transform:'scale(.75,.6)',offset:.35},{opacity:1,transform:'scale(1,1)'}],{duration:1100,easing:'cubic-bezier(.2,.8,.3,1)'});
    sfx('rumble');shakeStage();await P(180);
    const lift=Math.max(0,Math.min(treeH*.62-(gT-pt.y),pt.y-HT*.6-8));
    rig.tween('y',lift,900,'cubic-bezier(.25,.8,.3,1)');rig.tween('rot',-8*(t?-1:1),900);
    await me.show('f08');await P(260);
    await me.show('f09');me.shake(1.4);C.flash(ex(),ey(),380,.6,'230,255,170');hit(false,1);
    G.stick(C.pop('hit2',ex(),ey(),uW('hit2',HT*1.4),{ms:520,s0:.4,s1:1.2,z:13}));
    await P(320);me.shake(0);
    // 5. NẮM ĐẤM CỔ THỤ
    await me.show('c10');await P(120);
    await me.show('c11');await P(120);
    me.lean(-3,100);await me.show('c12');rig.tween('rot',4*(t?-1:1),300);await P(170);
    await me.show('f10');sfx('charge');await P(230);                                              // giương như kéo cung
    me.lean(4,60);me.squash(.05);await me.show('f11');sfx('whoosh');
    C.an(tree,[{opacity:1},{opacity:0}],{duration:900}).then(()=>tree.remove());
    const fw=Math.min(SW*.55,HT*2.6),uF=uW('fb2',fw),kn=AMF.fb2.w*uF*.34;   // đốt ngón tay cách tâm ~ 34% bề ngang
    const fs=C.hand(.6,.62);
    await C.fly('fb2',fs.x-d*fw*.2,fs.y,ex()-d*kn,ey(),uF,260,{flip:fl,s0:.45,s1:1,z:13});
    if(C.live()){sfx('boom');hit(false,1);C.flash(ex(),ey(),420,.8,'220,255,180');
      G.stick(C.pop('cb3',ex(),ey(),uW('cb3',HT*1.6),{ms:600,s0:.3,s1:1.1,in:.2,out:.5,z:13}));
      G.stick(C.pop('fb2',ex()-d*kn,ey(),uF,{ms:480,s0:1,s1:1.08,in:.02,out:.35,flip:fl,z:12}));
      rig.tween('x',d*HT*.35,420,'cubic-bezier(.1,.8,.3,1)');rig.tween('rot',14*(t?-1:1),420)}
    await me.show('f12');await P(220);
    me.lean(0,160);await me.show('h1_07');await P(150);
    // 6. DẬP ĐẤT: địch rơi xuống, rễ gai bùng nổ
    await me.show('f13');sfx('charge');await P(180);
    me.squash(.08);await me.show('f14');
    rig.tween('rot',0,260);await rig.tween('y',0,260,'cubic-bezier(.55,0,1,.55)');
    sfx('stomp');shakeStage();C.flash(ex(),gT,260,.5);
    await me.show('c08');
    C.seq(['rt1','rt2','rt3','rt4','rt5','rt6'],ex(),gT+HT*.03,uH('rt3',HT*1.75),85,{z:10,fade:320,hold:1.5,
      at:[null,null,()=>{sfx('boom');hit(false,1);rig.tween('y',HT*.3,180);R.jit=6},null,()=>{R.jit=0;rig.tween('y',0,240,'cubic-bezier(.55,0,1,.6)')}]});
    await P(150);await me.show('c09');await P(320);
    // 7. SÓNG RỪNG -> NỔ LỤC QUANG
    await me.show('h2_06');await P(130);
    await me.show('h2_07');me.glow(1,300);await P(150);
    C.dim(1,500);await me.show('f16');sfx('charge');await P(170);
    await me.show('f17');await P(170);
    await me.show('f18');me.shake(1.2);sfx('rumble');C.leaves(30,1800);
    const ww=Math.min(SW*.7,SH*1.3),uWv=uW('fb4',ww);
    const wave=C.fly('fb4',X-d*ww*.15,gT+HT*.05,ex()+d*ww*.05,gT+HT*.05,uWv,700,{flip:fl,s0:.55,s1:1.08,z:12,keep:1});
    await P(520);hit(false,1);C.flash(ex(),gT-HT*.4,300,.5);R.jit=7;rig.tween('rot',-10*(t?-1:1),300);
    const wv=await wave;if(wv)C.an(wv,[{opacity:1},{opacity:0}],{duration:700}).then(()=>wv.remove());
    me.shake(0);me.lean(4,70);await me.show('c23');R.jit=0;rig.tween('rot',0,200);await P(120);
    sfx('boom');C.flash(ex(),ey(),800,1,'220,255,200');shakeStage();
    G.stick(C.pop('cb3',ex(),ey(),uW('cb3',big*1.25),{ms:1300,s0:.2,s1:1.25,in:.15,out:.55,z:13}));
    G.stick(C.pop('hit2',ex(),ey(),uW('hit2',HT*2.2),{ms:800,s0:.3,s1:1.5,in:.2,out:.5,z:13}));
    hit(true);
    await P(500);
    C.seq(['cs21','cs22','cs23'],ex(),ey(),uW('cs23',HT*1.2),160,{z:12,hold:2.4,fade:500,stick:G.stick});
    C.seq(['hit3'],ex(),gT-HT*.2,uW('hit3',HT*1.4),200,{z:10,fade:700});
    await P(380);
    // 8. thu thế: địch trượt về chỗ (không teleport), Amanzo vác đũa
    me.lean(0,200);C.dim(0,800);me.glow(0,500);
    rig.tween('x',0,650,'cubic-bezier(.4,0,.3,1)');rig.tween('rot',0,650);
    await me.show('f15');await P(560);
    await me.show('c24');await P(220);
    await me.show('idle');await P(140);
  }catch(e){if(e!==EVAB){console.error('Lỗi kết liễu Amanzo:',e);if(!finalDone&&C.live())hit(true)}}
  finally{G.stop();rig.stop();hid(A,0);me.end(160);C.done()}
}
