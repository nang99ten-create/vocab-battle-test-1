/* =====================================================================
 *  MẶC DẠ – thiếu nữ bịt mắt điều khiển bầy thú bóng tối  (bản engine mới)
 *  - Hoạt ảnh vẽ bằng canvas trong macda-engine.js (mỗi đòn là một "đoạn phim" theo thời gian):
 *      đòn thường 3 nhịp · liên kích 5 bước · kết liễu Vạn Thú Dạ Yến.
 *  - Hai lớp canvas trong suốt kẹp lấy kẻ địch thật của game:
 *      lớp SAU (z 8)  -> hiệu ứng dưới chân kẻ địch
 *      kẻ địch (z 9)  -> được engine rung/hất/nháy sáng bằng CSS
 *      lớp TRƯỚC (z 10) -> cô gái, thú triệu hồi, tia sáng, màn tối
 *  - Mọi thú triệu hồi đều xuất hiện ngay tại chỗ kẻ địch đứng.
 *  - Nhân vật này KHÔNG có dạng tiến hoá: hai "dạng" dùng chung một hình.
 *  Ảnh nằm ở /sprites/macda/{char,fx}/*.webp ; đổi MDV khi thay ảnh để trình duyệt tải lại.
 * ===================================================================== */
const MDV='2';
const MDI={idle:'/sprites/macda/idle.webp?v='+MDV,w:221,h:342,ax:(125-24)/221,card:'/sprites/macda/the.webp?v=61026e2c'};
const MDSK=window.ShadowSkills;

// ---------- tải ảnh (một lần, nền) ----------
let mdLoading=null;
const mdLoad=()=>mdLoading||(mdLoading=MDSK.loadAll('/sprites/macda/',null,'webp','?v='+MDV));
// (không tải trước lúc mở trang: SAU_NAP.macda tải khi có người chọn Mặc Dạ, chiêu cũng chờ tải xong)

// ---------- đăng ký nhân vật ----------
(()=>{
  const TH=350,W0=Math.round(TH*MDI.w/MDI.h);
  SPR.macda1=SPR.macda2=MDI.idle;NHO.macda1=NHO.macda2=MDI.idle;
  HOMEAX.macda1=HOMEAX.macda2=MDI.ax;CARDBB.macda1=CARDBB.macda2=[0,1];
  const sk=['Ảnh Miêu Xuyên Tâm!','Yên Miêu Hồi Trảo!','Ám Trảo Phá Địa!'],ult='BÁCH THÚ DẠ HÀNH!';
  const so=CHS.length;
  CHS.push({n:'Mặc Dạ',F:[
    {img:'macda1',md:1,w:W0,t:'Mặc Dạ',u:'orb',c1:'#d9c2ff',c2:'#7b3cff',sk,ult},
    {img:'macda2',md:2,w:W0,t:'Mặc Dạ',u:'orb',c1:'#efe2ff',c2:'#9a5cff',sk,ult}]});
  NHOM_NV[so]='macda';NHOM.macda=[MDI.idle,MDI.card];SAU_NAP.macda=mdLoad;
  CARDS[so]={src:MDI.card,c1:'#d9c2ff',c2:'#7b3cff',zap:'#e6d6ff',title:'Vạn Thú Dạ Yến!',r:.75};ganAnhThe(CARDS[so]);
  const c=CHS[so];
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${NHO.macda1}" alt="" draggable="false" style="--w:${c.F[0].w}"></div><b>${c.n}</b><small>Không có dạng tiến hóa</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
})();

// ---------- hai lớp canvas kẹp kẻ địch ----------
let mdOv=null;
function mdCanvases(){
  const fx=$('#fx');
  if(!mdOv||!mdOv.back.isConnected){
    const mk=z=>{const c=document.createElement('canvas');c.style.cssText=`position:absolute;left:0;top:0;pointer-events:none;z-index:${z}`;fx.appendChild(c);return c};
    const back=mk(8),front=mk(10);mdOv={back,front,api:MDSK.createOverlay(back,front)};
  }
  const w=fx.clientWidth||$('#stage').clientWidth,h=fx.clientHeight||$('#stage').clientHeight;
  mdOv.api.resize(w,h);mdOv.api.clear();return{...mdOv,w,h};
}

