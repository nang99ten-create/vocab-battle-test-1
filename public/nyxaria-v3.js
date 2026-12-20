/* =====================================================================
 *  NYXARIA v3 – bộ phát chiêu theo nhịp (12 nhịp/giây) cho 4 chiêu mới:
 *    Nguyệt Hồn Tiên · Gót Gai · Ngục Vườn Gai Đen (liên kích) · Ngai Vương Vĩnh Dạ (kết liễu)
 *  Dữ liệu: public/nx3data.js (sinh bởi tools/build_nyxaria_v3.py). Ảnh: /sprites/nyxaria/v3/.
 *  Ảnh PNG chỉ dùng cho thân Nyxaria, vệt quất, vụ nổ, ngai, nhật thực, đóa hồng.
 *  Roi quấn, dây kéo, dây trói và song lồng do public/nyxaria-thorn.js vẽ bằng code từng khung hình.
 *  Thời gian của mọi thứ (thân, hiệu ứng, dây) chạy theo một đồng hồ riêng: dừng lại khi khựng đòn.
 * ===================================================================== */
const NX3U=(f,v)=>`/sprites/nyxaria/v3/${f}.webp?v=${v||NX3.v}`;
const NX3_CFG={
  tick:1000/12,             // gói vẽ cho 9 nhịp/giây; phát 12 nhịp/giây (nhanh 1.33×) cho khỏi lờ đờ
  // hiệu ứng nổ / va chạm: phóng to so với kích thước gốc (bội số)
  boom:{cham:1.6,manh:1.4,nut:1.45,dap:1.6,tia:1.6,bong_1:1.45,bong_2:1.45,bong_3:1.45,bao_hoa:1.35,song:1.4,vo_tan:1.4,bung_tay:1.3},
  freeze:185, freezeLast:300, freezeCinch:100,  // khựng (hit stop): đòn lẻ / đòn cuối / nhịp siết (ms)
  freezeHit:115, freezeHitLast:175,              // riêng hai đòn thường: khựng nhẹ hơn cho khỏi giật cục
  freezeChain:72, chainGap:3,  // đòn dồn (đòn sau tới trong ≤ 3 nhịp): khựng ngắn cho khỏi giật cục
  // hiệu ứng nổ / va chạm: chạy chậm lại (fxRate = tốc độ so với bảng), không dừng khi khựng,
  // hết ảnh thì giữ ảnh cuối, mờ dần và nở nhẹ trong fxTail ms
  fxRate:.5, fxTail:700, fxGrow:.1,
  fxOut:520,                // hiệu ứng thường: hết ảnh thì giữ ảnh cuối, mờ dần fxOut ms
  softSkip:['nhat_thuc','bong_lan','ngai_troi','aura'],
  vib:3,                    // biên độ rung của đối thủ trong lúc khựng (px)
  shake:5,                  // biên độ rung màn hình (px) mỗi nhịp siết
  dimBase:.14, dimPeak:.34, // tối cảnh khi giữ / khi siết
  rim:'drop-shadow(0 0 3px rgba(190,110,255,.95)) drop-shadow(0 0 9px rgba(150,60,240,.6))',
  smallFx:700, largeFx:790, // ảnh hiệu ứng không ghi kích thước: cạnh ảnh gốc / số này = bội số H
  backFx:['nhat_thuc','bong_lan','ngai_troi'],
  gapDash:.8,               // liên kích: trượt tới cách đối thủ 0.8 H
  // liên kích: cú lướt mở đầu bật mạnh ngay khi vệt bóng hiện (nhịp: tiến độ), vệt bóng chạy suốt quãng trượt
  dash:{2:0,3:.08,4:.24,5:.46,6:.68,7:.85,8:.95,9:1},
  retime:{combo:{luot:[[3,1],[4,2],[6,1],[7,2]],khoi:[[1,1],[2,1],[3,1]]}},
  reach:{hit1:2.05,hit2:1.75} // đòn thường: khoảng cách tối đa (×H) từ chân Nyxaria tới tâm địch
};
let nx3Alt=0;
// ===== Âm thanh thu sẵn (sprites/audio/nyxaria, ElevenLabs) =====
// fx: id hiệu ứng -> tên file nyxaria-<tên>.mp3 (phát lúc hiệu ứng bắt đầu); pose: [tư thế, tên]; ev: [sự kiện kết liễu, tên]
const NX3_SFX={
  hit1:{fx:{tu_bong:'shadowgather',nguyet:'moonlash',cham:'whipimpact',manh:'shards'}},
  hit2:{fx:{got:'heelstomp',nut:'groundcrack',gai:'thornburst',hoa:'rosebloom'}},
  combo:{fx:{khoi:'dash',mat:'eyeflash',ngang:'slash',cheo:'slash',duoi:'slash',bo:'slam',bong_1:'orb',bong_2:'orb',bong_3:'orb',quat_cuoi:'finallash',bao_hoa:'petalstorm'},
    pose:[[11,'whipwrap'],[12,'whipimpact'],[18,'squeeze'],[39,'cagegrow'],[48,'cageclose']]},
  fin:{fx:{nhat_thuc:'eclipse',bong_lan:'shadowpool',ngai_troi:'thronerise',dom_tim:'eyeflash',song:'wave',dao:'blades',mua_gai:'thornrain',hong_khep:'roseclose',vo_tan:'shatter'},
    pose:[[25,'thornropes'],[30,'squeeze'],[31,'drag']],ev:[['tap','fingertap'],['tap','squeeze'],['sink_begin','sink']]}
};
const NX3_VOICE_FIN=42;                       // "Ngồi yên nào... Đêm vĩnh hằng này, ngươi sẽ không bao giờ tỉnh lại." lúc ngồi vào ngai
// file thu nhỏ hơn hẳn các tiếng khác: nâng âm lượng lúc phát (không sửa file)
const NX3_GAIN={blades:2.82,rosebloom:3.55,shadowgather:2.48,shards:2.09,thornrain:5.13};
// 3 file bị hỏng khi gửi (chờ gửi lại): tạm chưa phát, nhịp đó dùng tiếng cũ. Có file thì xoá tên khỏi đây.
const NX3_MISSING=new Set(['slash','sink','drag']);
const nxSnd=n=>'/sprites/audio/nyxaria/nyxaria-'+n+'.mp3?v=1';
const nxLoadSounds=()=>{try{const set=new Set(['cutin']);Object.values(NX3_SFX).forEach(o=>{Object.values(o.fx||{}).forEach(n=>set.add(n));[...(o.pose||[]),...(o.ev||[])].forEach(x=>set.add(x[1]))});set.forEach(n=>{if(!NX3_MISSING.has(n))SND.load(nxSnd(n))})}catch(_){}};
let nxSndAt=0;
const nxSound=n=>{if(NX3_MISSING.has(n))return false;try{if(SND.play(nxSnd(n),{gain:NX3_GAIN[n]||1})){nxSndAt=performance.now();return true}}catch(_){}return false};
{const isNx=ch=>(CHS[ch]||{}).n==='Nyxaria';
 S.on('room',r=>{if(r.players.some(p=>p&&isNx(p.ch)))nxLoadSounds()});
 const enter=trEnter;trEnter=ch=>{if(isNx(ch))nxLoadSounds();return enter(ch)};}
