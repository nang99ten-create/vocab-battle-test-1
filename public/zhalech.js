/* ZHALECH — fan wielder. Gemini artwork only; independent body/FX layers.
 * Core alignment is calculated in #fx local coordinates from the opponent's
 * visible alpha silhouette. Never move an impact's anchor to fit the stage.
 */
const ZHU=(n,v)=>'/sprites/zhalech/'+n+'.webp?v='+(v||ZHD.v);
const ZHP=Object.fromEntries(Object.entries(ZHD.pose).map(([n,m])=>[n,{...m,src:ZHU(n,m.v)}]));
const ZHF=Object.fromEntries(Object.entries(ZHD.fx).map(([n,m])=>[n,{...m,src:ZHU('fx/'+n,m.v)}]));
const ZHI=ZHP.idle, ZHnho=ZHU('nho');
(()=>{
 const i=CHS.length,w=ZHI.w*400/ZHI.h;
 SPR.zh1=SPR.zh2=ZHI.src;NHO.zh1=NHO.zh2=ZHnho;
 HOMEAX.zh1=HOMEAX.zh2=ZHI.ax/ZHI.w;CARDBB.zh1=CARDBB.zh2=[0,1];
 const sk=['Lưỡi Quạt Tử Phong!','Hắc Phiến Hồi Toàn!'],ult='MA VŨ BÁCH NHẬN!';
 CHS.push({n:'Zhalech',F:[{img:'zh1',w,zh:1,t:'Zhalech',u:'orb',c1:'#ead3ff',c2:'#853bcb',sk,ult},{img:'zh2',w,zh:2,t:'Zhalech',u:'orb',c1:'#ead3ff',c2:'#853bcb',sk,ult}]});
 NHOM_NV[i]='zhalech';NHOM.zhalech=[...Object.values(ZHP).map(x=>x.src),...Object.values(ZHF).map(x=>x.src),ZHnho];
 CARDS[i]={src:ZHP.p03.src,c1:'#d5afff',c2:'#7420c5',zap:'#ead4ff',title:'Hắc Kính Phá Giới!',r:.75};ganAnhThe(CARDS[i]);
 $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${i}"><div class="pi"><img class="p1" loading="lazy" src="${ZHnho}" alt="" draggable="false" style="--w:${Math.round(216*ZHD.nho.w/ZHD.nho.h)}"></div><b>Zhalech</b><small>Không có dạng tiến hóa</small></div>`);
 $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:i});
})();
const zhEase=p=>p*p*(3-2*p),zhClamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const zhMaskCache=new Map();
function zhSilhouette(img){
 const id=img.currentSrc||img.src;
 if(id&&zhMaskCache.has(id))return zhMaskCache.get(id);
 let o={x:.5,y:.49};
 try{
  const can=document.createElement('canvas');can.width=can.height=96;
  const ctx=can.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,96,96);
  const ar=ctx.getImageData(0,0,96,96).data;
  const rows=new Float64Array(96),cols=new Float64Array(96);
  for(let y=0;y<96;y++)for(let x=0;x<96;x++){const a=ar[(y*96+x)*4+3];if(a>170){rows[y]+=a;cols[x]+=a}}
  const quant=(v,q)=>{const total=v.reduce((a,b)=>a+b,0);if(!total)return 48;let s=0;for(let j=0;j<v.length;j++){s+=v[j];if(s>=total*q)return j+.5}return 48};
  const y0=quant(rows,.04),y1=quant(rows,.96),mid=(y0+y1)/2;
  // Middle torso rows suppress unusually wide tails/weapons and wings.
  const body=new Float64Array(96);
  for(let y=Math.max(0,Math.floor(mid-(y1-y0)*.22));y<=Math.min(95,Math.ceil(mid+(y1-y0)*.22));y++)for(let x=0;x<96;x++){
   const a=ar[(y*96+x)*4+3];if(a>170)body[x]+=a;
  }
  o={x:quant(body,.5)/96,y:mid/96};
 }catch(_){}
 if(id)zhMaskCache.set(id,o);return o;
}
function zhLocal(fx,r){const f=fx.getBoundingClientRect(),sx=(fx.clientWidth||f.width)/Math.max(1,f.width),sy=(fx.clientHeight||f.height)/Math.max(1,f.height);return{x:(r.left-f.left)*sx,y:(r.top-f.top)*sy,w:r.width*sx,h:r.height*sy}}
function zhMirror(img,holder){
 let d=1;
 try{for(let e=img;e&&e!==holder.parentElement;e=e.parentElement){const s=getComputedStyle(e);if(s.transform&&s.transform!=='none'&&new DOMMatrix(s.transform).a<0)d=-d;
 if(s.scale&&s.scale!=='none'&&parseFloat(s.scale)<0)d=-d;}}catch(_){}
 return d;
}
function zhCenter(fx,holder,t){
 const img=holder.querySelector('img'),b=zhLocal(fx,img.getBoundingClientRect()),s=zhSilhouette(img);
 const mirror=zhMirror(img,holder);
 // A right-side fighter's sprite is CSS mirrored by the .in animation.
 return {x:b.x+b.w*(mirror<0?1-s.x:s.x),y:b.y+b.h*s.y,w:b.w,h:b.h};
}
function zhCtx(a,t){
 const g=gen,A=$('#c'+a),T=$('#c'+t),fx=$('#fx'),d=a?-1:1,img=A.querySelector('img'),fr=fx.getBoundingClientRect(),
 sw=fx.clientWidth||fr.width,sh=fx.clientHeight||fr.height,B=zhLocal(fx,img.getBoundingClientRect()),k=B.h/ZHI.h,
 x=B.x+B.w*(a?1-ZHI.ax/ZHI.w:ZHI.ax/ZHI.w),y=B.y+B.h*ZHI.gy/ZHI.h,H=B.h;
 const C={a,t,A,T,fx,d,x,y,H,k,sw,sh,live:()=>g===gen,px:x,made:[],hitDone:false};
 C.P=async ms=>{await W(ms);if(!C.live())throw EVAB};
 C.sfx=n=>{try{SFX[n]?.()}catch(_){}};
 C.center=()=>zhCenter(fx,T,t);
 C.add=(e,z)=>{e.style.cssText='position:absolute;left:0;top:0;pointer-events:none;z-index:'+z;fx.appendChild(e);C.made.push(e);return e};
 C.body=C.add(document.createElement('div'),8);C.body.dataset.zhActor='1';C.body.style.translate=x+'px '+y+'px';
 C.show=async(n,move=0)=>{
  const m=ZHP[n];if(!m)throw Error('Missing Zhalech pose '+n);
  const el=new Image();el.src=m.src;el.draggable=false;el.dataset.zhPose=n;
  el.style.cssText=`position:absolute;width:${m.w*k}px;height:${m.h*k}px;max-width:none;left:${-(d>0?m.ax:m.w-m.ax)*k}px;top:${-m.gy*k}px;scale:${d} 1;transform-origin:50% ${m.gy*k}px`;
  await el.decode();if(!C.live())throw EVAB;C.body.replaceChildren(el);
  C.px=C.x+d*H*move;C.body.style.translate=C.px+'px '+y+'px';
 };
 C.poses=async(frames)=>{for(const [n,ms,m] of frames){await C.show(n,m);await C.P(ms)}};
 C.hand=(n='p08')=>{
   // Hand points for throw/release and catch are stored relative to grounded sprite.
   const p=ZHP[n],h=p.hand||[p.ax+p.h*.33,p.gy-p.h*.62];
   return{x:C.x+d*(h[0]-p.ax)*k,y:C.y+(h[1]-p.gy)*k}
 };
 C.begin=async(title)=>{shout(a,title,1);await C.show('idle');hid(A,1)};
 C.end=async()=>{await C.show('idle');await C.P(130)};
 C.impact=(r,last=false,big=false)=>{
   if(!C.live())return;C.sfx(big?'boom':'hit');
   if(last&&!C.hitDone){C.hitDone=true;setHp(t,r.hp[t],room.cfg.hp);const q=C.center();pop('-'+r.dmg,q.x,q.y-20,35,'#e9c5ff');if(r.fatal)showKO()}
 };
 C.dim=(v,ms=320)=>{
  if(!C.dimEl){C.dimEl=document.createElement('div');C.dimEl.style.cssText='position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 54%,#24143136,#0c0418b8)';$('#cam').insertBefore(C.dimEl,$('#c0'));C.made.push(C.dimEl)}
  C.dimEl.animate([{opacity:+getComputedStyle(C.dimEl).opacity||0},{opacity:v}],{duration:ms,fill:'forwards'}).finished.catch(()=>{});
 };
 C.clean=()=>{C.made.forEach(e=>e.remove());if(C.live())hid(A,0);else if(A.querySelector('.in').style.opacity==='0')hid(A,0)};
 return C;
}
// One FX track; anchor coordinates remain exact while scale is adjusted to fit.
// Flight effects do not need stage fitting; their path is explicit.
// ZHX enlarges every effect (after fitting) while the anchor stays on the
// target's centre; the stage clips whatever reaches past its border.
const ZHX=2;
const zhF=(n,ms,s0,s1=s0,at=null)=>({n,ms,s0,s1,at});
async function zhFX(C,frames,o={}){
 const images=frames.map(f=>{const m=ZHF[f.n];if(!m)throw Error('Missing FX '+f.n);const im=new Image();im.src=m.src;im.dataset.zhfx=f.n;im.draggable=false;
 im.style.cssText='position:absolute;max-width:none;pointer-events:none;filter:none;transform-origin:0 0;';return im});
 await Promise.all(images.map(im=>im.decode()));if(!C.live())return;
 const host=C.add(document.createElement('div'),o.z??12);host.dataset.zhTrack='1';let last=performance.now(),elapsed=0,index=-1;
 const length=frames.reduce((a,f)=>a+f.ms,0),flip=o.flip??1;
 return new Promise((resolve,reject)=>{
  function finish(e){host.remove();e?reject(e):resolve()}
  function run(now){
   if(!C.live()||!host.isConnected){finish();return}
   try{
    const dt=Math.min(48,Math.max(0,now-last));last=now;if(now>=HSV.until)elapsed+=dt;
    const p=zhClamp(elapsed/length,0,1),time=Math.min(length-.001,elapsed);
    let n=0,begin=0;while(n<frames.length-1&&time>=begin+frames[n].ms){begin+=frames[n].ms;n++}
    const f=frames[n],m=ZHF[f.n],q=zhEase(zhClamp((time-begin)/f.ms,0,1)),s=f.s0+(f.s1-f.s0)*q,
      xy=o.path?o.path(p,n,q):C.center(),rawx=flip<0?m.w-m.cx:m.cx,rawy=m.cy;
    let k=C.H*s/(o.norm==='width'?m.w:m.h);
    if(o.fit!==false){
     k=Math.min(k,Math.max(.001,(xy.x-3)/Math.max(1,rawx)),Math.max(.001,(C.sw-xy.x-3)/Math.max(1,m.w-rawx)),
                    Math.max(.001,(xy.y-3)/Math.max(1,rawy)),Math.max(.001,(C.sh-xy.y-3)/Math.max(1,m.h-rawy)));
    }
    k*=o.boost??ZHX;
    if(n!==index){index=n;host.replaceChildren(images[n]);if(f.at)f.at()}
    if(o.tick)o.tick(p,n,q);
    const el=images[n];el.style.width=m.w*k+'px';el.style.height=m.h*k+'px';el.style.left=-rawx*k+'px';el.style.top=-rawy*k+'px';
    el.style.scale=flip+' 1';el.style.transformOrigin=rawx*k+'px '+rawy*k+'px';
    host.style.translate=xy.x+'px '+xy.y+'px';host.style.rotate=(o.rotate?o.rotate(p,n,q):0)+'deg';
    const fadeIn=o.fadeIn??60,fadeOut=o.fadeOut??110;
    host.style.opacity=String(Math.min(1,fadeIn?elapsed/fadeIn:1,fadeOut?(length-elapsed)/fadeOut:1));
    if(elapsed>=length){finish();return}requestAnimationFrame(run);
   }catch(e){finish(e)}
  }requestAnimationFrame(run);
 });
}
const zhSlash=(C,r,final=false,variant=0)=>{
 const f=zhF;
 return zhFX(C,[f('cut1',100,.65,.95),f('cut2',155,.95,1.12,()=>C.impact(r,final,false)),f('cut3',150,1.12,1.18)],{
   flip:variant?-C.d:C.d,fit:true,fadeIn:40,fadeOut:105,rotate:()=>variant?-18:12
 });
};
const zhTravel=(C,frames,from,ms=240)=>zhFX(C,frames,{
 fit:false,flip:C.d,fadeIn:30,fadeOut:45,path:p=>{const t=C.center(),q=p*p*(3-2*p);return{x:from.x+(t.x-from.x)*q,y:from.y+(t.y-from.y)*q-Math.sin(p*Math.PI)*C.H*.07}}
});
async function zhHit1(C,r){
 const f=zhF;
 await C.begin('LƯỠI QUẠT TỬ PHONG!');
 await C.poses([['p02',125],['p03',175],['p04',85,.035]]);
 C.sfx('whoosh');
 const fly=zhTravel(C,[f('wind1',70,.42,.58),f('wind2',85,.58,.79),f('wind3',100,.79,.96)],{x:C.px+C.d*C.H*.34,y:C.y-C.H*.6});
 await C.poses([['p05',110,.05],['p06',130,.015]]);await fly;
 await Promise.all([zhSlash(C,r,true),C.poses([['p06',180],['idle',125]])]);
}
async function zhHit2(C,r){
 const f=zhF;
 await C.begin('HẮC PHIẾN HỒI TOÀN!');
 await C.poses([['p02',100],['p07',260]]);
 // Decode projectile before releasing. Then use only empty-handed poses until
 // the single projectile has been removed from the DOM at the catching point.
 await C.show('p08');C.sfx('whoosh');
 const release=C.hand('p08'),catchPoint=C.hand('p09');
 let slash=null;
 const spin=zhFX(C,[f('fan',1120,.50,.50)],{
  tick:p=>{if(p>=.36&&!slash)slash=zhSlash(C,r,true)},
  fit:false,boost:1,fadeIn:0,fadeOut:0,rotate:p=>C.d*p*1080,
  path:p=>{
   const t=C.center(),w=C.H*.31,
     edge=C.d>0?Math.min(C.sw-w,t.x+C.H*.65):Math.max(w,t.x-C.H*.65),
     far={x:edge,y:t.y-C.H*.29};
   // outbound passes through torso centre, beyond-target arc reverses,
   // return begins above the torso and arcs back into the open palm.
   const pt=(a,b,q,arc=0)=>({x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q-Math.sin(q*Math.PI)*arc});
   if(p<.36)return pt(release,t,p/.36,C.H*.05);
   if(p<.58)return pt(t,far,(p-.36)/.22,-C.H*.05);
   return pt(far,catchPoint,(p-.58)/.42,C.H*.45);
  }
 });
 await C.P(355);
 if(!C.live())return;
 // Waiting art remains empty-handed; only slash energy is layered over target.
 await C.show('p09');
 await spin; // remove flying weapon strictly before reintroducing held one
 if(!C.live())return;C.sfx('whoosh');
 await C.poses([['p06',180],['idle',130]]);if(slash)await slash;
}
// Each numbered image is a distinct Gemini-drawn sprite, not a duplicate
// or an interpolation. The body and effect tracks run concurrently.
const zhBody=(C,prefix,lo,hi,ms,moves={})=>C.poses(Array.from({length:hi-lo+1},(_,j)=>{
 const n=lo+j;return [prefix+String(n).padStart(2,'0'),Array.isArray(ms)?ms[j]:ms,moves[n]||0];
}));
const zhNums=(prefix,lo,hi,ms,sizes,on={})=>Array.from({length:hi-lo+1},(_,j)=>{
 const n=j+lo,ss=Array.isArray(sizes)?sizes[j]:sizes,nn=Array.isArray(sizes)?sizes[Math.min(j+1,sizes.length-1)]:sizes;
 return zhF(prefix+String(n).padStart(2,'0'),Array.isArray(ms)?ms[j]:ms,ss,nn,on[n]||null);
});
// ===== MA VŨ BÁCH NHẬN — 48 khung thân (k01-k48) + 36 khung hiệu ứng (x05-x45) =====
// Thân và hiệu ứng đổi khung CÙNG nhịp (mỗi bước = một khung trong mô tả chiêu).
// Hiệu ứng neo vào tâm thân đối thủ (đọc lại mỗi frame, nên bám theo khi đối thủ
// bị hất tung / kéo xuống); x38-39 bay theo đường sao chổi; x40-45 neo ở mặt đất.
// Sát thương 6 nhịp: 8% · 12% · 15% · 15% · 20% · 30%.
const ZHCS=[ // [khung, ms, tiến (phần khoảng cách), bay (×H), hiệu ứng, cỡ hiệu ứng (×H trên cạnh ô gốc), nhịp]
 [1,150,0,0],[2,120,0,0],[3,115,.08,0],[4,105,.18,0],
 [5,85,.62,0,5,2],[6,80,1,0,6,2],[7,150,1,0,7,2,0],[8,110,1,0,8,2],[9,120,1,0,9,2],[10,140,1,0,10,2],
 [11,150,1,0],[12,95,1,0,12,2.2],[13,95,1,.08,13,2.2],[14,160,1,.3,14,2.2,1],[15,120,1,.45,15,2.2],[16,120,1,.52,16,2.2],[17,125,1,.55,17,2.2],
 [18,140,1,.55],[19,170,1,.55],[20,110,.9,.55,20,2],[21,85,1.05,.58,21,2],[22,160,1.1,.58,22,2,2],[23,110,1.1,.6,23,2],[24,115,1.05,.62,24,2],[25,125,1,.62,25,2],
 [26,130,1,.65],[27,120,1,.66,27,2.2],[28,110,1,.68,28,2.2],[29,170,1,.75,29,2.2,3],[30,120,1,.85,30,2.2],[31,125,1,.9,31,2.2],[32,190,1,.9,32,2.2],[33,140,1,.9],
 [34,100,1,.9,34,2.2],[35,200,1,.9,35,2.3,4],[36,130,1,.9,36,2.3],[37,130,1,.92,37,2.2],
 [38,130,.95,.95,38,1.6],[39,110,1.05,.45,39,1.7],[40,210,1.12,0,40,0,5],[41,240,1.12,0,41,0],[42,220,1.12,0,42,0],
 [43,170,1,0,43,1.8],[44,160,1,0,44,1.8],[45,170,1,0,45,1.8],
 [46,170,.75,0],[47,190,.35,0],[48,220,0,0]
];
const ZHCSHARE=[.08,.12,.15,.15,.20,.30];
async function zhCombo(C,r){
 const {T,d,H,t}=C,key=(p,n)=>p+String(n).padStart(2,'0');
 const c0=C.center(),gap=Math.max(0,Math.abs(c0.x-C.x)-H*.62);
 const fxImg={};
 await Promise.all([...ZHCS.map(s=>{const i=new Image();i.src=ZHP[key('k',s[0])].src;return i.decode().catch(()=>{})}),
  ...ZHCS.filter(s=>s[4]).map(s=>{const n=key('x',s[4]),i=new Image();i.src=ZHF[n].src;i.draggable=false;i.dataset.zhfx=n;
   i.style.cssText='position:absolute;max-width:none;pointer-events:none';fxImg[n]=i;return i.decode().catch(()=>{})})]);
 if(!C.live())return;
 await C.begin('MA VŨ BÁCH NHẬN!');C.dim(.42);C.sfx('charge');
 // --- sát thương từng nhịp ---
 const max=room.cfg.hp,pre=Math.min(max,parseInt(($('#t'+t)?.textContent)||'',10)||r.hp[t]+r.dmg),part=[];let left=r.dmg;
 for(const v of ZHCSHARE.slice(0,-1)){const x=Math.min(left,Math.round(r.dmg*v));part.push(x);left-=x}part.push(left);
 let lost=0;
 const hit=i=>{
  if(!C.live())return;const fin=i===part.length-1,q=C.center();lost+=part[i];
  C.sfx(i>=3?'boom':'hit');if(i>=4)flash();if(i>=3)shakeStage();
  pop('-'+part[i],q.x,q.y-20,30+i*3,'#e9c5ff');
  if(fin){C.hitDone=true;setHp(t,r.hp[t],max);if(r.fatal)showKO()}else setHp(t,Math.max(r.hp[t],pre-lost),max);
  hitStop(fin?90:45,T);
 };
 // --- đối thủ: giật lùi, hất tung, giữ trên không, kéo xuống, ngã ---
 const tState={x:0,y:0,rot:0},oldOrigin=T.style.transformOrigin;
 const tMove=(x,y,rot,ms,easing='ease-out')=>{
  const from={...tState};Object.assign(tState,{x,y,rot});
  T.animate([{translate:`${d*from.x*H}px ${-from.y*H}px`,rotate:`${d*from.rot}deg`},{translate:`${d*x*H}px ${-y*H}px`,rotate:`${d*rot}deg`}],{duration:ms,easing,fill:'forwards'});
 };
 const onHit=[
  ()=>{tMove(.14,0,-6,110);setTimeout(()=>C.live()&&tMove(.06,0,0,260,'ease-in-out'),120)},
  ()=>tMove(.1,.5,-10,300),
  ()=>{tMove(.15,.56,-14,110);setTimeout(()=>C.live()&&tMove(.1,.6,-8,300,'ease-in-out'),120)},
  ()=>tMove(.12,.9,-12,320),
  ()=>tMove(.12,.92,-4,140),
  ()=>{T.style.transformOrigin='50% 100%';tMove(.22,0,72,240,'cubic-bezier(.5,0,.9,.6)')}
 ];
 // --- lớp hiệu ứng: một ảnh, cập nhật vị trí mỗi frame ---
 const host=C.add(document.createElement('div'),12);host.dataset.zhTrack='1';
 let cur=null;
 const ground=()=>({x:C.center().x,y:C.y});
 const place=()=>{
  if(!cur||!host.isConnected)return;
  const m=ZHF[cur.n],el=fxImg[cur.n],p=cur.at(),k=cur.k(m),rawx=d<0?m.w-m.cx:m.cx;
  el.style.width=m.w*k+'px';el.style.height=m.h*k+'px';el.style.left=-rawx*k+'px';el.style.top=-m.cy*k+'px';
  el.style.scale=d+' 1';el.style.transformOrigin=rawx*k+'px '+m.cy*k+'px';host.style.translate=p.x+'px '+p.y+'px';
 };
 const loop=()=>{if(!C.live()||!host.isConnected)return;place();requestAnimationFrame(loop)};requestAnimationFrame(loop);
 const blastK=()=>Math.max(C.sw*.5/1550,H*1.5/960);
 const setFx=(n,size,ms)=>{
  if(!n){if(cur){const last=host.firstChild;cur=null;last?.animate([{opacity:1},{opacity:0}],{duration:110,fill:'forwards'}).finished.then(()=>{if(!cur)host.replaceChildren()}).catch(()=>{})}return}
  const name=key('x',n),t0=performance.now();let at=()=>C.center(),k=m=>H*size/m.u;
  if(n===38||n===39){const span=ZHCS.find(s=>s[0]===38)[1]+ZHCS.find(s=>s[0]===39)[1],s0=n===38?t0:t0-ZHCS.find(s=>s[0]===38)[1];
   at=()=>{const q=zhClamp((performance.now()-s0)/span,0,1),e=q*q,c=C.center();return{x:c.x-d*H*(.75-.7*e),y:c.y-H*(.8-.75*e)}}}
  if(n>=40&&n<=42){at=ground;k=blastK}
  if(n>=43)at=ground;
  const el=fxImg[name];el.style.opacity='';el.getAnimations().forEach(a=>a.cancel());
  cur={n:name,at,k};place();host.replaceChildren(el);
 };
 // --- chạy 48 khung ---
 try{
  for(const [n,ms,g,lift,fx,size,h] of ZHCS){
   if(n===5||n===21||n===34||n===38)C.sfx('whoosh');
   if(n===18||n===26)C.sfx('charge');
   if(n===38)C.dim(.62,260);
   const from=C.body.style.translate;await C.show(key('k',n));
   C.px=C.x+d*gap*g;
   const to=`${C.px}px ${C.y-lift*H}px`;C.body.style.translate=to;
   if(n>=46)C.body.animate([{translate:from},{translate:to}],{duration:ms,easing:'ease-in-out'}); // lùi về chỗ cũ
   setFx(fx||null,size,ms);
   if(n===39)tMove(.12,0,0,150,'ease-in');
   if(n===46)tMove(0,0,0,520,'ease-in-out');
   if(h!==undefined){hit(h);onHit[h]()}
   await C.P(ms);
  }
  setFx(null);C.dim(0,260);await C.P(120);
 }finally{
  T.getAnimations().filter(a=>a.effect?.getKeyframes?.().some(f=>'translate' in f)).forEach(a=>a.cancel());
  T.style.transformOrigin=oldOrigin;
 }
}
async function zhFin(C,r){
 const f=zhF,body=(lo,hi,ms,moves)=>zhBody(C,'f',lo,hi,ms,moves),effects=(lo,hi,ms,sizes,on)=>zhNums('ffx',lo,hi,ms,sizes,on);
 await C.begin('HẮC KÍNH PHÁ GIỚI!');C.dim(.8,430);C.sfx('charge');
 await body(1,2,[170,220]);
 // No vortex or rotating effect anywhere: all cuts and cracks are angular.
 const phases=async(lo,hi,ms,sizes,on={})=>Promise.all([
  body(lo,hi,ms),zhFX(C,effects(lo,hi,ms,sizes,on),{fit:true,fadeIn:35,fadeOut:25})
 ]);
 await Promise.all([body(3,3,[360]),zhFX(C,effects(1,3,[100,110,150],[.55,.8,.94]),{fit:true,fadeIn:20,fadeOut:30})]);
 await phases(4,6,[145,155,180],[.92,1.13,1.23]);
 await phases(7,9,[160,185,200],[1.12,1.28,1.39]);
 await phases(10,12,[135,155,185],[1.05,1.25,1.40],{11:()=>C.impact(r)});
 await phases(13,15,[180,200,215],[1.30,1.45,1.55]);
 await phases(16,18,[200,220,240],[1.42,1.52,1.62],{18:()=>C.sfx('charge')});
 // Large, single-image mirror prison. The entire glass cage stays centred on
 // the opponent's body and the transparent hollow visibly encloses them.
 const prison=zhFX(C,[f('ffx19',390,1.48,1.63),f('ffx20',340,1.63,1.64),f('ffx21',250,1.64,1.65)],{fit:true,fadeIn:40,fadeOut:20});
 await body(19,23,[160,180,190,215,235]);await prison;
 C.sfx('whoosh');await C.show('f24',.015);
 const shatter=zhFX(C,[f('ffx22',320,1.65,1.9,()=>C.impact(r,true,true)),f('ffx23',340,1.85,1.96),...effects(24,26,[145,150,180],[1.75,1.6,1.44])],{fit:true,fadeIn:12,fadeOut:65});
 await C.P(240);await body(25,27,[260,270,280],{25:.04,26:.015});await shatter;
 await Promise.all([body(28,32,[145,165,180,205,235]),zhFX(C,effects(27,32,[135,145,150,155,165,180],[1.24,.90,.65,.26,.14,.08]),{fit:true,fadeIn:25,fadeOut:170})]);
 C.dim(0,340);
}
let ZHN=0;
async function zhPlay(a,t,r,kind){
 const C=zhCtx(a,t);
 try{
  const run=kind==='fin'?zhFin:kind==='combo'?zhCombo:ZHN++%2?zhHit2:zhHit1;
  await run(C,r);if(C.live()&&!C.hitDone)C.impact(r,true);
  if(C.live())await C.end();
 }catch(e){if(e!==EVAB&&C.live()){console.error('Zhalech animation:',e);C.impact(r,true)}}
 finally{C.clean()}
}
