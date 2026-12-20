/* =====================================================================
 *  CAELOR – cung thủ tình yêu (gói caelor.zip, bản v2: 4 chiêu, 12 khung/giây)
 *    Tâm Tiễn · Song Dực Họa Tâm (đòn thường) · Thiên Nga Vũ Khúc (liên kích) · Khế Ước Tim Đen (kết liễu)
 *  Dữ liệu: public/cae2data.js (sinh bởi tools/build_caelor_v2.py, đừng sửa tay). Ảnh: /sprites/caelor/v2/.
 *  Engine phát đúng bảng `playback` của gói: mỗi khung chung chọn tư thế Caelor, tư thế ác ma, ảnh từng hiệu ứng, cận mặt.
 *  Chỉ nội suy điểm đặt giữa các mốc `motion`, không pha trộn hai ảnh. Mọi thứ chạy theo một đồng hồ riêng (dừng khi khựng).
 *  Dùng chung NxtTarget / nxtLocal (public/nyxaria-thorn.js) để đo và điều khiển đối thủ.
 * ===================================================================== */
const CEU=(f,v)=>`/sprites/caelor/v2/${f}.webp?v=${v||CE2.v}`;
const CE_CFG={
  frame:1000/15,             // gói vẽ cho 12 khung/giây; phát 15 khung/giây (nhanh 1.25×) cho khỏi lờ đờ
  // hiệu ứng nổ / va chạm: phóng to so với kích thước gốc (bội số)
  boom:{ten_den:1.5,hong_den:1.45,tim_no:1.6,du_am:1.5,tia_cham:1.6,bao_long_vu:1.3,tim_vo:1.4,khoi_tim:1.3,gai_den:1.2},
  freeze:185, freezeLast:300, // khựng (hit stop) khi trúng: đòn lẻ / đòn cuối (ms)
  freezeChain:72, chainGap:4, // đòn dồn (đòn sau tới trong ≤ 4 khung): khựng ngắn cho khỏi giật cục
  // hiệu ứng nổ / va chạm: chạy chậm lại (fxRate = tốc độ so với bảng), không dừng khi khựng,
  // hết ảnh thì giữ ảnh cuối, mờ dần và nở nhẹ trong fxTail ms
  fxRate:.5, fxTail:700, fxGrow:.1,
  // mọi hiệu ứng: hiện dần fxIn ms (từ fxInFrom độ đậm, cỡ fxInScale), tắt dần fxOut ms thay vì bật / tắt phụt
  fxIn:70, fxInFrom:.35, fxInScale:.9, fxOut:520, softSkip:['to_do','nhip_tim','khe_tim'],
  slowFx:['tim_no','canh_hoa','du_am','tia_cham','bao_long_vu','long_roi','gai_den','tim_vo'],
  vib:3,                     // biên độ rung của đối thủ trong lúc khựng (px)
  height:330,                // chiều cao người đứng (đơn vị game, như bản cũ)
  demonGap:1.42,             // ác ma đứng cách đối thủ 1.42 H (theo bố cục sân 16:9 của gói)
  riftY:1.5,                 // khe tim: cao 1.5 H trên mặt sàn, trên điểm đặt ác ma
  chest:.62, waist:.5,       // ngực / eo ác ma tính theo H từ chân
  color:'#ffc4dc',
  // kết liễu: mũi tên đen triệu hồi bay từ cung lên khe nứt (khung 15 -> 18), giữ ảnh chạm khe 18–20, ảnh vỡ 21–24
  summon:{from:15,hit:18,burst:21,end:24,scale:2.1},
  // kết liễu: Caelor nghiêng cả người quanh điểm buông dây cho cung chĩa vào đóa hồng
  aim:{in:[98,103], out:[112,116], max:40},
  // tơ đỏ: lúc giữ dùng ảnh 2 (căng, lụa nở hai đầu), nhịp tim dùng ảnh 3; không dùng ảnh 4 (chỉ trơn)
  thread:{hold:2, beat:3, from:48, maxH:.62, breathe:.06},
  // kết liễu: phóng to các mũi tên bắn ra (tách tên, tên đen, tên cuối cùng) và cung sáng
  fin:{scale:{tach_ten:1.7,ten_den:1.4,tien_cuoi:1.9,cung_sang:1.3}},
  // liên kích: phóng to mũi tên / hiệu ứng (nhân thêm vào boom) và đặt tâm vụ nổ giữa người đối thủ
  combo:{scale:{lua_ghim:1.45,troi:1.35,quat_canh:1.3,bao_long_vu:1.3,tien_thien:1.5,hao_quang:1.3,mua_ten:1.25,
          tia_cham:1.15,tu_cung:1.3,dai_cung:1.3,thien_nga:1.35,long_roi:1.4},
         center:['bao_long_vu','tia_cham','troi','long_roi'], bodyMid:.5,
         // thiên nga: ảnh 1–4 bay vào giữa người địch; ảnh 5 (vòng xoáy) và 6 (cánh mở) đặt tâm vòng tròn giữa người địch
         swanRing:{from:5, anchor:{5:[.47,.5],6:[.5,.47]}}}
};
const CE_NAMES={hit1:'Tâm Tiễn!',hit2:'Song Dực Họa Tâm!',combo:'THIÊN NGA VŨ KHÚC!',fin:'Khế Ước Tim Đen!'};

