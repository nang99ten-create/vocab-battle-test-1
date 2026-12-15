/* =====================================================================
 *  LUX SLIGHT – pháp sư ánh sáng đánh xa (không bao giờ lao tới đối thủ)
 *  - Khung hình cắt từ các bảng sprite, đổi tư thế bằng hoà chồng (crossfade) khớp theo bàn chân,
 *    nhân vật thở nhẹ, nén/giãn theo chuyển động, có ảnh tàn khi vung trượng.
 *  - Mọi tia sáng / cầu sáng / vụ nổ đều căn theo đầu trượng và vị trí thật của đối thủ.
 *  Dữ liệu khung hình (kích thước, điểm đặt chân, đầu trượng) nằm ở LX bên dưới.
 * ===================================================================== */
const LX={"frames":{"a1":{"src":"/sprites/lux/a1.webp?v=f96bbdc2","w":392,"h":750,"ax":186.79829198861324,"gy":732,"k":1.2791},"a2":{"src":"/sprites/lux/a2.webp?v=292c2e5d","w":494,"h":696,"ax":235.70821905688754,"gy":678,"k":1.2791},"a3":{"src":"/sprites/lux/a3.webp?v=fa59fc07","w":534,"h":746,"ax":341.1556631455399,"gy":728,"k":1.2791},"a4":{"src":"/sprites/lux/a4.webp?v=c3eadfde","w":780,"h":646,"ax":293.7725103894105,"gy":628,"k":1.2791},"a5":{"src":"/sprites/lux/a5.webp?v=466a0a34","w":768,"h":652,"ax":296.45977365463085,"gy":634,"k":1.2791},"c1":{"src":"/sprites/lux/c1.webp?v=f0b98df0","w":688,"h":638,"ax":288.05259479294074,"gy":622,"k":1.2186},"c2":{"src":"/sprites/lux/c2.webp?v=1a32f2b4","w":724,"h":570,"ax":319.1299474605955,"gy":554,"k":1.2186},"c3":{"src":"/sprites/lux/c3.webp?v=701cc2d2","w":698,"h":608,"ax":276.4554134973297,"gy":592,"k":1.2186},"c4":{"src":"/sprites/lux/c4.webp?v=4ad0ede6","w":694,"h":642,"ax":280.07829637338887,"gy":626,"k":1.2186},"c5":{"src":"/sprites/lux/c5.webp?v=4049131c","w":726,"h":766,"ax":303.75895251616976,"gy":750,"k":1.2186},"c6":{"src":"/sprites/lux/c6.webp?v=ad90ef5d","w":676,"h":740,"ax":285.85574870387313,"gy":724,"k":1.2186},"f1":{"src":"/sprites/lux/f1.webp?v=beaa68f6","w":436,"h":792,"ax":208.86865891901863,"gy":776,"k":1.2459},"f2":{"src":"/sprites/lux/f2.webp?v=9cb43088","w":508,"h":762,"ax":234.28714220808723,"gy":746,"k":1.2459},"f3":{"src":"/sprites/lux/f3.webp?v=777e8759","w":522,"h":766,"ax":249.35872952055482,"gy":750,"k":1.2459},"f4":{"src":"/sprites/lux/f4.webp?v=2cb154aa","w":524,"h":780,"ax":248.98744769874477,"gy":762,"k":1.2459},"f5":{"src":"/sprites/lux/f5.webp?v=5efc5c1e","w":520,"h":788,"ax":250.9137449301487,"gy":768,"k":1.2459},"f6":{"src":"/sprites/lux/f6.webp?v=7e2fcf79","w":534,"h":798,"ax":263.0688246134124,"gy":778,"k":1.2459}},"idle":{"src":"/sprites/lux/idle1.webp?v=45333857","w":532,"h":980,"ax":252.5399380454616,"gy":960,"thumb":"/sprites/lux/nho_lux1.webp?v=bd8b301d","f2":{"src":"/sprites/lux/idle2.webp?v=974bc58f","w":866,"h":1095,"ax":406.5399380454616,"gy":999},"f2_hover":68,"thumb2":"/sprites/lux/nho_lux2.webp?v=7ac0cd20","card":{"src":"/sprites/lux/the.webp?v=aa2b86b0","w":576,"h":768}},"fx":{"beam_tail":{"src":"/sprites/lux/beam_tail.webp?v=39cf69ce","w":238,"h":433},"beam_mid":{"src":"/sprites/lux/beam_mid.webp?v=38585f32","w":715,"h":433},"beam_head":{"src":"/sprites/lux/beam_head.webp?v=751c978d","w":239,"h":433},"beam_full":{"src":"/sprites/lux/beam_full.webp?v=6197b54e","w":1192,"h":433},"beam_cy":204.5,"burst":{"src":"/sprites/lux/burst.webp?v=2da85416","w":288,"h":345},"burst_c":[91.16156787762907,174.21223709369025],"o1":{"src":"/sprites/lux/o1.webp?v=cb00d214","w":401,"h":405},"o2":{"src":"/sprites/lux/o2.webp?v=58f732cb","w":404,"h":405},"o3":{"src":"/sprites/lux/o3.webp?v=8a39be90","w":404,"h":405},"o4":{"src":"/sprites/lux/o4.webp?v=c86532be","w":401,"h":402},"o5":{"src":"/sprites/lux/o5.webp?v=2d1db4e3","w":404,"h":402},"o6":{"src":"/sprites/lux/o6.webp?v=ac8c0c14","w":404,"h":402},"orb_cells":[{"k":1,"w":401,"h":405,"cen":[[281.5,270.5],[111.0,270.125],[196.5,132.5]]},{"k":2,"w":404,"h":405,"cen":[[115.25242718446601,269.9514563106796],[284.3520408163265,270.4030612244898],[199.4973821989529,132.2565445026178]]},{"k":3,"w":404,"h":405,"cen":[]},{"k":4,"w":401,"h":402,"cen":[[283.55056179775283,270.02247191011236],[111.3157894736842,270.5394736842105]]},{"k":5,"w":404,"h":402,"cen":[[288.2352941176471,270.67973856209153],[112.34444444444445,270.3022222222222],[199.97974683544305,129.57974683544305]]},{"k":6,"w":404,"h":402,"cen":[[287.8675847457627,272.1228813559322],[199.96930342384888,129.24557260920898],[111.62742718446601,271.06067961165047]]}],"orb0":{"src":"/sprites/lux/orb0.webp?v=06e07343","w":208,"h":208},"orb1":{"src":"/sprites/lux/orb1.webp?v=7ff37934","w":208,"h":208},"orb2":{"src":"/sprites/lux/orb2.webp?v=a7387220","w":208,"h":208},"orb_cen":[[199.96930342384888,129.24557260920898],[111.62742718446601,271.06067961165047],[287.8675847457627,272.1228813559322]],"orb_R":104,"gb1":{"src":"/sprites/lux/gb1.webp?v=c2c5f09b","w":403,"h":575},"gb2":{"src":"/sprites/lux/gb2.webp?v=42cc00f2","w":403,"h":575},"gb3":{"src":"/sprites/lux/gb3.webp?v=3287661b","w":403,"h":575},"gb4":{"src":"/sprites/lux/gb4.webp?v=8b7bcaa0","w":403,"h":575},"gb5":{"src":"/sprites/lux/gb5.webp?v=7b1a44d0","w":403,"h":575},"gb6":{"src":"/sprites/lux/gb6.webp?v=645d8270","w":403,"h":575},"gb_canvas":[403,575]},"tips":{"a1":[330.2981519507187,122.5741273100616],"a2":[429.3342730567862,123.80628272251309],"a3":[348.4591570309586,95.7254755688176],"a4":[642.4931116389548,157.55463182897861],"a5":[637.4123197903015,158.44954128440367],"c1":[559.4251306521245,165.60145421495116],"c2":[585.5840748345881,148.71663244353184],"c3":[562.5986423419602,140.9823928722953],"c4":[572.2190652666255,102.34115709285567],"c5":[572.2190652666255,102.34115709285567],"c6":[565.6815693430657,107.86975364963503],"f1":[350.7523540489642,92.75047080979284],"f2":[415.0685439051501,124.63801407928862],"f3":[430.5691056910569,91.15989159891599],"f4":[444.3304518664047,115.20314341846759],"f5":[391.76023213194867,102.51679902260233],"f6":[372.91018591254254,78.75229117570045]}};
const LXF=LX.frames,LXFX=LX.fx,LXI=LX.idle,LXT=LX.tips;

