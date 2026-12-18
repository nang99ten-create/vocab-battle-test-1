/* Ariael – Thiên Giới Sắc Lệnh: Vương Miện Tinh Tú.
 * 32 pose / 28 FX frames. Images are separate; arCombo is untouched.
 * Do not activate until the full measured sprite manifest is present.
 */
const AFIN_POSES=Array.from({length:32},(_,i)=>`fin${String(i+1).padStart(2,'0')}`);
const AFIN_FX=Array.from({length:28},(_,i)=>`finfx${String(i+1).padStart(2,'0')}`);
function arFinReady(){return AFIN_POSES.every(n=>ARP[n])&&AFIN_FX.every(n=>ARF[n]);}
async function arFin(a,t,r){
  if(!arFinReady())return arCombo(a,t,r);
  const C=arCtx(a,t),{A,IH,SW,SH,X,footY,pt,d,me,P,sfx}=C,c=F(a);
  const rig=arRig(C),parts=arShares(r.dmg,[.06,.07,.09,.11,.13]);
  let lastFx=null,damageDone=0,hitIndex=0,finalDone=false,previousPose='idle';
  const hit=(final=false)=>{const dmg=final?Math.max(0,r.dmg-damageDone):parts[hitIndex++];damageDone+=dmg;if(final)finalDone=true;impact(t,r,c.c2,'-'+dmg,final?1:0);};
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  // Use only reviewed intermediate sprites and single opaque silhouette
  // swaps. Unlike crossfade, this never draws two visible bodies together.
  async function pose(name){
    const mids=typeof MID!=='undefined'?MID.find(ARP[previousPose],ARP[name]):null;
    if(mids)for(let j=0;j<mids.length;j++){
      const f=mids[j],key='afinmid~'+previousPose+'>'+name+'~'+j;
      ARP[key]={...f,src:f.s,k:f.k??1};
      await me.show(key,1,1);
      await P(Math.max(MID.STEP,40));
    }
    await me.show(name,1,1);previousPose=name;
  }
  // Where the burst really is inside each FX picture (fraction of w,h).
  // Default = measured centre (cx,cy); the light-pillar frames strike at the
  // glowing ring at the bottom of the beam, not at the middle of the picture.
  const CORE={21:[.50,.80],22:[.50,.84],23:[.50,.84],24:[.51,.74]};
  // dest = where the enemy's centre is (or is moving to), in stage pixels.
  // Every FX picture is placed so its burst sits exactly on dest; if the
  // picture would leave the stage it is scaled down around that point
  // instead of being shoved sideways (which put the enemy off-centre).
  const dest={x:pt.x,y:pt.y};
  const pull=(x,y,ms,e)=>{dest.x=x;dest.y=y;rig.tween('x',x-pt.x,ms,e);return rig.tween('y',pt.y-y,ms,e)};
  async function picture(i){
    // swords (15–21) and the final explosion (22–28) are drawn much larger;
    // they may spill a little past the stage edge (the stage clips it) so the
    // burst stays big and still centred on the enemy.
    const n=AFIN_FX[i-1],f=ARF[n],swords=i>=15&&i<22,large=i>=22,big=swords||large;
    const w=large?Math.min(SW*1.2,IH*5.6):swords?Math.min(SW*1.05,IH*4.3):Math.min(SW*.62,IH*(i<7?1.10:2.35));
    let k=Math.min(w/f.w,SH*(large?1.12:swords?.98:.63)/f.h);
    const ox=big?SW*.12:0,oy=big?SH*.16:0;   // how far a big picture may spill off-stage
    const [fx,fy]=CORE[i]||[f.cx/f.w,f.cy/f.h],ux=fx*f.w,uy=fy*f.h;
    let tx,ty;
    if(i<7){tx=clamp(X+d*IH*.28,ux*k+6,SW-(f.w-ux)*k-6);ty=clamp(footY-IH*.60,uy*k+6,SH-(f.h-uy)*k-6)}
    else{tx=dest.x;ty=dest.y;
      k=Math.min(k,(tx+ox-6)/Math.max(1,ux),(SW-tx+ox-6)/Math.max(1,f.w-ux),(ty+oy-6)/Math.max(1,uy),(SH-ty+oy-6)/Math.max(1,f.h-uy));
      if(big)k*=1.5}   // swords and explosion ×1.5 on request; the stage clips the overflow
    const img=C.img(n,tx+(f.cx-ux)*k,ty+(f.cy-uy)*k,k,{z:i<7?10:i<16?11:12,css:'opacity:0;'});
    try{await img.decode()}catch(e){img.remove();throw e}
    if(!C.live()){img.remove();throw EVAB}
    img.style.opacity=1;
    if(lastFx)lastFx.remove();lastFx=img;
  }
  try{
    shout(a,'THIÊN GIỚI SẮC LỆNH!',1);bigText('✦ VƯƠNG MIỆN TINH TÚ ✦','#fff0aa',1600);
    await me.show('idle',1);hid(A,1);C.dim(.55,460);sfx('charge');
    for(let i=1;i<=32;i++){
      if(!C.live())throw EVAB;
      // Keep character and VFX as separately timed image layers. Hard swaps
      // prevent two overlapping character silhouettes; each unique frame plays.
      // Travel concurrently with the intervening drawings; begin the
      // takeoff/landing before showing the airborne/landing keyframe.
      if(i===16)pull(clamp(pt.x,SW*.36,SW*.64),clamp(pt.y-IH*.32,SH*.36,SH*.58),260);
      if(i===19){me.lean(3,100);me.squash(.04);me.move(X+d*IH*.13,footY,120)}
      if(i===20){me.squash(0);me.lean(0,180);me.move(X+d*IH*.09,footY-IH*.22,210,'ease-out')}
      if(i===21){me.move(X,footY,205,'cubic-bezier(.6,0,1,.6)');me.lean(2,150)}
      await pose(AFIN_POSES[i-1]);
      if(i<=28)await picture(i);
      if(i===7){me.lean(-2,150);me.glow(.6,350);sfx('whoosh')}
      if(i===10){me.lean(3,120);pull(pt.x,pt.y-IH*.32,650);hit();C.flash(pt.x,pt.y,250,.45)}
      if(i===13){me.lean(-3,180);hit();sfx('boom')}
      if(i===16){me.lean(0,200);C.dim(.9,400);hit();sfx('charge')}
      if(i===19){hit();sfx('boom')}
      if(i===22){me.lean(0,140);me.squash(.035);hit();C.flash(dest.x,dest.y,420,.65)}
      if(i===25){me.shake(1.5);sfx('boom');C.flash(dest.x,dest.y,600,.9);hit(true)}
      if(i===28){me.shake(0);me.squash(0);me.lean(0,180);C.dim(0,650);me.glow(0,300);rig.tween('x',0,560,'cubic-bezier(.5,0,.8,.6)');rig.tween('y',0,560,'cubic-bezier(.5,0,.8,.6)');if(lastFx){const old=lastFx;lastFx=null;C.an(old,[{opacity:1},{opacity:0}],{duration:530}).then(()=>old.remove())}}
      await P(i===24?240:i===25?380:i===20||i===21?205:i<7?125:i<22?105:140);
    }
    await pose('idle');await P(100);
  }catch(e){if(e!==EVAB){console.error('Lỗi kết liễu Ariael:',e);if(!finalDone&&C.live())hit(true)}}
  finally{if(lastFx)lastFx.remove();rig.stop();hid(A,0);me.end(120);C.done()}
}
