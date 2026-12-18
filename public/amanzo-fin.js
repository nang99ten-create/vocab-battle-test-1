/* AMANZO — THỰC NHÂN HOA: VẠN CĂN THÔN THIÊN.
 * Root restraints hold the opponent at the actual floor; the plant bends,
 * bites, swallows, and dissolves. All aura is attached to botanical art.
 */
const AMFIN=[
 'f01','fa1','fa2','fa3','f04','f02','f03','fs1',
 'fs2','f17','fs3','f05','f18','f07',
 'f08','f09','f06','f10','fc1','fc2','fc3',
 'f11','f12','f13','f15','ft1','ft2','ft3','fr1','fr2'
];
async function amFin(a,t,r){
  const C=amCtx(a,t),{me,d,HT,SW,gT,pt}=C,dam=amDamage(C,t,r,[.12,.65],{clean:true,number:false});
  const f=amFrame,targetIn=C.T.querySelector('.in'),oldOpacity=targetIn.style.opacity;
  let swallowAnim=null,boom=Promise.resolve();
  // tâm miệng cây trên ảnh plantSwallowNew (so với gốc rễ gx,gy), đơn vị px ảnh gốc
  const MOUTH={dx:490,dy:-238};
  function mouthBoom(o){
    const mx=bx+d*MOUTH.dx*u,my=gT+MOUTH.dy*u,W=Math.min(SW*.62,C.SH*.95,HT*2.9);
    C.sfx('boom');C.flash(mx,my,420,.75);try{shakeStage()}catch(e){}
    me.glow(.9,200);
    return amFlow(C,[f('comboBurstStart',200,.25,.7),f('cb3',330,.7,1.05,()=>{dam.hit(true);C.sfx('boom');C.flash(mx,my,300,.55)}),
      f('comboBurstEnd',420,1.05,1.2)],{width:W,x:mx,y:my,fit:true,z:13,blend:50,fadeIn:70,fadeOut:260})
      .catch(e=>{if(e!==EVAB)console.error(e)});
  }
  function reveal(){
    if(swallowAnim){swallowAnim.cancel();swallowAnim=null}
    targetIn.style.opacity=oldOpacity||'';
  }
  // Calculate a fixed root anchor from the final mouth position, mirrored
  // for either side. A single world-unit scale for the new matching poses
  // keeps the base and leaf sizes stable through the bite and dissolution.
  const m=AMF.plantBendNew,mouthDX=550;
  const edge=d>0?pt.x:SW-pt.x,far=d>0?SW-pt.x:pt.x;
  const u=Math.max(.05,Math.min(HT*2.45/m.h,(gT-12)/m.gy,
    (edge-10)/(mouthDX+m.gx),(far-10)/Math.max(1,m.w-m.gx-mouthDX)));
  const bx=pt.x-d*mouthDX*u;
  const base=()=>({x:bx,y:gT}),targetBase=()=>({x:pt.x,y:gT});
  const oldH=m.h*u;
  const plantUnit=(meta,fr,s)=>fr.n.endsWith('New')?u*s:oldH/meta.h*s;
  try{
    await amBegin(C,'THỰC NHÂN HOA – VẠN CĂN THÔN THIÊN!');
    C.sfx('charge');
    await amPoses(C,AMFIN.slice(0,8).map(n=>[n,130]));
    C.sfx('rumble');
    // The root coil stays visible around the stationary target for the entire
    // plant growth. It fades only as the jaws close, not before the bite.
    const roots=amFlow(C,[f('bindRoot1',180,.72,1),f('bindRoot2',230,1,1),
      f('bindRoot3',1540,1,1,()=>dam.hit())],{
      unit:(meta,fr,s)=>HT*1.08/AMF.bindRoot3.h*s,
      pos:targetBase,rooted:true,z:11,blend:60,fadeIn:120,fadeOut:170
    });
    const frames=[
      f('plantBud',240,.10,.28),f('plantStem',285,.28,.48),
      f('plantMatureBud',270,.48,.69),f('plantHalf',320,.69,.83),
      f('plantOpen',300,.83,.96),f('plantLunge',220,.96,1),
      f('plantBendNew',315,1,1,()=>C.sfx('whoosh')),
      f('plantBiteNew',270,1,1,()=>{
        dam.hit(true);
        // The actual image of the victim fades behind the closing jaws.
        // No teleport or pull toward the mouth; roots held it in place.
        swallowAnim=targetIn.animate([{opacity:1},{opacity:0}],{duration:125,fill:'forwards'});
      }),
      // Nuốt xong: địch đã biến mất trong miệng cây -> nổ lớn NGAY TRONG MIỆNG, cây giữ nguyên
      // cho tới khi vụ nổ tàn rồi mới tan biến.
      f('plantSwallowNew',260,1,1,o=>{boom=mouthBoom(o)}),
      f('plantSwallowNew',820,1,1.02),
      f('plantDissolveNew',360,1,1)
    ];
    if(AMF.plantDissolveMidNew)frames.push(f('plantDissolveMidNew',350,1,1));
    frames.push(f('plantEndNew',420,1,.82));
    const plant=amFlow(C,frames,{unit:plantUnit,pos:base,rooted:true,flip:d,z:12,blend:65,fadeIn:110,fadeOut:350});
    await amPoses(C,AMFIN.slice(8,18).map(n=>[n,135]));
    await amPoses(C,AMFIN.slice(18,27).map(n=>[n,150]));
    await amPoses(C,AMFIN.slice(27).map(n=>[n,178]));
    await Promise.all([roots,plant,boom]);dam.finish();reveal();await amFinish(C);
  }catch(e){if(e!==EVAB){console.error('Amanzo Thực Nhân Hoa',e);dam.finish()}}
  finally{reveal();amClean(C)}
}