// ---------- đăng ký nhân vật ----------
(()=>{
  const all=[...Object.values(LXF).map(f=>f.src),LXI.src,LXI.f2.src,LXI.thumb,LXI.thumb2,LXI.card.src,
    ...Object.values(LXFX).filter(v=>v&&v.src).map(v=>v.src)];
  const so=CHS.length,T1=372,T2=Math.round(T1*LXI.f2.h/LXI.h);
  SPR.lux1=LXI.src;SPR.lux2=LXI.f2.src;NHO.lux1=LXI.thumb;NHO.lux2=LXI.thumb2;
  HOMEAX.lux1=LXI.ax/LXI.w;HOMEAX.lux2=LXI.f2.ax/LXI.f2.w;
  CARDBB.lux1=[0,1];CARDBB.lux2=[0,1];
  CHS.push({n:'Lux Slight',F:[
    {img:'lux1',lux:1,w:Math.round(T1*LXI.w/LXI.h),t:'Lux Slight',u:'orb',c1:'#fff2b8',c2:'#ffb52e',sk:['Quang Tiễn Xạ!'],ult:'TINH CẦU LIÊN HOÀN!'},
    {img:'lux2',lux:2,w:Math.round(T2*LXI.f2.w/LXI.f2.h),t:'Lux Slight – Thánh Quang',u:'orb',c1:'#ffffff',c2:'#ffd65a',sk:['Thánh Quang Tiễn!'],ult:'TINH CẦU THẦN THÁNH!'}]});
  NHOM_NV[so]='lux';NHOM.lux=all;
  CARDS[so]={src:LXI.card.src,c1:'#ffe9a0',c2:'#ffb52e',zap:'#fff8d8',title:'Thiên Quang Giáng Thế!',r:.75};ganAnhThe(CARDS[so]);
  const c=CHS[so];
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${NHO.lux1}" alt="" draggable="false" style="--w:${c.F[0].w}"><span>›</span><img class="p2" loading="lazy" src="${NHO.lux2}" alt="" draggable="false" style="--w:${c.F[1].w}"></div><b>${c.n}</b><small>${c.F[0].t} → ${c.F[1].t}</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
})();

