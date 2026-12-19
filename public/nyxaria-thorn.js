/* =====================================================================
 *  NYXARIA – DÂY GAI, ROI QUẤN, SONG LỒNG: VẼ BẰNG CODE, THỜI GIAN THỰC
 *  Ba lớp: canvas SAU (nằm sau sprite địch) · sprite địch · canvas TRƯỚC.
 *  Mỗi dây là đường xoắn quanh thân: x = tâmX + R(y)·cos(a), y tăng theo a, z = sin(a).
 *  z < 0 vẽ ở canvas sau (tối, mảnh), z ≥ 0 vẽ ở canvas trước (sáng, dày).
 *  R(y) đo từ vùng không trong suốt của sprite địch (đo một lần, lưu lại), bỏ cánh / áo choàng.
 *  Không dùng shadowBlur: quầng sáng là nét rộng mờ, hạt dùng ảnh vẽ sẵn.
 * ===================================================================== */
const NXT_CFG={
  // màu 4 lớp của dây: quầng tím rộng · viền tím điện · lõi đen mun · đường sáng mảnh ở một mép
  // (phong cách bản Nyxaria cũ: thân tím sáng, viền tối, vệt sáng; gai dài cong, mũi trắng hồng)
  // bản "tàn ác": thân gai đen tuyền ánh tím, viền đỏ máu, mũi gai đỏ hồng rực; quầng tối đỏ tím
  glow:'125,12,92', outline:'#040006', body:'#1d0a26', bodyBack:'#0d0412', inner:'rgba(66,20,78,.95)',
  rim:'rgba(168,24,96,.8)', edge:'#8a1d62', edgeBack:'#3a0c2c', core:'#07020a', coreBack:'#040106',
  hi:'rgba(255,120,190,.75)', hiBack:'rgba(120,28,82,.55)',
  thornTip:'#ff3a8c', thornTipBack:'#7d1848', thornLine:'rgba(120,14,70,.7)', thornLineBack:'rgba(70,10,46,.55)',
  canvasGlow:'drop-shadow(0 0 5px rgba(160,10,95,.75))',
  knot:.13,            // độ sần (dây dày mỏng không đều như cành gai già)
  thick:.105,          // độ dày gốc so với bề rộng thân địch
  taper:.42,           // ngọn còn bằng bao nhiêu phần gốc
  backThin:.78,        // nửa sau mảnh hơn
  tilt:.26,            // độ nghiêng elip của vòng quấn (chiều sâu)
  // chỗ quấn: v = độ cao theo thân (0 đỉnh, 1 gót), số vòng, hệ số bán kính (ngực ôm cả hai tay)
  bands:[{v0:.95,v1:.88,turns:2,rk:1.0,w:.9},{v0:.73,v1:.65,turns:2,rk:1.03,w:1},{v0:.56,v1:.49,turns:1.5,rk:1.0,w:1.08},{v0:.39,v1:.29,turns:2.2,rk:1.12,w:1.12}],
  t:{pool:.15, wrap:.35, cinch:.18, tether:.12, crack:.24, burst:.34, pulse:.8},
  cinch:{loose:1.25, low:.92, squash:.04, shake:3, dim:.32},
  breathe:{amp:.018, period:1.7},
  spike:{gap:[1.1,2.3], len:[2.1,4.4], big:5, bigK:1.55},   // gai: cách nhau, dài (theo bề dày); cứ big gai có một gai lớn      // khoảng cách và độ dài gai, theo bề dày dây
  // lồng: bán kính = max(r × cao địch, rTorso × bề ngang thân), cao = height × cao địch; dome = phần vòm;
  // bulge = độ phình của song; thick/minW = bề dày song; rings = độ cao các vòng ngang; spire = độ cao vương miện
  // lồng (vuốt gai): song mọc từ đất, phình ra rồi quặp qua đỉnh, mũi chúc xuống đầu địch (cross > 1: mũi vượt qua tâm)
  // vines = dây gai xoắn ốc quanh lồng; spikes = gai đất trồi quanh chân; stake = gai đâm vào trong khi rung / siết
  cage:{bars:9, stagger:.016, r:.33, rTorso:1.15, ry:.3, height:1.24, dome:.42, bulge:.08, thick:1.6, minW:.034, twist:.1,
        cross:1.18, vines:2, spikes:16, cracks:11, stake:.6},
  particles:{max:70, low:28},
  drop:.36             // độ đậm bóng dây trên người địch
};
const NXT_LOW=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3;
const nxtClamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const nxtEase=p=>1-Math.pow(1-nxtClamp(p),3);
const nxtSmooth=p=>{p=nxtClamp(p);return p*p*(3-2*p)};
// Đường cong đơn điệu (Hermite bậc ba, kiểu Fritsch–Carlson) qua các mốc (T[i], V[i]):
// đi qua đúng từng mốc, đổi hướng không gãy góc, không vọt quá mốc. Dùng cho đường di chuyển giữa các mốc.
function nxtCurve(T,V,t){
  const n=T.length;if(!n)return 0;if(t<=T[0])return V[0];if(t>=T[n-1])return V[n-1];
  let i=1;while(t>T[i])i++;
  const sl=j=>(V[j+1]-V[j])/Math.max(1e-6,T[j+1]-T[j]);
  const tan=j=>{if(j===0)return sl(0);if(j===n-1)return sl(n-2);const a=sl(j-1),b=sl(j);return a*b<=0?0:2/(1/a+1/b)};
  const h=T[i]-T[i-1],q=(t-T[i-1])/h,q2=q*q,q3=q2*q;
  return(2*q3-3*q2+1)*V[i-1]+(q3-2*q2+q)*h*tan(i-1)+(-2*q3+3*q2)*V[i]+(q3-q2)*h*tan(i)}
function nxtRand(seed){let s=seed>>>0||1;return()=>((s=Math.imul(s^s>>>15,2246822507)^Math.imul(s^s>>>13,3266489909),s^=s>>>16)>>>0)/4294967296}

