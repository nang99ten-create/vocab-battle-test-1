/* =====================================================================
 *  YETI HYDROSMIND – chàng trai mặc áo choàng gấu bắc cực, điều khiển băng
 *  - Không có dạng tiến hoá: hai "dạng" dùng chung một hình.
 *  - Đòn thường: chỉ tay về phía trước -> mỏm băng nhọn mọc từ dưới đất đâm xuyên kẻ địch -> nứt vỡ, tan.
 *  - Liên kích: mỏm băng (giữ nguyên) -> triệu hồi + phóng giáo băng, găm vào người địch (giữ nguyên)
 *    -> đưa tay ra rồi bóp chặt -> đầu giáo loé sáng, nở thành bông tuyết đầy gai -> mỏm băng + giáo vỡ tan.
 *  - Kết liễu: dậm chân -> băng lan như sóng nước đóng băng cả sân -> hai cột băng mọc hai bên kẻ địch ->
 *    đưa tay ra rồi bóp chặt, hai cột ép lại như đóng cửa (kẻ địch khuất sau) -> nhảy lên, triệu hồi búa
 *    băng khổng lồ, xoay búa đập vỡ khối băng -> băng nứt, vỡ từng mảnh rồi đổ sập. Kẻ địch tan cùng đống băng.
 *  Ảnh nằm ở /sprites/yeti/*.webp ; đổi YV khi thay ảnh để trình duyệt tải lại.
 * ===================================================================== */
const YV='18e9e40e';
const YU=n=>`/sprites/yeti/${n}.webp?v=${YV}`;
// khung hình từng tư thế (px trong ảnh): w,h = cỡ ảnh; ax = giữa hai bàn chân; gy = mũi giày chạm đất; k = tỉ lệ so với tư thế đứng
const YM={y:{w:315,h:398,ax:140.5,gy:392,k:1},t:{w:408,h:404,ax:221.5,gy:398,k:1},s:{w:416,h:400,ax:208.5,gy:390,k:1},
  e:{w:323,h:386,ax:147,gy:380,k:1},c:{w:308,h:386,ax:139,gy:380,k:1},j:{w:333,h:380,ax:175,gy:357,k:1.05}};
const YP={};
for(const [p,n] of [['y',6],['t',6],['s',6],['e',6],['c',6],['j',9]])for(let i=1;i<=n;i++)YP[p+i]={...YM[p],src:YU(p+i)};
YP.idle=YP.y1;
// hiệu ứng: w,h = cỡ ảnh; ax,ay = điểm mốc (px trong ảnh)
const YX={};
for(let i=1;i<=6;i++){
  YX['ic'+i]={src:YU('ic'+i),w:387,h:180,ax:100,ay:152};              // mỏm băng: ax,ay = chân mỏm băng (chỗ mọc từ đất)
  YX['sn'+i]={src:YU('sn'+i),w:374,h:374,ax:187,ay:187};              // bông tuyết: tâm
  YX['hm'+i]={src:YU('hm'+i),w:319,h:186,ax:292,ay:88};               // búa băng: ax,ay = chỗ nắm tay (gần mũi cán)
  YX['pl'+i]={src:YU('pl'+i),w:254,h:336,ax:133.5,ay:326};            // cột băng bên trái / phải: chân giữa thân
  YX['pr'+i]={src:YU('pr'+i),w:250,h:328,ax:136.5,ay:322};
}
const PAY={pl:[310,309,317,305,305,307],pr:[303,298,312,295,303,307]};
for(let i=1;i<=6;i++){YX['pl'+i].ay=PAY.pl[i-1];YX['pr'+i].ay=PAY.pr[i-1]}
for(let i=1;i<=4;i++)YX['cb'+i]={src:YU('cb'+i),w:440,h:381,ax:249.5,ay:331};   // khối băng đã ép lại
YX.cb4={src:YU('cb4'),w:380,h:381,ax:214,ay:316};
const PKR=.868,PKM=.813,BK=1.155;                                                            // cột băng nhìn thấy cao hơn số đo -> thu lại; khối ép lại phóng lên để hai bên cao bằng nhau
const CB4K=[1.07,1.0];                                                           // phóng ảnh cb4 cho khối băng cao đúng bằng hai cột lúc mới mọc                              // khung cuối: ảnh khác cỡ, chân khối nằm cao hơn -> neo đúng chân, nếu không khối sẽ lơ lửng
Object.assign(YX,{
  ml:{src:YU('ml'),w:159,h:232,ax:88.5,ay:227},mr:{src:YU('mr'),w:166,h:232,ax:73.5,ay:226},
  sp:{src:YU('sp'),w:1025,h:363,ax:1024,ay:173},                       // giáo băng: ax,ay = mũi giáo
  fl:{src:YU('fl'),w:1344,h:756}});
const YB={ // thân cột băng (để co giãn đúng cỡ): bề rộng, bề cao của phần thân trong ảnh gốc
  pl:[199,298],pr:[191,297],ml:[137,217],mr:[141,217],cb:[253,309]};
const YT={idle:YU('y1'),nho:YU('nho'),w:315,h:398,ax:140.5,gy:392};
const yr=(a,b)=>a+Math.random()*(b-a);

// ---------- đăng ký nhân vật ----------
(()=>{
  const so=CHS.length,TW=283;
  SPR.yt1=SPR.yt2=YT.idle;NHO.yt1=NHO.yt2=YT.nho;
  HOMEAX.yt1=HOMEAX.yt2=YT.ax/YT.w;CARDBB.yt1=CARDBB.yt2=[0,1];
  const sk=['Băng Sơn Đột Thích!'],ult='LIÊN KÍCH BĂNG GIÁ!';
  CHS.push({n:'Yeti Hydrosmind',F:[
    {img:'yt1',yt:1,w:TW,t:'Yeti Hydrosmind',u:'orb',c1:'#e8f9ff',c2:'#7fd3ff',sk,ult},
    {img:'yt2',yt:2,w:TW,t:'Yeti Hydrosmind',u:'orb',c1:'#ffffff',c2:'#8fdcff',sk,ult}]});
  NHOM_NV[so]='yeti';
  SAU_NAP.yeti=()=>Object.keys(YT_VER).forEach(n=>{try{SND.load(ytSnd(n))}catch(e){}});
  NHOM.yeti=[...Object.values(YP).map(f=>f.src),...Object.values(YX).map(f=>f.src),YT.nho].filter((u,i,a)=>a.indexOf(u)===i);
  CARDS[so]={src:YP.s5.src,c1:'#e8f9ff',c2:'#7fd3ff',zap:'#d8f4ff',title:'Tuyệt Đối Không Độ!',r:.75};ganAnhThe(CARDS[so]);
  const c=CHS[so];
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${NHO.yt1}" alt="" draggable="false" style="--w:${c.F[0].w*.62}"></div><b>${c.n}</b><small>Không có dạng tiến hóa</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
})();

