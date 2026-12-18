/* AMANZO — pháp sư hệ Mộc. 8 tư thế cho mỗi đòn thường, 32 tư thế
 * cho liên kích và kết liễu; hình người và VFX tách riêng. Mỗi tư thế
 * được neo chân, ảnh thay nguyên tử sau decode; VFX chuyển động theo RAF.
 * Kết liễu THỰC NHÂN HOA – VẠN CĂN THÔN THIÊN nằm trong amanzo-fin.js.
 */
const AMV=AMD.v;
const AMU=(n,v)=>`/sprites/amanzo/${n}.webp?v=${v||AMV}`;
const AMP={};
for(const n in AMD.pose)AMP[n]={src:AMU(n,AMD.pose[n].v),...AMD.pose[n],k:1};
const AMH={w:AMP.idle.w,h:AMP.idle.h,ax:AMP.idle.ax,gy:AMP.idle.gy,nho:AMU('nho')};
const AMF={};
for(const n in AMD.fx)AMF[n]={src:AMU('fx/'+n,AMD.fx[n].v),...AMD.fx[n]};

// ---------- đăng ký nhân vật ----------
(()=>{
  const so=CHS.length,TW=AMH.w;
  SPR.am1=SPR.am2=AMP.idle.src;NHO.am1=NHO.am2=AMH.nho;
  HOMEAX.am1=HOMEAX.am2=AMH.ax/AMH.w;CARDBB.am1=CARDBB.am2=[0,1];
  const sk=['Lá Phong Nhận!','Hạt Mầm Mộc Kích!'],ult='RỪNG THIÊNG TRÓI BUỘC!';
  CHS.push({n:'Amanzo',F:[
    {img:'am1',am:1,w:TW,t:'Amanzo',u:'orb',c1:'#c8ffb0',c2:'#3fbf5a',sk,ult},
    {img:'am2',am:2,w:TW,t:'Amanzo',u:'orb',c1:'#e2ffc8',c2:'#57d46c',sk,ult}]});
  NHOM_NV[so]='amanzo';
  NHOM.amanzo=[...new Set([...Object.values(AMP).map(f=>f.src),...Object.values(AMF).map(f=>f.src),AMH.nho])];
  CARDS[so]={src:AMP.f18.src,c1:'#c8ffb0',c2:'#3fbf5a',zap:'#eaffd8',title:'Thực Nhân Hoa – Vạn Căn Thôn Thiên!',r:.75};ganAnhThe(CARDS[so]);
  const c=CHS[so];
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${AMH.nho}" alt="" draggable="false" style="--w:${Math.round(216*AMD.nho.w/AMD.nho.h)}"></div><b>${c.n}</b><small>Không có dạng tiến hóa</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
})();
// lúc đứng: thở nhẹ
{const st=document.createElement('style');
 st.textContent='@keyframes amIdle{0%,100%{transform:scale(1,1)}50%{transform:scale(1.006,1.013)}}'+
  '.in img[src*="/sprites/amanzo/idle"]{transform-origin:50% 100%;animation:amIdle 3s ease-in-out infinite}';
 document.head.appendChild(st)}