// ---------- hồ sơ thân địch: tâm và bán kính theo từng độ cao, đo một lần ----------
const NXT_PROF=new Map();
function nxtProfile(img){
  const id=img.currentSrc||img.src;if(NXT_PROF.has(id))return NXT_PROF.get(id);
  const R=80,W=Math.max(24,Math.round(R*(img.naturalWidth||1)/(img.naturalHeight||1)));
  let p={top:.06,bot:.98,cx:new Array(R).fill(.5),r:new Array(R).fill(.18),torso:.18,R};
  try{
    const c=document.createElement('canvas');c.width=W;c.height=R;const g=c.getContext('2d',{willReadFrequently:true});
    g.drawImage(img,0,0,W,R);const D=g.getImageData(0,0,W,R).data,op=(x,y)=>D[(y*W+x)*4+3]>100;
    let top=-1,bot=-1;for(let y=0;y<R;y++){let n=0;for(let x=0;x<W;x++)if(op(x,y))n++;if(n){if(top<0)top=y;bot=y}}
    if(top>=0){
      const h=bot-top+1,xs=[];
      for(let y=Math.round(top+h*.3);y<=top+h*.7;y++)for(let x=0;x<W;x++)if(op(x,y))xs.push(x);
      xs.sort((a,b)=>a-b);const c0=xs.length?xs[xs.length>>1]:W/2;
      // bề rộng thân: đoạn liền chứa tâm ở các hàng giữa (thân đặc, không gồm cánh)
      const run=y=>{let L=Math.round(c0),Rr=L;if(!op(L,y)){let k=1;while(k<W*.12&&!op(L+k,y)&&!op(L-k,y))k++;L=Rr=op(L+k,y)?L+k:L-k;if(!op(L,y))return 0}
        while(L>0&&(op(L-1,y)||op(L-2,y)))L--;while(Rr<W-1&&(op(Rr+1,y)||op(Rr+2,y)))Rr++;return (Rr-L+1)/2};
      const tr=[];for(let y=Math.round(top+h*.28);y<=top+h*.58;y++){const r=run(y);if(r)tr.push(r)}
      tr.sort((a,b)=>a-b);const torso=Math.max(2,tr.length?tr[tr.length>>1]:W*.15),cap=torso*1.3;
      // mỗi hàng: đoạn liền (cho hở 2 px) chứa / gần tâm thân nhất -> bỏ tay dang, cánh, vạt áo choàng
      const cx=[],r=[];
      for(let y=0;y<R;y++){
        let x0=Math.round(c0),k=0;while(k<torso*1.2&&!op(x0+k,y)&&!op(x0-k,y))k++;
        if(k>=torso*1.2){cx.push(c0);r.push(torso*.4);continue}
        x0=op(x0+k,y)?x0+k:x0-k;let L=x0,Rr=x0;
        while(L>0&&(op(L-1,y)||op(L-2,y)))L--;while(Rr<W-1&&(op(Rr+1,y)||op(Rr+2,y)))Rr++;
        cx.push(Math.min(c0+torso*.5,Math.max(c0-torso*.5,(L+Rr)/2)));r.push(Math.min(cap,Math.max(torso*.35,(Rr-L+1)/2)));
      }
      const sm=a=>a.map((_,i)=>{let s=0,n=0;for(let j=i-3;j<=i+3;j++)if(j>=0&&j<R){s+=a[j];n++}return s/n});
      p={top:top/R,bot:(bot+1)/R,cx:sm(cx).map(v=>(v+.5)/W),r:sm(r).map(v=>v/W),torso:torso/W,R};
    }
  }catch(_){}
  NXT_PROF.set(id,p);return p;
}

function nxtLocal(fx,r){const f=fx.getBoundingClientRect(),sx=(fx.clientWidth||f.width)/Math.max(1,f.width),sy=(fx.clientHeight||f.height)/Math.max(1,f.height);return{x:(r.left-f.left)*sx,y:(r.top-f.top)*sy,w:r.width*sx,h:r.height*sy}}
function nxtMirrored(img,stop){let d=1;try{for(let e=img;e&&e!==stop;e=e.parentElement){const s=getComputedStyle(e);if(s.transform&&s.transform!=='none'&&new DOMMatrix(s.transform).a<0)d=-d;if(s.scale&&s.scale!=='none'&&parseFloat(s.scale)<0)d=-d}}catch(_){}return d<0}

// bề dày gốc của dây: 5–9% bề rộng thân (thân quá mảnh như hình nộm thì lấy 30% chiều cao), không mảnh hơn tg.minW
function nxtRW(tg){return Math.max(Math.max(tg.torsoW,tg.H*.3)*NXT_CFG.thick,tg.minW||0)}
// ---------- địch: đo một lần, mọi biến đổi do engine điều khiển (không đụng thuộc tính transform) ----------
class NxtTarget{
  constructor(T,fx){
    this.T=T;this.fx=fx;this.img=T.querySelector('img');this.inEl=T.querySelector('.in');
    this.old={tr:T.style.translate,ro:T.style.rotate,sc:T.style.scale,or:T.style.transformOrigin,fi:this.img?.style.filter||'',an:this.inEl?.style.animationPlayState||''};
    if(this.inEl)this.inEl.style.animationPlayState='paused';
    T.getAnimations().forEach(a=>a.cancel());
    this.box=nxtLocal(fx,this.img.getBoundingClientRect());this.mir=nxtMirrored(this.img,T.parentElement);
    const tb=nxtLocal(fx,T.getBoundingClientRect());
    this.prof=nxtProfile(this.img);
    this.O={x:this.box.x+this.box.w/2,y:this.box.y+this.box.h*this.prof.bot};          // gốc biến đổi: giữa hai bàn chân
    T.style.transformOrigin=`${this.O.x-tb.x}px ${this.O.y-tb.y}px`;
    this.s={x:0,y:0,rot:0,sx:1,sy:1,jx:0,jy:0};
  }
  apply(){const s=this.s;this.T.style.translate=`${s.x+s.jx}px ${s.y+s.jy}px`;this.T.style.rotate=s.rot+'deg';this.T.style.scale=`${s.sx} ${s.sy}`}
  tf(x,y){const s=this.s,dx=(x-this.O.x)*s.sx,dy=(y-this.O.y)*s.sy,c=Math.cos(s.rot*Math.PI/180),n=Math.sin(s.rot*Math.PI/180);
    return{x:this.O.x+dx*c-dy*n+s.x+s.jx,y:this.O.y+dx*n+dy*c+s.y+s.jy}}
  row(v){const p=this.prof,i=nxtClamp(v,0,.999)*p.R,j=Math.floor(i),f=i-j,k=Math.min(p.R-1,j+1),
    cx=p.cx[j]*(1-f)+p.cx[k]*f,r=p.r[j]*(1-f)+p.r[k]*f;return{x:this.box.x+this.box.w*(this.mir?1-cx:cx),r:this.box.w*r}}
  // v theo thân: 0 = đỉnh sprite, 1 = gót (đã bỏ phần trong suốt)
  V(v){const p=this.prof;return p.top+(p.bot-p.top)*v}
  Y(v){return this.box.y+this.box.h*this.V(v)}
  pt(v,u=0){const r=this.row(this.V(v));return this.tf(r.x+u*r.r,this.Y(v))}
  get H(){return this.box.h*(this.prof.bot-this.prof.top)*this.s.sy}
  get torsoW(){return this.box.w*this.prof.torso*2}
  chest(){return this.pt(.33)} waist(){return this.pt(.53)} feet(){return this.tf(this.row(this.V(.98)).x,this.O.y)}
  restore(){const o=this.old,T=this.T;T.style.translate=o.tr;T.style.rotate=o.ro;T.style.scale=o.sc;T.style.transformOrigin=o.or;
    if(this.img)this.img.style.filter=o.fi;if(this.inEl)this.inEl.style.animationPlayState=o.an}
}