// ---------- diễn viên: một nhân vật duy nhất, đổi tư thế bằng hoà chồng ----------
function lxActor(o){
  const {x,y,kid,two,d,ground}=o;
  const b=document.createElement('div');
  b.style.cssText='position:absolute;left:0;top:0;z-index:8;pointer-events:none;transform-origin:0 0';
  const sh=document.createElement('i');
  sh.style.cssText=`position:absolute;left:${-kid*160}px;top:${-kid*22}px;z-index:6;pointer-events:none;width:${kid*320}px;height:${kid*44}px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.45),transparent 70%);transform-origin:50% 50%`;
  $('#fx').appendChild(sh);$('#fx').appendChild(b);
  let px=x,py=y,lift=0,tw=null,lw=null,cur=null,alive=true,swapT=-1e9,tilt=0,seq=0,shown=0;const born=performance.now();
  const filt=two?'drop-shadow(0 0 8px rgba(255,240,170,.9)) brightness(1.06)':'';
  const step=()=>{
    if(!alive)return;const now=performance.now();
    if(now<HSV.until){const dtf=now-(step.l||now);step.l=now;if(tw)tw.t0+=dtf;if(lw)lw.t0+=dtf;requestAnimationFrame(step);return}step.l=now;
    if(tw){const p=Math.min(1,(now-tw.t0)/tw.ms);px=tw.x0+(tw.x1-tw.x0)*tw.f(p);py=tw.y0+(tw.y1-tw.y0)*tw.f(p);if(p>=1)tw=null}
    if(lw){const p=Math.min(1,(now-lw.t0)/lw.ms);lift=lw.a+(lw.b-lw.a)*lw.f(p);if(p>=1)lw=null}
    const air=Math.min(1,lift/(kid*70)),bob=Math.sin((now-born)/290)*kid*6*air,
      br=Math.sin((now-born)/210)*.008,q=Math.min(1,Math.max(0,1-(now-swapT)/170));
    b.style.translate=`${px}px ${py-lift-bob}px`;
    b.style.transform=`scale(${1+q*q*.035-br*.5},${1-q*q*.028+br})`;
    b.style.rotate=`${tilt*d}deg`;
    sh.style.translate=`${px}px ${ground}px`;sh.style.scale=`${1-.4*Math.min(1,lift/(kid*260))}`;sh.style.opacity=`${1-.45*Math.min(1,lift/(kid*260))}`;
    requestAnimationFrame(step)};
  requestAnimationFrame(step);
  const A={
    get x(){return px},get y(){return py},get lift(){return lift},get cur(){return cur},
    async show(name,ms=90){
      ms=Math.min(ms,85);const f=LXF[name],k=kid*f.k,i=new Image(),n=++seq;i.src=f.src;i.draggable=false;
      i.style.cssText=`position:absolute;max-width:none;width:${f.w*k}px;height:${f.h*k}px;left:${-(d>0?f.ax:f.w-f.ax)*k}px;top:${-f.gy*k}px;scale:${d} 1;opacity:0;${filt?'filter:'+filt:''}`;
      b.appendChild(i);try{await i.decode()}catch(e){}
      if(!alive||n<shown){i.remove();return}
      shown=n;const old=cur;cur=i;swapT=performance.now();i.dataset.pose=name;
      if(!old||ms<=1){i.style.opacity=1;if(old)old.remove();return i}
      i.style.zIndex=2;old.style.zIndex=1;
      i.animate([{opacity:0},{opacity:1}],{duration:ms,easing:'ease-out',fill:'forwards'}).finished.then(()=>{i.style.opacity=1;old.remove()},()=>old.remove());
      return i},
    move(nx,ny,ms,ease){tw={x0:px,y0:py,x1:nx,y1:ny,t0:performance.now(),ms:Math.max(1,ms),f:easeFn(ease||'cubic-bezier(.45,0,.2,1)')}},
    rise(h,ms,ease){lw={a:lift,b:h,t0:performance.now(),ms:Math.max(1,ms),f:easeFn(ease||'cubic-bezier(.4,0,.2,1)')}},
    tilt(v){tilt=v},
    // ảnh tàn: để lại bóng mờ của tư thế hiện tại
    ghost(op=.4,ms=300,col='#ffe9a0'){if(!cur||!b.isConnected)return;const g=document.createElement('div');
      g.style.cssText=`position:absolute;left:0;top:0;z-index:7;pointer-events:none;translate:${b.style.translate};opacity:${op}`;
      const c=cur.cloneNode(false);c.style.opacity=1;c.style.filter=`brightness(1.35) saturate(.7) drop-shadow(0 0 8px ${col})`;g.appendChild(c);$('#fx').appendChild(g);
      g.animate([{opacity:op},{opacity:0}],{duration:ms,easing:'ease-out'}).finished.then(()=>g.remove(),()=>g.remove())},
    end(ms=240){alive=false;for(const e of [b,sh])e.animate([{opacity:+getComputedStyle(e).opacity||1},{opacity:0}],{duration:ms,fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove())},
    kill(){alive=false;b.remove();sh.remove()}};
  return MID.wrapShow(A,n=>{const f=LXF[n];return f&&{s:f.src,w:f.w,h:f.h,ax:f.ax,gy:f.gy,k:f.k}},
    (n,d)=>{LXF[n]={src:d.s,w:d.w,h:d.h,ax:d.ax,gy:d.gy,k:d.k}})}

// ---------- khung cảnh ----------
async function lxRun(a,t,r,fn){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,two=lvs[a]>1,c=F(a),
    IH=ih(A),HT=ih(T),fo=two?LXI.f2:LXI,kid=IH/fo.h,footY=gnd(A)-(fo.h-fo.gy)*kid,X=homeX(A,a),
    pt=pos(T),gT=gnd(T),SH=$('#stage').clientHeight,SW=$('#stage').clientWidth,fm=two?1.18:1,made=[];
  const P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  const add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  const me=lxActor({x:X,y:footY,kid,two,d,ground:footY});
  // vị trí đầu trượng của một tư thế (toạ độ sân)
  const tip=(n,x=me.x,y=me.y-me.lift)=>{const f=LXF[n],k=kid*f.k,p=LXT[n];return{x:x+d*(p[0]-f.ax)*k,y:y-(f.gy-p[1])*k}};
  const img=(key,cx,cy,s,o={})=>{const f=LXFX[key],e=new Image();e.src=f.src;e.draggable=false;const ax=o.ax??f.w/2,ay=o.ay??f.h/2;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||10};width:${f.w*s}px;height:${f.h*s}px;left:${cx-ax*s}px;top:${cy-ay*s}px;transform-origin:${ax*s}px ${ay*s}px;opacity:${o.op??0}`;
    return add(e)};
  const fade=(e,ms,from=1,to=0,o={})=>e.animate([{opacity:from},{opacity:to}],{duration:ms,easing:o.ease||'ease-out',fill:'forwards'}).finished.then(()=>{if(!o.keep)e.remove()},()=>e.remove());
  // quầng sáng tròn (cộng sáng) – dùng cho tụ lực / nổ
  const glow=(x,y,rad,ms=420,o={})=>{const e=add(document.createElement('i'));
    e.style.cssText=`position:absolute;left:${x-rad}px;top:${y-rad}px;width:${2*rad}px;height:${2*rad}px;border-radius:50%;pointer-events:none;z-index:${o.z||9};background:radial-gradient(circle,#fff 0%,${o.c1||'#fff4bd'} 20%,${o.c2||'rgba(255,196,70,.55)'} 46%,rgba(255,170,40,0) 72%);opacity:0`;
    return e.animate([{opacity:0,transform:`scale(${o.s0??.2})`},{opacity:o.peak??1,transform:`scale(${o.s1??1})`,offset:o.at??.35},{opacity:0,transform:`scale(${o.s2??1.35})`}],{duration:ms,easing:'ease-out'}).finished.then(()=>e.remove(),()=>e.remove())};
  // tia sáng ngang (ảnh 2) kéo dài từ (x0,y0) tới (x1,y1); đầu tia chạy tới mục tiêu rồi mới trả lại
  const beam=(x0,y0,x1,y1,o={})=>{
    const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)*180/Math.PI,
      full=LXFX.beam_full,tl=LXFX.beam_tail,hd=LXFX.beam_head,md=LXFX.beam_mid,oxs=full.w*.092,cy=LXFX.beam_cy;
    let s=(o.thick||IH*.30)/full.h;
    s=Math.min(s,(L*.9+oxs*s)/ (tl.w+hd.w));            // gần quá thì thu nhỏ để không méo
    const Ltot=L+oxs*s,tw_=tl.w*s,hw_=hd.w*s,mw=Math.max(4,Ltot-tw_-hw_);
    const e=add(document.createElement('div'));
    e.style.cssText=`position:absolute;left:${x0-oxs*s}px;top:${y0-cy*s}px;width:${Ltot}px;height:${full.h*s}px;z-index:${o.z||10};pointer-events:none;display:flex;transform-origin:${oxs*s}px ${cy*s}px;rotate:${ang}deg;filter:${o.filter||(two?'brightness(1.18) saturate(.85)':'brightness(1.08)')};clip-path:inset(0 100% 0 0)`;
    for(const [f,w] of [[tl,tw_],[md,mw],[hd,hw_]]){const i=new Image();i.src=f.src;i.draggable=false;i.style.cssText=`flex:none;width:${w}px;height:100%;max-width:none;display:block`;e.appendChild(i)}
    const grow=o.grow||Math.max(150,Math.min(300,L*.34));
    const arrive=e.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:grow,easing:'cubic-bezier(.3,.1,.5,1)',fill:'forwards'}).finished;
    const out=async()=>{await e.animate([{opacity:1,scale:'1 1'},{opacity:.85,scale:'1 .8',offset:.4},{opacity:0,scale:'1 .12'}],{duration:o.out||320,easing:'ease-in',fill:'forwards'}).finished.catch(()=>{});e.remove()};
    // nhấp nháy khi giữ tia
    e.animate([{filter:`brightness(1)`},{filter:`brightness(1.35)`},{filter:`brightness(1)`}],{duration:110,iterations:Infinity,composite:'add'});
    return{el:e,arrive,out,ang,L}};
  // vụ nổ tại mục tiêu (ảnh 4): lật về phía người bắn
  const boom=(x,y,ang,s=1,o={})=>{
    const bf=LXFX.burst,bc=LXFX.burst_c,e=img('burst',x,y,IH/bf.h*.85*s,{ax:bc[0],ay:bc[1],z:11});
    e.style.rotate=`${ang+180}deg`;
    e.animate([{opacity:0,scale:.25},{opacity:1,scale:1.05,offset:.3},{opacity:.9,scale:1.25,offset:.6},{opacity:0,scale:1.55}],{duration:o.ms||460,easing:'ease-out',fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove());
    glow(x,y,IH*.34*s,o.ms||460,{z:10,s0:.15,s1:1,s2:1.5});
    ring(x,y,'#fff3b0');ring(x,y,'#ffb52e');burst(x,y,'#ffd65a');burst(x,y,'#fff6cf');zap(x,y,6,IH*.3,'#fff3b0',3);puff(x,gT-4,4,30)};
  // hạt sáng bay lên quanh một điểm
  const spark=(x,y,n=8,spread=80,up=90,ms=900)=>{for(let i=0;i<n;i++){const e=add(document.createElement('i')),sz=3+Math.random()*5,
      ox=(Math.random()-.5)*spread*2,oy=(Math.random()-.5)*spread;
      e.style.cssText=`position:absolute;left:${x+ox}px;top:${y+oy}px;width:${sz}px;height:${sz}px;border-radius:50%;background:#fff8d0;box-shadow:0 0 ${sz*2}px ${sz}px rgba(255,214,90,.85);z-index:11;pointer-events:none`;
      e.animate([{opacity:0,transform:'translateY(0) scale(.4)'},{opacity:1,transform:`translateY(${-up*.4}px) scale(1)`,offset:.3},{opacity:0,transform:`translateY(${-up}px) scale(.3)`}],{duration:ms*(.7+Math.random()*.6),delay:Math.random()*ms*.4,easing:'ease-out'}).finished.then(()=>e.remove(),()=>e.remove())}};
  const go=async(n,ms=90,hold=ms)=>{await me.show(n,ms);await P(hold)};
  const S={g,A,T,d,two,c,IH,HT,kid,X,footY,pt,gT,SH,SW,fm,P,add,me,tip,img,fade,glow,beam,boom,spark,go,fo};
  try{
    await me.show('a1',1);hid(A,1);
    await fn(S);
    hid(A,0);await P(40);
  }catch(e){if(e!==EVAB)throw e}
  finally{hid(A,0);me.end(260);made.forEach(e=>e.isConnected&&e.remove());T.style.zIndex='';document.body.classList.remove('ult')}}