function nxPlay(a,t,r,kind){
  nxLoadSounds();
  const key=kind==='fin'?'fin':kind==='combo'?'combo':(nx3Alt++%2?'hit2':'hit1');
  return nx3Run(a,t,r,key);
}

async function nx3Run(a,t,r,key){
  const M=NX3.moves[key],g=gen,live=()=>g===gen,A=$('#c'+a),Tc=$('#c'+t),fx=$('#fx'),cam=$('#cam'),d=a?-1:1,TK=NX3_CFG.tick;
  const RT=NX3_CFG.retime[key];if(RT)M.fx.forEach(e=>{const r=RT[e.id];if(r)e.frames.forEach((f,i)=>{if(r[i]){f.t=r[i][0];f.k=r[i][1]}})});
  const ID=NX3.idle,aimg=A.querySelector('img'),B=nxtLocal(fx,aimg.getBoundingClientRect());
  const H=B.h*ID.sh/ID.h,X=B.x+B.w*(a?1-ID.ax/ID.w:ID.ax/ID.w),FY=B.y+B.h*ID.gy/ID.h;
  const made=[],add=(e,z,parent=fx,before=null)=>{e.style.position='absolute';e.style.pointerEvents='none';if(z!=null)e.style.zIndex=z;before?parent.insertBefore(e,before):parent.appendChild(e);made.push(e);return e};
  const PT=n=>{const p=M.poses.find(q=>q.n===n);return p?p.t:0};          // nhịp bắt đầu của tư thế n
  const ticksTotal=M.ticks;
  // ---------- tải trước ảnh (có giới hạn thời gian) ----------
  const mkImg=(f,v)=>{const i=new Image();i.src=NX3U(f,v);i.draggable=false;i.style.cssText='position:absolute;max-width:none;display:none;pointer-events:none';return i};
  const poseImg=M.poses.map(p=>mkImg(p.f,p.v)),idleImg=mkImg(ID.f,ID.v);
  const fxImg=M.fx.map(e=>e.frames.map(f=>mkImg(f.f,f.v)));
  const TH=M.throne,thImg=TH?[mkImg(TH.back.f,TH.back.v),mkImg(TH.front.f,TH.front.v)]:[];
  const portImg=(M.portraits||[]).map(p=>mkImg(p.f,p.v));
  const all=[...poseImg,idleImg,...fxImg.flat(),...thImg,...portImg];
  await Promise.race([Promise.all(all.map(i=>i.decode().catch(()=>{}))),new Promise(res=>setTimeout(res,8000))]);   // ảnh liên kích / kết liễu tải ngầm: chờ tối đa 8 s
  if(!live())return;

  // ---------- lớp hiển thị ----------
  shout(a,M.name+'!',1);
  const bodyClip=add(document.createElement('div'),8);bodyClip.style.inset='0';
  const body=document.createElement('div');body.style.cssText='position:absolute;left:0;top:0';bodyClip.appendChild(body);
  [...poseImg,idleImg].forEach(i=>body.appendChild(i));
  const fxFront=add(document.createElement('div'),10);fxFront.style.inset='0';
  const fxBack=add(document.createElement('div'),null,cam,cam.querySelector('.ch'));fxBack.style.inset='0';
  const dimEl=add(document.createElement('div'),null,cam,fxBack);
  dimEl.style.cssText+=';inset:0;opacity:0;background:radial-gradient(ellipse at 50% 58%,rgba(30,10,46,.35),rgba(6,2,14,.85))';
  M.fx.forEach((e,i)=>fxImg[i].forEach(im=>(NX3_CFG.backFx.includes(e.id)?fxBack:fxFront).appendChild(im)));
  let thBackClip,thFrontClip;
  if(TH){thBackClip=add(document.createElement('div'),null,cam,fxBack.nextSibling);thBackClip.style.inset='0';thBackClip.appendChild(thImg[0]);
    thFrontClip=add(document.createElement('div'),9);thFrontClip.style.inset='0';thFrontClip.appendChild(thImg[1])}
  const sys=new NxtSystem(fx,cam,d);made.push(...sys.els);
  const tg=new NxtTarget(Tc,fx);tg.minW=H*.026;const U=Math.max(tg.H,H*.85);   // U: đơn vị dịch chuyển của địch
  hid(A,1);
  const sysCtx={gb:sys.ga,gf:sys.ga,gs:null};   // để vẽ cánh gai lên lớp aura

  // ---------- đồng hồ riêng: dừng khi khựng ----------
  let et=-1,freezeUntil=0,last=performance.now(),dimV=0,dimTo=0;
  const freeze=(ms=NX3_CFG.freeze)=>{freezeUntil=Math.max(freezeUntil,performance.now()+ms)};
  const shake=(k=1)=>{const s=NX3_CFG.shake*k;$('#stage').animate([{translate:'0 0'},{translate:`${-s}px ${s*.4}px`},{translate:`${s}px ${-s*.4}px`},{translate:`${-s*.5}px 0`},{translate:'0 0'}],{duration:200})};
  const dimPulse=()=>{dimV=Math.max(dimV,NX3_CFG.dimPeak)};

  // ---------- vị trí Nyxaria ----------
  const me={x:X,y:FY,th:null};
  let curPose=null,shownImg=null,lastAnc=null,sinkK=0,rise=0;
  const S=p=>H/p.hu;
  // điểm trên ảnh tư thế (toạ độ ảnh đã cắt) -> màn hình
  const posePt=(p,ax,ay)=>{
    if(p.th&&throne.on){const ts=throne.ts,s=p.th.s,x=p.th.x+ax*s,y=p.th.y+ay*s;return throne.pt(x,y)}
    const s=S(p);return{x:me.x+d*(ax-p.px)*s,y:me.y+(ay-p.py)*s}};
  const anc=k=>{const p=curPose&&curPose.anc?curPose:lastAnc;if(p&&p.anc&&p.anc[k])return posePt(p,...p.anc[k]);
    return{x:me.x+d*H*.22,y:me.y-H*.58}};
  const showPose=p=>{
    const im=p?poseImg[M.poses.indexOf(p)]:idleImg,src=p||{w:ID.w,h:ID.h,px:ID.ax,py:ID.gy,hu:ID.sh};
    if(shownImg!==im){if(shownImg)shownImg.style.display='none';im.style.display='block';shownImg=im}
    let L,T,w,h;
    if(p&&p.th&&throne.on){const s=p.th.s*throne.ts;w=p.w*s;h=p.h*s;const tl=throne.pt(p.th.x+(d>0?0:p.w*p.th.s),p.th.y);L=tl.x;T=tl.y}
    else{const s=H/src.hu;w=src.w*s;h=src.h*s;L=me.x-(d>0?src.px:src.w-src.px)*s;T=me.y-src.py*s}
    im.style.width=w+'px';im.style.height=h+'px';im.style.left=L+'px';im.style.top=T+'px';im.style.scale=d>0?'':'-1 1';
  };
  // ---------- ngai ----------
  const throne={on:false,ts:TH?H/TH.height_unit_px:1,x:X-d*H*.5,y:FY,
    // toạ độ ảnh ngai (1200×1620, ngai hướng sang phải) -> màn hình, lật khi Nyxaria đứng bên phải
    pt(x,y){const ts=this.ts,lx=d>0?x:TH.w-x;return{x:this.x+(lx-TH.floor_px[0])*ts,y:this.y+(y-TH.floor_px[1])*ts+sinkK*TH.height_unit_px*2*ts}},
    place(){if(!TH)return;const ts=this.ts,tl=this.pt(d>0?0:TH.w,0),w=TH.w*ts,h=TH.h*ts;
      for(const im of thImg){im.style.display=this.on?'block':'none';im.style.width=w+'px';im.style.height=h+'px';im.style.left=tl.x+'px';im.style.top=tl.y+'px';im.style.scale=d>0?'':'-1 1'}}};
  const floorClip=on=>{const v=on?`inset(0 0 ${Math.max(0,fx.clientHeight-FY-1)}px 0)`:'none';bodyClip.style.clipPath=v;if(thBackClip){thBackClip.style.clipPath=v;thFrontClip.style.clipPath=v}};

  // ---------- điểm neo hiệu ứng ----------
  const eyes=()=>({x:me.x+d*H*.05,y:me.y-H*.86});
  const anchorPt=(id,e,fi,fr)=>{
    switch(e.at){
      case 'nguc_dich':return tg.chest();case 'eo_dich':case 'tam_long':return tg.waist();
      case 'chan_dich':case 'tren_dich':return tg.feet();
      case 'chan_nyx':case 'got_giay':case 'duong_luot':return{x:me.x,y:me.y};
      case 'mat_nyx':return eyes();
      case 'tay_lenh':return anc('f');case 'tay_roi':return anc('g');
      case 'roi_den_dich':return anc('g');case 'got_den_dich':return{x:me.x+d*H*.18,y:me.y-H*.02};
      case 'tren_cao':return{x:fx.clientWidth/2,y:fx.clientHeight*.26};
      case 'chan_ngai':return{x:throne.x,y:throne.y};
      case 'tay_vin':{if(!TH)return tg.chest();const p=TH.pads_px[1];return throne.pt(p[0],p[1])}
      case 'trai_phai':case 'tren_phai_xuong_trai':case 'duoi_trai_len_phai':{const c=tg.chest(),P=e.path[Math.min(fi,e.path.length-1)];return{x:c.x+d*P[0]*H,y:c.y+P[1]*H}}
    }
    return tg.chest()};
  const placeFx=(i,fi,fr)=>{
    const e=M.fx[i],im=fxImg[i][fi];let w,h;
    if(e.wH){w=e.wH[Math.min(fi,e.wH.length-1)]*H;h=w*fr.h/fr.w}
    else if(e.hH){h=e.hH[Math.min(fi,e.hH.length-1)]*H;w=h*fr.w/fr.h}
    else{w=fr.ow/(e.size==='large'?NX3_CFG.largeFx:NX3_CFG.smallFx)*H;h=w*fr.h/fr.w}
    const bk=NX3_CFG.boom[e.id]||1;w*=bk;h*=bk;
    let ax=fr.ax,ay=fr.ay;const p=anchorPt(e.id,e,fi,fr);
    if(e.id==='nguyet'){ax=.02}                  // vệt trăng: đuôi ở tay cầm roi, mở về phía địch
    if(e.id==='luot'){ax=.9;ay=.85}               // vệt bóng sau gót khi trượt
    if(e.id==='bong_lan'){h*=.5;ay=.5}            // bóng loang nằm trên mặt sàn (ép dẹt)
    const L=p.x-(d>0?ax:1-ax)*w,T=p.y-ay*h;
    im.style.width=w+'px';im.style.height=h+'px';im.style.left=L+'px';im.style.top=T+'px';im.style.scale=d>0?'':'-1 1';
    if(e.at==='chan_ngai'||e.id==='ngai_troi')im.style.top=(T+sinkK*H*2)+'px';
  };
  const holdFx={};   // hiệu ứng giữ ảnh cuối (nhật thực tới khi hoa vỡ)
  // hiệu ứng nổ (có trong NX3_CFG.boom): phát chậm theo rt (không dừng khi khựng), hết ảnh thì mờ dần
  let rt=0;const bs={};
  const burst=(e,i,tk)=>{
    const F=e.frames,f0=F[0].t,end=F[F.length-1].t+F[F.length-1].k,R=NX3_CFG.fxRate;
    if(tk>=f0&&!bs[i])bs[i]={r0:rt,done:false};
    const b=bs[i];if(!b||b.done)return{on:-1};
    const tv=f0+(rt-b.r0)/TK*R;
    if(tv<end){let on=-1;F.forEach((f,fi)=>{if(tv>=f.t&&tv<f.t+f.k)on=fi});return{on,op:1,gr:1}}
    const q=(rt-b.r0-(end-f0)*TK/R)/NX3_CFG.fxTail;
    if(q>=1){b.done=true;return{on:-1}}
    return{on:F.length-1,op:1-q*q,gr:1+NX3_CFG.fxGrow*nxtEase(q)}};
  const bursting=()=>Object.values(bs).some(b=>!b.done);
  // hiệu ứng thường: khi tắt thì giữ ảnh cuối, mờ dần và nở nhẹ
  const soft={},NOSOFT=new Set(NX3_CFG.softSkip);
  const softening=()=>Object.values(soft).some(s=>!s.on&&rt-s.off<NX3_CFG.fxOut);
  const fxTick=tk=>{
    M.fx.forEach((e,i)=>{let on=-1,B=null;
      if(tk>=0&&NX3_CFG.boom[e.id]){B=burst(e,i,tk);on=B.on}
      else if(tk>=0){e.frames.forEach((f,fi)=>{if(tk>=f.t&&tk<f.t+f.k)on=fi});
        if(on<0&&holdFx[e.id]&&tk>=e.frames[e.frames.length-1].t)on=e.frames.length-1;
        if(!NOSOFT.has(e.id)){const s=soft[i]||(soft[i]={on:0,off:-1e9,last:0});
          if(on>=0){s.on=1;s.last=on}else{if(s.on){s.on=0;s.off=rt}const q=(rt-s.off)/NX3_CFG.fxOut;if(q<1){on=s.last;B={op:1-q*q,gr:1+.06*nxtEase(q)}}}}}
      fxImg[i].forEach((im,fi)=>{im.style.display=fi===on?'block':'none'});
      if(on>=0){placeFx(i,on,e.frames[on]);const im=fxImg[i][on];im.style.opacity=B&&B.op<1?B.op.toFixed(3):'';
        if(B&&B.gr>1)im.style.scale=(d>0?B.gr:-B.gr).toFixed(4)+' '+B.gr.toFixed(4)}})};

  // ---------- trúng đòn: sát thương chia theo các khung trúng ----------
  const max=room.cfg.hp,pre=Math.min(max,parseInt(($('#t'+t)?.textContent)||'',10)||r.hp[t]+r.dmg),hitTicks=M.hits.map(PT);
  const part=[];{let left=r.dmg;const n=hitTicks.length;hitTicks.forEach((_,i)=>{const v=i===n-1?left:Math.min(left,Math.round(r.dmg/n));part.push(v);left-=v})}
  let lost=0,hitN=0,koShown=false;
  const doHit=(i,big)=>{if(!live())return;const fin=i===part.length-1,q=tg.chest();lost+=part[i];
    try{if(performance.now()-nxSndAt>90)(big?SFX.boom:SFX.hit)?.()}catch(_){}   // tiếng cũ chỉ khi nhịp này không có file nào phát
    pop('-'+part[i],q.x,q.y-20,fin?44:30,'#e9c5ff');
    if(fin){setHp(t,r.hp[t],max);if(r.fatal&&key!=='fin'){showKO();koShown=true}}else setHp(t,Math.max(r.hp[t],pre-lost),max);
    const gap=(hitTicks[i+1]??1e9)-hitTicks[i];
    const normal=key==='hit1'||key==='hit2';
    freeze(fin?(normal?NX3_CFG.freezeHitLast:NX3_CFG.freezeLast):gap<=NX3_CFG.chainGap?NX3_CFG.freezeChain:(normal?NX3_CFG.freezeHit:NX3_CFG.freeze));
    knock(big?1.4:1)};
  // ---------- chuyển động của địch (engine điều khiển, theo đồng hồ riêng) ----------
  const tw=[];let sway=0,struggle=0,base={x:0,y:0,rot:0,sx:1,sy:1};
  const tgTo=(v,ms,ease=nxtEase)=>{tw.push({from:{...base},to:{...base,...v},t0:et,ms,ease});Object.assign(base,v)};
  let knockT=-1e9,knockK=1;const knock=k=>{knockT=et;knockK=k};
  const tgUpdate=()=>{
    const s={...base};
    for(let i=tw.length-1;i>=0;i--){const w=tw[i],p=nxtClamp((et-w.t0)/w.ms);if(p>=1){tw.splice(i,1);continue}
      const f=w.ease(p);for(const k in w.to)s[k]+=(w.from[k]+(w.to[k]-w.from[k])*f-w.to[k])}
    const kq=(et-knockT)/260;
    if(kq>=0&&kq<1){const e=Math.sin(kq*Math.PI)*(1-kq);s.x+=d*U*.05*knockK*e;s.rot+=d*4*knockK*e}
    const tt=et/1000;
    s.rot+=sway*Math.sin(tt*2.2)*3;s.x+=sway*Math.sin(tt*2.2)*U*.012;
    tg.s.x=s.x;tg.s.y=s.y;tg.s.rot=s.rot;tg.s.sx=s.sx;tg.s.sy=s.sy;
    const nowp=performance.now(),vb=nowp<freezeUntil?NX3_CFG.vib*Math.sin(nowp*.12):0;   // rung tại chỗ trong lúc khựng
    tg.s.jx=(struggle?Math.sin(tt*53)*tg.H*.006*struggle:0)+vb;tg.s.jy=0;
    tg.apply()};

  // ---------- kịch bản từng chiêu ----------
  const cues=[];               // [nhịp, hàm] chạy một lần khi đồng hồ qua nhịp đó
  const at=(tk,f)=>cues.push({tk,f,done:false});
  // âm thanh thu sẵn: theo lúc hiệu ứng có id đó bắt đầu (đọc từ nx3data.js) và vài mốc tư thế / sự kiện
  {const S=NX3_SFX[key]||{},fxT=id=>{const e=M.fx.find(x=>x.id===id);return e?e.frames[0].t:null};
   const evT=n=>{const e=(M.events||[]).find(x=>x.event===n);return e?PT(e.frame)+e.offset:null};
   Object.entries(S.fx||{}).forEach(([id,n])=>{const tk=fxT(id);if(tk!=null)at(tk,()=>nxSound(n))});
   (S.pose||[]).forEach(([f,n])=>at(PT(f),()=>nxSound(n)));
   (S.ev||[]).forEach(([e,n])=>{const tk=evT(e);if(tk!=null)at(tk,()=>nxSound(n))});
   if(key==='fin')at(PT(NX3_VOICE_FIN),()=>{try{VO.play('nyxaria#'+a,'nyxaria_fin',{max:0})}catch(_){}})}
  const cinch=(ropes,tk,o={})=>at(tk,()=>{const tt=et/1000;ropes.forEach(R=>R.cinchAt.push(tt));
    tgTo({sx:1-NXT_CFG.cinch.squash},70);setTimeout(()=>{},0);at(tk+1,()=>tgTo({sx:1},120));
    const c=tg.waist();sys.ring(c.x,c.y,tg.torsoW*1.4);shake(o.k||1);dimPulse();freeze(NX3_CFG.freezeCinch);struggle=1.2;at(tk+3,()=>struggle=.35);
    tg.img.style.filter=NX3_CFG.rim});
  const ropeW=R=>{R.w0f=()=>nxtRW(tg);return R};
  let tm=null;      // vị trí Nyxaria theo nhịp (dash, nhảy, về ngai)
  let afterMs=420;  // thời gian quay về sau chiêu
  const aura={k:0,to:0,wings:0};

  if(key==='hit1'||key==='hit2'){
    const c=tg.chest(),dist=Math.abs(c.x-X),want=NX3_CFG.reach[key]*H,mv=Math.max(0,dist-want);
    const x1=X+d*mv;tm=tk=>({x:X+(x1-X)*nxtSmooth(tk/(key==='hit1'?5:7)),y:FY});
    if(key==='hit1'){aura.to=.35}
    else{aura.to=.3}
  }
  if(key==='combo'){
    aura.to=.7;
    const c0=tg.feet(),gap=Math.max(0,Math.abs(c0.x-X)-NX3_CFG.gapDash*H-tg.torsoW*.5);
    const dash=Object.entries(NX3_CFG.dash).map(([t,v])=>({t:+t,dash:v})),jump=M.poses.filter(p=>p.jump!==undefined);
    const lerpK=(arr,f,tk)=>arr.length?nxtCurve(arr.map(m=>m.t),arr.map(m=>m[f]),tk):0;   // đường cong mượt qua các mốc
    tm=tk=>({x:X+d*gap*lerpK(dash,'dash',tk),y:FY+lerpK(jump,'jump',tk)*H});
    // 11–24: roi nối ở whip_tip, đón ở 12, siết tới 18, nâng theo tay tới 24
    const wrap=ropeW(nxtWrap(tg,{lead:false,bands:[{v0:.58,v1:.49,turns:1.1,rk:1.0,w:1},{v0:.43,v1:.26,turns:1.6,rk:1.1,w:1.1}],seed:11,dur:.3,born:PT(12)*TK/1000}));
    const whip=ropeW(nxtTether(()=>anc('w'),()=>wrap.pts?wrap.pts[0]:tg.chest(),{seed:5,born:PT(11)*TK/1000,dur:.11,slack:.12,braid:[.6,1]}));
    whip.thin=.85;whip.pulseDir=1;
    at(PT(11),()=>{sys.add(whip);sys.add(wrap)});
    at(PT(12),()=>{whip.tense=.6;struggle=.8});
    cinch([wrap],PT(12)+3);cinch([wrap],PT(18),{k:1.3});
    at(PT(15),()=>whip.tense=1);
    // nhấc: lấy đà (hạ thấp) rồi bay lên theo đường cong, đung đưa nhẹ
    at(PT(19),()=>tgTo({y:U*.035},110));
    at(PT(19)+1,()=>{tgTo({y:-U*.45,x:-d*U*.08},(PT(24)-PT(19))*TK,nxtSmooth);});
    at(PT(24),()=>{sway=.6});
    // 25: thả roi (dây nứt, vỡ thành cánh hồng); địch vẫn lơ lửng chịu bốn nhát rồi bị bổ xuống sàn ở 38
    at(PT(25),()=>{whip.dissolveAt=wrap.dissolveAt=et/1000;whip.tense=0;struggle=0;tg.img.style.filter=tg.old.fi});
    at(PT(37),()=>{sway=0;tgTo({y:-U*.52},TK*.8)});
    at(PT(38),()=>{tgTo({y:0,x:0,rot:0},TK*.9,p=>p*p);at(PT(38)+1,()=>{tgTo({sy:.93},60);at(PT(38)+2,()=>tgTo({sy:1},140))})});
    // 39–48: lồng gai mọc từ chân địch theo tay, khép ở 48
    const cage=new NxtCage(tg,{born:PT(39)*TK/1000,grow:(PT(48)-PT(39))*TK/1000});
    at(PT(39),()=>{sys.cages.push(cage);const f=tg.feet();sys.pool(()=>({x:f.x,y:f.y,r:tg.torsoW*1.5}),et/1000)});
    at(PT(48),()=>{const c=tg.waist();sys.ring(c.x,tg.feet().y,tg.torsoW*1.8);shake();dimPulse();tg.img.style.filter=NX3_CFG.rim;struggle=.6});
    // bóng xuyên qua lồng ở 51 / 54 / 57: song gần đường bóng rung
    [[51,1,0],[54,-.7,.7],[57,.7,-.7]].forEach(([f,dx,dy])=>at(PT(f),()=>cage.shake(et/1000,dx*d,dy)));
    // 61–66: lồng co theo bàn tay rồi bão cánh hoa nổ
    at(PT(61),()=>{const t0=et,ms=(PT(66)-PT(61))*TK;const f=()=>{if(!live())return;const p=nxtClamp((et-t0)/ms);cage.sq=1-.24*nxtSmooth(p);if(p<1)requestAnimationFrame(f)};f();tgTo({sx:.96},ms)});
    at(PT(66),()=>{cage.dissolveAt=et/1000+.05;shake(1.4);tgTo({sx:1},200);struggle=0});
    at(PT(66)+3,()=>{tg.img.style.filter=tg.old.fi});
  }
  if(key==='fin'){
    aura.to=1;holdFx.nhat_thuc=true;afterMs=0;
    let px=X;tm=tk=>({x:px,y:FY});
    // 21: hai lớp ngai
    at(PT(21),()=>{throne.on=true});
    const wrist=u=>()=>{const p=tg.pt(.47,u);return{x:p.x,y:p.y,r:tg.torsoW*.16}},ankle=u=>()=>{const p=tg.pt(.93,u);return{x:p.x,y:p.y,r:tg.torsoW*.13}};
    const src=k=>()=>({x:throne.x+d*H*(.15+k*.1),y:throne.y-H*.01});
    const tie=[[wrist(-1.0),tg.pt.bind(tg,.47,-1.0)],[wrist(1.0),tg.pt.bind(tg,.47,1.0)],[ankle(-.55),tg.pt.bind(tg,.93,-.55)],[ankle(.55),tg.pt.bind(tg,.93,.55)]];
    const ropes=tie.map(([limb,dst],i)=>{const R=ropeW(nxtTether(src(i),()=>{const L=limb();return{x:L.x,y:L.y}},{seed:71+i*9,born:(PT(25)+i*.6)*TK/1000,dur:.38,slack:.1,limb,braid:[.55,.8]}));R.ground=FY-1;R.w0f=()=>nxtRW(tg)*.85;return R});
    const waist=ropeW(nxtWrap(tg,{lead:false,bands:[{v0:.57,v1:.5,turns:1.6,rk:1.0,w:1}],seed:91,dur:.3,born:(PT(27))*TK/1000}));
    const wTether=ropeW(nxtTether(src(4),()=>waist.pts?waist.pts[0]:tg.waist(),{seed:97,born:PT(26)*TK/1000,dur:.3,slack:.1}));wTether.ground=FY-1;
    const allR=[...ropes,waist,wTether];
    at(PT(25),()=>{sys.pool(()=>({x:throne.x+d*H*.3,y:throne.y,r:H*.6}),et/1000);allR.forEach(R=>sys.add(R))});
    at(PT(26),()=>struggle=.6);
    cinch(allR,PT(30),{k:1.2});
    // 31–36: kéo tới trước ngai (dây thẳng, mảnh, địch ngả ra xa hướng kéo, bụi kéo lê)
    const dragTo=()=>throne.x+d*H*1.3;
    at(PT(31),()=>{const f=tg.feet(),dx=dragTo()-(f.x-tg.s.x),ms=(PT(36)-PT(31))*TK;allR.forEach(R=>{R.tense=1;R.thin=.82});
      tgTo({x:dx,rot:d*9},ms,p=>p<.15?p*.3:nxtSmooth(p));sys.drag={on:true};
      const f2=()=>{if(!live()||et>PT(36)*TK)return;const ff=tg.feet();if(Math.random()<.5)sys.spawn('dust',ff.x+d*tg.torsoW*.3,ff.y-4,{front:false,vx:d*40,vy:-6});requestAnimationFrame(f2)};f2()});
    at(PT(36),()=>{tgTo({rot:0},200);allR.forEach(R=>{R.thin=1});shake(1.2);dimPulse()});
    // treo trước ngai: lấy đà rồi nhấc lên theo đường cong, đung đưa nhẹ
    at(PT(37),()=>tgTo({y:U*.03},120));
    at(PT(37)+1,()=>{tgTo({y:-U*.32},(PT(41)-PT(37))*TK,nxtSmooth);allR.forEach(R=>R.tense=.7)});
    at(PT(41),()=>{sway=.5;struggle=.3});
    // 37–41: Nyxaria lùi về ngai; từ 42 dùng place_in_throne
    at(PT(37),()=>{const t0=et,x0=px,ms=(PT(42)-PT(37))*TK;const f=()=>{if(!live())return;const p=nxtClamp((et-t0)/ms);px=x0+(throne.x+d*H*.1-x0)*nxtSmooth(p);if(p<1)requestAnimationFrame(f)};f()});
    at(PT(42),()=>{aura.wings=1});
    // 45–48: siết theo ngón tay gõ
    [45,46,47,48].forEach(f=>cinch(allR,PT(f),{k:f===47?1.3:.8}));
    // 63–70: đứng dậy bước lên; 71–72 về ghế
    at(PT(63),()=>{px=throne.x+d*H*.42;aura.wings=.5});
    at(PT(71),()=>{aura.wings=1});
    // 69: hoa + nhật thực vỡ, dây nứt rồi tan thành cánh hồng
    at(PT(69),()=>{holdFx.nhat_thuc=false;allR.forEach(R=>{R.dissolveAt=et/1000});sway=0;struggle=0;tg.img.style.filter=tg.old.fi;tgTo({y:-U*.05},300)});
    // 72: cả ba lớp chìm qua mặt sàn
    const ev=n=>{const e=M.events.find(x=>x.event===n);return e?PT(e.frame)+e.offset:ticksTotal};
    at(ev('sink_begin'),()=>{floorClip(true);const t0=et,ms=(ev('sink_end')-ev('sink_begin'))*TK,SF=TH.sink_fraction;aura.wings=0;
      const f=()=>{if(!live())return;const p=nxtClamp((et-t0)/ms),i=p*(SF.length-1),j=Math.floor(i),k=Math.min(SF.length-1,j+1);sinkK=SF[j]+(SF[k]-SF[j])*(i-j);if(p<1)requestAnimationFrame(f)};f()});
    at(ev('opponent_kneel'),()=>{tgTo({y:0},180,p=>p*p);at(ev('opponent_kneel')+2,()=>tgTo({sy:.86,rot:d*6},260))});
    at(ev('K.O.'),()=>{if(r.fatal&&!koShown){showKO();koShown=true}});
    // cận cảnh
    (M.portraits||[]).forEach((p,i)=>{const t0=PT(p.frame)+p.offset;at(t0,()=>portrait(i,p.ticks*TK))});
  }
  // cận cảnh toàn sân: nền tối, ảnh to hết chiều cao
  const portrait=(i,ms)=>{const wrap=add(document.createElement('div'),30);wrap.style.cssText+=';inset:0;background:rgba(5,2,10,.92);display:flex;justify-content:center;align-items:center;overflow:hidden';
    const im=portImg[i];im.style.cssText='height:100%;width:auto;max-width:none;display:block;position:static';wrap.appendChild(im);
    wrap.animate([{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.85},{opacity:0}],{duration:ms+120,fill:'forwards'});nxSound('cutin');
    im.animate([{transform:`translateX(${d*4}%) scale(1.04)`},{transform:'translateX(0) scale(1)'}],{duration:ms+120,easing:'ease-out',fill:'forwards'});
    setTimeout(()=>wrap.remove(),ms+150)};
  // trúng đòn theo khung
  hitTicks.forEach((tk,i)=>at(tk,()=>doHit(i,i===hitTicks.length-1||key==='fin')));

  // ---------- aura Nyxaria + cánh gai sau ngai ----------
  sys.wings=(g,tt)=>{
    aura.k+=(aura.to*Math.min(1,(et/TK)/Math.max(1,ticksTotal*.6))-aura.k)*.05;
    const c={x:me.x,y:me.y-H*.5},k=aura.k;
    if(k>.02&&!sinkK){g.save();g.globalAlpha=.55*k;const s=H*(.9+k*.5);g.drawImage(NXT_SPR.halo,c.x-s/2,c.y-s*.62,s,s*1.15);g.restore();
      if(Math.random()<k*(NXT_LOW?.15:.35))sys.spawn(Math.random()<.6?'ember':'smoke',me.x+(Math.random()-.5)*H*.35,me.y-Math.random()*H*.2,{front:false})}
    if(aura.wings>.01&&throne.on){
      // bóng cánh gai sau ngai: màng tối mờ giữa các xương cánh gai
      const w=aura.wingsK=(aura.wingsK||0)+(aura.wings-(aura.wingsK||0))*.06,base=throne.pt(TH.seat_px[0],TH.seat_px[1]-TH.height_unit_px*.6);
      for(const side of [-1,1]){
        const bones=[];
        for(let i=0;i<5;i++){const ang=-Math.PI/2+side*(.3+i*.3),len=H*(1.25-.12*i+.08*Math.sin(i*1.7))*w,pts=[];
          for(let j=0;j<=18;j++){const q=j/18,a2=ang+side*q*q*.5+Math.sin(tt*1.1+i)*.035;pts.push({x:base.x+Math.cos(a2)*len*q,y:base.y+Math.sin(a2)*len*q,z:1})}bones.push(pts)}
        g.save();g.globalAlpha=.5*w;g.fillStyle='rgba(12,3,22,1)';
        for(let i=0;i<bones.length-1;i++){const A=bones[i],Bn=bones[i+1];g.beginPath();g.moveTo(base.x,base.y);
          A.forEach(p=>g.lineTo(p.x,p.y));const ea=A[A.length-1],eb=Bn[Bn.length-1],mx=(ea.x+eb.x)/2,my=(ea.y+eb.y)/2,cx=base.x+(mx-base.x)*.72,cy=base.y+(my-base.y)*.72;
          g.quadraticCurveTo(cx,cy,eb.x,eb.y);for(let j=Bn.length-1;j>=0;j--)g.lineTo(Bn[j].x,Bn[j].y);g.closePath();g.fill()}
        g.restore();
        bones.forEach((pts,i)=>nxtDraw(sysCtx,pts,{w0:H*.04,taper:.1,spikes:wingSp[i],tip:1,shadow:false,alpha:.75*w}))}
    }
  };
  const wingSp=[0,1,2,3,4].map(i=>new NxtRope({seed:300+i}).spikes);

  // ---------- vòng chạy ----------
  let tickNow=-1,ended=false;
  const loop=()=>new Promise(res=>{
    const step=()=>{try{frameStep()}catch(e){console.error(e);res()}};
    const frameStep=()=>{
      if(!live()){res();return}
      const now=performance.now(),dt=Math.min(50,now-last);last=now;
      if(et<0)et=0;else{rt+=dt;if(now>=freezeUntil)et+=dt}
      const tk=Math.min(ticksTotal-1,Math.floor(et/TK));
      for(const c of cues)if(!c.done&&et>=c.tk*TK){c.done=true;try{c.f()}catch(e){console.error(e)}}
      if(tk!==tickNow){tickNow=tk;fx.dataset.nx3=key+':'+tk;const p=M.poses.find(q=>tk>=q.t&&tk<q.t+q.k)||M.poses[M.poses.length-1];curPose=p;if(p.anc)lastAnc=p}
      const pos=tm?tm(et/TK):{x:X,y:FY};me.x=pos.x;me.y=pos.y;
      throne.place();showPose(curPose);fxTick(tk);tgUpdate();
      dimTo=sys.ropes.some(R=>!R.dead&&R.tip(et/1000)>=1&&et/1000<R.dissolveAt)||sys.cages.some(c=>!c.dead)?NX3_CFG.dimBase:0;
      dimV+=(dimTo-dimV)*.08;dimEl.style.opacity=dimV.toFixed(3);
      sys.frame(et/1000,now>=freezeUntil?dt/1000:0,tg);
      if(et>=ticksTotal*TK&&!bursting()&&!softening()&&sys.ropes.every(R=>R.dead||R.dissolveAt===Infinity)){res();return}
      requestAnimationFrame(step)};
    requestAnimationFrame(step)});

  try{
    await loop();
    if(!live())return;
    // dọn dây còn sót (tan dần chứ không biến mất đột ngột)
    const left=sys.ropes.filter(R=>!R.dead);
    if(left.length||sys.cages.some(c=>!c.dead)){const t0=et/1000;left.forEach(R=>R.dissolveAt=Math.min(R.dissolveAt,t0));sys.cages.forEach(c=>c.dissolveAt=Math.min(c.dissolveAt,t0));
      const end=performance.now()+700;await new Promise(res=>{const s=()=>{if(!live()||performance.now()>end){res();return}const n=performance.now(),dt=n-last;last=n;et+=dt;tgUpdate();sys.frame(et/1000,dt/1000,tg);requestAnimationFrame(s)};requestAnimationFrame(s)})}
    // quay về chỗ cũ / trồi lên từ mặt sàn
    if(live()){
      fxTick(-99);
      if(key==='fin'){throne.on=false;throne.place();sinkK=0;me.x=X;me.y=FY;
        const h0=H*1.05;floorClip(true);const t0=performance.now();
        await new Promise(res=>{const s=()=>{if(!live()){res();return}const p=nxtClamp((performance.now()-t0)/420);me.y=FY+h0*(1-nxtEase(p));showPose(null);if(p<1)requestAnimationFrame(s);else res()};requestAnimationFrame(s)});
        floorClip(false)}
      else{const x0=me.x,t0=performance.now(),ms=Math.max(1,Math.abs(x0-X)/H*260);
        await new Promise(res=>{const s=()=>{if(!live()){res();return}const p=nxtClamp((performance.now()-t0)/ms);me.x=x0+(X-x0)*nxtSmooth(p);me.y=FY;showPose(null);if(p<1)requestAnimationFrame(s);else res()};requestAnimationFrame(s)})}
      // địch trở về đúng chỗ cũ
      const t0=performance.now(),from={...tg.s};
      await new Promise(res=>{const s=()=>{if(!live()){res();return}const p=nxtClamp((performance.now()-t0)/220),k=1-nxtSmooth(p);
        tg.s.x=from.x*k;tg.s.y=from.y*k;tg.s.rot=from.rot*k;tg.s.sx=1+(from.sx-1)*k;tg.s.sy=1+(from.sy-1)*k;tg.s.jx=tg.s.jy=0;tg.apply();if(p<1)requestAnimationFrame(s);else res()};requestAnimationFrame(s)});
    }
  }catch(e){if(e!==EVAB)console.error(e)}
  finally{
    delete fx.dataset.nx3;sys.destroy();tg.restore();hid(A,0);made.forEach(e=>e.remove());
    $('#stage').getAnimations().forEach(an=>{if(an.effect?.getKeyframes?.()[1]?.translate)an.cancel()});
  }
}