// ---------- ảnh vẽ sẵn cho hạt và quầng (không shadowBlur) ----------
const NXT_SPR=(()=>{
  const mk=(s,f)=>{const c=document.createElement('canvas');c.width=c.height=s;f(c.getContext('2d'),s);return c};
  const rad=(stops)=>mk(64,(g,s)=>{const r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);stops.forEach(([o,c])=>r.addColorStop(o,c));g.fillStyle=r;g.fillRect(0,0,s,s)});
  return{
    ember:rad([[0,'rgba(255,230,240,1)'],[.25,'rgba(255,70,150,.9)'],[.6,'rgba(150,20,100,.35)'],[1,'rgba(110,10,80,0)']]),
    smoke:rad([[0,'rgba(22,4,26,.62)'],[.55,'rgba(40,8,40,.3)'],[1,'rgba(30,6,34,0)']]),
    pool:rad([[0,'rgba(6,0,8,.95)'],[.55,'rgba(36,4,34,.68)'],[.8,'rgba(160,16,100,.28)'],[1,'rgba(120,10,80,0)']]),
    halo:rad([[0,'rgba(190,110,255,.5)'],[.5,'rgba(150,60,240,.2)'],[1,'rgba(120,40,220,0)']]),
    petal:mk(32,(g)=>{g.translate(16,16);g.beginPath();g.moveTo(0,-13);g.bezierCurveTo(11,-8,10,8,0,13);g.bezierCurveTo(-7,6,-8,-7,0,-13);
      g.fillStyle='#120616';g.fill();g.lineWidth=1.6;g.strokeStyle='rgba(230,50,130,.9)';g.stroke();g.beginPath();g.moveTo(0,-10);g.quadraticCurveTo(3,0,0,10);g.strokeStyle='rgba(120,50,170,.8)';g.lineWidth=1;g.stroke()})
  };
})();

// ---------- dây: chuỗi điểm (x, y, z, s) từ gốc tới ngọn ----------
class NxtRope{
  constructor(o){Object.assign(this,{born:0,pool:0,dur:NXT_CFG.t.wrap,cinchAt:[],dissolveAt:Infinity,tense:0,seed:1,braid:null,w:1,dark:0},o);
    const rnd=nxtRand(this.seed),sp=NXT_CFG.spike;this.spikes=[];this.pulseSeed=rnd()*NXT_CFG.t.pulse;
    // gai cố định theo dây: vị trí theo độ dài (đơn vị bề dày), bên trái/phải xen kẽ, dài ngắn xen kẽ
    let s=sp.gap[0]*(1+rnd()),side=rnd()<.5?1:-1,i=0;
    while(s<400){this.spikes.push({u:s,side,len:(sp.len[0]+(sp.len[1]-sp.len[0])*(i%2?rnd()*.45:.55+rnd()*.45))*(i%sp.big===2?sp.bigK:1),lean:.28+rnd()*.4});
      s+=sp.gap[0]+(sp.gap[1]-sp.gap[0])*rnd();side=rnd()<.78?-side:side;i++}
  }
  tip(t){return nxtEase((t-this.born-this.pool)/this.dur)}
  // hệ số bán kính: lỏng 1.25 khi quấn -> siết 0.92 -> nảy về 1.0 -> thở
  rk(t){const c=NXT_CFG.cinch,T=NXT_CFG.t.cinch;let k=c.loose;
    const last=this.cinchAt.filter(x=>x<=t).pop();
    if(last!==undefined){const p=(t-last)/T;
      if(p<.45)k=(this.cinchAt.length>1&&last!==this.cinchAt[0]?1:c.loose)+(c.low-(this.cinchAt.length>1&&last!==this.cinchAt[0]?1:c.loose))*nxtSmooth(p/.45);
      else if(p<1)k=c.low+(1-c.low)*nxtSmooth((p-.45)/.55);
      else k=1+NXT_CFG.breathe.amp*Math.sin((t-last)*2*Math.PI/NXT_CFG.breathe.period)}
    return k}
}