// ---------- kịch bản âm thanh / chữ theo thời gian (giây của đoạn phim) ----------
const MDCUE={
  hit:[[.35,'whoosh'],[1.35,'whoosh'],[2.4,'cast'],[2.8,'rumble']],
  combo:[[.7,'charge'],[1.9,'whoosh'],[3.2,'fly'],[4.5,'whoosh'],[5.6,'charge'],[6.0,'boom']],
  fin:[[.2,'charge'],[1.55,'whoosh'],[2.1,'cast'],[3.9,'rumble'],[5.0,'cast'],[5.02,'shake'],[5.7,'fly'],[6.55,'fly'],[7.05,'charge'],[7.9,'fly'],[7.92,'shake'],[8.2,'boom'],[9.3,'rumble']]};

// ---------- chạy một đòn ----------
async function mdPlay(a,t,r,kind){
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,c=F(a);
  await mdLoad();if(g!==gen)return;
  const IH=ih(A),X=homeX(A,a),footY=gnd(A),pt=pos(T),
    s=IH/(MDI.h*MDSK.CHAR_SCALE),dist=Math.max(200,(pt.x-X)*d),
    st=$('#stage'),fr=$('#fx').getBoundingClientRect(),sr=st.getBoundingClientRect();
  const ov=mdCanvases();
  const L={x:X,y:footY,s,dir:d,dist,vx:sr.left-fr.left+sr.width/2,vy:sr.top-fr.top+sr.height/2,vl:sr.left-fr.left,vt:sr.top-fr.top,vw:sr.width,vh:sr.height};
  const sk=({hit:MDSK.NORMAL,combo:MDSK.COMBO,fin:MDSK.FINISHER})[kind];
  // chia sát thương cho từng nhịp theo tỉ lệ của engine
  const hs=sk.hits,tot=hs.reduce((q,h)=>q+(h.dmg>=9999?0:h.dmg),0);let left=r.dmg;
  const part=hs.map((h,i)=>{
    if(i===hs.length-1)return left;
    const v=kind==='fin'?Math.floor(r.dmg*.2):Math.floor(r.dmg*h.dmg/tot*.999);
    left-=v;return v});
  const cues=[...(MDCUE[kind]||[])],shouts=kind==='hit'?[[0,c.sk[0]],[1.4,c.sk[1]],[2.5,c.sk[2]]]:[];
  if(kind==='combo'){document.body.classList.add('ult');bigText('✦ '+c.ult.replace('!','')+' ✦','#d9c2ff',1200);shout(a,c.ult,1)}
  if(kind==='fin'){document.body.classList.add('ult');SFX.charge()}
  let bigDone=false,hidden=false;
  const saved={z:T.style.zIndex,o:T.style.transformOrigin};
  T.style.zIndex=9;T.style.transformOrigin='50% 100%';
  const applyEnemy=(e,sc,dir,tt)=>{
    if(!hidden){hid(A,1);hidden=true}
    if(!e){['translate','rotate','scale','opacity','filter'].forEach(k=>T.style[k]='');T.style.transformOrigin=saved.o;return}
    T.style.translate=`${e.x*sc*dir}px ${e.y*sc}px`;
    T.style.rotate=`${e.rot*dir}rad`;
    T.style.scale=`${e.s*(1+e.sq*.12)} ${e.s*(1-e.sq*.22)}`;
    T.style.opacity=e.a<1?String(Math.max(0,e.a)):'';
    const fl=Math.min(1,e.flash||0),tn=e.tint||0;
    T.style.filter=(fl>.02||tn>.02)?`brightness(${1+fl*1.2+tn*-.25}) saturate(${1-fl*.5}) drop-shadow(0 0 ${6+fl*14}px rgba(160,90,255,${Math.min(1,fl+tn*.8)}))`:'';
    // âm thanh / chữ theo mốc thời gian
    while(cues.length&&tt>=cues[0][0]){const q=cues.shift();if(q[1]==='shake')shakeStage();else SFX[q[1]]&&SFX[q[1]]()}
    while(shouts.length&&tt>=shouts[0][0]){shout(a,shouts.shift()[1],1)}
    if(kind==='fin'&&!bigDone&&tt>=3.6){bigDone=true;bigText('✦ VẠN THÚ DẠ YẾN ✦','#d9c2ff',1900)}
  };
  try{
    await ov.api.play(sk,L,{
      alive:()=>g===gen,
      onEnemy:applyEnemy,
      onHit:(i,h)=>{
        const last=i===sk.hits.length-1;
        impact(t,r,c.c2,'-'+part[i],kind==='hit'?0:(last?1:0));
        if(h.big)shakeStage()}
    });
  }catch(e){console.error('Lỗi hoạt ảnh Mặc Dạ:',e)}
  finally{
    ov.api.stop&&ov.api.stop();ov.api.clear();
    applyEnemy(null);T.style.zIndex=saved.z;
    hid(A,0);document.body.classList.remove('ult');
  }
}
