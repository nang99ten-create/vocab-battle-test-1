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
const MDV='4.0';
const MDI={idle:'/sprites/macda/idle.webp?v='+MDV,w:221,h:342,ax:(125-24)/221,card:'/sprites/macda/the.webp?v=61026e2c'};
const MDSK=window.ShadowSkills;

// ---------- tải ảnh (một lần, nền) ----------
let mdLoading=null;
const mdLoad=()=>mdLoading||(MD_TIENG.warm(),mdLoading=MDSK.loadAll('/sprites/macda/',null,'webp','?v='+MDV));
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
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${NHO.macda1}" alt="" draggable="false" style="--w:${c.F[0].w}"></div><b>${c.n}</b></div>`);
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
// [giây của kịch bản, tên tiếng, tiếng thay tạm khi chưa có file]. Tên khớp file sprites/audio/macda/macda-<tên>.mp3
const MD_FILES={ bao_dap: 'ff976dd7', bao_vo: '3838139d', bung_tay: '23378143', cau_dem: 'e65383fc', dat_den: '1406d3a4', dat_nut: 'a04ef488', doi_bo: 'fc097300', doi_cat: '0e5871e5', doi_chua: '3c01e735', doi_gom: '6bdf364d', doi_hat: '67d3d30b', doi_lao: '50dda0f2', doi_tan: 'c3c4e22e', doi_tu: '389ee730', doi_vong: '16e1da44', gai_dem: '34f9bf30', khoi_mo: '7c7ae152', man_den: 'ab6e2720', meo_cao: 'e5a80f05', meo_len: '5ea0760c', meo_phong: '4231f62d', meo_ve: '3355de44', meo_vong: 'ba6d243d', meo_xuyen: 'd14c25b4', nen_dem: '0876cc59', no_dem: '76fdf71f', phat_tay: '9dfa00ce', qua_keu: '26a3a29f', qua_quat: 'bf11f15a', rong_ban_1: 'd7e3ff7f', rong_ban_2: '5ec37d7d', rong_gam: 'a182baca', rong_nen: 'e6f69b07', rong_phun: 'fdf6cd7b', rong_tan: '938f7a04', rong_troi: 'c522a693', rong_tu: '77a35276', rong_tu_2: '52770fa6', soi_can: '5ea1ef8f', soi_gam: 'daa2dd9c', suong_tran: '03ec256e', thao_khan: '074e7f09', trao_dat: '0927597a' };
const MD_GAIN={ bao_dap: 2.46, bao_vo: 0.35, bung_tay: 2.44, cau_dem: 0.35, dat_den: 6.95, dat_nut: 1.24, doi_bo: 0.78, doi_cat: 4.55, doi_chua: 2.42, doi_gom: 0.8, doi_hat: 1.72, doi_lao: 1.02, doi_tan: 1.87, doi_tu: 6.03, doi_vong: 1.53, gai_dem: 1.34, khoi_mo: 6.76, man_den: 0.86, meo_cao: 2.08, meo_len: 5.34, meo_phong: 0.45, meo_ve: 2.26, meo_vong: 1.37, meo_xuyen: 1.43, nen_dem: 2.34, no_dem: 0.71, phat_tay: 0.62, qua_keu: 0.94, qua_quat: 0.77, rong_ban_1: 1.0, rong_ban_2: 0.73, rong_gam: 0.35, rong_nen: 0.41, rong_phun: 0.35, rong_tan: 8, rong_troi: 1.02, rong_tu: 2.09, rong_tu_2: 0.55, soi_can: 1.02, soi_gam: 2.8, suong_tran: 8, thao_khan: 8, trao_dat: 1.51 }; // nâng file thu nhỏ (đo độ to lúc gắn), không sửa file mp3
const MD_TIENG=taoTieng('macda','macda',MD_FILES,MD_GAIN);
const mdSay=taoGiong('macda','Mặc Dạ',{pick:'Đêm đói rồi.',fin:'Dạ Long, ăn đi.'},.8,.75);
const MDCUE={
  hit:[[.3,'meo_len','whoosh'],[.565,'meo_phong','whoosh'],[.83,'meo_xuyen'],[1.42,'khoi_mo'],[1.58,'meo_vong','whoosh'],[2.03,'meo_cao'],[2.4,'meo_ve'],[2.66,'bung_tay','cast'],[2.92,'dat_nut','rumble'],[3.02,'trao_dat']],
  hit2:[[.34,'doi_tu','charge'],[.8,'doi_tan','whoosh'],[1.54,'doi_cat'],[1.9,'doi_vong','fly'],[2.71,'doi_lao','whoosh'],[3.02,'doi_hat'],[3.3,'doi_gom','charge'],[4.43,'doi_chua','fly'],[4.88,'doi_bo','boom']],
  combo:[[.55,'cau_dem','charge'],[1,'dat_den'],[1.96,'soi_gam','whoosh'],[2.27,'soi_can'],[3.04,'qua_keu','fly'],[3.52,'qua_quat'],[4.28,'bao_vo','whoosh'],[4.9,'bao_dap'],[5.5,'nen_dem','charge'],[6.02,'gai_dem','boom']],
  fin:[[.22,'thao_khan','charge'],[1.55,'phat_tay','whoosh'],[2.05,'man_den','cast'],[2.3,'suong_tran'],[3.9,'rong_troi','rumble'],[4.1,'noi'],[5,'rong_gam','cast'],[5.02,'shake'],[5.7,'rong_tu','fly'],[5.95,'rong_ban_1'],[6.55,'rong_tu_2','fly'],[6.8,'rong_ban_2'],[7.05,'rong_nen','charge'],[7.9,'rong_phun','fly'],[7.92,'shake'],[8.2,'no_dem','boom'],[9.3,'rong_tan','rumble']]};