// ---------- đăng ký nhân vật ----------
(()=>{
  const index=CHS.length,I=CE2.idle;
  SPR.caelor=CEU(I.f,I.v);NHO.caelor=CEU(CE2.nho.f,CE2.nho.v);
  HOMEAX.caelor=I.ax/I.w;CARDBB.caelor=[0,1];
  const form={img:'caelor',ce:1,w:Math.round(CE_CFG.height*I.w/I.sh),t:'Caelor',u:'orb',
    c1:'#fff0f6',c2:'#e8679b',sk:[CE_NAMES.hit1,CE_NAMES.hit2],ult:CE_NAMES.combo};
  CHS.push({n:form.t,F:[form,{...form}]});
  NHOM_NV[index]='caelor';
  const src=k=>{const m=CE2.moves[k],L=[];for(const a in m.actors)m.actors[a].poses.forEach(p=>L.push(CEU(p.f,p.v)));
    for(const n in m.fx)m.fx[n].frames.forEach(f=>L.push(CEU(f.f,f.v)));(m.cutins||[]).forEach(c=>L.push(CEU(c.f,c.v)));return L};
  // đòn thường tải trước khi vào trận; liên kích và kết liễu tải ngầm sau đó
  NHOM.caelor=[SPR.caelor,NHO.caelor,...src('hit1'),...src('hit2')];
  SAU_NAP.caelor=()=>{setTimeout(()=>[...src('combo'),...src('fin')].forEach(s=>anhKho(s)),0)};
  CARDS[index]={src:SPR.caelor,c1:form.c1,c2:form.c2,zap:CE_CFG.color,title:CE_NAMES.fin,r:.75};
  ganAnhThe(CARDS[index]);
})();

// ===== ÂM THANH (sprites/audio/caelor): khung hình -> tiếng, khớp khung đầu của từng hiệu ứng =====
const CE_SFX={
  hit1:{1:'draw',13:'release',19:'petals'},
  hit2:{1:'wingfold',8:'wingflap',14:'twinarrow',16:'split'},
  combo:{3:'pin',13:'lift',14:'wingflap',22:'featherstorm',31:'skyshot',32:'halo',35:'arrowrain',37:'draw',40:'bigbow',44:'swan',50:'petals'},
  fin:{7:'split',15:'darkarrow',18:'contract',21:'demon',45:'thread',48:'heartbeat',55:'whip',67:'thorns',77:'darkrose',90:'lightbow',104:'finalshot',112:'heartshatter'}
};
const CE_VOICE_FIN=113;                       // khung bắt đầu câu "Khế ước đã ký... Trái tim ngươi, giờ thuộc về ta."
const ceSnd=n=>'/sprites/audio/caelor/caelor-'+n+'.mp3';
const ceLoadSounds=()=>{try{[...new Set(Object.values(CE_SFX).flatMap(o=>Object.values(o))),'hit'].forEach(n=>SND.load(ceSnd(n)))}catch(_){}};
const ceSound=n=>{try{return SND.play(ceSnd(n))}catch(_){return false}};
let ceAlt=0;
function cePlay(a,t,r,kind){
  ceLoadSounds();
  const key=kind==='fin'?'fin':kind==='combo'?'combo':(ceAlt++%2?'hit2':'hit1');
  return ceRun(a,t,r,key);
}