// ---------- diễn viên: đổi tư thế TỨC THÌ (một thân duy nhất), neo chân, nghiêng, nén, rung, hào quang ----------
function amActor(o){
  const {x,y,kid,d,ground}=o,AURA='drop-shadow(0 2px 2px rgba(16,30,20,.42))';
  const b=document.createElement('div');
  b.dataset.amActor='1';b.style.cssText=`position:absolute;left:0;top:0;z-index:8;pointer-events:none;transform-origin:0 0;filter:${AURA};translate:${x}px ${y}px`;
  const sh=document.createElement('i');
  sh.style.cssText=`position:absolute;left:${-kid*150}px;top:${-kid*20}px;z-index:6;pointer-events:none;width:${kid*300}px;height:${kid*40}px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.4),transparent 70%);opacity:0`;
  $('#fx').appendChild(sh);$('#fx').appendChild(b);
  let px=x,py=y,mv=null,tl=null,cur=null,alive=true,swapT=-1e9,tilt=0,seq=0,shown=0,lastV='',squash=0,jit=0,air=0;
  const step=()=>{
    if(!alive)return;const now=performance.now();
    if(now<HSV.until){const dtf=now-(step.l||now);step.l=now;if(tl)tl.t0+=dtf;if(mv)mv.t0+=dtf;requestAnimationFrame(step);return}step.l=now;
    if(tl){const p=Math.min(1,(now-tl.t0)/tl.ms);tilt=tl.a+(tl.b-tl.a)*tl.f(p);if(p>=1)tl=null}
    if(mv){const p=Math.min(1,(now-mv.t0)/mv.ms),q=mv.f(p);px=mv.x0+(mv.x1-mv.x0)*q;py=mv.y0+(mv.y1-mv.y0)*q;if(p>=1)mv=null}
    const q=Math.min(1,Math.max(0,1-(now-swapT)/160)),sq=squash*q*q,jx=jit?(Math.random()-.5)*jit:0;
    const v=`${(px+jx).toFixed(1)}px ${py.toFixed(1)}px|scale(${(1+sq*.5).toFixed(4)},${(1-sq).toFixed(4)})|${(tilt*d).toFixed(2)}deg|${px.toFixed(1)}px ${ground}px|${Math.max(.35,1-air/(kid*260)).toFixed(2)}`;
    if(v!==lastV){lastV=v;const z=v.split('|');
      b.style.translate=z[0];b.style.transform=z[1];b.style.rotate=z[2];sh.style.translate=z[3];sh.style.opacity=z[4]}
    requestAnimationFrame(step)};
  requestAnimationFrame(step);
  const A={
    get x(){return px},get y(){return py},get cur(){return cur},
    // ms chỉ để tương thích – ảnh mới thay ảnh cũ ngay khi đã giải mã xong (không có lúc 2 thân chồng lên nhau)
    async show(name){
      const f=AMP[name],k=kid*f.k,i=new Image(),n=++seq;i.src=f.src;i.draggable=false;
      i.style.cssText=`position:absolute;max-width:none;width:${f.w*k}px;height:${f.h*k}px;left:${-(d>0?f.ax:f.w-f.ax)*k}px;top:${-f.gy*k}px;scale:${d} 1;transform-origin:50% ${f.gy*k}px`;
      await i.decode();
      if(!alive||n<shown)return;
      shown=n;air=Math.max(0,(f.gy-f.h))*f.k;
      b.replaceChildren(i);cur=i;swapT=performance.now();i.dataset.pose=name;
      return i},
    lean(v,ms=0,ease){if(ms<=0){tl=null;tilt=v;return}tl={a:tilt,b:v,t0:performance.now(),ms,f:easeFn(ease||'cubic-bezier(.3,.1,.3,1)')}},
    move(x1,y1,ms=200,ease){if(ms<=0){px=x1;py=y1;mv=null;return}mv={x0:px,y0:py,x1,y1,t0:performance.now(),ms,f:easeFn(ease||'cubic-bezier(.3,.1,.3,1)')}},
    squash(v){squash=v},
    shake(v){jit=v},
    glow(lv,ms=200){const cs=b.style.filter||AURA;
      b.animate([{filter:cs},{filter:lv?`drop-shadow(0 0 ${6+lv*14}px rgba(120,255,140,${Math.min(1,.45+lv*.4)})) drop-shadow(0 2px 2px rgba(16,30,20,.42)) brightness(${1+lv*.06})`:AURA}],{duration:ms,fill:'forwards',easing:'ease-out'})},
    end(ms=220){alive=false;
      if(cur&&cur.dataset.pose==='idle'){b.remove();sh.remove();return}   // đã về dáng đứng = trùng ảnh gốc -> đổi ngay
      for(const e of [b,sh])e.animate([{opacity:+getComputedStyle(e).opacity||1},{opacity:0}],{duration:ms,fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove())},
    kill(){alive=false;b.remove();sh.remove()}};
  return A}

// ---------- giàn điều khiển kẻ địch (nhấc / hạ / đẩy / lún) ----------
function amRig(C){
  const {T,HT}=C,R={x:0,y:0,rot:0,jit:0,sink:0,sc:1},tw=[];let on=true,last=performance.now();
  const imgB=T.querySelector('img').getBoundingClientRect().bottom,extra=Math.max(0,T.getBoundingClientRect().bottom-imgB);
  const tween=(k,to,ms,e='cubic-bezier(.2,.7,.3,1)')=>{const i=tw.findIndex(q=>q.k===k);if(i>=0)tw.splice(i,1)[0].res();
    return new Promise(res=>tw.push({k,a:R[k],b:to,t0:performance.now(),ms:Math.max(1,ms),f:easeFn(e),res}))};
  const loop=now=>{
    if(!on||!T.isConnected||!C.live())return;
    const dt=Math.min(40,now-last);last=now;
    if(now<HSV.until){for(const q of tw)q.t0+=dt;requestAnimationFrame(loop);return}
    for(let i=tw.length-1;i>=0;i--){const q=tw[i],p=Math.min(1,(now-q.t0)/q.ms);R[q.k]=q.a+(q.b-q.a)*q.f(p);if(p>=1){tw.splice(i,1);q.res()}}
    const jx=R.jit?(Math.random()-.5)*R.jit:0,fl=R.y>4?Math.sin(now/300)*HT*.012:0;
    T.style.translate=`${(R.x+jx).toFixed(1)}px ${(-(R.y+fl)+R.sink).toFixed(1)}px`;T.style.rotate=`${R.rot.toFixed(2)}deg`;
    T.style.scale=R.sc===1?'':R.sc.toFixed(3);
    T.style.clipPath=R.sink>1?`inset(0 0 ${(extra+R.sink/Math.max(.2,R.sc)).toFixed(1)}px 0)`:'';
    requestAnimationFrame(loop)};
  requestAnimationFrame(loop);
  return {R,tween,stop(){on=false;tw.forEach(q=>q.res());T.style.translate='';T.style.rotate='';T.style.scale='';T.style.clipPath=''}};
}

// ---------- bối cảnh một đòn ----------
function amCtx(a,t){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,IH=ih(A),HT=ih(T),kid=IH/AMH.h,footY=gnd(A)-(AMH.h-AMH.gy)*kid,X=homeX(A,a),pt=pos(T),gT=gnd(T),made=[];
  const fr=$('#fx').getBoundingClientRect();
  const C={g,A,T,d,IH,HT,kid,footY,X,pt,gT,made,SW:fr.width,SH:fr.height};
  C.P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  C.live=()=>g===gen;
  C.add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  C.sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
  C.me=amActor({x:X,y:footY,kid,d,ground:footY});
  C.an=(e,kf,o={})=>e.animate(kf,{fill:'forwards',easing:'ease-out',...o}).finished.catch(()=>{});
  // đầu đũa / tay trước của Amanzo (ước lượng theo khung người)
  C.hand=(fx=.42,fy=.56)=>({x:X+d*IH*fx,y:footY-IH*fy});
  C.img=(n,x,y,u,o={})=>{const f=AMF[n],e=new Image();e.src=f.src;e.draggable=false;const fl=o.flip||1,ax=fl>0?f.cx:f.w-f.cx;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||11};width:${f.w*u}px;height:${f.h*u}px;left:${x-ax*u}px;top:${y-f.cy*u}px;scale:${fl} 1;transform-origin:${ax*u}px ${f.cy*u}px;`+(o.css||'');
    return C.add(e)};
  // hiện -> giữ -> tan (phóng/thu + xoay)
  C.pop=(n,x,y,u,o={})=>{const e=C.img(n,x,y,u,{z:o.z||12,flip:o.flip,css:'opacity:0;'+(o.css||'')});
    const s0=o.s0??.6,s1=o.s1??1,r0=o.r0||0,r1=o.r1||0,ms=o.ms||600,i=o.in??.22,out=o.out??.7,pk=o.pk??1,sx=o.sx??1,sy=o.sy??1,m=p=>s0+(s1-s0)*p,rr=p=>r0+(r1-r0)*p;
    const f=(s,r)=>`scale(${(s*sx).toFixed(3)},${(s*sy).toFixed(3)}) rotate(${r.toFixed(1)}deg)`;
    e.animate([{opacity:0,transform:f(s0,r0)},{opacity:pk,transform:f(m(i*1.2),rr(i)),offset:i},{opacity:pk,transform:f(m(out),rr(out)),offset:out},{opacity:0,transform:f(s1,r1)}],
      {duration:ms,delay:o.delay||0,fill:'both',easing:'linear'}).finished.then(()=>e.remove(),()=>e.remove());
    return e};
  // chuỗi 3 khung hiệu ứng nhỏ tại chỗ: khung sau hiện, khung trước tan (hiệu ứng không có người nên hoà khung được)
  C.seq=(names,x,y,u,ms,o={})=>new Promise(res=>{
    const imgs=names.map(n=>{const e=C.img(n,x,y,u*(o.sc?o.sc[names.indexOf(n)]||1:1),o);e.style.opacity=0;if(o.stick)o.stick(e);return e});
    let i=0;const run=()=>{if(!C.live()){res();return}
      const e=imgs[i];if(o.at&&o.at[i])try{o.at[i]()}catch(er){console.error(er)}
      C.an(e,[{opacity:i?.4:0},{opacity:1}],{duration:Math.min(120,ms*.5)});
      if(i>0){const p=imgs[i-1];C.an(p,[{opacity:1},{opacity:0}],{duration:ms*(o.xf??.55)}).then(()=>p.remove())}
      i++;if(i<imgs.length)setTimeout(run,ms*(HSV.until>performance.now()?1.4:1));
      else{setTimeout(()=>C.an(e,[{opacity:1},{opacity:0}],{duration:o.fade||300}).then(()=>{e.remove();res()}),ms*(o.hold||1))}};
    Promise.all(imgs.map(e=>e.decode().catch(()=>{}))).then(run)});
  // vật bay (lưỡi lá) từ (x0,y0) tới (x1,y1)
  C.fly=(n,x0,y0,x1,y1,u,ms,o={})=>new Promise(res=>{
    const e=C.img(n,0,0,u,{z:o.z||12,flip:o.flip,css:'opacity:0;left:0;top:0;'});const f=AMF[n],fl=o.flip||1,ax=fl>0?f.cx:f.w-f.cx;
    e.style.left=-ax*u+'px';e.style.top=-f.cy*u+'px';
    const t0=performance.now();let hold=0;
    const step=()=>{if(!C.live()){e.remove();res();return}
      const now=performance.now();if(now<HSV.until){hold+=16;requestAnimationFrame(step);return}
      const p=Math.min(1,(now-t0-hold)/ms),q=p*p*(.5+.5*p),x=x0+(x1-x0)*q,y=y0+(y1-y0)*q-Math.sin(p*Math.PI)*(o.arc||0);
      e.style.translate=`${x.toFixed(1)}px ${y.toFixed(1)}px`;e.style.rotate=`${((o.r0||0)+((o.r1||0)-(o.r0||0))*p).toFixed(1)}deg`;
      const z=(o.s0??.7)+((o.s1??1)-(o.s0??.7))*p;e.style.scale=`${fl*z} ${z}`;e.style.opacity=Math.min(1,p*6);
      if(p<1)requestAnimationFrame(step);else{if(o.keep)res(e);else{e.remove();res()}}};
    e.decode().catch(()=>{}).then(()=>requestAnimationFrame(step))});
  C.flash=(x,y,ms=240,pk=.5,col='190,255,170')=>{const e=C.add(document.createElement('i'));
    e.style.cssText=`position:absolute;inset:0;z-index:13;pointer-events:none;background:radial-gradient(circle at ${(x/C.SW*100).toFixed(0)}% ${(y/C.SH*100).toFixed(0)}%,#fff,rgba(${col},.55) 40%,rgba(0,0,0,0) 72%);opacity:0`;
    return C.an(e,[{opacity:0},{opacity:pk,offset:.2},{opacity:0}],{duration:ms}).then(()=>e.remove())};
  // màn rừng tối (liên kích / kết liễu)
  let DIM=null;
  C.dim=(v,ms=400)=>{
    if(!DIM){DIM=document.createElement('i');DIM.className='tt-floor am-dim';
      DIM.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 60%,rgba(20,60,24,.28),rgba(2,14,8,.74));opacity:0';
      $('#cam').insertBefore(DIM,$('#c0'));made.push(DIM)}
    return C.an(DIM,[{opacity:+getComputedStyle(DIM).opacity||0},{opacity:v}],{duration:ms,easing:'ease-in-out'})};
  // lá bay khắp màn hình (không dùng ảnh: chấm lá CSS nhỏ)
  C.leaves=(n=18,ms=1400)=>{for(let i=0;i<n;i++){const e=C.add(document.createElement('i')),s=6+Math.random()*10;
    e.style.cssText=`position:absolute;left:${Math.random()*C.SW}px;top:${-20}px;width:${s}px;height:${s*.55}px;border-radius:0 100% 0 100%;background:${i%3?'#7be37a':'#c8ff9a'};box-shadow:0 0 6px #8f8;z-index:12;pointer-events:none;opacity:.9`;
    C.an(e,[{transform:'translate(0,0) rotate(0)'},{transform:`translate(${(Math.random()-.3)*C.SW*.4}px,${C.SH*(.7+Math.random()*.4)}px) rotate(${720*(Math.random()-.5)}deg)`,opacity:0}],{duration:ms*(.7+Math.random()*.6),delay:Math.random()*ms*.4,easing:'linear'}).then(()=>e.remove())}};
  C.done=()=>{made.forEach(e=>e.isConnected&&e.remove());hid(A,0)};
  return C}