// ================= ĐÒN THƯỜNG: vung trượng, bắn tia sáng =================
const lxHit=(a,t,r,c)=>lxRun(a,t,r,async S=>{
  const {me,P,d,IH,HT,pt,X,footY,tip,glow,beam,boom,spark,go,fm,two}=S;
  shout(a,c.sk[0],1);
  await go('a1',1,160);
  // gồng người, lùi nhẹ lấy đà
  me.move(X-d*IH*.03,footY,240);SFX.whoosh();
  await go('a2',130,120);
  await go('a3',110,100);
  // đầu trượng tụ sáng
  const t3=tip('a3');glow(t3.x,t3.y,IH*.16*fm,520,{s0:.3,s1:1,s2:1.2,peak:.95,at:.7});SFX.charge();spark(t3.x,t3.y,6,IH*.1,IH*.12,600);
  await P(260);
  // vung trượng ra trước (thân vẫn đứng yên tại chỗ)
  me.move(X+d*IH*.045,footY,150,'cubic-bezier(.2,.8,.3,1)');
  await go('a4',70,90);SFX.cast();me.ghost(.35,260);
  const t4=tip('a4');glow(t4.x,t4.y,IH*.22*fm,360,{s0:.4,s1:1.1,s2:1.4,at:.25});
  await go('a5',55,60);
  const t5=tip('a5'),tx=pt.x-d*HT*.05,ty=pt.y-HT*.02;
  SFX.fly();const bm=beam(t5.x,t5.y,tx,ty,{thick:IH*.30*fm});
  zap(t5.x,t5.y,4,IH*.2,'#fff3b0',3);
  await bm.arrive;
  // chạm mục tiêu -> nổ
  SFX.boom();boom(tx,ty,bm.ang,fm);impact(t,r,c.c2,'-'+r.dmg,1);
  me.move(X,footY,260);
  await P(300);
  bm.out();
  await P(120);
  // thu trượng về
  await go('a2',150,150);
  await go('a1',180,200);
  me.move(X,footY,200)});