// ---------- vẽ một dây: tách lớp sau / trước, 4 lớp nét, gai móc, xung sáng, vết nứt ----------
function nxtDraw(sys,pts,o){
  if(pts.length<2)return;
  const {from=0,to=1,w0,taper=NXT_CFG.taper,tense=0,crack=-1,pulses=[],spikes=null,tip=1,braid=null,alpha=1,shadow=true,knot=NXT_CFG.knot,kph=0}=o;
  // độ dài tích luỹ (px) để đặt gai và bện theo độ dài thật
  const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
  const tot=L[L.length-1]||1;
  const N=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1;return{x:-dy/l,y:dx/l,tx:dx/l,ty:dy/l}});
  const wAt=s=>w0*(1-(1-taper)*s)*(1-.38*tense);
  // sần: bề dày dao động theo độ dài thật (đốt, mấu như cành gai già)
  const kn=l=>1+knot*Math.sin(l/(w0*1.9)+kph)*(.6+.4*Math.sin(l/(w0*.7)+kph*2.3));
  const runs={b:[],f:[]};
  let cur=null;
  for(let i=1;i<pts.length;i++){
    const s=L[i]/tot,s0=L[i-1]/tot;if(s<from||s0>to)continue;
    const z=(pts[i].z+pts[i-1].z)/2,lay=z<0?'b':'f';
    if(!cur||cur.lay!==lay||cur.n>=4){if(cur)runs[cur.lay].push(cur);cur={lay,p:[pts[i-1]],nn:[N[i-1]],n:0,s:(s+s0)/2,l:L[i-1]}}
    cur.p.push(pts[i]);cur.nn.push(N[i]);cur.n++;cur.s=(cur.s+s)/2;
  }
  if(cur)runs[cur.lay].push(cur);
  for(const lay of ['b','f']){
    const g=lay==='b'?sys.gb:sys.gf,R=runs[lay];if(!R.length)continue;const back=lay==='b',k=back?NXT_CFG.backThin:1;
    g.save();g.globalAlpha=alpha;g.lineCap='round';g.lineJoin='round';
    const pass=(color,mul,off=0)=>{g.strokeStyle=color;for(const r of R){const w=wAt(r.s)*k*kn(r.l);g.lineWidth=Math.max(.8,w*mul);g.beginPath();
      r.p.forEach((p,j)=>{const x=p.x+r.nn[j].x*w*off,y=p.y+r.nn[j].y*w*off;j?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}};
    // bóng dây ép trên người địch (chỉ lớp trước, cắt theo hình sprite ở bước sau)
    if(!back&&shadow&&sys.gs){const s=sys.gs;s.lineCap='round';s.strokeStyle='rgba(0,0,0,1)';
      for(const r of R){const w=wAt(r.s);s.lineWidth=w*2.3;s.beginPath();r.p.forEach((p,j)=>{j?s.lineTo(p.x,p.y+w*.45):s.moveTo(p.x,p.y+w*.45)});s.stroke()}}
    pass(`rgba(${NXT_CFG.glow},${back?.12:.22})`,back?2.3:2.9);
    pass(NXT_CFG.outline,1.45);
    pass(back?NXT_CFG.bodyBack:NXT_CFG.body,1);
    if(!back){pass(NXT_CFG.inner,.5,.14);pass(NXT_CFG.rim,.11,-.38);pass(NXT_CFG.hi,.035,-.4)}else pass(NXT_CFG.hiBack,.13,-.34);
    g.restore();
  }
  // gai móc câu: cố định theo độ dài, bật ra sau khi đầu dây đi qua
  if(spikes){
    const paths={b:new Path2D(),f:new Path2D()},tips={b:new Path2D(),f:new Path2D()};let any={b:0,f:0};
    for(const sp of spikes){
      const px=sp.u*w0;if(px>tot)break;const s=px/tot;if(s<from||s>to||s>tip-.01)continue;
      const a=nxtClamp((tip-s)/.07);if(a<=0)continue;
      let i=1;while(i<L.length-1&&L[i]<px)i++;const f=(px-L[i-1])/Math.max(1e-6,L[i]-L[i-1]),p0=pts[i-1],p1=pts[i];
      const x=p0.x+(p1.x-p0.x)*f,y=p0.y+(p1.y-p0.y)*f,z=p0.z+(p1.z-p0.z)*f,n=N[i],lay=z<0?'b':'f';
      const w=wAt(s)*(lay==='b'?NXT_CFG.backThin:1),len=sp.len*Math.max(w,w0*.45)*a,bx=x+n.x*sp.side*w*.4,by=y+n.y*sp.side*w*.4,
        ex=bx+n.x*sp.side*len-n.tx*len*sp.lean,ey=by+n.y*sp.side*len-n.ty*len*sp.lean,P=paths[lay];
      P.moveTo(bx+n.tx*w*.42,by+n.ty*w*.42);
      P.quadraticCurveTo(bx+n.x*sp.side*len*.62+n.tx*len*.12,by+n.y*sp.side*len*.62+n.ty*len*.12,ex,ey);
      P.quadraticCurveTo(bx+n.x*sp.side*len*.3-n.tx*w*.1,by+n.y*sp.side*len*.3-n.ty*w*.1,bx-n.tx*w*.42,by-n.ty*w*.42);P.closePath();any[lay]=1;
      // mũi gai sáng (40% cuối)
      const mx=bx+n.x*sp.side*len*.6-n.tx*len*sp.lean*.6,my=by+n.y*sp.side*len*.6-n.ty*len*sp.lean*.6,Q=tips[lay];
      Q.moveTo(mx+n.tx*w*.2,my+n.ty*w*.2);Q.lineTo(ex,ey);Q.lineTo(mx-n.tx*w*.16,my-n.ty*w*.16);Q.closePath();
    }
    for(const lay of ['b','f'])if(any[lay]){const g=lay==='b'?sys.gb:sys.gf,B=lay==='b';g.save();g.globalAlpha=alpha;
      g.fillStyle=B?NXT_CFG.bodyBack:NXT_CFG.body;g.fill(paths[lay]);
      g.fillStyle=B?NXT_CFG.thornTipBack:NXT_CFG.thornTip;g.fill(tips[lay]);
      g.lineWidth=B?.8:1.1;g.strokeStyle=B?NXT_CFG.thornLineBack:NXT_CFG.thornLine;g.stroke(paths[lay]);g.restore()}
  }
  // hai dây nhỏ bện quanh dây chính ở chỗ chịu lực
  if(braid){
    for(const ph of [0,Math.PI]){
      const segs={b:[],f:[]};
      for(let i=0;i<pts.length;i++){const s=L[i]/tot;if(s<Math.max(from,braid[0])||s>Math.min(to,braid[1],tip))continue;
        const w=wAt(s),q=L[i]/(w*1.15)+ph,off=Math.sin(q)*w*.62,zz=Math.cos(q)<0||pts[i].z<0?'b':'f';
        segs[zz].push({x:pts[i].x+N[i].x*off,y:pts[i].y+N[i].y*off,brk:segs[zz].lastI!==i-1});segs[zz].lastI=i}
      for(const lay of ['b','f']){const g=lay==='b'?sys.gb:sys.gf,S=segs[lay];if(S.length<2)continue;g.save();g.globalAlpha=alpha;g.lineCap='round';
        for(const [col,wm] of [[lay==='b'?NXT_CFG.edgeBack:NXT_CFG.edge,.42],[NXT_CFG.core,.24]]){g.strokeStyle=col;g.lineWidth=Math.max(.7,w0*wm);g.beginPath();
          S.forEach((p,j)=>{p.brk||!j?g.moveTo(p.x,p.y):g.lineTo(p.x,p.y)});g.stroke()}g.restore()}
    }
  }
  // xung sáng chạy dọc dây về phía địch
  if(pulses.length){const g=sys.gf;g.save();g.lineCap='round';
    for(const ps of pulses){if(ps<from||ps>Math.min(to,tip))continue;
      for(const [col,wm] of [[`rgba(${NXT_CFG.glow},.4)`,2.4],['rgba(255,110,180,.95)',.5]]){g.strokeStyle=col;g.beginPath();let st=0;
        for(let i=0;i<pts.length;i++){const s=L[i]/tot;if(Math.abs(s-ps)>.045)continue;g.lineWidth=wAt(s)*wm;st++?g.lineTo(pts[i].x,pts[i].y):g.moveTo(pts[i].x,pts[i].y)}g.stroke()}}
    g.restore()}
  // vết nứt sáng tím chạy từ gốc tới ngọn
  if(crack>0){const g=sys.gf;g.save();g.lineCap='round';g.strokeStyle='rgba(255,96,170,.95)';
    for(let i=1;i<pts.length;i++){const s=L[i]/tot;if(s<from||s>Math.min(crack,to))continue;const w=wAt(s),zz=(i*7919)%5-2;
      g.lineWidth=Math.max(.8,w*.22);g.beginPath();g.moveTo(pts[i-1].x+N[i].x*w*.25*zz/2,pts[i-1].y+N[i].y*w*.25*zz/2);g.lineTo(pts[i].x-N[i].x*w*.2*zz/2,pts[i].y-N[i].y*w*.2*zz/2);g.stroke()}
    g.restore()}
  return {L,tot};
}
// điểm tại vị trí s (0..1) trên chuỗi điểm
function nxtAt(pts,s){const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
  const want=s*L[L.length-1];let i=1;while(i<L.length-1&&L[i]<want)i++;const f=(want-L[i-1])/Math.max(1e-6,L[i]-L[i-1]),a=pts[i-1],b=pts[i];
  return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f}}

