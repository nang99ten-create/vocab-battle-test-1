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
 const sk=['Điệp Châm!','Nguyệt Liêm!'],ult='MA VŨ BÁCH NHẬN!';
 CHS.push({n:'Zhalech',F:[{img:'zh1',w,zh:1,t:'Zhalech',u:'orb',c1:'#ead3ff',c2:'#853bcb',sk,ult},{img:'zh2',w,zh:2,t:'Zhalech',u:'orb',c1:'#ead3ff',c2:'#853bcb',sk,ult}]});
 NHOM_NV[i]='zhalech';// vào trận chỉ chờ ảnh đứng / thẻ; ảnh chiêu tải ngầm sau đó (zhRun chờ giải mã ảnh của chiêu trước khi phát)
 NHOM.zhalech=[ZHI.src,ZHnho,ZHP.dc07.src];
 SAU_NAP.zhalech=()=>{try{zhLoadSounds()}catch(_){};setTimeout(()=>[...Object.entries(ZHP).filter(([n])=>MID.AFR||!/\dm$/.test(n)).map(([,x])=>x.src),...Object.values(ZHF).map(x=>x.src)].forEach(s=>anhKho(s)),0)};
 CARDS[i]={src:ZHP.dc07.src,c1:'#d5afff',c2:'#7420c5',zap:'#ead4ff',title:'Hắc Kính Phá Giới!',r:.75};ganAnhThe(CARDS[i]);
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
// ===== Bộ chạy chiêu theo khung: thân + hiệu ứng đổi khung CÙNG nhịp =====
// Mỗi dòng: [khung, ms, tiến (phần khoảng cách tới đối thủ), bay (×H), hiệu ứng, cỡ (×H trên cạnh ô gốc), nhịp]
// Hiệu ứng neo vào tâm thân đối thủ, đọc lại mỗi frame (bám theo khi đối thủ bị
// hất tung / kéo xuống); spec.place() đổi điểm neo hay tỉ lệ cho khung đặc biệt.
async function zhRun(C,r,S){
 const {T,d,H,t}=C,key=(p,n)=>p+String(n).padStart(2,'0'),F=S.frames;
 const c0=C.center(),gap=Math.max(0,S.gap?S.gap(C,c0):Math.abs(c0.x-C.x)-H*.62),fxImg={};
 await Promise.all([...F.map(s=>{const i=new Image();i.src=ZHP[key(S.pose,s[0])].src;return i.decode().catch(()=>{})}),
  ...F.filter(s=>MID.AFR&&ZHP[key(S.pose,s[0])+'m']).map(s=>{const i=new Image();i.src=ZHP[key(S.pose,s[0])+'m'].src;return i.decode().catch(()=>{})}),
  ...F.filter(s=>s[4]).map(s=>{const n=key(S.fx,s[4]),i=new Image();i.src=ZHF[n].src;i.draggable=false;i.dataset.zhfx=n;
   i.style.cssText='position:absolute;max-width:none;pointer-events:none';fxImg[n]=i;return i.decode().catch(()=>{})})]);
 if(!C.live())return;
 await C.begin(S.title);
 // --- sát thương từng nhịp; nhịp cuối nhận phần còn lại ---
 const max=room.cfg.hp,pre=Math.min(max,parseInt(($('#t'+t)?.textContent)||'',10)||r.hp[t]+r.dmg),part=[];let left=r.dmg,lost=0;
 for(const v of S.share.slice(0,-1)){const x=Math.min(left,Math.round(r.dmg*v));part.push(x);left-=x}part.push(left);
 const ctx={C,H,d,gap,lock:null,t0:0};
 const hit=i=>{
  if(!C.live())return;const fin=i===part.length-1,q=ctx.lock||C.center();lost+=part[i];
  if(performance.now()-zhSndAt>90)C.sfx(i>=3?'boom':'hit');if(i>=4)flash();   // tiếng cũ chỉ khi nhịp này không có file nào phátif(i>=3||(fin&&!S.light))shakeStage();
  pop('-'+part[i],q.x,q.y-20,S.light?35:fin?44:30+i*3,'#e9c5ff');
  if(fin){C.hitDone=true;setHp(t,r.hp[t],max);if(r.fatal)showKO()}else setHp(t,Math.max(r.hp[t],pre-lost),max);
  hitStop(S.freeze?.[i]??S.stop?.[i]??(fin?110:45),T);
 };
 // --- đối thủ: dịch, xoay, co, mờ (tất cả qua thuộc tính riêng, không đụng transform) ---
 const st={x:0,y:0,rot:0,s:1,o:1},oldOrigin=T.style.transformOrigin,mine=[];
 const kf=v=>({translate:`${d*v.x*H}px ${-v.y*H}px`,rotate:`${d*v.rot}deg`,scale:String(v.s),opacity:v.o});
 ctx.move=(v,ms,easing='ease-out')=>{const from={...st};Object.assign(st,v);mine.push(T.animate([kf(from),kf(st)],{duration:Math.max(1,ms),easing,fill:'forwards'}))};
 ctx.origin=o=>{T.style.transformOrigin=o};
 ctx.center=()=>ctx.lock||C.center();
 ctx.ground=()=>({x:(ctx.lock||C.center()).x,y:C.y});
 // --- lớp hiệu ứng: một ảnh, đặt lại mỗi frame ---
 const host=C.add(document.createElement('div'),12);host.dataset.zhTrack='1';
 let cur=null;
 const place=()=>{
  if(!cur||!host.isConnected)return;
  const m=ZHF[cur.n],el=fxImg[cur.n],p=cur.at(),k=cur.k(m),rawx=d<0?m.w-m.cx:m.cx;
  el.style.width=m.w*k+'px';el.style.height=m.h*k+'px';el.style.left=-rawx*k+'px';el.style.top=-m.cy*k+'px';
  el.style.scale=d+' 1';el.style.transformOrigin=rawx*k+'px '+m.cy*k+'px';host.style.translate=p.x+'px '+p.y+'px';
 };
 const loop=()=>{if(!C.live()||!host.isConnected)return;place();requestAnimationFrame(loop)};requestAnimationFrame(loop);
 const setFx=(n,size)=>{
  if(!n){if(cur){const last=host.firstChild;cur=null;last?.animate([{opacity:1},{opacity:0}],{duration:110,fill:'forwards'}).finished.then(()=>{if(!cur)host.replaceChildren()}).catch(()=>{})}return}
  const name=key(S.fx,n),o={at:ctx.center,k:m=>H*size/m.u,...(S.place?.(n,ctx)||{})};
  const el=fxImg[name];el.getAnimations().forEach(a=>a.cancel());
  cur={n:name,...o};place();host.replaceChildren(el);
 };
 try{
  for(const [n,ms,g,lift,fx,size,h] of F){
   ctx.t0=performance.now();
   const from=C.body.style.translate;await C.show(key(S.pose,n));
   C.px=C.x+d*gap*g;
   const to=`${C.px}px ${C.y-lift*H}px`;C.body.style.translate=to;
   if(S.glide?.has(n))C.body.animate([{translate:from},{translate:to}],{duration:ms,easing:'ease-in-out'});
   setFx(fx||null,size);
   S.frame?.(n,ctx);
   for(const nm of S.sfx?.[n]||[])zhSound(nm);
   if(S.voice===n){try{VO.play('zhalech#'+C.a,'zhalech_fin',{max:0})}catch(_){}}
   if(h!==undefined){hit(h);S.hits[h]?.(ctx);if(S.freeze?.[h])await C.P(S.freeze[h])}   // khựng thật: cả chiêu đứng lại một nhịp
   // khung giữa RIFE (nếu có): nửa sau thời lượng hiện ảnh nội suy n -> n+1, cùng chỗ đứng
   const mid=key(S.pose,n)+'m';
   if(MID.AFR&&ZHP[mid]&&ms>=40){await C.P(Math.round(ms/2));const at=C.body.style.translate;await C.show(mid);C.body.style.translate=at;await C.P(ms-Math.round(ms/2))}
   else await C.P(ms);
  }
  setFx(null);C.dim(0,260);await C.P(120);
 }finally{
  mine.forEach(a=>a.cancel());T.style.transformOrigin=oldOrigin;
 }
}