function amShares(total,sh){const part=[];let left=total;for(const v of sh){const x=Math.max(0,Math.min(left,Math.round(total*v)));part.push(x);left-=x}part.push(Math.max(0,left));return part}
// hiệu ứng "dính" vào kẻ địch: địch bị nhấc / rơi thì hiệu ứng đi theo, luôn ở tâm
function amGlue(R){const glue=[];let on=true;
  const loop=()=>{if(!on)return;for(let i=glue.length-1;i>=0;i--){const g=glue[i];if(!g.e.isConnected){glue.splice(i,1);continue}
      g.e.style.translate=`${(R.x-g.x0).toFixed(1)}px ${(g.y0-R.y).toFixed(1)}px`}
    requestAnimationFrame(loop)};
  requestAnimationFrame(loop);
  return {stick:e=>{glue.push({e,x0:R.x,y0:R.y});return e},stop(){on=false}}}

// ---- Stage choreography. Every item is a different original image, not a
// scaled duplicate. Size/position interpolate continuously between keyframes.
// Effects are independent of body sprites; opacity is eased only at birth/death.
const amEase=q=>q*q*(3-2*q);
const amFrame=(n,ms,from=1,to=from,at)=>({n,ms,from,to,at});
async function amFlow(C,frames,o={}){
  if(!frames.length||frames.some(f=>!AMF[f.n]))throw new Error('Amanzo VFX sequence incomplete: '+frames.map(f=>f.n));
  const imgs=frames.map(({n})=>{const i=new Image();i.src=AMF[n].src;i.draggable=false;i.dataset.amfx=n;
    i.style.cssText='position:absolute;max-width:none;pointer-events:none;transform-origin:0 0;';return i;});
  await Promise.all(imgs.map(i=>i.decode()));
  if(!C.live())return;
  const el=C.add(document.createElement('div'));el.dataset.amFlow='1';
  el.style.cssText=`position:absolute;left:0;top:0;z-index:${o.z??11};pointer-events:none;transform-origin:0 0;`;
  const d=o.flip??1,total=frames.reduce((a,f)=>a+f.ms,0),ref=AMF[frames[o.ref??frames.length-1].n];
  const maxW=o.maxW??C.SW*.94,maxH=o.maxH??C.SH*.94;
  let ix=-1,start=0,elapsed=0,last=performance.now(),done=false;
  return new Promise((resolve,reject)=>{
    function end(err){if(done)return;done=true;el.remove();if(err)reject(err);else resolve()}
    function tick(now){
      if(!C.live()||!el.isConnected)return end();
      try{
        const dt=Math.min(50,Math.max(0,now-last));last=now;
        if(now>=HSV.until)elapsed+=dt;
        const t=Math.min(total-.01,elapsed);
        let k=0,begin=0;
        while(k<frames.length-1&&t>=begin+frames[k].ms){begin+=frames[k].ms;k++}
        const f=frames[k],m=AMF[f.n],p=amEase(Math.max(0,Math.min(1,(t-begin)/f.ms))),global=t/total;
        const scale=f.from+(f.to-f.from)*p;
        // All frames keep natural aspect ratio; size calibration follows chosen
        // reference dimension, not the cropped bounds of the individual image.
        let unit=o.unit?o.unit(m,f,scale,global,k):(o.height?o.height/m.h:o.width?o.width/m.w:1)*scale;
        if(o.fit)unit=Math.min(unit,maxW/m.w,maxH/m.h);
        const rawX=o.rooted?(m.gx??m.w/2):(o.anchor?m.w*o.anchor[0]:o.ground?m.w/2:m.cx);
        const rawY=o.rooted?(m.gy??m.h*.94):(o.anchor?m.h*o.anchor[1]:o.ground?m.h*.94:m.cy);
        if(o.rooted&&o.fit){const xy=o.pos(global,k,p),left=d>0?rawX:m.w-rawX,right=m.w-left;
          unit=Math.min(unit,(xy.x-5)/Math.max(1,left),(C.SW-xy.x-5)/Math.max(1,right),(xy.y-5)/Math.max(1,rawY),(C.SH-xy.y-5)/Math.max(1,m.h-rawY));}

        const w=m.w*unit,h=m.h*unit,cx=rawX*unit,cy=rawY*unit;
        const xy=o.pos?o.pos(global,k,p):{x:o.x,y:o.y};let x=xy.x,y=xy.y;
        const ax=d>0?cx:w-cx;
        if(o.fit){x=Math.min(C.SW-5-(w-ax),Math.max(ax+5,x));y=Math.min(C.SH-5-(h-cy),Math.max(cy+5,y))}
        if(k!==ix){
          const old=el.lastElementChild;ix=k;start=begin;
          if(o.blend&&old&&old!==imgs[k]){
            const next=imgs[k];el.appendChild(next);
            old.animate([{opacity:1},{opacity:0}],{duration:o.blend,fill:'forwards'}).finished.then(()=>old.remove(),()=>old.remove());
            next.animate([{opacity:0},{opacity:1}],{duration:o.blend,fill:'forwards'});
          }else el.replaceChildren(imgs[k]);
          if(f.at)f.at({x,y,w,h,ax,cy,d,unit,k});
        }
        const i=imgs[k];
        i.style.width=w.toFixed(2)+'px';i.style.height=h.toFixed(2)+'px';i.style.left=(-ax).toFixed(2)+'px';i.style.top=(-cy).toFixed(2)+'px';
        i.style.scale=`${d} 1`;i.style.transformOrigin=`50% ${cy}px`;
        el.style.translate=`${x.toFixed(2)}px ${y.toFixed(2)}px`;
        const a=Math.min(1,t/(o.fadeIn??90),(total-t)/(o.fadeOut??140));el.style.opacity=String(amEase(Math.max(0,a)));
        if(elapsed>=total)return end();requestAnimationFrame(tick);
      }catch(e){end(e)}
    }
    requestAnimationFrame(tick);
  });
}
async function amPoses(C,keys){
  for(const key of keys){
    const [n,ms=100,opts={}]=typeof key==='string'?[key]:key;
    if(!AMP[n])throw Error('Missing Amanzo pose '+n);
    if(opts.move!==undefined)C.me.move(C.X+opts.move*C.d*C.IH,C.footY,ms);
    if(opts.lean!==undefined)C.me.lean(opts.lean,ms);
    if(opts.squash)C.me.squash(opts.squash);
    await C.me.show(n);if(opts.at)opts.at();await C.P(ms);
  }
}
const amGround=(C,rig)=>()=>({x:C.pt.x+rig.R.x,y:C.gT});
const amTarget=(C,rig)=>()=>{const q=pos(C.T);return{x:q.x,y:q.y}};
async function amBegin(C,title){
  shout(C.A.id==='c0'?0:1,title,1);
  await C.me.show('idle');hid(C.A,1);
}
async function amFinish(C){
  if(C.live()){C.me.move(C.X,C.footY,180);C.me.lean(0,140);C.me.glow(0,180);await C.me.show('idle');await C.P(185)}
}
// Quiet hits for plant choreography: no generic BỐP, target burst, full-screen
// flash, forced target displacement or camera zoom. Preserve authoritative HP.
function amDamage(C,t,r,weights,o={}){
  const parts=amShares(r.dmg,weights);let idx=0;
  function apply(n,fin,big){
    if(!C.live())return;
    C.sfx(big?'boom':'hit');
    if(!o.clean){impact(t,r,F(C.A.id==='c0'?0:1).c2,'-'+n,fin?1:0);if(big)shakeStage();return}
    if(fin){
      setHp(t,r.hp[t],room.cfg.hp);
      if(o.number!==false){const q=pos(C.T);pop('-'+r.dmg,q.x+18,q.y-15,35,'#ffe36b')}
      if(r.fatal)showKO();
    }
  }
  return {
    hit(big=false){if(idx>=parts.length||!C.live())return;const n=parts[idx++];apply(n,idx===parts.length,big)},
    finish(){if(idx<parts.length&&C.live()){const n=parts.slice(idx).reduce((v,x)=>v+x,0);idx=parts.length;apply(n,true,false)}},
    get done(){return idx>=parts.length}
  };
}
function amClean(C,rig){if(rig)rig.stop();C.me.kill();C.done()}
// Normal 1: eight unique poses. Six distinct FX frames with forward travel and
// impact only when the leaf reaches the opponent. No X/leaf after-image body.
let AMN=0;
async function amHit1(a,t,r){
  const C=amCtx(a,t),{me,d,IH,HT,pt,P}=C,dam=amDamage(C,t,r,[]);
  try{
    await amBegin(C,'LÁ PHONG NHẬN!');
    await amPoses(C,[['h1_01',100],['h1_02',85],['h1_03',165,{lean:-3}],['h1_04',70,{lean:2,move:.045}]]);
    C.sfx('whoosh');await me.show('h1_05');
    const h=C.hand(.48,.59),tx=pt.x-d*HT*.04,ty=pt.y;
    const travel=amFlow(C,[amFrame('leaf1',95,.42,.68),amFrame('leaf2',110,.68,.88),amFrame('leaf3',120,.88,1.02)],{
      width:HT*.94,ref:1,flip:d,fadeIn:65,fadeOut:35,
      pos:p=>({x:h.x+(tx-h.x)*amEase(p),y:h.y+(ty-h.y)*p-Math.sin(p*Math.PI)*IH*.07})
    });
    await amPoses(C,[['h1_06',200,{lean:0,move:.035}]]);await travel;dam.hit();
    const dissipate=amFlow(C,[amFrame('sl5',100,.68,1),amFrame('sl3',125,.95,1.09),amFrame('sl6',170,1,1.15)],{width:HT*1.05,ref:1,x:tx,y:ty,flip:d,fadeIn:35,fadeOut:140});
    await amPoses(C,[['h1_07',135],['h1_08',170,{move:0}]]);await dissipate;await amFinish(C);
  }catch(e){if(e!==EVAB){console.error('Amanzo Lá Phong Nhận',e);dam.finish()}}finally{amClean(C)}
}
// New normal 2: throw one seed; it lands and grows from the same anchor.
// The tree stays while its drawn vine lashes the opponent. No ground slab.
async function amHit2(a,t,r){
  const C=amCtx(a,t),{me,d,IH,HT,pt,gT,P}=C,dam=amDamage(C,t,r,[],{clean:true});
  const bx=Math.max(HT*.5,Math.min(C.SW-HT*.5,pt.x-d*HT*.85)),base=()=>({x:bx,y:gT});let whip=Promise.resolve();
  try{
    await amBegin(C,'HẠT MẦM MỘC KÍCH!');
    await amPoses(C,[['h2_01',100],['h2_08',135],['h2_03',110,{lean:3}]]);
    await me.show('h2_06');C.sfx('whoosh');
    const hand=C.hand(.48,.65);
    await amFlow(C,[amFrame('seedThrow',360,.88,1)],{
      width:HT*.16,fadeIn:30,fadeOut:12,flip:d,
      pos:p=>({x:hand.x+(bx-hand.x)*p,y:hand.y+(gT-HT*.08-hand.y)*p-Math.sin(Math.PI*p)*IH*.15})
    });
    const f=amFrame;
    const growth=amFlow(C,[
      f('seedCrack',120,.17,.23),f('seedSprout',145,.23,.38),
      f('treeYoung',150,.38,.53),f('treeGrow',175,.53,.83),
      f('treeFull',665,.83,1,()=>{
        C.sfx('whoosh');
        whip=amFlow(C,[f('vineWhip1',115,.52,.68),f('vineWhip2',120,.68,.91),
          f('vineWhip3',175,.91,1,()=>dam.hit()),f('vineWhip2',125,1,.72),
          f('vineWhip1',100,.72,.42)],{
          width:HT*1.5,pos:base,rooted:true,flip:d,z:12,blend:45,fadeIn:55,fadeOut:105
        }).catch(e=>{if(e!==EVAB)console.error(e)});
      })
    ],{height:HT*2.1,pos:base,rooted:true,fit:true,flip:d,z:10,blend:48,fadeIn:40,fadeOut:205});
    await amPoses(C,[['h2_07',350,{lean:0}],['h2_06',300],['h2_08',255,{move:0}]]);
    await growth;await whip;dam.finish();await amFinish(C);
  }catch(e){if(e!==EVAB){console.error('Amanzo Hạt Mầm Mộc Kích',e);dam.finish()}}
  finally{amClean(C)}
}
function amPlay(a,t,r,kind){
  if(kind==='fin')return amFin(a,t,r);
  if(kind==='combo')return amCombo(a,t,r);
  return (AMN++%2?amHit2:amHit1)(a,t,r);
}
// Dedicated combo frames; no borrowing from the normal or finisher.
const AMCOMBO_POSES=[
  'c01','c20','c21','c02','co1','co2','c03','c04',
  'c05','c06','cp1','cp2','cp3','c10',
  'c11','c12','c15','c07',
  'c22','ct1','c23','ct2','ct3','c08','c09','c19',
  'c14','c13','cr1','cr2','cr3','c24'
];
async function amCombo(a,t,r){
  const C=amCtx(a,t),{me,d,IH,HT,SW,SH,pt,gT,P}=C,dam=amDamage(C,t,r,[.12,.17,.22,.19],{clean:true});
  const f=amFrame;
  const bx=pt.x;   // địch đứng đúng tâm rễ, sen và vụ nổ
  // Root wall / lotus pictures: anchor on the bottom of the thick root mass
  // (measured), not on the thin dangling tips, and sink it a little so the
  // roots grow out of the floor instead of starting at the enemy's body.
  for(const [n,gy] of [['wallStart',380],['wallPeak',521],['rootLotusBudNew',631],['rootLotusBloomNew',630]])
    if(AMF[n])AMF[n].gy=gy;
  const ground=()=>({x:bx,y:gT+HT*.05}),targetGround=()=>({x:pt.x,y:gT});
  const width=Math.max(HT*1.6,Math.min(SW*.80,HT*5.1,2*(Math.min(bx,SW-bx)-8)));
  const oldBurstWidth=Math.min(SW*.87,SH*1.32)*1.04;
  try{
    await amBegin(C,'RỪNG THIÊNG TRÓI BUỘC!');
    C.dim(.32,500);me.glow(.22,430);C.sfx('charge');
    await amPoses(C,[['c01',112],['c20',115],['c21',112],['c02',105],
      ['co1',125],['co2',105,{lean:2}],['c03',95],['c04',120,{lean:0}]]);
    // Root coils emerge directly at the feet; the opponent is not lifted.
    const bind=amFlow(C,[f('bindRoot1',165,.78,1),f('bindRoot2',200,1,1),
      f('bindRoot3',1075,1,1,()=>dam.hit())],{
      unit:(m,fr,s)=>HT*1.10/AMF.bindRoot3.h*s,pos:targetGround,
      rooted:true,z:11,blend:55,fadeIn:100,fadeOut:210
    });
    await amPoses(C,[['c05',120],['c06',140],['cp1',135],['cp2',135,{lean:-2}]]);
    // One continuous rooted group. The same woody base reaches its peak, then
    // the ORIGINAL lotus design grows out of that base; no disconnected storm.
    const grove=amFlow(C,[
      f('wallStart',220,.48,.69),
      f('wallPeak',340,.69,.94,()=>dam.hit()),
      f('rootLotusBudNew',390,.94,.98,()=>dam.hit()),
      f('rootLotusBloomNew',545,.98,1.05,()=>dam.hit()),
      f('rootLotusBloomNew',245,1.05,1.05)
    ],{width,pos:ground,rooted:true,flip:d,z:10,blend:76,fadeIn:100,fadeOut:240});
    await amPoses(C,[['cp3',145],['c10',140,{lean:0}],['c11',115],['c12',120],['c15',115],
      ['c07',135],['c22',110],['ct1',120],['c23',100],['ct2',120],['ct3',130]]);
    await bind;
    // The burst originates at the opened lotus. Both dimensions and fit
    // bounds are 70% of their former size (a 30% linear reduction).
    const flowerY=pos(C.T).y;   // tâm vụ nổ = tâm người địch
    const burst=amFlow(C,[f('comboBurstStart',220,.14,.6),
      f('cb3',300,.6,1,()=>dam.hit(true)),f('comboBurstEnd',380,1,1.13)],{
      width:oldBurstWidth*.70,maxW:SW*.94*.70,maxH:SH*.90*.70,
      x:bx,y:flowerY,fit:true,z:13,blend:45,fadeIn:120,fadeOut:245
    });
    await amPoses(C,[['c08',110,{squash:.025,lean:2}],['c09',120],['c19',130,{lean:0}],
      ['c14',125],['c13',140],['cr1',135],['cr2',145],['cr3',160],['c24',170]]);
    await Promise.all([grove,burst]);dam.finish();C.dim(0,300);await amFinish(C);
  }catch(e){if(e!==EVAB){console.error('Amanzo Rừng Thiêng Trói Buộc',e);dam.finish()}}
  finally{amClean(C)}
}