// ---------- hệ thống: canvas, dây, lồng, hạt; một vòng vẽ mỗi khung hình ----------
class NxtSystem{
  constructor(fx,cam,d){
    this.fx=fx;this.d=d;this.ropes=[];this.cages=[];this.parts=[];this.rings=[];this.pools=[];this.wings=null;this.drag=null;
    const W=fx.clientWidth,H=fx.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1);this.W=W;this.H=H;this.dpr=dpr;
    const mk=(z,parent,before)=>{const c=document.createElement('canvas');c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);
      c.style.cssText=`position:absolute;left:${fx.offsetLeft}px;top:${fx.offsetTop}px;width:${W}px;height:${H}px;pointer-events:none`+(z==null?'':`;z-index:${z}`);
      if(parent===fx)c.style.left=c.style.top='0px';before?parent.insertBefore(c,before):parent.appendChild(c);return c};
    this.cb=mk(null,cam,cam.querySelector('.ch'));   // sau sprite địch (z tự động, đứng trước .ch trong DOM)
    if(!NXT_LOW)this.cb.style.filter=NXT_CFG.canvasGlow;   // máy yếu: bỏ quầng sáng (bộ lọc tốn GPU)
    this.ca=mk(6,fx);                              // aura Nyxaria, bóng cánh gai sau ngai
    this.cf=mk(11,fx);                             // trước sprite địch
    if(!NXT_LOW)this.cf.style.filter=NXT_CFG.canvasGlow;
    this.cs=document.createElement('canvas');this.cs.width=this.cf.width;this.cs.height=this.cf.height;
    this.gb=this.cb.getContext('2d');this.ga=this.ca.getContext('2d');this.gf=this.cf.getContext('2d');this.gs=this.cs.getContext('2d');
    this.maxP=NXT_LOW?NXT_CFG.particles.low:NXT_CFG.particles.max;
  }
  get els(){return[this.cb,this.ca,this.cf]}
  destroy(){this.els.forEach(c=>c.remove());this.ropes=[];this.cages=[];this.parts=[]}
  add(r){this.ropes.push(r);return r}
  // ---- hạt: tàn tím bay lên, khói bóng đêm, cánh hồng đen, bụi kéo lê ----
  spawn(kind,x,y,o={}){
    if(this.parts.length>=this.maxP){if(kind==='ember'||kind==='smoke')return;this.parts.shift()}
    const r=Math.random;
    const P={kind,x,y,t:0,life:o.life||(kind==='petal'?1.1:kind==='smoke'?1.3:kind==='dust'?.6:.9),
      vx:o.vx??(r()-.5)*30,vy:o.vy??(kind==='petal'?-20-r()*40:kind==='dust'?-8-r()*10:-35-r()*45),
      s:o.s||(kind==='smoke'?28+r()*26:kind==='petal'?8+r()*6:kind==='dust'?18+r()*14:5+r()*5),rot:r()*6.3,vr:(r()-.5)*6,front:o.front??true};
    this.parts.push(P)}
  ring(x,y,rx,o={}){this.rings.push({x,y,rx,t:0,life:o.life||.42,ry:o.ry||.32})}
  pool(get,born,life=Infinity){const p={get,born,life,end:Infinity};this.pools.push(p);return p}
  // ---- khung vẽ ----
  frame(t,dt,tg){
    const {gb,gf,gs,ga,dpr}=this;
    for(const g of [gb,gf,gs,ga]){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,this.cf.width,this.cf.height);g.setTransform(dpr,0,0,dpr,0,0)}
    // vũng bóng loang dưới chân
    for(const p of this.pools){const q=nxtEase((t-p.born)/NXT_CFG.t.pool),e=1-nxtClamp((t-p.end)/.3);if(q<=0||e<=0)continue;const o=p.get();
      gb.save();gb.globalAlpha=.9*e;gb.translate(o.x,o.y);gb.scale(1,.26);const s=o.r*2.2*q;gb.drawImage(NXT_SPR.pool,-s,-s,s*2,s*2);gb.restore()}
    if(this.wings)this.wings(ga,t);
    for(const r of this.ropes)r.draw(this,t);
    for(const c of this.cages)c.draw(this,t);
    // bóng dây trên người địch: chỉ giữ trong hình sprite
    if(tg&&tg.img&&tg.img.complete){gs.save();gs.setTransform(dpr,0,0,dpr,0,0);gs.globalCompositeOperation='destination-in';
      const s=tg.s,b=tg.box;gs.translate(tg.O.x+s.x+s.jx,tg.O.y+s.y+s.jy);gs.rotate(s.rot*Math.PI/180);gs.scale(s.sx,s.sy);gs.translate(-tg.O.x,-tg.O.y);
      if(tg.mir){gs.translate(b.x*2+b.w,0);gs.scale(-1,1)}
      try{gs.drawImage(tg.img,b.x,b.y,b.w,b.h)}catch(_){}gs.restore();
      gf.save();gf.setTransform(1,0,0,1,0,0);gf.globalCompositeOperation='destination-over';gf.globalAlpha=NXT_CFG.drop;gf.drawImage(this.cs,0,0);gf.restore()}
    // vòng aura nổ ra khi siết
    this.rings=this.rings.filter(R=>{R.t+=dt;const q=R.t/R.life;if(q>=1)return false;const rx=R.rx*(.45+.9*nxtEase(q)),a=1-q;
      for(const [g,front] of [[gb,0],[gf,1]]){g.save();g.lineCap='round';
        for(const [col,w] of [[`rgba(${NXT_CFG.glow},${.3*a})`,10],[`rgba(255,90,170,${.85*a})`,2.2]]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();
          g.ellipse(R.x,R.y,rx,rx*R.ry,0,front?0:Math.PI,front?Math.PI:Math.PI*2);g.stroke()}g.restore()}return true});
    // hạt
    this.parts=this.parts.filter(P=>{P.t+=dt;if(P.t>=P.life)return false;const q=P.t/P.life;P.x+=P.vx*dt;P.y+=P.vy*dt;P.rot+=P.vr*dt;
      if(P.kind==='petal'){P.vy+=60*dt;P.vx*=.985}
      const g=P.front?gf:gb,img=NXT_SPR[P.kind==='dust'?'smoke':P.kind];g.save();
      g.globalAlpha=P.kind==='ember'?(1-q):P.kind==='smoke'?.75*(1-q)*Math.min(1,q*4):P.kind==='dust'?.8*(1-q):(1-q*q);
      g.translate(P.x,P.y);g.rotate(P.rot);const s=P.s*(P.kind==='smoke'||P.kind==='dust'?(.6+q*.8):1);g.drawImage(img,-s/2,-s/2,s,s);g.restore();return true});
  }
}