// ===== MA VŨ BÁCH NHẬN — liên kích: 48 khung thân (k01-k48) + 36 khung hiệu ứng (x05-x45) =====
// x38-39 bay theo đường sao chổi; x40-45 neo ở mặt đất. Sát thương 8·12·15·15·20·30%.
const ZHCOMBO={title:'MA VŨ BÁCH NHẬN!',pose:'k',fx:'x',share:[.08,.12,.15,.15,.20,.30],stop:[30,30,30,30,35,60],glide:new Set([46,47,48]),frames:[
 [1,150,0,0],[2,120,0,0],[3,115,.08,0],[4,105,.18,0],
 [5,85,.62,0,5,2],[6,80,1,0,6,2],[7,120,1,0,7,2,0],[8,110,1,0,8,2],[9,120,1,0,9,2],[10,140,1,0,10,2],
 [11,150,1,0],[12,95,1,0,12,2.2],[13,95,1,.08,13,2.2],[14,125,1,.3,14,2.2,1],[15,120,1,.45,15,2.2],[16,120,1,.52,16,2.2],[17,125,1,.55,17,2.2],
 [18,140,1,.55],[19,170,1,.55],[20,110,.9,.55,20,2],[21,85,1.05,.58,21,2],[22,125,1.1,.58,22,2,2],[23,110,1.1,.6,23,2],[24,115,1.05,.62,24,2],[25,125,1,.62,25,2],
 [26,130,1,.65],[27,120,1,.66,27,2.2],[28,110,1,.68,28,2.2],[29,135,1,.75,29,2.2,3],[30,120,1,.85,30,2.2],[31,125,1,.9,31,2.2],[32,190,1,.9,32,2.2],[33,140,1,.9],
 [34,100,1,.9,34,2.2],[35,160,1,.9,35,2.3,4],[36,130,1,.9,36,2.3],[37,130,1,.92,37,2.2],
 [38,130,.95,.95,38,1.6],[39,110,1.05,.45,39,1.7],[40,175,1.12,0,40,0,5],[41,240,1.12,0,41,0],[42,220,1.12,0,42,0],
 [43,170,1,0,43,1.8],[44,160,1,0,44,1.8],[45,170,1,0,45,1.8],
 [46,170,.75,0],[47,190,.35,0],[48,220,0,0]],
 place(n,x){
  const {C,H,d}=x;
  if(n===38||n===39){const s0=n===38?x.t0:x.t0-130,span=240;
   return{at:()=>{const q=zhClamp((performance.now()-s0)/span,0,1),e=q*q,c=C.center();return{x:c.x-d*H*(.75-.7*e),y:c.y-H*(.8-.75*e)}}}}
  if(n>=40&&n<=42)return{at:x.ground,k:()=>Math.max(C.sw*.5/1550,H*1.5/960)};
  if(n>=43)return{at:x.ground};
 },
 frame(n,x){
  const {C}=x;
  if(n===1){C.dim(.42);C.sfx('charge')}
  if(n===5||n===21||n===34||n===38)C.sfx('whoosh');
  if(n===18||n===26)C.sfx('charge');
  if(n===38)C.dim(.62,260);
  if(n===39)x.move({x:.12,y:0,rot:0},150,'ease-in');
  if(n===46)x.move({x:0,y:0,rot:0},520,'ease-in-out');
 },
 hits:[
  x=>{x.move({x:.14,rot:-6},110);setTimeout(()=>x.C.live()&&x.move({x:.06,rot:0},260,'ease-in-out'),120)},
  x=>x.move({x:.1,y:.5,rot:-10},300),
  x=>{x.move({x:.15,y:.56,rot:-14},110);setTimeout(()=>x.C.live()&&x.move({x:.1,y:.6,rot:-8},300,'ease-in-out'),120)},
  x=>x.move({x:.12,y:.9,rot:-12},320),
  x=>x.move({x:.12,y:.92,rot:-4},140),
  x=>{x.origin('50% 100%');x.move({x:.22,y:0,rot:72},240,'cubic-bezier(.5,0,.9,.6)')}
 ]};
