/* AMANZO – THỰC NHÂN HOA: VẠN CĂN THÔN THIÊN
 * All body frames and root/plant artwork are independent. Only the plant's
 * separate image track contains teeth or magical effects; no ground slab.
 * The victim is lifted to the mouth via real coordinate tween, held behind
 * closing jaws, and released with an animated return to the actual map.
 */
const AMFIN=[
 'f01','fa1','fa2','fa3','f04','f02','f03','fs1',
 'fs2','f16','f17','fs3','f05','f18','f07',
 'f08','f09','f06','f10','fc1','fc2','fc3',
 'f11','f12','f13','f14','f15','ft1','ft2','ft3','fr1','fr2'
];
async function amFin(a,t,r){
  const C=amCtx(a,t),{me,d,IH,HT,SW,SH,pt,gT,X,P}=C,rig=amRig(C),R=rig.R,dam=amDamage(C,t,r,[.08,.12,.14,.30,.10]);
  const Fm=amFrame,at=amTarget(C,rig),ground=amGround(C,rig),tall=Math.min(SH*.9,gT-8);
  const small=(seq,opts={})=>amFlow(C,seq,{pos:at,width:HT*1.35,z:11,fadeIn:110,fadeOut:180,...opts});
  const large=(seq,opts={})=>amFlow(C,seq,{width:SW*.93,pos:at,fit:true,maxW:SW*.96,maxH:SH*.94,fadeIn:180,fadeOut:260,z:12,...opts});
  const targetIn=C.T.querySelector('.in');const oldOpacity=targetIn.style.opacity;
  const showTarget=()=>{targetIn.style.opacity=oldOpacity||''};
  // Root base stays on the game's ground line. The head grows toward the
  // fighter's facing direction. Keep entire sprite inside the arena.
  const baseX=SW*(.5-d*.08);
  const base=()=>({x:baseX,y:gT});
  const pull=(geom,ms=330)=>{
    // Open head's upper/right mouth is the point of capture. Mirrored when
    // Amanzo starts on the right boundary.
    const mx=geom.x-geom.ax+geom.w*(d>0?.76:.24),my=geom.y-geom.cy+geom.h*.38;
    rig.tween('x',mx-pt.x,ms,'cubic-bezier(.2,.7,.3,1)');
    rig.tween('y',Math.max(0,pt.y-my),ms,'cubic-bezier(.2,.7,.3,1)');
  };
  try{
    await amBegin(C,'THỰC NHÂN HOA – VẠN CĂN THÔN THIÊN!');
    C.dim(.64,650);me.glow(.3,470);C.sfx('charge');
    await amPoses(C,[['f01',125],['fa1',155],['fa2',145],['fa3',155]]);
    const fireflies=small([Fm('firefly1',190,.28,.6),Fm('firefly2',270,.6,.95),Fm('firefly3',310,.95,1.06)],{width:IH*.7,pos:()=>C.hand(.04,.6),z:10,fadeIn:150,fadeOut:230});
    await amPoses(C,[['f04',135],['f02',150],['f03',145],['fs1',165,{squash:.025,at:()=>C.sfx('stomp')}]]);await fireflies;
    // A luminous seed and vine spell, no painted terrain.
    const circle=large([Fm('fb1',380,.13,.68),Fm('seed',450,.68,.96),Fm('ch3',220,.26,.38)],{width:SW*.62,ground:true,pos:base,z:7,fadeIn:220,fadeOut:200});
    const bind=small([Fm('cs11',200,.28,.68),Fm('cs12',240,.68,.94,()=>dam.hit()),Fm('cs13',440,.94,1)],{width:HT*1.38});
    await amPoses(C,[['fs2',145],['f16',130],['f17',145],['fs3',150,{at:()=>C.sfx('rumble')}]]);await Promise.all([circle,bind]);
    const lift=Math.max(0,Math.min(HT*.32,pt.y-HT*.6-20));
    const vines=small([Fm('vine1',190,.2,.55),Fm('vine2',220,.55,.88,()=>rig.tween('y',lift,370)),Fm('vine3',400,.88,1,()=>dam.hit())],{width:HT*1.25,ground:true,pos:ground,z:9});
    const plant=large([
      Fm('plantBud',330,.12,.31),
      Fm('plantStem',420,.31,.55),
      Fm('plantMatureBud',290,.55,.68),
      Fm('plantHalf',360,.68,.82),
      Fm('plantOpen',420,.82,1,()=>dam.hit()),
      Fm('plantLunge',410,1,1.03,geom=>{pull(geom,340);C.sfx('whoosh')}),
      Fm('plantClose',300,1.03,1.04,geom=>{pull(geom,210);dam.hit(true);
        targetIn.animate([{opacity:1},{opacity:0}],{duration:170,fill:'forwards'}).finished.then(()=>{if(C.live())targetIn.style.opacity='0'},()=>{})}),
      Fm('plantOverload',750,1.04,1.06,()=>{dam.hit();C.sfx('charge')}),
      Fm('plantDissolve',1000,1.06,1.18,()=>{
        C.sfx('boom');dam.hit(true);targetIn.getAnimations().forEach(a=>a.cancel());showTarget();
        targetIn.animate([{opacity:0},{opacity:1}],{duration:160,fill:'none'});
        rig.tween('x',Math.min(HT*.22,Math.abs(R.x))*d,260);
        rig.tween('y',Math.min(HT*.35,R.y),200).then(()=>rig.tween('y',0,320,'cubic-bezier(.55,0,1,.75)'));
        C.flash(at().x,at().y,330,.47,'200,255,170');
        void large([Fm('comboBurstStart',130,.24,.62),Fm('cb3',170,.62,1.02),Fm('comboBurstEnd',420,1.02,1.15)],{width:SW*.94,pos:at,z:13,fadeIn:100,fadeOut:280})})
    ],{width:undefined,height:tall,pos:base,maxW:SW*.96,rooted:true,ground:true,flip:d,z:12,fadeIn:220,fadeOut:460});
    me.glow(.8,360);
    await amPoses(C,[['f05',185],['f18',175],['f07',195],['f08',155],['f09',160]]);
    await vines;
    await amPoses(C,[['f06',155],['f10',165],['fc1',180],['fc2',195,{lean:3}],['fc3',220,{lean:0,squash:.025}]]);
    // The plant keeps its own continuous lifecycle while Amanzo controls it.
    await amPoses(C,[['f11',170],['f12',155],['f13',165],['f14',190],['f15',205]]);
    await amPoses(C,[['ft1',200],['ft2',215,{move:-.045}],['ft3',220,{move:-.10}],['fr1',210,{move:-.055}],['fr2',230,{move:0}]]);
    await plant;
    const fragments=small([Fm('debris1',130,.55,.85),Fm('debris2',170,.85,1.04),Fm('debris3',250,1.04,1.15)],{width:HT*1.65,z:13,fadeIn:65,fadeOut:210});
    await rig.tween('x',0,220);await rig.tween('y',0,200);await fragments;dam.finish();
    C.dim(0,400);await amFinish(C);
  }catch(e){if(e!==EVAB){console.error('Amanzo Thực Nhân Hoa',e);dam.finish()}}
  finally{targetIn.getAnimations().forEach(a=>a.cancel());showTarget();amClean(C,rig)}
}