// ---------- các loại dây ----------
// 1) Quấn thân: đi từ vũng bóng dưới chân, xoắn qua cổ chân, đùi, eo, ngực + hai tay
function nxtWrap(tg,o={}){
  const C=NXT_CFG,samples=[],bands=o.bands||C.bands;let a=Math.PI*.5;
  const lead=o.lead===false?[]:[{v:1.04,u:.3,z:1},{v:1.0,u:.15,z:1}];
  for(let bi=0;bi<bands.length;bi++){const B=bands[bi],n=Math.round(B.turns*26);
    for(let i=0;i<=n;i++){const q=i/n;samples.push({a:a+q*B.turns*Math.PI*2,v:B.v0+(B.v1-B.v0)*q,rk:B.rk,w:B.w})}
    a+=B.turns*Math.PI*2;
    const nb=bands[bi+1];if(nb){const m=14;for(let i=1;i<m;i++){const q=i/m;samples.push({a:a+q*Math.PI,v:B.v1+(nb.v0-B.v1)*q,rk:B.rk+(nb.rk-B.rk)*q,w:1})}a+=Math.PI}
  }
  const R=new NxtRope({seed:o.seed||7,pool:o.lead===false?0:C.t.pool,dur:o.dur||C.t.wrap,braid:[.82,1],...o});
  R.points=(t)=>{const k=R.rk(t),pts=[],w=nxtRW(tg);
    for(const L of lead){const r=tg.row(tg.V(L.v>1?1:L.v));const p=tg.tf(r.x+L.u*r.r,tg.Y(Math.min(1,L.v))+(L.v>1?tg.box.h*.02:0));pts.push({...p,z:L.z})}
    for(const s of samples){const r=tg.row(tg.V(s.v)),rr=r.r*s.rk*k+w*.5,c=Math.cos(s.a),sn=Math.sin(s.a),
      p=tg.tf(r.x+rr*c,tg.Y(s.v)+rr*C.tilt*sn);pts.push({...p,z:sn})}
    return pts};
  R.draw=(sys,t)=>nxtRopeDraw(sys,R,t,nxtRW(tg)*R.w);
  return R;
}
// 2) Hai dây chéo trước ngực, vòng ra sau lưng ở hai đầu
function nxtCross(tg,flip,o={}){
  const C=NXT_CFG,R=new NxtRope({seed:flip?31:17,pool:0,dur:.22,...o});
  R.points=t=>{const k=R.rk(t),pts=[],w=nxtRW(tg)*.8;
    for(let i=0;i<=44;i++){const q=i/44,a=flip?Math.PI+.7-q*(Math.PI+1.4):-.7+q*(Math.PI+1.4),v=.25+q*.3,r=tg.row(tg.V(v)),rr=r.r*1.16*k+w*.5,sn=Math.sin(a);
      const p=tg.tf(r.x+rr*Math.cos(a),tg.Y(v)+rr*C.tilt*sn);pts.push({...p,z:sn})}return pts};
  R.draw=(sys,t)=>nxtRopeDraw(sys,R,t,nxtRW(tg)*.8);
  return R;
}
// 3) Dây kéo / roi: từ một điểm nguồn (lòng bàn tay, cán roi, bóng ngai) tới điểm bám trên địch,
//    võng xuống khi chùng, thẳng và mảnh lại khi căng; có thể quấn quanh tay/chân ở cuối
function nxtTether(src,dst,o={}){
  const C=NXT_CFG,R=new NxtRope({seed:o.seed||53,pool:o.pool||0,dur:o.dur||C.t.tether,braid:o.braid===undefined?[.72,1]:o.braid,...o});
  R.slack=o.slack??.22;R.limb=o.limb||null;R.ground=o.ground||null;
  R.points=t=>{const a=src(),b=dst(),pts=[],ten=R.tense,dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)||1,
    sag=(1-ten)*dist*R.slack,wob=(1-ten)*Math.sin(t*5+R.seed)*dist*.02,n=34;
    if(R.ground!==null){ // bò dọc mặt sàn rồi vươn lên
      const g=R.ground,c1={x:a.x+dx*.55,y:g},c2={x:b.x-dx*.12,y:b.y+(g-b.y)*.45};
      for(let i=0;i<=n;i++){const q=i/n,u=1-q,x=u*u*u*a.x+3*u*u*q*c1.x+3*u*q*q*c2.x+q*q*q*b.x,y=u*u*u*a.y+3*u*u*q*c1.y+3*u*q*q*c2.y+q*q*q*b.y;pts.push({x:x+Math.sin(q*9+t*4)*(1-ten)*2,y,z:.5})}
    }else for(let i=0;i<=n;i++){const q=i/n;pts.push({x:a.x+dx*q-dy/dist*wob*Math.sin(q*Math.PI),y:a.y+dy*q+sag*Math.sin(q*Math.PI)+dx/dist*wob*Math.sin(q*Math.PI*2),z:.5})}
    if(R.limb){const L=R.limb(),rr=L.r*R.rk(t),a0=Math.atan2(1,0);for(let i=1;i<=30;i++){const q=i/30,an=a0+q*Math.PI*2*1.6,sn=Math.sin(an);
      pts.push({x:L.x+rr*Math.cos(an),y:L.y+rr*.34*sn+(q-.5)*rr*1.1,z:sn})}}
    return pts};
  R.draw=(sys,t)=>nxtRopeDraw(sys,R,t,R.w0f?R.w0f():8);
  return R;
}
// vẽ chung cho mọi dây: mọc, quấn, siết, giữ (xung sáng), nứt và vỡ thành cánh hồng
function nxtRopeDraw(sys,R,t,w0){
  if(t<R.born)return;const tip=R.tip(t);if(tip<=0)return;
  const pts=R.points(t);let from=0,crack=-1,alpha=1;
  if(t>R.dissolveAt){const q=(t-R.dissolveAt);crack=nxtEase(q/NXT_CFG.t.crack);
    if(q>NXT_CFG.t.crack){const b=(q-NXT_CFG.t.crack)/NXT_CFG.t.burst;from=nxtSmooth(b);if(b>=1){R.dead=true;return}
      // vỡ: rắc cánh hồng đen và tàn tím ở chỗ vừa gãy
      if(Math.random()<.9){const p=nxtAt(pts,Math.min(.999,from+.02));sys.spawn('petal',p.x,p.y,{front:p.z>=0});if(Math.random()<.6)sys.spawn('ember',p.x,p.y,{front:p.z>=0})}}}
  const pulses=[];if(R.hold!==false&&tip>=1&&t<R.dissolveAt){const P=NXT_CFG.t.pulse;const ph=((t+R.pulseSeed)%P)/P;pulses.push(R.pulseDir<0?1-ph:ph)}
  R.last=nxtDraw(sys,pts,{from,to:tip,tip,w0:w0*(R.thin||1),tense:R.tense,crack,pulses,spikes:R.spikes,braid:R.braid,alpha,kph:R.seed||0});
  // khói và tàn bốc lên từ dây khi đang giữ
  if(tip>=1&&t<R.dissolveAt&&Math.random()<(NXT_LOW?.12:.28)){const p=nxtAt(pts,Math.random());sys.spawn(Math.random()<.65?'ember':'smoke',p.x,p.y,{front:p.z>=0})}
  R.pts=pts;
}

