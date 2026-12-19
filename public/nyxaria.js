/* =====================================================================
 *  NYXARIA – nữ hoàng bóng đêm, roi gai, ngai vĩnh dạ
 *  Bộ chiêu v3 (4 chiêu): engine ở public/nyxaria-v3.js, dây gai / lồng gai vẽ bằng code ở public/nyxaria-thorn.js.
 *  Ảnh ở /sprites/nyxaria/v3/ ; số đo ở public/nx3data.js (sinh bởi tools/build_nyxaria_v3.py, đừng sửa tay).
 * ===================================================================== */
(()=>{
  const so=CHS.length,ID=NX3.idle,U=(f,v)=>`/sprites/nyxaria/v3/${f}.webp?v=${v||NX3.v}`;
  // bề rộng ảnh đứng sao cho chiều cao người đứng bằng bản cũ (~350 đơn vị)
  const TW=Math.round(350*ID.w/ID.sh);
  SPR.nx1=SPR.nx2=U(ID.f,ID.v);NHO.nx1=NHO.nx2=U('ui/nho',ID.nho);
  HOMEAX.nx1=HOMEAX.nx2=ID.ax/ID.w;CARDBB.nx1=CARDBB.nx2=[0,1];
  const sk=['Nguyệt Hồn Tiên!','Gót Gai!'],ult='NGỤC VƯỜN GAI ĐEN!';
  CHS.push({n:'Nyxaria',F:[
    {img:'nx1',nx:1,w:TW,t:'Nyxaria',u:'orb',c1:'#e2b8ff',c2:'#a855f7',sk,ult},
    {img:'nx2',nx:2,w:TW,t:'Nyxaria',u:'orb',c1:'#f1d4ff',c2:'#b86bff',sk,ult}]});
  NHOM_NV[so]='nyxaria';
  const src=k=>{const m=NX3.moves[k],L=[];m.poses.forEach(p=>L.push(U(p.f,p.v)));m.fx.forEach(e=>e.frames.forEach(f=>L.push(U(f.f,f.v))));
    (m.portraits||[]).forEach(p=>L.push(U(p.f,p.v)));if(m.throne)L.push(U(m.throne.back.f,m.throne.back.v),U(m.throne.front.f,m.throne.front.v));return L};
  // đòn thường tải trước khi vào trận; liên kích và kết liễu tải ngầm sau đó (engine chờ ảnh tối đa 2.5 s trước khi phát)
  NHOM.nyxaria=[SPR.nx1,NHO.nx1,...src('hit1'),...src('hit2')];
  SAU_NAP.nyxaria=()=>{setTimeout(()=>[...src('combo'),...src('fin')].forEach(s=>anhKho(s)),0)};
  CARDS[so]={src:SPR.nx1,c1:'#e2b8ff',c2:'#a855f7',zap:'#f1d4ff',title:'Ngai Vương Vĩnh Dạ!',r:.75};ganAnhThe(CARDS[so]);
  const c=CHS[so];
  $('#picks').insertAdjacentHTML('beforeend',`<div class="pk" data-i="${so}"><div class="pi"><img class="p1" loading="lazy" src="${NHO.nx1}" alt="" draggable="false" style="--w:${c.F[0].w*.62}"></div><b>${c.n}</b><small>Không có dạng tiến hóa</small></div>`);
  $('#picks').lastElementChild.onclick=()=>S.emit('pick',{ch:so});
})();
// quầng aura tím nhẹ quanh dáng đứng
{const st=document.createElement('style');
 st.textContent='.in img[src*="/sprites/nyxaria/v3/pose/idle"]{filter:drop-shadow(0 0 7px rgba(168,85,247,.55)) drop-shadow(0 2px 2px rgba(16,26,40,.42))}';
 document.head.appendChild(st)}