const zhCombo=(C,r)=>zhRun(C,r,ZHCOMBO);

// ===== HẮC NHẬT PHÁN QUYẾT — kết liễu: 48 khung thân (f01-f48) + 48 khung hiệu ứng (ffx01-ffx48) =====
// 16 FPS (~63 ms/khung), giữ lâu hơn ở khung 20 (hóa dạng), 35 (nén), 38 (nổ).
// Thân đứng ở phía mình, hiệu ứng ở đối thủ. ffx34-35 nối cỡ với mặt trời đen ffx33;
// ffx36-42 phủ gần hết chiều rộng bản đồ. Sát thương 6·10·10·10·14·50%.
const ZHFIN=(()=>{
 const ms={7:90,20:190,24:90,27:80,30:80,33:80,34:110,35:170,36:90,37:110,38:240,39:110,40:80,41:80,42:80,48:100};
 const g={5:.05,6:.1,7:.38,8:.34,9:.15,10:.08,11:.03};
 const lift={10:.04,11:.12,12:.22,13:.3,14:.34,15:.34,16:.34,43:.15};
 const hit={7:0,24:1,27:2,30:3,35:4,38:5};
 const frames=Array.from({length:48},(_,i)=>{const n=i+1;
  return [n,ms[n]||63,g[n]||0,lift[n]??(n>=17&&n<=42?.38:0),n,2.4,hit[n]]});
 return{title:'HẮC NHẬT PHÁN QUYẾT!',pose:'f',fx:'ffx',share:[.06,.10,.10,.10,.14,.50],glide:new Set([8,9,10,11,44]),frames,
  place(n,x){
   const {C,H}=x;
   if(n===34||n===35)return{k:()=>H*.00218};
   if(n>=36&&n<=42)return{k:()=>Math.max(C.sw/1920,H*.0025)};
   if(n>=43)return{at:x.ground};
  },
  frame(n,x){
   const {C}=x;
   if(n===1){C.dim(.3,300);C.sfx('charge')}
   if(n===6||n===26||n===29)C.sfx('whoosh');
   if(n===10||n===17||n===31)C.sfx('charge');
   if(n===31)C.dim(.62,400);
   if(n===39){x.origin('50% 100%');x.move({x:.15,y:.6,rot:0,s:1,o:1},1);x.move({x:.3,y:0,rot:72},260,'cubic-bezier(.5,0,.9,.6)')}
   if(n===42)C.dim(.15,300);
   if(n===43)x.lock=null;
   if(n===46)x.move({x:0,y:0,rot:0},520,'ease-in-out');
  },
  hits:[
   x=>{x.move({x:.07,rot:-5},90);setTimeout(()=>x.C.live()&&x.move({x:.03,rot:0},200,'ease-in-out'),100)},
   x=>x.move({x:.05,y:.55,rot:-8},300),
   x=>x.move({x:.2,y:.58,rot:-12},120),
   x=>x.move({x:.12,y:.6,rot:6},120),
   x=>{x.lock=x.C.center();x.move({s:.1,o:0},120,'ease-in')},
   x=>{}
  ]};
})();
const zhFin=(C,r)=>zhRun(C,r,ZHFIN);
// ===== Đánh thường: ĐIỆP CHÂM (24 fps) và NGUYỆT LIÊM (20 fps), mỗi đòn 12 khung thân + 12 khung hiệu ứng =====
// Hiệu ứng vẽ đúng tỉ lệ của thân (khóa sc = tỉ lệ cắt ô) – cùng một thế giới với người.
const zhNative=(x)=>m=>m.sc*x.C.k;
// Chóp quạt (khung thân hiện tại) trong toạ độ #fx; bám theo thân khi Zhalech lướt.
function zhTip(C,n){
 const p=ZHP[n],[tx,ty]=p.tip,b=(getComputedStyle(C.body).translate||C.body.style.translate).split(' ').map(parseFloat);
 return{x:b[0]+C.d*(tx-p.ax)*C.k,y:(b[1]||0)+(ty-p.gy)*C.k};
}
// Điệp Châm: 01–06 tâm bướm gắn chóp quạt; từ 07 tâm ô khóa tại điểm chạm trên ngực (giữ nguyên trong thế giới).
// Lướt tới sao cho chóp quạt khung 07 vừa chạm tâm thân đối thủ. Sát thương duy nhất ở 07, giữ 35 ms.
const ZHDC={title:'ĐIỆP CHÂM!',pose:'dc',fx:'dcx',share:[1],stop:[35],light:true,glide:new Set([2,3,4,5,11,12]),
 gap:(C,c0)=>{const p=ZHP.dc07;return Math.abs(c0.x-C.x)-(p.tip[0]-p.ax)*C.k},
 frames:[[1,70,0,0,1,0],[2,55,.12,0,2,0],[3,55,.4,0,3,0],[4,60,.75,0,4,0],[5,42,1,0,5,0],[6,42,1,0,6,0],
  [7,60,1,0,7,0,0],[8,50,1,0,8,0],[9,50,1,0,9,0],[10,50,1,0,10,0],[11,110,.55,0,11,0],[12,150,0,0,12,0]],
 place(n,x){
  const k=zhNative(x);
  if(n<=6)return{at:()=>zhTip(x.C,'dc'+String(n).padStart(2,'0')),k};
  return{at:()=>x.lock||(x.lock=x.C.center()),k};
 },
 frame(n,x){if(n===1)x.C.sfx('charge');if(n===5)x.C.sfx('whoosh')},
 hits:[x=>{x.move({x:.1,rot:7},80);setTimeout(()=>x.C.live()&&x.move({x:0,rot:0},380,'ease-in-out'),170)}]};