// ---------- Ngục Vườn Gai Đen: lồng vuốt gai quanh đối thủ ----------
// song gai đen to như vuốt mọc từ đất nứt, phình ra rồi quặp qua đỉnh, mũi chúc xuống đầu địch (mỗi song cao thấp, quặp khác nhau);
// dây gai xoắn ốc siết quanh; gai đất trồi quanh chân; khi rung / siết, gai đâm từ song vào trong. Nửa sau vẽ sau đối thủ.
class NxtCage{
  constructor(tg,o={}){Object.assign(this,{tg,born:0,grow:1,sq:1,dissolveAt:Infinity,rattle:[]},o);const C=NXT_CFG.cage,rn=nxtRand(4242);
    // song: xen kẽ lớn nhỏ, song trước mọc trước, góc lệch ngẫu nhiên cho khỏi đều như lồng chim
    this.bars=Array.from({length:C.bars},(_,i)=>{const th=Math.PI/2+(i+(rn()-.5)*.35)/C.bars*Math.PI*2,big=i%2===0;
      return Object.assign(new NxtRope({seed:101+i*13}),{th,idx:i,big,delay:(1-Math.sin(th))*.5*C.stagger*C.bars,lean:(rn()-.5)*.16,
        hk:big?.94+rn()*.06:.78+rn()*.1,cr:C.cross*(big?1:.9)+(rn()-.5)*.1})});
    this.vines=Array.from({length:C.vines},(_,i)=>Object.assign(new NxtRope({seed:500+i*31}),{idx:i,th0:Math.PI/2+i/C.vines*Math.PI*2,dir:i%2?-1:1,turns:1.05+rn()*.3,v1:.6+rn()*.14}));
    this.spikes=Array.from({length:C.spikes},(_,i)=>({th:(i+rn()*.7)/C.spikes*Math.PI*2,r:1.02+rn()*.28,h:.07+rn()*.13,w:.07+rn()*.05,lean:.25+rn()*.45,dl:rn()*.25}));
    this.cracks=Array.from({length:C.cracks},(_,i)=>{const th=(i+rn()*.8)/C.cracks*Math.PI*2,pts=[];let r=.2,a=th;
      while(r<1.45){pts.push([r,a]);r+=.13+rn()*.12;a+=(rn()-.5)*.28}return{pts,w:.6+rn()*.6}});
    this.stakes=[];this.bars.forEach(b=>{if(Math.abs(Math.cos(b.th))<.3)return;[.3+rn()*.08,.52+rn()*.1].forEach((v,k)=>this.stakes.push({b,v,k,len:.75+rn()*.4,ph:rn()*6}))});
    this.all=[...this.bars,...this.vines]}
  shake(t,dirX,dirY){this.rattle.push({t,dx:dirX,dy:dirY})}
  geom(){const tg=this.tg,f=tg.feet(),C=NXT_CFG.cage,R=Math.max(tg.H*C.r,tg.torsoW*C.rTorso)*this.sq,Hc=tg.H*C.height*(.92+.08*this.sq);
    return{f,R,ry:R*C.ry,Hc,top:f.y-Hc}}
  // song: thân phình (barrel) rồi vòm quặp: r đi qua 0 (vượt tâm), độ cao lên đỉnh rồi chúc xuống ở mũi
  prof(v,b){const C=NXT_CFG.cage,v0=1-C.dome;if(v<v0)return{r:1+C.bulge*Math.sin(Math.PI*v/v0),h:v*b.hk};
    const q=(v-v0)/C.dome;return{r:Math.cos(q*Math.PI/2*b.cr),h:(v0+C.dome*Math.sin(q*Math.PI*.8)/Math.sin(Math.PI*.4))*b.hk}}
  pt(G,th,P,j=0){const c=Math.cos(th),s=Math.sin(th);
    return{x:G.f.x+G.R*P.r*c+j*P.h,y:G.f.y-G.Hc*P.h+G.ry*P.r*s,z:P.r*s<0?-1:1}}
  jit(t,th,w0){let j=0;const c=Math.cos(th),s=Math.sin(th);
    for(const r of this.rattle){const q=(t-r.t)/.3;if(q<0||q>1)continue;j+=Math.sin((t-r.t)*60+th*5)*(1-q)*(Math.abs(c*r.dx+s*r.dy*.3)+.3)*w0*2.2}return j}
  // độ đâm của gai vào trong: nhú khi lồng khép, đâm mạnh khi rung, đâm hết khi siết
  stab(t){let e=0;for(const r of this.rattle){const q=(t-r.t)/.45;if(q<0||q>1)continue;e=Math.max(e,q<.15?q/.15:1-nxtSmooth((q-.15)/.85))}
    return Math.max(e*.85,nxtClamp((1-this.sq)/.2))}
  // tan: nứt rồi vỡ từ gốc lên, rơi cánh hoa
  fade(sys,b,t,pts){let from=0,crack=-1;if(t<=this.dissolveAt)return{from,crack};const q=t-this.dissolveAt+(b.dl||0);crack=nxtEase(q/NXT_CFG.t.crack);
    if(q>NXT_CFG.t.crack){from=nxtSmooth((q-NXT_CFG.t.crack)/NXT_CFG.t.burst);if(from>=1){b.dead=true;return null}
      if(Math.random()<.45){const pp=nxtAt(pts,Math.min(.99,from+.03));sys.spawn(Math.random()<.6?'petal':'ember',pp.x,pp.y,{front:pp.z>=0})}}
    return{from,crack}}
  // một chiếc gai nhọn (đế rộng, mũi cong) từ (x,y) theo hướng (ux,uy), dài L, đế rộng W
  thorn(g,x,y,ux,uy,L,W,bend,a){const nx=-uy,ny=ux,ex=x+ux*L+nx*bend*L,ey=y+uy*L+ny*bend*L;
    g.save();g.globalAlpha=a;g.beginPath();g.moveTo(x+nx*W,y+ny*W);g.quadraticCurveTo(x+ux*L*.55+nx*(W*.5+bend*L*.5),y+uy*L*.55+ny*(W*.5+bend*L*.5),ex,ey);
    g.quadraticCurveTo(x+ux*L*.5-nx*W*.3+nx*bend*L*.3,y+uy*L*.5-ny*W*.3+ny*bend*L*.3,x-nx*W,y-ny*W);g.closePath();
    g.fillStyle=NXT_CFG.body;g.fill();g.lineWidth=Math.max(1,W*.22);g.strokeStyle=NXT_CFG.outline;g.stroke();
    // mũi đỏ rực (35% cuối) và đường sáng một mép
    const mx=x+ux*L*.65+nx*bend*L*.5,my=y+uy*L*.65+ny*bend*L*.5;g.beginPath();g.moveTo(mx+nx*W*.3,my+ny*W*.3);g.lineTo(ex,ey);g.lineTo(mx-nx*W*.25,my-ny*W*.25);g.closePath();
    g.fillStyle=NXT_CFG.thornTip;g.fill();
    g.beginPath();g.moveTo(x+nx*W*.6,y+ny*W*.6);g.quadraticCurveTo(x+ux*L*.5+nx*(W*.3+bend*L*.4),y+uy*L*.5+ny*(W*.3+bend*L*.4),ex,ey);g.lineWidth=Math.max(.7,W*.1);g.strokeStyle=NXT_CFG.rim;g.stroke();g.restore()}
  draw(sys,t){
    if(t<this.born)return;const G=this.geom(),C=NXT_CFG.cage,tg=this.tg,T=t-this.born,gr=Math.max(.2,this.grow);
    const w0=Math.max(nxtRW(tg)*C.thick,tg.H*C.minW);
    const ph=(a,b)=>nxtEase((T/gr-a)/(b-a));   // tiến độ của một pha trong thời gian dựng lồng
    const alive=t<this.dissolveAt?1:Math.max(0,1-(t-this.dissolveAt)/(NXT_CFG.t.crack+NXT_CFG.t.burst));
    const st=this.stab(t),plane=(r,a)=>({x:G.f.x+G.R*r*Math.cos(a),y:G.f.y+G.ry*r*Math.sin(a)});
    // đất nứt: khe đen, lõi đỏ máu, loang ra từ chân địch
    const ck=ph(0,.4)*alive;if(ck>0){const g=sys.gb;g.save();g.lineCap='round';g.lineJoin='round';
      for(const [col,wm] of [['rgba(4,0,6,.92)',3.2],[`rgba(${NXT_CFG.glow},.45)`,2.2],['rgba(255,60,140,.9)',.8]]){g.strokeStyle=col;
        for(const c of this.cracks){const n=Math.max(2,Math.ceil(c.pts.length*ck));g.lineWidth=Math.max(.7,w0*.11*c.w*wm);g.beginPath();
          c.pts.slice(0,n).forEach(([r,a],i)=>{const p=plane(r,a);i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y)});g.stroke()}}
      g.restore()}
    // khí độc đỏ tím bên trong lồng (sau đối thủ), đập mạnh khi bị đâm
    const glow=ph(.2,.9)*alive;if(glow>0){const g=sys.gb,cx=G.f.x,cy=G.f.y-G.Hc*.42,rr=Math.max(G.R,G.Hc*.5);
      g.save();g.globalAlpha=glow*(.6+.12*Math.sin(t*6)+.35*st);const gd=g.createRadialGradient(cx,cy,rr*.05,cx,cy,rr*1.05);
      gd.addColorStop(0,'rgba(200,20,110,.42)');gd.addColorStop(.45,`rgba(${NXT_CFG.glow},.26)`);gd.addColorStop(.8,'rgba(20,0,24,.22)');gd.addColorStop(1,'rgba(20,0,24,0)');
      g.fillStyle=gd;g.beginPath();g.ellipse(cx,cy,G.R*1.1,G.Hc*.6,0,0,Math.PI*2);g.fill();g.restore();
      if(t<this.dissolveAt&&Math.random()<(NXT_LOW?.1:.25))sys.spawn('smoke',cx+(Math.random()-.5)*G.R,G.f.y-Math.random()*G.Hc*.5,{front:false,vy:-25})}
    // gai đất trồi quanh chân (vọt lên quá đà rồi đứng)
    for(const S of this.spikes){let p=(T/gr-S.dl*.4)/.3;if(p<=0)continue;p=p<1?1-Math.pow(1-p,3)*(1-1.5*p*(1-p)):1;p*=alive;if(p<=0)continue;
      const b=plane(S.r,S.th),z=Math.sin(S.th),g=z<0?sys.gb:sys.gf,L=G.Hc*S.h*p,ux=Math.cos(S.th)*S.lean,uy=-1,l=Math.hypot(ux,uy);
      this.thorn(g,b.x,b.y,ux/l,uy/l,L,w0*S.w*7*Math.max(.3,p),Math.cos(S.th)*.08,1)}
    // song vuốt gai
    const barPts=new Map();
    for(const b of this.bars){if(b.dead)continue;const p=nxtEase((T-b.delay)/(gr*.72));if(p<=0)continue;
      const j=this.jit(t,b.th,w0),pts=[],tw=C.twist*(b.idx%2?1:-1);
      for(let i=0;i<=40;i++){const v=i/40,th=b.th+b.lean*Math.sin(v*Math.PI)+tw*Math.sin(v*Math.PI*1.5)*(1-v*.6);pts.push(this.pt(G,th,this.prof(v*.99,b),j))}
      barPts.set(b,pts);const F=this.fade(sys,b,t,pts);if(!F)continue;
      nxtDraw(sys,pts,{from:F.from,to:p,tip:p,w0:w0*(b.big?1.12:.82),taper:.1,knot:.16,kph:b.idx*1.7,crack:F.crack,spikes:b.spikes,shadow:Math.sin(b.th)>=0})}
    // gai đâm vào trong từ song hai bên: nhú khi khép, đâm khi rung / siết
    const out=ph(.85,1)*alive;if(out>0)for(const S of this.stakes){const pts=barPts.get(S.b);if(!pts||S.b.dead)continue;
      const P=this.prof(S.v,S.b),q=this.pt(G,S.b.th,P,this.jit(t,S.b.th,w0)),c=Math.cos(S.b.th),s=Math.sin(S.b.th);
      let ux=-c,uy=-s*C.ry*.6+(S.k?.12:-.08);const l=Math.hypot(ux,uy);ux/=l;uy/=l;
      const e=out*(.28+.72*st)+.04*Math.sin(t*9+S.ph),L=G.R*C.stake*S.len*e;if(L<2)continue;
      this.thorn(q.z<0?sys.gb:sys.gf,q.x,q.y,ux,uy,L,w0*.42,(S.k?-1:1)*.1,1)}
    // dây gai xoắn ốc siết quanh lồng (từ đất quấn lên)
    for(const b of this.vines){if(b.dead)continue;const p=ph(.38+b.idx*.08,.9+b.idx*.03);if(p<=0)continue;
      const pts=[];for(let i=0;i<=90;i++){const u=i/90,th=b.th0+b.dir*u*b.turns*Math.PI*2,v=.03+u*b.v1+.025*Math.sin(u*11+b.idx),Pb=this.prof(v,{hk:1,cr:1});
        pts.push(this.pt(G,th,{r:Pb.r*1.03,h:Pb.h},this.jit(t,th,w0)*.6))}
      const F=this.fade(sys,b,t,pts);if(!F)continue;
      nxtDraw(sys,pts,{from:F.from,to:p,tip:p,w0:w0*.38,taper:.5,knot:.22,kph:b.idx*2.1,crack:F.crack,spikes:b.spikes,shadow:true})}
    // tàn đỏ bay quanh lồng
    if(t<this.dissolveAt&&T>gr*.5&&Math.random()<(NXT_LOW?.15:.4)){const th=Math.random()*Math.PI*2,q=this.pt(G,th,this.prof(Math.random()*.6,{hk:1,cr:1}));sys.spawn('ember',q.x,q.y,{front:q.z>=0})}
    if(this.all.every(b=>b.dead))this.dead=true;
  }
}