async function ceRun(a,t,r,key){
  const M=CE2.moves[key],g=gen,live=()=>g===gen,A=$('#c'+a),Tc=$('#c'+t),fx=$('#fx'),cam=$('#cam'),d=a?-1:1,FT=CE_CFG.frame;
  const I=CE2.idle,B=nxtLocal(fx,A.querySelector('img').getBoundingClientRect());
  const H=B.h*I.sh/I.h,X=B.x+B.w*(a?1-I.ax/I.w:I.ax/I.w),FY=B.y+B.h*I.ay/I.h,S=H/CE2.hu,[F0,F1]=CE2.foot;
  const SW=fx.clientWidth,SH=fx.clientHeight;
  const made=[],add=(e,z,parent=fx,before=null)=>{e.style.position='absolute';e.style.pointerEvents='none';if(z!=null)e.style.zIndex=z;before?parent.insertBefore(e,before):parent.appendChild(e);made.push(e);return e};
  const mk=(f,v)=>{const i=new Image();i.src=CEU(f,v);i.draggable=false;i.style.cssText='position:absolute;max-width:none;display:none;pointer-events:none;transform-origin:0 0';return i};
  // ---------- ảnh ----------
  const act={};for(const an in M.actors)act[an]=M.actors[an].poses.map(p=>mk(p.f,p.v));
  const fxI={};for(const n in M.fx)fxI[n]=M.fx[n].frames.map(f=>mk(f.f,f.v));
  const beat2=M.fx.nhip_tim?M.fx.nhip_tim.frames.map(f=>mk(f.f,f.v)):[];   // nhịp tim ở đầu thứ hai của sợi tơ
  const cut=(M.cutins||[]).map(c=>mk(c.f,c.v));
  const all=[...Object.values(act).flat(),...Object.values(fxI).flat(),...beat2,...cut];
  await Promise.race([Promise.all(all.map(i=>i.decode().catch(()=>{}))),new Promise(res=>setTimeout(res,8000))]);   // ảnh liên kích / kết liễu tải ngầm: chờ tối đa 8 s
  if(!live())return;
  shout(a,CE_NAMES[key],1);
  // ---------- lớp ----------
  const layer=(z,parent,before)=>{const e=add(document.createElement('div'),z,parent,before);e.style.inset='0';return e};
  const Lfront=layer(10),Lcae=layer(8),Ldem=layer(7),LbehindDem=layer(6),LbehindTg=layer(null,cam,cam.querySelector('.ch'));
  act.caelor.forEach(i=>Lcae.appendChild(i));(act.ac_ma||[]).forEach(i=>Ldem.appendChild(i));
  if(key==='fin')Lcae.style.zIndex=11; // kết liễu: Caelor luôn ở trên các mũi tên lớn, không bị che mặt
  const LAY={front:Lfront,behind_target:LbehindTg,behind_demon:LbehindDem};
  for(const n in M.fx)fxI[n].forEach(i=>(LAY[M.fx[n].layer]||Lfront).appendChild(i));
  beat2.forEach(i=>Lfront.appendChild(i));
  const tg=new NxtTarget(Tc,fx),U=Math.max(tg.H,H*.85);
  hid(A,1);

  // ---------- đồng hồ ----------
  let et=-1,freezeUntil=0,last=performance.now();
  const freeze=ms=>{freezeUntil=Math.max(freezeUntil,performance.now()+ms)};
  const fr=()=>Math.min(M.n,Math.floor(et/FT)+1);                         // khung chung hiện tại (từ 1)
  const mot=(arr,f)=>{if(!arr||!arr.length)return[0,0];if(f<=arr[0][0])return[arr[0][1],arr[0][2]];
    const T=arr.map(m=>m[0]);return[nxtCurve(T,arr.map(m=>m[1]),f),nxtCurve(T,arr.map(m=>m[2]),f)]};   // đường cong mượt qua các mốc
  // vị trí chân theo thời gian liên tục (nội suy điểm đặt giữa các mốc)
  const fcont=()=>Math.max(1,et/FT+1);
  const caeFoot=()=>{const[dx,dy]=mot(M.actors.caelor.motion,fcont());return{x:X+d*dx*H,y:FY-dy*H}};
  const demBase=(()=>{const tx=tg.feet().x;let b=tx-d*(CE_CFG.demonGap*H+tg.torsoW*.5);if((b-X)*d<H*.9)b=X+d*H*.9;return b})();
  const demFoot=()=>{const[dx,dy]=mot(M.actors.ac_ma?.motion,fcont());return{x:demBase+d*dx*H,y:FY-dy*H}};
  // điểm trên khung chiêu 768×640 của Caelor -> màn hình
  let aimA=0,aimP=null;   // góc nghiêng (độ, theo màn hình) và tâm xoay của Caelor khi nhắm mũi tên cuối
  const rot=(p,c,a)=>{if(!a)return p;const r=a*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r),x=p.x-c.x,y=p.y-c.y;return{x:c.x+x*cs-y*sn,y:c.y+x*sn+y*cs}};
  const caePt=(px,py,foot=caeFoot())=>rot({x:foot.x+d*(px-F0)*S,y:foot.y+(py-F1)*S},aimP,aimA);
  const demChest=()=>{const f=demFoot();return{x:f.x,y:f.y-CE_CFG.chest*H}};
  const rift=()=>({x:demBase,y:FY-CE_CFG.riftY*H});

  // ---------- đặt thân ----------
  const placeActor=(imgs,poses,idx,foot,op=1)=>{
    imgs.forEach((im,i)=>{if(i!==idx-1&&im.style.display!=='none')im.style.display='none'});
    if(!idx)return;const p=poses[idx-1],im=imgs[idx-1],w=p.w*S,h=p.h*S;
    const L=d>0?foot.x+(p.x-F0)*S:foot.x-(p.x+p.w-F0)*S,T=foot.y+(p.y-F1)*S;
    im.style.display='block';im.style.width=w+'px';im.style.height=h+'px';im.style.left=L+'px';im.style.top=T+'px';
    if(imgs===act.caelor&&aimA){const ox=aimP.x-L,oy=aimP.y-T;im.style.transformOrigin=`${ox}px ${oy}px`;im.style.rotate=aimA.toFixed(2)+'deg';
      im.style.transform=d>0?'':`matrix(-1,0,0,1,${w-2*ox},0)`}
    else{im.style.transformOrigin='0 0';im.style.rotate='';im.style.transform=d>0?'':`translateX(${w}px) scaleX(-1)`}
    im.style.opacity=op};

  // ---------- hiệu ứng ----------
  const launches={};   // điểm buông dây giữ cố định trên màn hình (không bị kéo lùi theo bước giật)
  const launchPt=(e,f)=>{const lp=e.launch_points;if(!lp)return caePt(F0+d*0,F1-H/S*.6);let k=0;for(let i=0;i<lp.length;i++)if(f>=lp[i][0])k=i;
    const id=e.name+k;if(!launches[id]){const[lf,px,py]=lp[k],[dx,dy]=mot(M.actors.caelor.motion,lf);launches[id]=caePt(px,py,{x:X+d*dx*H,y:FY-dy*H})}return launches[id]};
  // tơ đỏ: hai đầu theo từng giai đoạn
  const thread=f=>{const e=M.fx.to_do;if(!e)return null;let st=null;for(const s of e.stretch_between)if(f>=s[0])st=s;if(!st)return null;
    const pt=n=>{if(n==='demon_chest')return demChest();if(n==='target_chest'||n==='rose')return tg.chest();
      const cp=e.caelor_points;let q=cp[0];for(const c of cp)if(f>=c[0])q=c;return caePt(q[1],q[2])};
    return[pt(st[1]),pt(st[2])]};
  const sizeOf=(e,i,fr)=>(CE_CFG.boom[e.name]||1)*(key==='combo'&&CE_CFG.combo.scale[e.name]||1)*(key==='fin'&&CE_CFG.fin.scale[e.name]||1)*size0(e,i,fr);
  const CENTER=new Set(key==='combo'?CE_CFG.combo.center:[]);
  const size0=(e,i,fr)=>{ // tỉ lệ ảnh (px gốc -> màn hình) theo vùng có hình
    const k=i-1;
    if(e.height_fraction_of_screen)return e.height_fraction_of_screen[k]*SH/fr.bh;
    if(e.width_in_body_heights)return e.width_in_body_heights[Math.min(k,e.width_in_body_heights.length-1)]*H/fr.bw;
    return H/fr.bh};
  // đặt ảnh: điểm (ux,uy) tính theo phần của vùng có hình (0..1) trùng điểm màn hình p; xoay ang (độ, đã tính hướng)
  const put=(im,fr,s,p,ux,uy,ang=0,sy=s,clipL=0)=>{
    const w=fr.cw*s,h=fr.ch*sy,ax=(fr.bx-fr.cx+ux*fr.bw)*s,ay=(fr.by-fr.cy+uy*fr.bh)*sy;
    im.style.display='block';im.style.width=w+'px';im.style.height=h+'px';im.style.left=(p.x-ax)+'px';im.style.top=(p.y-ay)+'px';
    im.style.transformOrigin=`${ax}px ${ay}px`;
    const flip=d<0;im.style.transform=`rotate(${ang}deg)`+(flip?` scaleX(-1)`:'');
    im.style.clipPath=clipL>0?`inset(0 0 0 ${((fr.bx-fr.cx+clipL*fr.bw)/fr.cw*100).toFixed(2)}%)`:'';
  };
  const angTo=(p,q)=>{const dx=(q.x-p.x)*d,dy=q.y-p.y;return Math.atan2(dy,Math.max(1,dx))*180/Math.PI*d};
  const placeFx=(n,i,f)=>{
    const e=M.fx[n],fr=e.frames[i-1],im=fxI[n][i-1],s=sizeOf(e,i,fr),ap=e.actor_points_px,ff=e.flight_fraction;
    const C=()=>tg.chest(),Wt=()=>tg.waist(),Ft=()=>tg.feet();
    if(CENTER.has(n)){put(im,fr,s,tg.pt(CE_CFG.combo.bodyMid),.5,.5);return}   // đối thủ nằm giữa vụ nổ
    switch(e.socket){
      case 'arrow_tip':case 'bow':case 'forehead':case 'right_palm':{
        const q=ap?ap[Math.min(i-1,ap.length-1)]:[F0+90,F1-300];put(im,fr,s,caePt(q[0],q[1]),.5,.5,e.socket==='bow'?aimA:0);return}   // cung xoay theo góc nhắm
      case 'shoulders':{const f0=caeFoot();put(im,fr,s,{x:f0.x+d*H*.02,y:f0.y-H*.74},.5,.5);return}
      case 'target_chest':put(im,fr,s,C(),.5,.5);return;
      case 'target_waist':put(im,fr,s,Wt(),.5,.5);return;
      case 'target_feet':{const p=Ft();e.pivot?put(im,fr,s,p,e.pivot[0],e.pivot[1]):put(im,fr,s,{x:p.x,y:p.y-fr.bh*s*.35},.5,.5);return}
      case 'sky_over_target':{const p=Ft();if(n==='mua_ten')put(im,fr,s,p,.5,1);else put(im,fr,s,{x:p.x,y:p.y-tg.H-H*.55},.5,.5);return}
      case 'rift':put(im,fr,s,rift(),.5,.5);return;
      case 'rose':put(im,fr,s,C(),.5,.5);return;
      case 'whip_tip':{const a0=demChest(),b0=C();put(im,fr,s,{x:a0.x+(b0.x-a0.x)*.62,y:a0.y+(b0.y-a0.y)*.62},.5,.5);return}
      case 'wings_to_target_feet':{const c0=caeFoot(),p=Ft(),q=((i-1)%3)/2,u=.45+.25*q;
        put(im,fr,s,{x:c0.x+(p.x-c0.x)*u,y:(c0.y-H*.6)+(p.y-H*.2-(c0.y-H*.6))*u},.5,.5);return}
      case 'demon_to_rift':{const a0=demChest(),b0=rift(),q=(i-1)/2;put(im,fr,s,{x:a0.x+(b0.x-a0.x)*q,y:a0.y+(b0.y-a0.y)*q},.5,.5);return}
      case 'bow_to_rift':{const so=e.sockets[i-1],SM=CE_CFG.summon;
        if(so==='bow'){ // mũi tên bay thật từ cung lên khe nứt, đầu tên theo hướng bay
          const L=launchPt(e,f),R=rift(),q=nxtEase(nxtClamp((fcont()-SM.from)/(SM.hit-SM.from))),p={x:L.x+(R.x-L.x)*q,y:L.y+(R.y-L.y)*q};
          put(im,fr,s,p,.5,.3,Math.atan2(R.x-L.x,-(R.y-L.y))*180/Math.PI);return}
        put(im,fr,s,so==='rift'?rift():demChest(),.5,.5);return}
      case 'bow_to_target':case 'low_flight':case 'bow_to_rose':{
        const L=launchPt(e,f);let T=C();
        if(n==='lua_ghim'){const k=Math.floor((i-1)/3);T=k===0?tg.pt(.24,.35):k===1?Wt():C()}
        if(e.socket==='low_flight'){const SR=CE_CFG.combo.swanRing,mid=tg.pt(CE_CFG.combo.bodyMid);
          if(i>=SR.from){const a=SR.anchor[i]||[.5,.5];put(im,fr,s,mid,a[0],a[1]);return}
          T=mid}
        if(e.width_fraction_of_distance){ // song dực: kéo từ tay cung tới ngực địch
          const dist=Math.hypot(T.x-L.x,T.y-L.y),s2=e.width_fraction_of_distance[i-1]*dist/fr.bw;put(im,fr,s2,L,0,.5,angTo(L,T));return}
        const q=ff?ff[Math.min(i-1,ff.length-1)]:1,tip={x:L.x+(T.x-L.x)*q,y:L.y+(T.y-L.y)*q};
        put(im,fr,s,tip,1,.5,e.socket==='low_flight'?0:angTo(L,T));return}
      case 'bow_to_sky':{const L=launchPt(e,f),q=ff[i-1],tip={x:L.x,y:L.y-(L.y+H*.2)*q};put(im,fr,s,tip,.5,0);return}
      case 'both_endpoints':{const th=thread(f);if(!th)return;put(im,fr,s,th[0],.5,.5);const im2=beat2[i-1];put(im2,fr,s,th[1],.5,.5);return}
      case 'demon_to_target':{ // tơ đỏ kéo căng giữa hai điểm neo
        const th=thread(f);if(!th)return;const [P,Q]=th,dist=Math.hypot(Q.x-P.x,Q.y-P.y),s2=dist/fr.bw,TH=CE_CFG.thread,sy=Math.min(s2,H*TH.maxH/fr.bh)*(1+TH.breathe*Math.sin(rt/170));
        const ang=Math.atan2(Q.y-P.y,(Q.x-P.x)*d)*180/Math.PI*d;
        let clip=0;const tr=e.trim_from_arrow_tip;if(tr&&f>=tr[0]){const tc=M.fx.tien_cuoi,k=Math.min(tc.frames.length,f-tr[0]+1);clip=Math.min(1,tc.flight_fraction[k-1])}
        put(im,fr,s2,P,0,.5,ang,sy,clip);return}
    }
    put(im,fr,s,C(),.5,.5)};

  // ---------- sát thương ----------
  const max=room.cfg.hp,pre=Math.min(max,parseInt(($('#t'+t)?.textContent)||'',10)||r.hp[t]+r.dmg);
  const part=[];{let left=r.dmg;const n=M.hits.length;M.hits.forEach((_,i)=>{const v=i===n-1?left:Math.min(left,Math.round(r.dmg/n));part.push(v);left-=v})}
  let lost=0,koShown=false;
  const doHit=(i,big)=>{if(!live())return;const fin=i===part.length-1,q=tg.chest();lost+=part[i];
    try{if(!ceSound('hit'))SFX.hit?.();if(big)SFX.boom?.()}catch(_){}
    pop('-'+part[i],q.x,q.y-20,fin?44:30,CE_CFG.color);
    if(fin){setHp(t,r.hp[t],max);if(r.fatal&&key!=='fin'){showKO();koShown=true}}else setHp(t,Math.max(r.hp[t],pre-lost),max);
    const gap=(M.hits[i+1]??1e9)-M.hits[i];
    freeze(fin?CE_CFG.freezeLast:gap<=CE_CFG.chainGap?CE_CFG.freezeChain:CE_CFG.freeze);knock(big?1.5:1)};
  // ---------- đối thủ ----------
  const tw=[];const base={x:0,y:0,rot:0,sx:1,sy:1};
  const tgTo=(v,ms,ease=nxtEase)=>{tw.push({from:{...base},to:{...base,...v},t0:et,ms});Object.assign(base,v);tw[tw.length-1].ease=ease};
  let knockT=-1e9,knockK=1;const knock=k=>{knockT=et;knockK=k};
  const tgUpdate=()=>{const s={...base};
    for(let i=tw.length-1;i>=0;i--){const w=tw[i],p=nxtClamp((et-w.t0)/w.ms);if(p>=1){tw.splice(i,1);continue}const f=w.ease(p);for(const k in w.to)s[k]+=(w.from[k]+(w.to[k]-w.from[k])*f-w.to[k])}
    const kq=(et-knockT)/260;if(kq>=0&&kq<1){const e=Math.sin(kq*Math.PI)*(1-kq);s.x+=d*U*.05*knockK*e;s.rot+=d*4*knockK*e}
    const nowp=performance.now(),vb=nowp<freezeUntil?CE_CFG.vib*Math.sin(nowp*.12):0;   // rung tại chỗ trong lúc khựng
    Object.assign(tg.s,{x:s.x,y:s.y,rot:s.rot,sx:s.sx,sy:s.sy,jx:vb,jy:0});tg.apply()};
  const cues=[],at=(f,fn)=>cues.push({f,fn,done:false});
  if(key==='combo'){
    // ba nhịp cánh cuốn địch lên (14–24), giữ trên cao, mưa tên ghim xuống sàn (35–37), thiên nga xuyên (48)
    at(15,()=>tgTo({y:-U*.14},FT*2));at(19,()=>tgTo({y:-U*.28},FT*2));at(22,()=>tgTo({y:-U*.46,rot:-d*4},FT*3,nxtSmooth));
    at(25,()=>tgTo({rot:0},FT*4));at(35,()=>tgTo({y:0},FT*2,p=>p*p));at(37,()=>{tgTo({sy:.94},50);at(38,()=>tgTo({sy:1},120))});
    at(48,()=>tgTo({x:d*U*.14,rot:d*7},FT*2));at(51,()=>tgTo({x:0,rot:0},FT*4,nxtSmooth));
  }
  if(key==='fin'){
    // gai nâng (67–76), đóa hồng bao lấy địch và nâng lên (77–84), giữ tới khi tên xuyên (110), rơi, khuỵu từ 124
    at(67,()=>tgTo({y:-U*.12},FT*9,nxtSmooth));at(77,()=>tgTo({y:-U*.34},FT*7,nxtSmooth));
    at(112,()=>tgTo({y:0},FT*4,p=>p*p));
    at(M.target_collapse||124,()=>tgTo({sy:.84,rot:d*7,y:U*.02},FT*5,nxtSmooth));
    at(M.ko||130,()=>{if(r.fatal&&!koShown){showKO();koShown=true}});
  }
  M.hits.forEach((f,i)=>at(f,()=>doHit(i,i===M.hits.length-1)));
  Object.entries(CE_SFX[key]||{}).forEach(([f,n])=>at(+f,()=>ceSound(n)));
  if(key==='fin')at(CE_VOICE_FIN,()=>{try{VO.play('caelor#'+a,'caelor_fin',{max:0})}catch(_){}});
  // cận mặt toàn sân
  let cutEl=null;const cutin=i=>{if(cutEl&&cutEl._i===i)return;if(cutEl){cutEl.remove();cutEl=null}if(i==null)return;
    const w=add(document.createElement('div'),30);w._i=i;w.style.cssText+=';inset:0;background:rgba(14,4,10,.93);display:flex;justify-content:center;align-items:center;overflow:hidden';
    const im=cut[i-1];im.style.cssText='height:100%;width:auto;max-width:none;display:block;position:static';w.appendChild(im);
    w._t0=et;w._ms=(M.cutins[i-1].end-M.cutins[i-1].start+1)*FT;w._im=im;cutEl=w;cutTick()};
  // cận mặt: hiện dần 90 ms và trượt nhẹ, theo đồng hồ của chiêu
  const cutTick=()=>{if(!cutEl)return;const q=(et-cutEl._t0);cutEl.style.opacity=Math.min(1,q/90).toFixed(3);
    const p=nxtEase(Math.min(1,q/cutEl._ms));cutEl._im.style.transform=`translateX(${(d*3*(1-p)).toFixed(2)}%) scale(${(1.04-.04*p).toFixed(4)})`};

  // ---------- vòng chạy ----------
  let shownF=-1,rt=0;   // rt: đồng hồ không dừng khi khựng (cho hiệu ứng nổ)
  // hiệu ứng nổ: mỗi lượt hiện trong bảng (từ f0 tới fe) được phát chậm theo rt, rồi mờ dần
  const SLOW=new Set(CE_CFG.slowFx),bs={};
  const burst=(n,i,f)=>{
    let b=bs[n];
    if(i&&(!b||f>b.fe)){let fe=f;while(fe<M.n&&M.play[fe][2][n])fe++;b=bs[n]={f0:f,fe,r0:rt,done:false}}
    if(!b||b.done)return null;
    const fv=b.f0+(rt-b.r0)/FT*CE_CFG.fxRate;
    if(fv<b.fe+1)return{i:M.play[Math.floor(fv)-1][2][n],op:1,gr:1};
    const q=(rt-b.r0-(b.fe-b.f0+1)/CE_CFG.fxRate*FT)/CE_CFG.fxTail;
    if(q>=1){b.done=true;return null}
    return{i:M.play[b.fe-1][2][n],op:1-q*q,gr:1+CE_CFG.fxGrow*nxtEase(q)}};
  const bursting=()=>Object.values(bs).some(b=>!b.done);
  const NOSOFT=new Set(CE_CFG.softSkip),soft={};
  const soften=(n,i)=>{const sf=soft[n]||(soft[n]={on:0,r0:0,last:0,off:-1e9});if(NOSOFT.has(n))return{i,op:1,sc:1};
    if(i){if(!sf.on){sf.on=1;sf.r0=rt}sf.last=i;const q=(rt-sf.r0)/CE_CFG.fxIn;
      if(q<1){const e=nxtEase(q);return{i,op:CE_CFG.fxInFrom+(1-CE_CFG.fxInFrom)*e,sc:CE_CFG.fxInScale+(1-CE_CFG.fxInScale)*e}}return{i,op:1,sc:1}}
    if(sf.on){sf.on=0;sf.off=rt}
    if(SLOW.has(n))return{i:0};
    const q=(rt-sf.off)/CE_CFG.fxOut;if(q<1)return{i:sf.last,op:1-q*q,sc:1+.06*nxtEase(q)};return{i:0}};
  const softening=()=>Object.entries(soft).some(([n,sf])=>!sf.on&&!SLOW.has(n)&&rt-sf.off<CE_CFG.fxOut);
  const fadeOf=f=>{const df=M.demon_fade;if(!df)return 1;if(f<df[0][0])return 1;return mot(df.map(x=>[x[0],x[1],0]),f)[0]};
  const loop=()=>new Promise(res=>{
    const step=()=>{try{
      if(!live()){res();return}
      const now=performance.now(),dt=Math.min(50,now-last);last=now;
      if(et<0)et=0;else{rt+=dt;if(now>=freezeUntil)et+=dt}
      const f=fr();
      for(const c of cues)if(!c.done&&f>=c.f){c.done=true;try{c.fn()}catch(e){console.error(e)}}
      const row=M.play[f-1];
      if(f!==shownF){shownF=f;fx.dataset.ce2=key+':'+f;cutin(row[3])}
      tgUpdate();cutTick();
      if(key==='fin'){ // góc nhắm của Caelor cho mũi tên cuối
        const AI=CE_CFG.aim,fc=fcont(),k=fc<AI.in[0]||fc>AI.out[1]?0:fc<AI.in[1]?nxtSmooth((fc-AI.in[0])/(AI.in[1]-AI.in[0])):fc<AI.out[0]?1:1-nxtSmooth((fc-AI.out[0])/(AI.out[1]-AI.out[0]));
        if(k>0&&M.fx.tien_cuoi){aimA=0;aimP=launchPt(M.fx.tien_cuoi,M.fx.tien_cuoi.launch_points[0][0]);const T=tg.chest();
          aimA=Math.max(-AI.max,Math.min(AI.max,angTo(aimP,T)))*k}else aimA=0}
      placeActor(act.caelor,M.actors.caelor.poses,row[0],caeFoot());
      if(act.ac_ma)placeActor(act.ac_ma,M.actors.ac_ma.poses,row[1],demFoot(),fadeOf(fcont()));
      for(const n in M.fx){let i=row[2][n],B=null;
        if(n==='to_do'&&i&&f>=CE_CFG.thread.from){const b=row[2].nhip_tim;i=b===1||b===2?CE_CFG.thread.beat:CE_CFG.thread.hold}
        if(n==='ten_den'){const SM=CE_CFG.summon;i=f>=SM.from&&f<SM.hit?1:f>=SM.hit&&f<SM.burst?2:f>=SM.burst&&f<=SM.end?3:0}if(SLOW.has(n)){B=burst(n,i,f);i=B?B.i:0}
        const S=soften(n,i);i=S.i;
        fxI[n].forEach((im,k)=>{if(k!==i-1&&im.style.display!=='none')im.style.display='none'});
        if(n==='nhip_tim')beat2.forEach((im,k)=>{if(k!==i-1&&im.style.display!=='none')im.style.display='none'});
        if(i){placeFx(n,i,f);const im=fxI[n][i-1],op=(B?B.op:1)*S.op,sc=(B?B.gr:1)*S.sc;
          im.style.opacity=op<.999?op.toFixed(3):'';im.style.scale=Math.abs(sc-1)>.001?sc.toFixed(4):''}}
      if(et>=M.n*FT&&!bursting()&&!softening()){res();return}
      requestAnimationFrame(step)}catch(e){console.error(e);res()}};
    requestAnimationFrame(step)});

  try{
    await loop();
    if(live()){
      // đối thủ trở về đúng chỗ cũ
      Object.values(fxI).flat().concat(beat2).forEach(i=>i.style.display='none');cutin(null);
      const t0=performance.now(),from={...tg.s};
      await new Promise(res=>{const s=()=>{if(!live()){res();return}const p=nxtClamp((performance.now()-t0)/240),k=1-nxtSmooth(p);
        tg.s.x=from.x*k;tg.s.y=from.y*k;tg.s.rot=from.rot*k;tg.s.sx=1+(from.sx-1)*k;tg.s.sy=1+(from.sy-1)*k;tg.apply();if(p<1)requestAnimationFrame(s);else res()};requestAnimationFrame(s)});
    }
  }catch(e){if(e!==EVAB)console.error(e)}
  finally{delete fx.dataset.ce2;tg.restore();hid(A,0);made.forEach(e=>e.remove())}
}
// Tải trước tiếng của Caelor khi cô có mặt trong phòng hoặc vào phòng tập.
{const isCae=ch=>(CHS[ch]||{}).n==='Caelor';
 S.on('room',r=>{if(r.players.some(p=>p&&isCae(p.ch)))ceLoadSounds()});
 const enter=trEnter;trEnter=ch=>{if(isCae(ch))ceLoadSounds();return enter(ch)};}