// ---------- chạy một đòn ----------
const mdAlt=[0,0];   // đòn thường luân phiên: mèo, dơi, mèo, dơi...
async function mdPlay(a,t,r,kind){
  if(kind==='hit'&&mdAlt[a]++%2)kind='hit2';
  const g=gen,A=$('#c'+a),T=$('#c'+t),d=a?-1:1,c=F(a);
  const t0=performance.now();await mdLoad();if(g!==gen)return;
  if((kind==='hit'||kind==='hit2')&&room&&room.code!=='train')S.emit('lau',Math.round(1500+performance.now()-t0));   // đòn thường của Mặc Dạ dài hơn 6 giây: xin thêm thời gian để không bị cắt ngang
  const IH=ih(A),X=homeX(A,a),footY=gnd(A),pt=pos(T),
    s=IH/(MDI.h*MDSK.CHAR_SCALE),dist=Math.max(200,(pt.x-X)*d),
    st=$('#stage'),fr=$('#fx').getBoundingClientRect(),sr=st.getBoundingClientRect();
  const ov=mdCanvases();
  const L={x:X,y:footY,s,dir:d,dist,vx:sr.left-fr.left+sr.width/2,vy:sr.top-fr.top+sr.height/2,vl:sr.left-fr.left,vt:sr.top-fr.top,vw:sr.width,vh:sr.height};
  const sk=({hit:MDSK.NORMAL,hit2:MDSK.BAT,combo:MDSK.COMBO,fin:MDSK.FINISHER})[kind];
  // chia sát thương cho từng nhịp theo tỉ lệ của engine
  const hs=sk.hits,tot=hs.reduce((q,h)=>q+(h.dmg>=9999?0:h.dmg),0);let left=r.dmg;
  const part=hs.map((h,i)=>{
    if(i===hs.length-1)return left;
    const v=kind==='fin'?Math.floor(r.dmg*.2):Math.floor(r.dmg*h.dmg/tot*.999);
    left-=v;return v});
  const timed=events=>events.map(([t,...v])=>[sk.at(t),...v]);
  const cues=timed(MDCUE[kind]||[]),shouts=kind==='hit'?timed([[0,c.sk[0]],[1.4,c.sk[1]],[2.5,c.sk[2]]]):kind==='hit2'?timed([[0,'Dạ Dực Tán Ảnh!'],[1.92,'Hồi Dực!'],[3.47,'Toái Nguyệt!']]):[];
  if(kind==='combo'){document.body.classList.add('ult');bigText('✦ '+c.ult.replace('!','')+' ✦','#d9c2ff',1200);shout(a,c.ult,1)}
  if(kind==='fin'){document.body.classList.add('ult');SFX.charge()}
  let bigDone=false,hidden=false;
  const saved={z:T.style.zIndex,o:T.style.transformOrigin};
  T.style.zIndex=9;T.style.transformOrigin='50% 100%';
  const applyEnemy=(e,sc,dir,tt)=>{
    if(e&&!hidden){hid(A,1);hidden=true}
    if(!e){['translate','rotate','scale','opacity','filter'].forEach(k=>T.style[k]='');T.style.transformOrigin=saved.o;return}
    T.style.translate=`${e.x*sc*dir}px ${e.y*sc}px`;
    T.style.rotate=`${e.rot*dir}rad`;
    T.style.scale=`${e.s*(1+e.sq*.12)} ${e.s*(1-e.sq*.22)}`;
    T.style.opacity=e.a<1?String(Math.max(0,e.a)):'';
    const fl=Math.min(1,e.flash||0),tn=e.tint||0;
    T.style.filter=(fl>.02||tn>.02)?`brightness(${1+fl*1.2+tn*-.25}) saturate(${1-fl*.5}) drop-shadow(0 0 ${6+fl*14}px rgba(160,90,255,${Math.min(1,fl+tn*.8)}))`:'';
    // âm thanh / chữ theo mốc thời gian
    while(cues.length&&tt>=cues[0][0]){const q=cues.shift();if(q[1]==='shake')shakeStage();else if(q[1]==='noi'){mdSay('fin','macda#'+a);shout(a,'“Dạ Long, ăn đi.”',1)}else MD_TIENG.play(q[1],()=>q[2]&&SFX[q[2]]&&SFX[q[2]]())}
    while(shouts.length&&tt>=shouts[0][0]){shout(a,shouts.shift()[1],1)}
    if(kind==='fin'&&!bigDone&&tt>=sk.at(3.6)){bigDone=true;bigText('✦ VẠN THÚ DẠ YẾN ✦','#d9c2ff',1900)}
  };
  try{
    await ov.api.play(sk,L,{
      alive:()=>g===gen,
      onEnemy:applyEnemy,
      onHit:(i,h)=>{
        const last=i===sk.hits.length-1;
        impact(t,r,c.c2,'-'+part[i],(kind==='hit'||kind==='hit2')?0:(last?1:0));
        if(h.big)shakeStage()}
    });
  }catch(e){console.error('Lỗi hoạt ảnh Mặc Dạ:',e)}
  finally{
    ov.api.stop&&ov.api.stop();ov.api.clear();
    applyEnemy(null);T.style.zIndex=saved.z;
    hid(A,0);document.body.classList.remove('ult');
  }
}