// ================= LIÊN KÍCH: vung trượng 45°, 3 tinh cầu trên đầu địch lần lượt bắn =================
const lxCombo=(a,t,r,c)=>lxRun(a,t,r,async S=>{
  const {me,P,d,IH,HT,pt,gT,X,footY,tip,img,fade,glow,beam,boom,spark,go,fm,two,SH,add}=S,
    pr=evSplit(r.dmg,3),hit=(i)=>impact(t,r,c.c2,'-'+pr[i],i===2?1:0);
  document.body.classList.add('ult');bigText('⚡ LIÊN KÍCH! ⚡','#ffe36b',1200);SFX.cast();
  shout(a,'Tinh Cầu Triệu Hồi!',1);
  // --- vung trượng góc 45° ---
  await go('a1',1,120);
  await go('c1',140,170);me.move(X-d*IH*.025,footY,200);SFX.whoosh();
  await go('c2',100,110);
  await go('c3',80,70);me.ghost(.3,240);
  await go('c4',70,60);me.ghost(.35,260);SFX.slash();
  await go('c5',60,90);me.ghost(.4,300);me.move(X+d*IH*.035,footY,120);flash();
  await go('c6',70,70);
  me.move(X,footY,260);
  // --- điểm sáng bay lên trên đầu kẻ địch ---
  const o=LXFX.orb_cells[5],cen=LXFX.orb_cen,cc=[(cen[0][0]+cen[1][0]+cen[2][0])/3,(cen[0][1]+cen[1][1]+cen[2][1])/3],
    s=HT*.0036*fm,sz=LXFX.orb_R*2;
  const tpos=tip('c6'),oy=Math.max(pt.y-HT*.86,24+(cc[1]-cen[0][1]+LXFX.orb_R)*s),ox=pt.x;
  const mote=add(document.createElement('i'));
  mote.style.cssText=`position:absolute;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;z-index:11;background:radial-gradient(#fff,#ffd65a 45%,rgba(255,180,40,0) 72%);box-shadow:0 0 22px 10px rgba(255,214,90,.7)`;
  SFX.fly();
  await mote.animate([{translate:`${tpos.x}px ${tpos.y}px`,scale:.6},{translate:`${(tpos.x+ox)/2}px ${Math.min(tpos.y,oy)-IH*.25}px`,scale:1.2,offset:.5},{translate:`${ox}px ${oy}px`,scale:.8}],{duration:380,easing:'cubic-bezier(.35,0,.3,1)',fill:'forwards'}).finished;
  mote.remove();
  // --- 3 quả cầu hình thành (ảnh 6) ---
  SFX.charge();
  const cl=[];
  let prev=null;
  for(let k=1;k<=6;k++){
    const e=img('o'+k,ox,oy,s,{ax:cc[0],ay:cc[1],z:10});
    cl.push(e);
    e.animate([{opacity:0},{opacity:1}],{duration:k===1?60:110,fill:'forwards'});
    if(prev)fade(prev,130,1,0);
    prev=e;
    if(k===3)SFX.cast();
    me.move(X,footY,100);
    if(k===5){me.show('c6',1)}
    await P(k===1?110:130);
  }
  // swap cụm cầu -> 3 cầu riêng (cùng vị trí, không nhảy hình)
  const orbs=[0,1,2].map(i=>{const oc=LXFX.orb_cen[i];
    const e=img('orb'+i,ox+(oc[0]-cc[0])*s,oy+(oc[1]-cc[1])*s,s,{z:10,op:1});
    e.animate([{scale:1},{scale:1.05},{scale:1}],{duration:900+i*130,iterations:Infinity,easing:'ease-in-out'});return e});
  if(prev)prev.remove();
  glow(ox,oy+ (cc[1]-cen[0][1])*s*.3,HT*.6,500,{z:9,peak:.55});
  await P(260);
  // --- lần lượt bắn ---
  for(let i=0;i<3;i++){
    const e=orbs[i],oc=cen[i],px_=ox+(oc[0]-cc[0])*s,py_=oy+(oc[1]-cc[1])*s;
    // tụ lực chớp 1 nhịp
    e.getAnimations().forEach(x=>x.cancel());
    await e.animate([{scale:1,filter:'brightness(1)'},{scale:1.28,filter:'brightness(1.5)'}],{duration:150,easing:'ease-out',fill:'forwards'}).finished;
    const tx=pt.x+(i-1)*HT*.05,ty=pt.y-HT*(.12-i*.06);
    SFX.fly();glow(px_,py_,HT*.2,300,{z:11,s0:.3,s1:1.1});
    const bm=beam(px_,py_,tx,ty,{thick:IH*.19*fm,grow:150,out:240,z:10});
    // quả cầu vừa bắn xong thì co lại rồi biến mất
    e.animate([{scale:1.28,opacity:1},{scale:.5,opacity:.7,offset:.55},{scale:.1,opacity:0}],{duration:420,easing:'ease-in',fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove());
    await bm.arrive;
    SFX.boom();boom(tx,ty,bm.ang,.62*fm,{ms:360});hit(i);
    bm.out();
    await P(i<2?250:420);
  }
  // --- thu trượng về ---
  await go('c3',150,110);
  await go('a1',200,220);
  document.body.classList.remove('ult')});

// ================= KẾT LIỄU: bay lên, tia sáng khổng lồ từ trời giáng xuống =================
const lxFin=(a,t,r,c)=>lxRun(a,t,r,async S=>{
  const {me,P,d,IH,HT,pt,gT,X,footY,tip,img,fade,glow,beam,boom,spark,go,fm,two,SH,SW,add,T,g}=S;
  document.body.classList.add('ult');
  if(r.ult){bigText('⚡ LIÊN KÍCH! ⚡','#ffe36b',900);await P(900)}
  shout(a,'Kết Liễu: '+CARDS[chs[a]].title,1);
  await cutin(d,chs[a]);if(g!==gen)throw EVAB;
  bigText('✦ THIÊN QUANG GIÁNG THẾ ✦','#fff0a8',1900);SFX.charge();
  const sp=setInterval(()=>{if(!me.cur||!me.cur.isConnected)return clearInterval(sp);spark(me.x,me.y-me.lift-IH*.45,2,IH*.22,IH*.35,900)},120);
  try{
    // đứng thẳng, dang tay -> nhấc khỏi mặt đất từ từ
    await go('f1',1,150);
    await go('f2',150,240);
    SFX.cast();await go('f3',170,10);me.rise(IH*.07,520);await P(480);
    await go('f4',170,10);me.rise(IH*.15,620);await P(520);
    SFX.charge();await go('f5',180,10);me.rise(IH*.25,700);glow(me.x,me.y-me.lift-IH*.45,IH*.55,900,{z:7,peak:.55});await P(620);
    await go('f6',200,20);me.rise(IH*.29,600);
    // đầu trượng toả sáng
    const ts=tip('f6');SFX.cast();glow(ts.x,ts.y,IH*.42,900,{z:11,s0:.3,s1:1.15,s2:1.5,at:.55});
    ring(ts.x,ts.y,'#fff3b0');ring(ts.x,ts.y,'#ffb52e');
    // tia sáng mảnh bắn thẳng lên trời để dẫn đường
    const up=add(document.createElement('i'));
    up.style.cssText=`position:absolute;left:${ts.x-5}px;top:-40px;width:10px;height:${ts.y+40}px;z-index:10;pointer-events:none;background:linear-gradient(90deg,rgba(255,214,90,0),#fff 50%,rgba(255,214,90,0));transform-origin:50% 100%;opacity:0`;
    up.animate([{opacity:0,transform:'scaleY(0)'},{opacity:1,transform:'scaleY(1)',offset:.5},{opacity:0,transform:'scaleY(1) scaleX(2.4)'}],{duration:700,easing:'ease-out'}).finished.then(()=>up.remove(),()=>up.remove());
    await P(760);
    // kẻ địch bị ánh sáng soi rọi
    const tin=T.querySelector('.in');
    tin.animate([{filter:'brightness(1)'},{filter:'brightness(1.7) saturate(.6)'}],{duration:700,fill:'forwards'});
    // --- tia khổng lồ giáng xuống (ảnh 8, đã xoay thẳng đứng) ---
    const cv=LXFX.gb_canvas,s=Math.min(1.7,(SH*.98)/cv[1])*(HT/360>1.4?1:1)*fm,
      bx=pt.x,by=gT-HT*.05,top=by-cv[1]*s;
    const col=add(document.createElement('i'));            // cột sáng nối dài lên đỉnh màn hình
    const cw=cv[0]*s*.3;
    col.style.cssText=`position:absolute;left:${bx-cw/2}px;top:-60px;width:${cw}px;height:${Math.max(0,top+cv[1]*s*.35)+60}px;z-index:10;pointer-events:none;opacity:0;background:linear-gradient(90deg,rgba(255,200,70,0),rgba(255,224,130,.9) 22%,#fff 50%,rgba(255,224,130,.9) 78%,rgba(255,200,70,0))`;
    const mkF=k=>{const e=new Image(),f=LXFX['gb'+k];e.src=f.src;e.draggable=false;
      e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:11;width:${f.w*s}px;height:${f.h*s}px;left:${bx-f.w*s/2}px;top:${by-f.h*s}px;opacity:0`;return add(e)};
    const fr=[1,2,3,4,5,6].map(mkF);
    for(const e of fr)try{await e.decode()}catch(_){}
    SFX.thunder();shakeStage();
    const show=async(k,ms,hold)=>{fr[k].style.opacity=1;for(const [i,e] of fr.entries())if(i!==k&&e.style.opacity!=='0'){const q=e;q.animate([{opacity:1},{opacity:0}],{duration:ms,fill:'forwards'}).finished.then(()=>q.style.opacity=0,()=>{})}
      await P(hold)};
    glow(bx,by-HT*.3,HT*.9,1500,{z:9,peak:.5});
    col.animate([{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.8},{opacity:0}],{duration:1900,fill:'forwards'});
    await show(0,60,160);
    SFX.fly();await show(1,80,170);
    SFX.boom();flash();shakeStage();
    await show(2,60,150);
    impact(t,r,'#ffd24a','-'+r.dmg,1);
    boom(bx,by-HT*.25,-90,1.6*fm,{ms:700});
    for(const k of [3,4,2,3,4]){zap(bx,by-HT*.3,5,HT*.7,'#fff3b0',3);await show(k,50,110);if(k===4)shakeStage()}
    await show(5,160,260);
    tin.getAnimations().forEach(x=>x.cancel());
    fade(col,300);fr.forEach(e=>fade(e,380));
    await P(380);
  }finally{clearInterval(sp)}
  // hạ xuống nhẹ nhàng: f6 -> f1
  me.rise(IH*.11,500);await go('f5',160,160);
  await go('f4',160,120);me.rise(0,520,'cubic-bezier(.3,0,.2,1)');
  await go('f3',160,200);
  await go('f2',160,200);
  await go('f1',160,140);
  await go('a1',180,100);
  document.body.classList.remove('ult')});

function luxPlay(a,t,r,kind){const c=F(a),fn={hit:lxHit,combo:lxCombo,fin:lxFin}[kind];return fn(a,t,r,c)}