const zhDiepCham=(C,r)=>zhRun(C,r,ZHDC);
// Nguyệt Liêm: vòng trăng ở tầm quét cố định (240 px ô trước mốc chân), cao hơn sàn 58 px ô; nếu đối thủ
// trong tầm thì canh dưới chân họ. Zhalech trượt tới để đối thủ nằm ở ~95% tầm quét (thân vẽ sẵn cú trượt dài). Sát thương ở 08, giữ 45 ms.
const ZHNL_REACH=240,ZHNL_Y=58;
const ZHNL={title:'NGUYỆT LIÊM!',pose:'nl',fx:'nlx',share:[1],stop:[45],light:true,glide:new Set([2,3,4,5,7,11,12]),
 gap:(C,c0)=>Math.abs(c0.x-C.x)-ZHNL_REACH*ZHF.nlx01.sc*C.k*.95,
 frames:[[1,60,0,0,1,0],[2,50,.25,0,2,0],[3,50,.55,0,3,0],[4,50,.8,0,4,0],[5,55,.95,0,5,0],[6,50,1,0,6,0],
  [7,50,1,0,7,0],[8,70,1,0,8,0,0],[9,50,1,0,9,0],[10,60,1,0,10,0],[11,110,.5,0,11,0],[12,150,0,0,12,0]],
 place(n,x){
  return{k:zhNative(x),at:()=>{
   if(x.lock)return x.lock;
   const {C}=x,s=ZHF.nlx01.sc*C.k,reach=ZHNL_REACH*s,feet=C.x+C.d*x.gap,t=C.center().x;
   const far=feet+C.d*reach,inRange=C.d*(t-feet)<=reach*1.02;
   return x.lock={x:inRange?t:far,y:C.y-ZHNL_Y*s};
  }};
 },
 frame(n,x){if(n===2||n===6)x.C.sfx('whoosh')},
 hits:[x=>{x.origin('50% 100%');x.move({x:.05,y:-.02,rot:-9},90);setTimeout(()=>x.C.live()&&x.move({x:0,y:0,rot:0},420,'ease-in-out'),200)}]};