// ---------- diễn viên: một nhân vật, đổi tư thế bằng hoà chồng, nhảy / lướt ----------
function ytActor(o){
  const {x,y,kid,d,ground}=o;
  const b=document.createElement('div');
  b.style.cssText='position:absolute;left:0;top:0;z-index:8;pointer-events:none;transform-origin:0 0';
  const sh=document.createElement('i');
  sh.style.cssText=`position:absolute;left:${-kid*150}px;top:${-kid*16}px;z-index:6;pointer-events:none;width:${kid*300}px;height:${kid*34}px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.4),transparent 70%);transform-origin:50% 50%;opacity:0`;
  $('#fx').appendChild(sh);$('#fx').appendChild(b);
  let px=x,py=y,lift=0,tw=null,lw=null,cur=null,alive=true,swapT=-1e9,tilt=0,seq=0,shown=0;
  const step=()=>{
    if(!alive)return;const now=performance.now();
    if(now<HSV.until){const dtf=now-(step.l||now);step.l=now;if(tw)tw.t0+=dtf;if(lw)lw.t0+=dtf;requestAnimationFrame(step);return}step.l=now;
    if(tw){const p=Math.min(1,(now-tw.t0)/tw.ms);px=tw.x0+(tw.x1-tw.x0)*tw.f(p);py=tw.y0+(tw.y1-tw.y0)*tw.f(p);if(p>=1)tw=null}
    if(lw){const p=Math.min(1,(now-lw.t0)/lw.ms);lift=lw.a+(lw.b-lw.a)*lw.f(p);if(p>=1)lw=null}
    const q=Math.min(1,Math.max(0,1-(now-swapT)/150));
    b.style.translate=`${px}px ${py-lift}px`;
    b.style.transform=`scale(${1+q*q*.02},${1-q*q*.016})`;
    b.style.rotate=`${tilt*d}deg`;
    const hh=Math.min(1,lift/(kid*220));
    sh.style.translate=`${px}px ${ground}px`;sh.style.scale=`${1-.4*hh}`;sh.style.opacity=`${.9-.5*hh}`;
    requestAnimationFrame(step)};
  requestAnimationFrame(step);
  const A={
    get x(){return px},get y(){return py},get lift(){return lift},get cur(){return cur},get pose(){return cur?cur.dataset.pose:'idle'},
    // toạ độ trên sân của một điểm (cx,cy) trong ảnh tư thế (mặc định tư thế đang hiện)
    world(cx,cy,pose){const f=YP[pose||A.pose]||YP.idle,k=kid*f.k;return{x:px+d*(cx-f.ax)*k,y:py-lift-(f.gy-cy)*k}},
    async show(name,ms=90){
      ms=Math.min(ms,90);const f=YP[name],k=kid*f.k,i=new Image(),n=++seq;i.src=f.src;i.draggable=false;
      i.style.cssText=`position:absolute;max-width:none;width:${f.w*k}px;height:${f.h*k}px;left:${-(d>0?f.ax:f.w-f.ax)*k}px;top:${-f.gy*k}px;scale:${d} 1;opacity:0`;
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
    ghost(op=.4,ms=300,col='#bfeaff'){if(!cur||!b.isConnected)return;const g=document.createElement('div');
      g.style.cssText=`position:absolute;left:0;top:0;z-index:7;pointer-events:none;translate:${b.style.translate};rotate:${b.style.rotate};transform-origin:0 0;opacity:${op}`;
      const c=cur.cloneNode(false);c.style.opacity=1;c.style.filter=`brightness(1.35) saturate(.7) drop-shadow(0 0 10px ${col})`;g.appendChild(c);$('#fx').appendChild(g);
      g.animate([{opacity:op},{opacity:0}],{duration:ms,easing:'ease-out'}).finished.then(()=>g.remove(),()=>g.remove())},
    end(ms=220){alive=false;for(const e of [b,sh])e.animate([{opacity:+getComputedStyle(e).opacity||1},{opacity:0}],{duration:ms,fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove())},
    kill(){alive=false;b.remove();sh.remove()}};
  return MID.wrapShow(A,n=>{const f=YP[n];return f&&{s:f.src,w:f.w,h:f.h,ax:f.ax,gy:f.gy,k:f.k}},
    (n,d)=>{YP[n]={src:d.s,w:d.w,h:d.h,ax:d.ax,gy:d.gy,k:d.k}})}

// ---------- bộ dụng cụ dùng chung cho cả ba đòn ----------
// âm thanh thu sẵn (sprites/audio/yeti/); không phát được thì trả false để dùng tiếng tổng hợp cũ
const YT_VER = {"bong_tuyet":"5dde8a33","bop":"330c9ff0","chi_tay":"74f85f8d","cot_bang":"6baf3851","dam_chan":"5fea1cf2","dap_bua":"a7008489","dong_cua":"4a8c475a","gam_giao":"a602e499","goi_bua":"08664b0a","goi_giao":"9153b2a2","mom_bang":"f4bdab0f","nut_bang":"2aa84098","phong_giao":"6f553c2e","sap_bang":"50cc53ce","song_bang":"de0a8d50","vo_tan":"66df6856","xoay_bua":"1c624a14"};
const YT_GAIN = {"bong_tuyet":1.77,"bop":8.0,"chi_tay":4.89,"dong_cua":1.58,"gam_giao":2.64,"goi_giao":1.34,"song_bang":1.43};   // nâng file thu nhỏ (đo độ to lúc gắn), không sửa file mp3
const ytSnd=n=>'/sprites/audio/yeti/yeti-'+n+'.mp3?v='+YT_VER[n];
function ytSound(n,o){try{return !!YT_VER[n]&&SND.play(ytSnd(n),{gain:(YT_GAIN[n]||1)*((o&&o.gain)||1),rate:(o&&o.rate)||1,delay:(o&&o.delay)||0})}catch(e){return false}}
function ytK(a,t,r){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,c=F(a),IH=ih(A),HT=ih(T),kid=IH/YT.h,
    footY=gnd(A)-(YT.h-YT.gy)*kid,X=homeX(A,a),pt=pos(T),gT=gnd(T),st=$('#stage'),SW=st.clientWidth,SH=st.clientHeight,made=[];
  const K={g,A,T,a,t,r,d,c,IH,HT,kid,footY,X,E:{x:pt.x,y:pt.y},gT,SW,SH,made,extra:[]};
  K.P=async ms=>{await W(ms);if(g!==gen)throw EVAB};
  K.add=el=>{$('#fx').appendChild(el);made.push(el);return el};
  K.sfx=n=>{try{SFX[n]&&SFX[n]()}catch(e){}};
  K.an=(e,kf,o={})=>e.animate(kf,{fill:'forwards',easing:'ease-out',...o}).finished.catch(()=>{});
  K.out=(e,ms=160)=>K.an(e,[{opacity:+getComputedStyle(e).opacity||1},{opacity:0}],{duration:ms,easing:'ease-in'}).then(()=>e.remove());
  K.me=ytActor({x:X,y:footY,kid,d,ground:footY});
  // sprite hiệu ứng: điểm mốc (ax,ay) của ảnh đặt tại (x,y) trên sân; s = tỉ lệ; sx,sy = co giãn riêng; lật theo hướng đánh
  K.spr=(n,o)=>{const f=YX[n],sx=o.s*(o.sx||1),sy=o.s*(o.sy||1),ax=o.ax??f.ax??f.w/2,ay=o.ay??f.ay??f.h/2,e=new Image();
    e.src=f.src;e.draggable=false;
    e.style.cssText=`position:absolute;max-width:none;pointer-events:none;z-index:${o.z||11};width:${f.w*sx}px;height:${f.h*sy}px;left:${o.x-ax*sx}px;top:${o.y-ay*sy}px;transform-origin:${ax*sx}px ${ay*sy}px;scale:${o.flip??d} 1;opacity:${o.op??0};`+(o.css||'');
    return K.add(e)};
  // quầng sáng xanh
  K.glow=(x,y,rad,ms=460,o={})=>{const e=K.add(document.createElement('i'));
    e.style.cssText=`position:absolute;left:${x-rad}px;top:${y-rad}px;width:${2*rad}px;height:${2*rad}px;border-radius:50%;pointer-events:none;z-index:${o.z||10};background:radial-gradient(circle,#fff 0%,#dff7ff 22%,rgba(110,200,255,.5) 48%,rgba(60,160,255,0) 72%);opacity:0`;
    return K.an(e,[{opacity:0,transform:`scale(${o.s0??.2})`},{opacity:o.peak??1,transform:'scale(1)',offset:.35},{opacity:0,transform:`scale(${o.s2??1.35})`}],{duration:ms}).then(()=>e.remove())};
  K.flashB=(ms=260,op=.55)=>{const e=K.add(document.createElement('i'));
    e.style.cssText='position:absolute;inset:0;z-index:13;pointer-events:none;background:radial-gradient(circle at 50% 60%,#fff,#e4f7ff 55%,rgba(150,215,255,.6))';e.style.opacity=0;
    return K.an(e,[{opacity:0},{opacity:op,offset:.18},{opacity:0}],{duration:ms,easing:'ease-out'}).then(()=>e.remove())};
  // mảnh băng nhỏ bắn ra (tam giác / thoi, bay theo vòng cung rồi rơi)
  K.shards=(x,y,n=14,spread=1,up=1,sz=1)=>{
    for(let i=0;i<n;i++){
      const e=K.add(document.createElement('i')),w=yr(6,15)*sz*kid*2.2,h=w*yr(1.1,2.3),a=yr(-.9,.9)+(Math.random()<.5?0:Math.PI),
        dx=Math.cos(a)*yr(40,150)*spread*kid*2.2,dy=-yr(30,130)*up*kid*2.2,fall=yr(30,110)*kid*2.2,rot=yr(-300,300),ms=yr(560,980);
      e.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:12;pointer-events:none;opacity:0;`+
        `clip-path:polygon(50% 0,100% 62%,50% 100%,0 62%);background:linear-gradient(150deg,#fff,#bfeaff 45%,#59b9ee)`;
      e.animate([{opacity:1,translate:'0 0',rotate:'0deg',scale:.5},
        {opacity:1,translate:`${dx*.7}px ${dy}px`,rotate:`${rot*.6}deg`,scale:1,offset:.4},
        {opacity:0,translate:`${dx}px ${dy+fall+Math.abs(dy)}px`,rotate:`${rot}deg`,scale:.8}],
        {duration:ms,easing:'cubic-bezier(.3,.6,.5,1)',delay:yr(0,90),fill:'backwards'}).finished.then(()=>e.remove(),()=>e.remove())}};
  // hơi lạnh / bụi tuyết
  K.snow=(x,y,n=5,sz=60,rise=.5)=>{
    for(let i=0;i<n;i++){
      const e=K.add(document.createElement('i')),s=sz*yr(.6,1.4),dx=yr(-.9,.9)*s,dy=-s*yr(.3,rise+.4);
      e.style.cssText=`position:absolute;left:${x+yr(-.5,.5)*sz-s/2}px;top:${y-s*.4}px;width:${s}px;height:${s*.7}px;border-radius:50%;z-index:10;pointer-events:none;opacity:0;`+
        'background:radial-gradient(circle at 45% 40%,rgba(246,252,255,.95),rgba(190,230,252,.6) 55%,rgba(170,220,250,0) 72%)';
      e.animate([{opacity:0,translate:'0 0',scale:.4},{opacity:.85,offset:.25},{opacity:0,translate:`${dx}px ${dy}px`,scale:1.6}],
        {duration:yr(700,1200),delay:yr(0,160),easing:'ease-out',fill:'backwards'}).finished.then(()=>e.remove(),()=>e.remove())}};
  // kẻ địch lạnh dần (xanh nhợt)
  let chill=null;
  K.chill=(ms=500,k=1)=>{if(chill)chill.cancel();chill=T.animate([{filter:'none'},{filter:`grayscale(${.75*k}) sepia(${.95*k}) hue-rotate(${178*k}deg) saturate(${1+1.6*k}) brightness(${1+.3*k}) drop-shadow(0 0 8px #9fe3ff)`}],{duration:ms,fill:'forwards'})};
  K.unchill=()=>{try{chill&&chill.cancel()}catch(e){}chill=null};
  // chia sát thương cho từng nhịp; nhịp cuối nhận phần còn lại
  K.split=(shares)=>{const part=[];let left=r.dmg;for(const v of shares){const x=Math.max(0,Math.min(left,Math.round(r.dmg*v)));part.push(x);left-=x}part.push(Math.max(0,left));return part};
  K.hitFx=(txt,fin,col)=>{impact(t,r,col||c.c2,'-'+txt,fin?1:0)};
  K.ring2=(x,y,col='#bfeaff')=>{try{ring(x,y,col)}catch(e){}};
  K.savedZ=T.style.zIndex;
  K.cleanup=()=>{hid(A,0);K.me.end(240);made.forEach(e=>e.isConnected&&e.remove());K.unchill();K.extra.forEach(f=>{try{f()}catch(e){}});
    T.style.zIndex=K.savedZ;document.body.classList.remove('ult')};
  return K}

// ---------- mỏm băng sắc nhọn mọc từ đất (dùng cho đòn thường và mở màn liên kích) ----------
// trả về điều khiển: go(i) chuyển sang khung i (0..5): 0-3 mọc, 4 nứt, 5 vỡ vụn
function ytSpike(K){
  const {E,HT,gT,d}=K,S={x:E.x-d*HT*.85,y:gT-HT*.02},s=HT*1.4/281;
  const fr=[1,2,3,4,5,6].map(i=>K.spr('ic'+i,{x:S.x,y:S.y,s,z:11}));
  let cur=-1;
  const P={S,s,fr,
    // đầu mũi nhọn (toạ độ sân) – để bắn mảnh băng
    tip:{x:S.x+d*(381-100)*s,y:S.y-(152-8)*s},
    go(i,ms=70){const n=fr[i],o=fr[cur];cur=i;
      n.animate([{opacity:0},{opacity:1}],{duration:ms,fill:'forwards'});
      if(o)o.animate([{opacity:1},{opacity:0}],{duration:ms,fill:'forwards',delay:ms*.45})},
    gone(ms=260){const o=fr[cur];if(o)K.an(o,[{opacity:+getComputedStyle(o).opacity||1},{opacity:0}],{duration:ms,easing:'ease-in'})}};
  return P}

// ---------- ĐÒN THƯỜNG ----------
async function ytHit(a,t,r){
  const K=ytK(a,t,r),{me,E,d,HT,IH,kid,gT,footY,X}=K,lift=HT*.1;let liftAn=null;
  try{
    shout(a,K.c.sk[0],1);
    await me.show('idle',1);hid(K.A,1);
    // 1) vươn tay chỉ về phía trước (y2 -> y6), hơi lạnh toả ra từ bàn tay
    ytSound('chi_tay')||K.sfx('cast');
    me.move(X+d*IH*.02,footY,260,'cubic-bezier(.3,0,.3,1)');
    await me.show('y2',55);await K.P(60);
    await me.show('y3',55);await K.P(60);
    await me.show('y4',55);
    const hand=me.world(330,92,'y6');K.glow(hand.x,hand.y,IH*.16,420,{peak:.8});K.snow(hand.x,hand.y,3,IH*.2);
    await K.P(55);
    await me.show('y5',50);await K.P(40);
    // 2) mỏm băng mọc dưới chân kẻ địch, đâm xuyên
    const sp=ytSpike(K);K.sfx('charge');
    sp.go(0,50);K.snow(sp.S.x,sp.S.y,3,HT*.35,.3);
    await me.show('y6',50);await K.P(70);
    sp.go(1,60);SND.has(ytSnd('mom_bang'))||K.sfx('fly');await K.P(70);
    sp.go(2,55);await K.P(60);
    sp.go(3,50);K.hitFx(r.dmg,0);ytSound('mom_bang')||K.sfx('boom');
    K.shards(sp.tip.x,sp.tip.y,10,1,1);K.snow(E.x,gT-4,6,HT*.4);K.ring2(E.x,E.y,'#bfeaff');
    liftAn=K.T.animate([{translate:'0 0'},{translate:`0 ${-lift}px`,offset:.3},{translate:'0 0'}],{duration:520,easing:'ease-out'});
    await K.P(260);
    // 3) băng nứt rồi vỡ vụn, tay thu về
    me.show('y5',70);
    sp.go(4,90);ytSound('nut_bang')||K.sfx('hit');
    await K.P(150);
    me.show('y3',80);
    sp.go(5,140);K.shards(sp.tip.x,sp.tip.y,14,1.3,1);K.shards(E.x,gT-HT*.3,10,1.2,.8);K.snow(E.x,gT-6,7,HT*.45);
    await K.P(220);
    sp.gone(420);
    await me.show('y1',90);me.move(X,footY,200);
    await K.P(280);
    me.show('idle',120);await K.P(130);
  }catch(e){if(e!==EVAB)throw e}
  finally{try{liftAn&&liftAn.cancel()}catch(e){}K.cleanup()}
}

// ---------- LIÊN KÍCH ----------
async function ytCombo(a,t,r){
  const K=ytK(a,t,r),{me,E,d,HT,IH,kid,gT,footY,X,SW}=K,part=K.split([.17,.25,.18]);
  let done=false;
  const hitN=(i,big)=>{const fin=i===3;if(fin)done=true;K.hitFx(part[i],fin,'#9fe3ff');if(big)shakeStage()};
  try{
    shout(a,K.c.ult,1);bigText('❄ LIÊN KÍCH BĂNG GIÁ ❄','#c9efff',1500);document.body.classList.add('ult');
    await me.show('idle',1);hid(K.A,1);

    // 1) mỏm băng mọc đâm kẻ địch (giống đòn thường) – nhưng KHÔNG tan, giữ lại
    ytSound('chi_tay')||K.sfx('cast');
    for(const [n,ms] of [['y2',50],['y3',50],['y4',50],['y5',45]]){await me.show(n,ms);await K.P(ms+4)}
    const hand=me.world(330,92,'y6');K.glow(hand.x,hand.y,IH*.16,420,{peak:.8});
    const sp=ytSpike(K);K.sfx('charge');
    sp.go(0,50);K.snow(sp.S.x,sp.S.y,3,HT*.35,.3);
    await me.show('y6',50);await K.P(65);
    sp.go(1,55);SND.has(ytSnd('mom_bang'))||K.sfx('fly');await K.P(65);
    sp.go(2,50);await K.P(55);
    sp.go(3,50);hitN(0);ytSound('mom_bang')||K.sfx('boom');
    K.shards(sp.tip.x,sp.tip.y,10,1,1);K.snow(E.x,gT-4,5,HT*.4);K.ring2(E.x,E.y,'#bfeaff');K.chill(700,.55);
    const spikeAn=sp.fr[3].animate([{filter:'brightness(1)'},{filter:'brightness(1.4)'},{filter:'brightness(1)'}],{duration:900,iterations:Infinity,easing:'ease-in-out'});
    K.extra.push(()=>spikeAn.cancel());
    await K.P(240);

    // 2) triệu hồi giáo băng trong tay rồi phóng thẳng vào kẻ địch
    await me.show('t1',90);K.glow(me.world(40,120,'t1').x,me.world(40,120,'t1').y,IH*.2,520,{peak:.85,s0:.3});ytSound('goi_giao')||K.sfx('charge');
    await K.P(150);
    await me.show('t2',90);await K.P(120);
    await me.show('t3',90);K.snow(me.world(150,140,'t3').x,me.world(150,140,'t3').y,3,IH*.3);
    await K.P(200);
    const tip0=me.world(395,154.5,'t4'),sc=.40*kid;                          // mũi giáo lúc cầm trong tay
    const tipEnd={x:E.x+d*HT*.12,y:E.y+HT*.02},ang=Math.atan2(tipEnd.y-tip0.y,(tipEnd.x-tip0.x))*180/Math.PI-(d>0?0:180);
    const spear=K.spr('sp',{x:tipEnd.x,y:tipEnd.y,s:sc,z:12,css:`rotate:${ang}deg;`});
    spear.style.translate=`${tip0.x-tipEnd.x}px ${tip0.y-tipEnd.y}px`;
    await me.show('t4',50);                                                   // tay vung ra, ném
    spear.style.opacity=1;ytSound('phong_giao')||K.sfx('fly');
    me.show('t5',60);me.ghost(.4,260);
    const flight=spear.animate([{translate:`${tip0.x-tipEnd.x}px ${tip0.y-tipEnd.y}px`},{translate:'0 0'}],{duration:240,easing:'cubic-bezier(.45,0,.9,.6)',fill:'forwards'}).finished.catch(()=>{});
    // vệt gió sau mũi giáo
    const L=Math.abs(tipEnd.x-tip0.x),st=K.add(document.createElement('i'));
    st.style.cssText=`position:absolute;left:${Math.min(tip0.x,tipEnd.x)}px;top:${Math.min(tip0.y,tipEnd.y)-IH*.05}px;width:${L}px;height:${IH*.1}px;z-index:11;pointer-events:none;border-radius:50%;filter:blur(3px);transform-origin:${d>0?'0':'100%'} 50%;background:linear-gradient(${d>0?90:270}deg,rgba(190,235,255,0),rgba(200,240,255,.6) 60%,#fff)`;
    K.an(st,[{opacity:0,scale:'.1 1'},{opacity:.9,scale:'1 1',offset:.6},{opacity:0,scale:'1 .3'}],{duration:300}).then(()=>st.remove());
    await flight;
    hitN(1,1);ytSound('gam_giao')||K.sfx('boom');K.shards(tipEnd.x,tipEnd.y,12,1.2,1);K.snow(tipEnd.x,tipEnd.y+HT*.2,4,HT*.3);K.ring2(tipEnd.x,tipEnd.y,'#bfeaff');K.chill(500,.8);
    const shake=spear.animate([{translate:'0 0'},{translate:`${d*-7}px 2px`},{translate:`${d*4}px -2px`},{translate:`${d*-2}px 1px`},{translate:'0 0'}],{duration:340,easing:'ease-out'});
    await me.show('t6',90);await K.P(200);

    // 3) đưa tay ra phía trước rồi bóp chặt lại; đầu giáo loé sáng
    for(const n of ['e1','e2','e3','e4','e5','e6']){me.show(n,55);await K.P(58)}
    const pulse=K.glow(tipEnd.x,tipEnd.y,HT*.55,700,{peak:.55,s0:.5,s2:1.1});
    ytSound('bop')||K.sfx('charge');await K.P(120);
    for(const [n,ms] of [['c1',62],['c2',62],['c3',62],['c4',62]]){me.show(n,ms);await K.P(ms+2)}
    K.glow(tipEnd.x,tipEnd.y,HT*.7,420,{peak:1,s0:.3,s2:1.2});                // đầu giáo loé sáng
    spear.animate([{filter:'brightness(1)'},{filter:'brightness(2.2)'},{filter:'brightness(1.3)'}],{duration:260,fill:'forwards'});
    me.show('c5',62);await K.P(64);
    me.show('c6',70);
    // 4) bông tuyết nhiều gai nở bung ngay đầu giáo, găm vào kẻ địch
    const fR=HT*1.95/2,fx=Math.max(fR*.86,Math.min(SW-fR*.86,tipEnd.x)),sn=[1,2,3,4,5,6].map(i=>K.spr('sn'+i,{x:fx,y:tipEnd.y,s:HT*1.95/374,z:13,flip:1}));
    let sc_=-1;const goS=(i,ms=70)=>{const n=sn[i],o=sn[sc_];sc_=i;n.animate([{opacity:0},{opacity:1}],{duration:ms,fill:'forwards'});if(o)o.animate([{opacity:1},{opacity:0}],{duration:ms,fill:'forwards',delay:ms*.4})};
    goS(0,50);K.flashB(240,.45);await K.P(70);
    goS(1,70);hitN(2);K.shards(tipEnd.x,tipEnd.y,8,1,1);await K.P(85);
    goS(2,70);await K.P(85);
    goS(3,80);await K.P(100);
    goS(4,90);hitN(3,1);ytSound('bong_tuyet')||K.sfx('boom');K.flashB(380,.6);K.glow(tipEnd.x,tipEnd.y,HT*1.1,600,{peak:1});
    K.shards(tipEnd.x,tipEnd.y,22,1.8,1.1,1.3);K.snow(tipEnd.x,gT-6,6,HT*.5);
    await me.show('y1',90);
    await K.P(190);
    goS(5,150);K.shards(tipEnd.x,tipEnd.y,12,1.6,1);await K.P(260);

    // 5) mỏm băng và giáo băng bắt đầu tan rã
    sp.go(4,110);ytSound('vo_tan')||K.sfx('hit');K.shards(sp.tip.x,sp.tip.y,10,1,1);
    ytSlice(K,spear,tipEnd,ang);
    await K.P(220);
    sp.go(5,150);K.shards(E.x,gT-HT*.3,14,1.3,.9);K.snow(E.x,gT-6,8,HT*.5);
    K.out(sn[5],420);K.unchill();
    await K.P(220);
    sp.gone(520);
    await K.P(420);
    me.show('idle',140);await K.P(140);
  }catch(e){
    if(e!==EVAB){console.error('Lỗi liên kích Yeti:',e);if(!done&&g_ok(K))impact(t,r,K.c.c2,'-'+r.dmg,1)}
  }
  finally{K.cleanup()}
}
const g_ok=K=>K.g===gen;

// giáo băng vỡ thành từng đoạn rơi xuống
function ytSlice(K,el,tip,ang){
  const n=8;
  for(let i=0;i<n;i++){
    const c=el.cloneNode(false);c.style.opacity=1;c.style.translate='0 0';
    const x0=i*100/n,x1=(i+1)*100/n+1.2;
    c.style.clipPath=`polygon(${x0}% ${yr(0,12)}%,${x1}% ${yr(0,12)}%,${x1}% ${yr(88,100)}%,${x0}% ${yr(88,100)}%)`;
    $('#fx').appendChild(c);K.made.push(c);
    const dir=i/(n-1),dx=yr(-30,30)*K.kid,dy=yr(80,210)*K.kid*(1+(1-dir)*.4),rot=yr(-50,50);
    c.animate([{translate:'0 0',rotate:`${ang}deg`,opacity:1},
      {translate:`${dx*.5}px ${-yr(0,14)*K.kid}px`,rotate:`${ang+rot*.3}deg`,opacity:1,offset:.25},
      {translate:`${dx}px ${dy}px`,rotate:`${ang+rot}deg`,opacity:0}],
      {duration:yr(600,880),delay:(1-dir)*160+yr(0,60),easing:'cubic-bezier(.4,.1,.8,.5)',fill:'both'}).finished.then(()=>c.remove(),()=>c.remove());
  }
  el.animate([{opacity:1},{opacity:0}],{duration:60,fill:'forwards'});
  K.shards(tip.x-K.d*K.HT*.3,tip.y,16,1.5,1);K.shards(tip.x-K.d*K.HT*.9,tip.y+4,10,1.3,.8);
}

// ---------- KẾT LIỄU: TUYỆT ĐỐI KHÔNG ĐỘ ----------
// 1 dậm chân, băng lan như sóng nước đóng băng sân  2 hai cột băng mọc hai bên kẻ địch
// 3 đưa tay ra, bóp chặt: hai cột ép vào nhau (kẻ địch khuất sau)  4 nhảy lên, triệu hồi búa băng khổng lồ, xoay búa đập vỡ khối băng
// 5 khối băng nứt, vỡ từng mảnh rồi đổ sập
function ytFall(dyMax,vx,vy,om,g,steps=60){
  const kf=[];let x=0,y=0,rot=0,t=0,bounces=0,vyy=vy,vxx=vx,w=om;const dt=1/45;
  for(let i=0;i<steps;i++){
    kf.push({translate:`${x.toFixed(1)}px ${y.toFixed(1)}px`,rotate:`${rot.toFixed(1)}deg`});
    vyy+=g*dt;x+=vxx*dt;y+=vyy*dt;rot+=w*dt;t+=dt;
    if(y>=dyMax){y=dyMax;if(Math.abs(vyy)<80||bounces>=2){vyy=0;vxx*=.2;w*=.2;bounces=9}else{vyy=-vyy*.32;vxx*=.6;w*=.5;bounces++}}
    if(bounces===9&&i>steps*.6)break}
  kf.push({translate:`${x.toFixed(1)}px ${y.toFixed(1)}px`,rotate:`${rot.toFixed(1)}deg`});
  return {kf,ms:Math.max(300,kf.length*1000/45)}}

async function ytFin(a,t,r){
  const K=ytK(a,t,r),{me,E,d,HT,IH,kid,gT,footY,X,SW,SH,T,g}=K,part=K.split([.35]);
  const Hb=Math.min(HT*2.0,SH*.66),Wb=Hb*.84,Wp=Wb/2,Lh=Hb*.95;               // cỡ thật: khối băng ~ 270x320, búa dài ~ bằng khối băng
  let done=false,floor=null,tint=null;
  const sf=SW*1.1/1344,flT=gT-(562+.62*121)*sf,flL=(SW-1344*sf)/2;
  const stomp={x:X+d*IH*.28,y:footY};
  try{
    shout(a,'Tuyệt Đối Không Độ!',1);bigText('❄ TUYỆT ĐỐI KHÔNG ĐỘ ❄','#c9efff',1800);document.body.classList.add('ult');
    await me.show('s1',1);hid(K.A,1);

    // ===== 1) DẬM CHÂN – băng lan như sóng nước, đóng băng cả sân =====
    K.sfx('cast');
    await me.show('s2',80);K.snow(me.x,footY,3,IH*.3,.2);await K.P(120);
    await me.show('s3',90);const ft=me.world(310,285,'s3');K.glow(ft.x,ft.y,IH*.16,520,{peak:.8});await K.P(170);
    await me.show('s4',90);K.sfx('charge');await K.P(190);
    // sàn băng (nằm dưới nhân vật) + sắc lạnh phủ cả sân
    floor=new Image();floor.src=YX.fl.src;floor.className='yt-floor';floor.draggable=false;
    floor.style.cssText=`position:absolute;max-width:none;pointer-events:none;left:${flL}px;top:${flT}px;width:${1344*sf}px;height:${756*sf}px;opacity:1;-webkit-mask-image:radial-gradient(circle at -999px -999px,#000 0,#000 0,transparent 0);mask-image:radial-gradient(circle at -999px -999px,#000 0,#000 0,transparent 0)`;
    $('#cam').insertBefore(floor,$('#c0'));
    tint=K.add(document.createElement('i'));
    tint.style.cssText='position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 70%,rgba(150,210,255,.10),rgba(120,190,255,.30))';
    await me.show('s5',60);                                                   // DẬM!
    if(ytSound('dam_chan'))ytSound('song_bang',{delay:.08});else K.sfx('boom');try{VO.play('yeti#'+a,'yeti_fin1',{max:600})}catch(e){}shakeStage();K.flashB(260,.5);
    const sp=me.world(225,380,'s5');
    K.shards(sp.x,sp.y,26,1.8,1.3,1.2);K.snow(sp.x,sp.y,7,IH*.5);K.ring2(sp.x,sp.y,'#bfeaff');
    // sóng băng lan ra: mặt nạ elip nở dần quanh chỗ dậm + vành sáng + gợn sóng
    const cx=sp.x,cy=sp.y,maxR=Math.hypot(Math.max(cx,SW-cx),SH)*1.15,DUR=1250,t0=performance.now();
    const edge=K.add(document.createElement('i'));
    edge.style.cssText='position:absolute;z-index:3;pointer-events:none;border-radius:50%;border:3px solid rgba(225,247,255,.95);box-shadow:0 0 18px #9fe3ff,inset 0 0 22px rgba(160,225,255,.65);opacity:0';
    const ripples=[0,1,2].map(()=>{const e=K.add(document.createElement('i'));e.style.cssText='position:absolute;z-index:3;pointer-events:none;border-radius:50%;border:1.5px solid rgba(200,238,255,.8);opacity:0';return e});
    const spread=()=>{
      const p=Math.min(1,(performance.now()-t0)/DUR),e=1-Math.pow(1-p,2.2),R=maxR*e,ry=R*.3;
      const m=`radial-gradient(ellipse ${R}px ${ry}px at ${cx-flL}px ${cy-flT}px,#000 80%,rgba(0,0,0,0) 100%)`;
      floor.style.webkitMaskImage=m;floor.style.maskImage=m;
      edge.style.cssText+=`;left:${cx-R}px;top:${cy-ry}px;width:${2*R}px;height:${2*ry}px;opacity:${Math.max(0,1-p*1.15)}`;
      ripples.forEach((rp,i)=>{const q=Math.max(0,e-.12*(i+1)),RR=maxR*q;rp.style.left=cx-RR+'px';rp.style.top=cy-RR*.3+'px';rp.style.width=2*RR+'px';rp.style.height=RR*.6+'px';rp.style.opacity=q>0?Math.max(0,.7*(1-p*1.2)):0});
      tint.style.opacity=Math.min(1,p*1.4);
      if(p<1&&g===gen)requestAnimationFrame(spread);else{floor.style.webkitMaskImage=floor.style.maskImage='none';edge.remove();ripples.forEach(x=>x.remove())}};
    requestAnimationFrame(spread);
    K.extra.push(()=>{floor&&floor.remove();});
    await K.P(260);
    await me.show('s6',90);await K.P(220);
    // băng chạm tới kẻ địch: chân bị đóng băng, người lạnh dần
    K.chill(700,.9);K.shards(E.x,gT-4,10,.9,.8);K.snow(E.x,gT-4,5,HT*.4);SND.has(ytSnd('song_bang'))||K.sfx('hit');
    me.show('y1',100);
    await K.P(280);

    // ===== 2) HAI CỘT BĂNG HÌNH CHỮ NHẬT MỌC HAI BÊN KẺ ĐỊCH =====
    const off=Math.min(Wp/2+HT*.42,Math.min(E.x,SW-E.x)-Wp/2-6),LX=E.x-off,RX=E.x+off;
    const pill=(side,x)=>{const k=side==='l'?'pl':'pr',[bw,bh]=YB[k];
      return [1,2,3,4,5,6].map(i=>K.spr(k+i,{x,y:gT,s:1,sx:Wp/bw,sy:Hb/bh*PKR,flip:1,z:12}))};
    const PL=pill('l',LX),PR=pill('r',RX);
    T.style.zIndex=1;
    const rise=async()=>{
      for(let i=0;i<6;i++){
        for(const col of [PL,PR]){const n=col[i],o=col[i-1];n.animate([{opacity:0},{opacity:1}],{duration:60,fill:'forwards'});if(o)o.animate([{opacity:1},{opacity:0}],{duration:60,fill:'forwards',delay:30})}
        if(i===0)ytSound('cot_bang')||K.sfx('charge');
        if(i%2===1){K.snow(LX,gT-2,2,Wp*.9,.3);K.snow(RX,gT-2,2,Wp*.9,.3);shakeStage()}
        if(i===3){K.shards(LX,gT-2,8,.8,1);K.shards(RX,gT-2,8,.8,1)}
        await K.P(96)}};
    const rp=rise();
    // trong lúc cột băng mọc: nhân vật đưa tay ra phía trước
    await K.P(150);
    for(const n of ['e1','e2','e3','e4','e5','e6']){me.show(n,55);await K.P(60)}
    await rp;
    K.snow(LX,gT-2,3,Wp,.4);K.snow(RX,gT-2,3,Wp,.4);
    K.glow(me.world(318,76,'e6').x,me.world(318,76,'e6').y,IH*.2,500,{peak:.8});
    await K.P(120);

    // ===== 3) BÓP CHẶT TAY – HAI CỘT ÉP LẠI NHƯ ĐÓNG HAI CÁNH CỬA =====
    for(const n of ['c1','c2']){me.show(n,60);await K.P(62)}
    K.sfx('whoosh');
    const mv=(col,k,x0,x1)=>{const [bw,bh]=YB[k],e=K.spr(k,{x:x0,y:gT,s:1,sx:Wp/bw,sy:Hb/bh*PKM,flip:1,z:12,op:1});
      col.forEach(x=>x.remove());
      e.animate([{translate:'0 0'},{translate:`${x1-x0}px 0`}],{duration:560,easing:'cubic-bezier(.55,0,.95,.5)',fill:'forwards'});return e};
    const ML=mv(PL,'ml',LX,E.x-Wp/2),MR=mv(PR,'mr',RX,E.x+Wp/2);
    K.extra.push(()=>{});
    for(const n of ['c3','c4']){me.show(n,60);await K.P(62)}
    // dồn lực, bóp chặt hẳn tay lại ngay lúc hai cột sắp chạm nhau
    me.show('c5',60);await K.P(150);
    me.show('c6',60);await K.P(190);
    // chạm nhau: loé sáng, khối băng vỡ ra mảnh nhỏ bắn tung toé, kẻ địch khuất hẳn
    const BX=E.x,blk=[1,2,3,4].map(i=>K.spr('cb'+i,{x:BX,y:gT,s:1,sx:Wb/YB.cb[0]*(i==4?CB4K[0]:1),sy:Hb/YB.cb[1]*(i==4?CB4K[1]:1)*BK,flip:1,z:12}));
    ML.remove();MR.remove();
    T.classList.add('down');T.animate([{opacity:0},{opacity:0}],{duration:1,fill:'forwards'});K.unchill();
    blk[0].style.opacity=1;ytSound('dong_cua')||K.sfx('boom');K.flashB(300,.6);shakeStage();K.hitFx(part[0],0,'#9fe3ff');
    K.glow(BX,gT-Hb*.5,Hb*.6,520,{peak:.95});K.shards(BX,gT-Hb*.5,26,1.9,1.1,1.2);K.snow(BX,gT-6,6,Wb*.7);
    await K.P(90);
    blk[1].animate([{opacity:0},{opacity:1}],{duration:60,fill:'forwards'});blk[0].animate([{opacity:1},{opacity:0}],{duration:80,fill:'forwards'});
    await K.P(130);
    blk[2].animate([{opacity:0},{opacity:1}],{duration:90,fill:'forwards'});blk[1].animate([{opacity:1},{opacity:0}],{duration:110,fill:'forwards'});
    await K.P(150);
    blk[3].animate([{opacity:0},{opacity:1}],{duration:120,fill:'forwards'});blk[2].animate([{opacity:1},{opacity:0}],{duration:140,fill:'forwards'});
    await K.P(330);

    // ===== 4) NHẢY LÊN, TRIỆU HỒI BÚA BĂNG KHỔNG LỒ, XOAY BÚA ĐẬP VÀO KHỐI BĂNG =====
    for(const [n,ms] of [['j1',70],['j2',80],['j3',90],['j4',100]]){await me.show(n,ms);await K.P(ms+6)}
    K.snow(me.x,footY,5,IH*.4,.2);
    // hình học của cú đập: đầu búa đập vào mặt trái, phần trên của khối băng
    const hs=Lh/319,jk=kid*1.05;
    const faceR=.915*Lh;                                                      // từ chỗ nắm tới mặt đập của búa
    const impactAng=186,pivImp={x:BX-d*(Wb/2)-d*faceR*.985,y:gT-Hb*.86};
    const gr8={x:300,y:225};                                                  // chỗ bàn tay ở tư thế j8
    const meImp={x:pivImp.x-d*(gr8.x-175)*jk+d*SW*.1,lift:(footY-pivImp.y)-(357-gr8.y)*jk};
    const maxLift=footY-337*jk-8;                                              // đầu không vượt khỏi sân khi giơ tay lên
    meImp.lift=Math.min(meImp.lift,maxLift+IH*.2);
    const apex={x:X+(meImp.x-X)*.5,lift:Math.min(Math.max(IH*.5,meImp.lift*.98),maxLift)};
    // búa: một ảnh xoay quanh chỗ nắm tay
    const hamF=[1,2,3,4,5,6].map(i=>{const e=K.spr('hm'+i,{x:0,y:0,s:hs,z:14,op:0});e.style.left='0px';e.style.top='0px';return e});
    // vị trí nắm tay theo từng tư thế (toạ độ trong ảnh tư thế)
    const GRIP={j5:[171,42],j6:[182,24],j7:[170,50],j8:[300,225],j9:[300,225],j4:[200,150]};
    let hang=0,hOn=false,sm=null;
    const hamPos=()=>{
      if(!hOn)return;
      const p=me.pose,gp=GRIP[p]||GRIP.j6,w=me.world(gp[0],gp[1],p);
      sm=sm?{x:sm.x+(w.x-sm.x)*.55,y:sm.y+(w.y-sm.y)*.55}:w;
      for(const e of hamF){e.style.translate=`${sm.x-292*hs}px ${sm.y-88*hs}px`;e.style.rotate=`${hang*d}deg`}
      if(g===gen&&hOn)requestAnimationFrame(hamPos)};
    // nhảy lên
    K.sfx('whoosh');
    me.rise(apex.lift,380,'cubic-bezier(.2,.8,.3,1)');me.move(apex.x,footY,380,'cubic-bezier(.3,.3,.3,1)');
    me.show('j5',70);hOn=true;sm=null;requestAnimationFrame(hamPos);
    hang=0;
    // búa hiện ra theo từng khung: mũi -> cán -> đầu búa
    ytSound('goi_bua')||K.sfx('charge');
    const hf=async()=>{for(let i=0;i<6;i++){const n=hamF[i],o=hamF[i-1];n.animate([{opacity:0},{opacity:1}],{duration:50,fill:'forwards'});if(o)o.animate([{opacity:1},{opacity:0}],{duration:60,fill:'forwards',delay:20});await K.P(62)}};
    const hfp=hf();
    await K.P(150);me.show('j6',70);
    await hfp;
    await K.P(30);me.show('j7',70);
    // dồn lực trên đỉnh nhảy: búa hơi ngả ra sau, ánh sáng toả
    // xoay ra sau một chút
    const rot=(from,to,ms,ease)=>new Promise(res=>{const f=easeFn(ease),t0=performance.now();const s=()=>{const p=Math.min(1,(performance.now()-t0)/ms);hang=from+(to-from)*f(p);if(p<1&&g===gen)requestAnimationFrame(s);else res()};s()});
    await rot(0,-18,150,'cubic-bezier(.3,0,.3,1)');
    const hc=me.world(170,50,'j7');K.glow(hc.x,hc.y-Hb*.2,Hb*.35,380,{peak:.8});K.shards(hc.x,hc.y,8,1.1,1);
    await K.P(60);
    // ---- QUAY BÚA: ra sau -> thẳng đứng -> ra trước, rơi xuống đập ----
    ytSound('xoay_bua')||K.sfx('fly');
    me.rise(meImp.lift,340,'cubic-bezier(.45,0,.8,.6)');me.move(meImp.x,footY,340,'cubic-bezier(.3,0,.5,1)');
    setTimeout(()=>{if(g===gen)me.show('j6',50)},0);
    setTimeout(()=>{if(g===gen)me.show('j8',60)},120);
    const trail=setInterval(()=>{if(g!==gen||!hOn)return clearInterval(trail);
      const c=hamF[5].cloneNode(false);c.style.opacity=.38;c.style.translate=hamF[5].style.translate;c.style.rotate=hamF[5].style.rotate;c.style.filter='blur(2px) brightness(1.3)';c.style.zIndex=13;
      $('#fx').appendChild(c);K.made.push(c);c.animate([{opacity:.38},{opacity:0}],{duration:200}).finished.then(()=>c.remove(),()=>c.remove())},28);
    await rot(-18,impactAng,340,'cubic-bezier(.5,0,.85,.55)');
    clearInterval(trail);
    me.show('j9',50);

    // ===== ĐẬP! =====
    ytSound('dap_bua')||K.sfx('boom');shakeStage();K.flashB(260,.55);
    const hit={x:BX-d*Wb/2,y:pivImp.y+faceR*Math.sin(6*Math.PI/180)};
    K.glow(hit.x,hit.y,Hb*.5,520,{peak:1});K.ring2(hit.x,hit.y,'#e8fbff');K.shards(hit.x,hit.y,24,1.7,1.2,1.2);
    blk[3].animate([{translate:'0 0'},{translate:`${d*8}px 2px`},{translate:`${d*-5}px -2px`},{translate:`${d*3}px 1px`},{translate:'0 0'}],{duration:260});
    await K.P(80);
    // vết nứt toả ra từ chỗ đập, lan khắp khối băng
    ytCracks(K,hit,BX,gT,Wb,Hb);
    me.rise(meImp.lift+IH*.06,120,'ease-out');
    K.sfx('hit');
    await K.P(220);
    hOn=false;                                                                 // búa tan thành băng vụn
    for(const e of hamF)e.animate([{opacity:+getComputedStyle(e).opacity||0},{opacity:0}],{duration:260,fill:'forwards',easing:'ease-in'});
    K.shards(sm.x+d*Lh*.5,sm.y,18,1.4,1,1.2);
    await K.P(240);
    K.snow(BX,gT-Hb*.5,3,Wb*.5);
    blk[3].animate([{translate:'0 0'},{translate:`${d*3}px 0`},{translate:`${d*-3}px 0`},{translate:'0 0'}],{duration:200,iterations:2});
    await K.P(300);

    // ===== 5) KHỐI BĂNG VỠ TỪNG MẢNH RỒI ĐỔ SẬP THEO TRỌNG LỰC =====
    ytSound('sap_bang')||K.sfx('boom');try{VO.play('yeti#'+a,'yeti_fin2',{max:600})}catch(e){}done=true;K.hitFx(Math.max(0,r.dmg-part[0]),1,'#9fe3ff');shakeStage();K.flashB(300,.45);
    ytShatter(K,hit,BX,gT,Wb,Hb,blk[3]);
    // người rơi xuống đất, tiếp đất
    me.show('j9',40);me.tilt(0);
    me.rise(0,420,'cubic-bezier(.5,0,.9,.55)');
    await K.P(420);
    K.sfx('thud');K.snow(me.x,footY,5,IH*.5,.3);K.shards(me.x,footY-6,8,1,.5);
    await me.show('j4',70);await K.P(160);
    me.move(X,footY,420,'cubic-bezier(.3,.1,.2,1)');me.show('y1',100);K.snow(me.x,footY,3,IH*.3,.2);
    await K.P(700);
    // băng tan dần, sân trở lại bình thường
    tint.animate([{opacity:+getComputedStyle(tint).opacity||1},{opacity:0}],{duration:900,fill:'forwards'});
    if(floor)floor.animate([{opacity:1},{opacity:0}],{duration:1000,easing:'ease-in',fill:'forwards'});
    await K.P(700);
    me.show('idle',140);await K.P(260);
  }catch(e){
    if(e!==EVAB){console.error('Lỗi kết liễu Yeti:',e);if(!done&&K.g===gen)impact(t,r,K.c.c2,'-'+r.dmg,1)}
  }
  finally{K.cleanup();if(floor)floor.remove();
    if(!T.classList.contains('down')){T.classList.add('down');T.animate([{opacity:0},{opacity:0}],{duration:1,fill:'forwards'})}}
}

// vết nứt toả ra từ chỗ đập
function ytCracks(K,p,BX,gT,Wb,Hb){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),L=BX-Wb/2,T_=gT-Hb;
  svg.setAttribute('width',Wb);svg.setAttribute('height',Hb);
  svg.style.cssText=`position:absolute;left:${L}px;top:${T_}px;width:${Wb}px;height:${Hb}px;z-index:15;pointer-events:none;overflow:hidden;clip-path:inset(0);filter:drop-shadow(0 0 5px #bfeaff)`;svg.setAttribute('viewBox',`0 0 ${Wb} ${Hb}`);
  const ox=p.x-L,oy=p.y-T_,n=11,d=K.d;
  for(let i=0;i<n;i++){
    const base=(d>0?0:Math.PI)+yr(-1.5,1.5)*(i<4?.5:1),len=yr(.5,1.15)*Hb;let x=ox,y=oy,pts=[[x,y]],ang=base;
    const seg=7;for(let j=0;j<seg;j++){ang+=yr(-.5,.5);x+=Math.cos(ang)*len/seg;y+=Math.sin(ang)*len/seg;x=Math.max(0,Math.min(Wb,x));y=Math.max(0,Math.min(Hb,y));pts.push([x,y])}
    const pl=document.createElementNS('http://www.w3.org/2000/svg','polyline');
    pl.setAttribute('points',pts.map(q=>q.map(v=>v.toFixed(1)).join(',')).join(' '));pl.setAttribute('fill','none');pl.setAttribute('stroke',i%3?'#e9fbff':'#ffffff');
    pl.setAttribute('stroke-width',i<4?3:1.8);pl.setAttribute('stroke-linejoin','round');pl.setAttribute('stroke-linecap','round');
    const ll=len*1.3;pl.style.strokeDasharray=ll;pl.style.strokeDashoffset=ll;svg.appendChild(pl);
    pl.animate([{strokeDashoffset:ll},{strokeDashoffset:0}],{duration:yr(260,420),delay:i*14,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
  }
  $('#fx').appendChild(svg);K.made.push(svg);K.cracks=svg;
}

// khối băng vỡ thành mảnh rồi đổ sập (mỗi mảnh là một bản sao của ảnh khối băng bị cắt theo đa giác)
function ytShatter(K,hit,BX,gT,Wb,Hb,base){
  const f=YX.cb4,sx=Wb/YB.cb[0]*CB4K[0],sy=Hb/YB.cb[1]*CB4K[1]*BK,W_=f.w*sx,H_=f.h*sy,left=BX-f.ax*sx,top=gT-f.ay*sy,
    bx0=98,bx1=331,by0=74,by1=331,cols=7,rows=6,d=K.d,G=2300*K.SH/421;
  const V=[];for(let j=0;j<=rows;j++){V.push([]);for(let i=0;i<=cols;i++){const jx=(i>0&&i<cols)?yr(-.32,.32):0,jy=(j>0&&j<rows)?yr(-.32,.32):0;
    V[j].push([bx0+(i+jx)*(bx1-bx0)/cols,by0+(j+jy)*(by1-by0)/rows])}}
  const ground=gT;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const poly=[V[j][i],V[j][i+1],V[j+1][i+1],V[j+1][i]];
    const tris=Math.random()<.35?[[poly[0],poly[1],poly[2]],[poly[0],poly[2],poly[3]]]:[poly];
    for(const pg of tris){
      const e=base.cloneNode(false);e.style.opacity=1;e.style.translate='0 0';
      e.style.clipPath=`polygon(${pg.map(p=>`${(p[0]/f.w*100).toFixed(2)}% ${(p[1]/f.h*100).toFixed(2)}%`).join(',')})`;
      const cxp=pg.reduce((s,p)=>s+p[0],0)/pg.length,cyp=pg.reduce((s,p)=>s+p[1],0)/pg.length,maxY=Math.max(...pg.map(p=>p[1]));
      e.style.transformOrigin=`${cxp*sx}px ${cyp*sy}px`;e.style.zIndex=13;
      $('#fx').appendChild(e);K.made.push(e);
      // toạ độ sân của tâm mảnh
      const wx=left+cxp*sx,wy=top+cyp*sy,bottomY=top+maxY*sy,land=ground-yr(0,.07)*Hb,dyMax=Math.max(0,land-bottomY);
      const near=Math.hypot(wx-hit.x,wy-hit.y)/Hb,delay=near*190+yr(0,70);
      const push=(wx-hit.x)/Wb,vx=push*yr(60,170)+yr(-40,40),vy=-yr(20,170)*(1-near*.5),om=yr(-260,260)*(.4+near*.4);
      const fl=ytFall(dyMax,vx,vy,om,G),first={translate:'0 0',rotate:'0deg'};
      // vài khung rung nhẹ trước khi rơi (đang nứt rời ra)
      const jig=[{translate:'0 0',rotate:'0deg',offset:0},{translate:`${yr(-2,2)}px ${yr(-1,2)}px`,rotate:`${yr(-1.5,1.5)}deg`,offset:.04},...fl.kf.map((k,ii)=>({...k,offset:.06+.94*(ii/(fl.kf.length-1))}))];
      const dur=fl.ms+120,an=e.animate(jig,{duration:dur,delay,easing:'linear',fill:'forwards'});
      // nằm yên một lúc rồi tan dần
      an.finished.then(()=>{const m=e.animate([{opacity:1},{opacity:0}],{duration:900,delay:480+yr(0,260),easing:'ease-in',fill:'forwards'});m.finished.then(()=>e.remove(),()=>e.remove())},()=>{});
    }
  }
  base.animate([{opacity:1},{opacity:0}],{duration:60,fill:'forwards'});
  if(K.cracks)K.cracks.animate([{opacity:1},{opacity:0}],{duration:120,fill:'forwards'});
  K.shards(hit.x,hit.y,22,1.8,1.2,1.3);
  setTimeout(()=>{if(K.g===gen){K.snow(BX,ground-6,9,Wb*.6,.5);K.shards(BX,ground-Hb*.4,18,1.9,.8,1.2)}},260);
  setTimeout(()=>{if(K.g===gen){K.snow(BX-Wb*.3,ground-4,6,Wb*.5,.4);K.snow(BX+Wb*.3,ground-4,6,Wb*.5,.4);K.sfx('thud')}},520);
}

function ytPlay(a,t,r,kind){return({hit:ytHit,combo:ytCombo,fin:ytFin})[kind](a,t,r)}