const zhNguyetLiem=(C,r)=>zhRun(C,r,ZHNL);
let ZHN=0;
// ===== Âm thanh thu sẵn (sprites/audio/zhalech, ElevenLabs): khung thân -> tên file zhalech-<tên>.mp3 =====
ZHDC.sfx={4:['needlethrust'],7:['needlehit'],8:['butterflies'],9:['fanclose']};
ZHNL.sfx={2:['fanopen'],3:['crescentsweep'],8:['crescenthit']};
ZHCOMBO.sfx={1:['darkmist'],3:['fanopen'],5:['fansweep'],7:['fanhit'],12:['upslash'],14:['fanhit'],18:['ghostform'],21:['clawrake'],27:['wings'],29:['xslash'],
 35:['xslash'],38:['dive'],40:['groundblast'],43:['smokefade'],48:['fanclose']};
ZHFIN.sfx={1:['darkmist'],3:['fanopen'],5:['sigilburst'],10:['ghostform'],13:['bladespin'],14:['demonform'],24:['xslash'],27:['clawrake'],30:['xslash'],31:['blacksun'],
 34:['compress'],36:['supernova'],39:['vortex','smokefade'],43:['ringfade'],46:['fanclose']};
ZHFIN.voice=31;                               // "Mặt trời đen đã mọc... Tạm biệt nhé, con mồi nhỏ của ta." lúc mặt trời đen hiện ra
ZHFIN.freeze=[150,160,160,180,230,420];       // kết liễu: khựng thật ở 6 nhát trúng (giống Levi) cho người chơi kịp thấy
// file thu nhỏ hơn hẳn các tiếng khác: nâng âm lượng lúc phát (không sửa file)
const ZH_GAIN={butterflies:8,needlehit:8,sigilburst:8,bladespin:6.24,vortex:5.69,clawrake:2.21,needlethrust:2.02,ringfade:2.48,smokefade:2.11};
// 1 file bị hỏng khi gửi (chờ gửi lại): tạm chưa phát. Có file thì xoá tên khỏi đây.
const ZH_MISSING=new Set(['crescentsweep']);
const zhSnd=n=>'/sprites/audio/zhalech/zhalech-'+n+'.mp3?v=1';
let zhSndAt=0;
const zhSound=n=>{if(ZH_MISSING.has(n))return false;try{if(SND.play(zhSnd(n),{gain:ZH_GAIN[n]||1})){zhSndAt=performance.now();return true}}catch(_){}return false};
const zhLoadSounds=()=>{try{const set=new Set();[ZHDC,ZHNL,ZHCOMBO,ZHFIN].forEach(S=>Object.values(S.sfx).flat().forEach(n=>set.add(n)));set.forEach(n=>{if(!ZH_MISSING.has(n))SND.load(zhSnd(n))})}catch(_){}};
async function zhPlay(a,t,r,kind){
 zhLoadSounds();
 const C=zhCtx(a,t);
 try{
  const run=kind==='fin'?zhFin:kind==='combo'?zhCombo:ZHN++%2?zhNguyetLiem:zhDiepCham;
  await run(C,r);if(C.live()&&!C.hitDone)C.impact(r,true);
  if(C.live())await C.end();
 }catch(e){if(e!==EVAB&&C.live()){console.error('Zhalech animation:',e);C.impact(r,true)}}
 finally{C.clean()}
}
