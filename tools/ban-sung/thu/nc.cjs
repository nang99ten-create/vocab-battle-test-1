/* thử từng nâng cấp mới: node nc.cjs */
const {T,MAY,may,chay,bam}=require('./bs.cjs');
(async()=>{ const A=await may({ten:'An',fps:60,luu:{vbbss:['rong'],vbbsc:'en-t1'}}); MAY.push(A); const t=A.t; bam(A,'Vào đền'); await chay(1500); bam(A,'Vào màn'); await chay(1500); const G=t.G,N=t.NCM,N2=N.N2; let ok=0,hong=0; const kt=(ten,d,x='')=>{ d?ok++:hong++; console.log((d?'ĐƯỢC ':'HỎNG ')+ten.padEnd(8),x); };
 const sach=()=>{ for(const e of G.Q.slice()) if(!e.trum){ e.q.g.visible=false; (t.may[e.loai]=t.may[e.loai]||[]).push(e.q); } G.Q.length=0; G.lua.length=0; G.phao.length=0; t.TIEN.don(); N2.don(); for(const k in G.nc) G.nc[k]=0; G.hoi=null; G.con=[]; G.mau=G.mauTD=140; G.giap=0; G.batTu=0; G.th={}; G.luot=0; G.p.x=0;G.p.z=9;G.p.y=0;G.v.x=G.v.z=0; G.yaw=G.pit=0; G.dan.rong=32; G.nghiDot=0; G.i=0; G.cho=G.lay=0; N2.batDau(G); G.luotN=1; };
 const quai=(x,z,m=1e6,l='den')=>{ const e=t.sinh(l,null,{x,z,ta:''}); e.hien=0; e.mau=e.mauTD=m; e.x9=x; e.z9=z; return e; }; const giu=()=>{ G.mucCon=0; G.hoi=null; G.con=[]; G.Q.forEach(e=>{ if(e.x9!=null){e.x=e.x9;e.z=e.z9;e.choang=3;} }); }; const mat=e=>Math.round(e.mauTD-e.mau);
 const ngam=e=>{ const o=t.cam.position; G.yaw=Math.atan2(-(e.x-o.x),-(e.z-o.z)); G.pit=Math.atan2(e.y+e.cau[0][1]-o.y,Math.hypot(e.x-o.x,e.z-o.z)); };
 const m0=()=>N.satM('rong'); let a,b,e,f;
 sach(); a=m0(); G.nc.dung=4; G.yenT=1; kt('dung',m0()/a>1.59,m0()/a); G.yenT=0; kt('dung0',m0()===a);
 sach(); G.nc.khong=3; G.p.y=1; kt('khong',m0()/a>1.6,m0()/a);
 sach(); G.nc.tay=3; G.doiT=2; kt('tay',m0()/a>1.6); sach(); G.nc.tay=1; G.sung=['rong','sam']; G.dan.sam=7; t.doiSung(1); kt('tay2',G.doiT>0,G.doiT); t.doiSung(0); G.sung=['rong'];
 sach(); G.nc.xa9=4; G.nc.gan9=4; kt('xa9',Math.abs(N2.danM({x:0,z:-9},{})-1.6)<.01); kt('gan9',Math.abs(N2.danM({x:0,z:7},{})-1.72)<.01);
 sach(); G.nc.thua=3; G.giap=0; G.mau=130; t.dungMon; G.tui.binh=1; t.dungMon('binh'); kt('thua',G.mau===140&&G.giap>25,G.giap);
 sach(); G.nc.dau9=3; kt('dau9',N2.danM({x:0,z:0},{})>1.89); G.dan.rong=10; kt('dau9b',N2.danM({x:0,z:0},{})===1);
 sach(); G.nc.cuoi=3; e=quai(0,0); f=quai(1.5,0); await chay(300,giu); G.dan.rong=1; G.cho=0; ngam(e); t.ban(); kt('cuoi',mat(f)>200,mat(e)+' '+mat(f)); await chay(400,giu); G.nap=null;
 sach(); G.nc.nay=3; e=quai(3,-3); f=quai(-3,-3); await chay(300,giu); G.yaw=0; G.pit=-.25; await chay(60,giu); for(let i=0;i<5;i++){ G.cho=0; t.ban(); } kt('nay',mat(e)+mat(f)>50,mat(e)+' '+mat(f));
 sach(); G.nc.duoi=2; e=quai(.9,-3); await chay(300,giu); G.yaw=0; G.pit=-.03; await chay(60,giu); for(let i=0;i<20;i++){ G.cho=0; G.no=0; t.ban(); } kt('duoi',mat(e)>50,mat(e));
 sach(); G.nc.vet=3; G.luot=.19; G.luotN=0; G.lx=1; G.lz=0; await chay(150,giu); e=quai(G.p.x-1.5,G.p.z); await chay(1500,giu); kt('vet',mat(e)>20&&t.TIEN.VUNG.length>1,mat(e)+' vũng '+t.TIEN.VUNG.length);
 sach(); G.nc.min=3; await chay(4000,()=>{giu(); t.phim.KeyA=1; G.yaw+=.02;}); t.phim.KeyA=0; kt('min',N2.MIN.length>0,N2.MIN.length); { const m=N2.MIN[0]; if(m){ e=quai(m.x,m.z); await chay(300,giu); kt('minno',mat(e)>100,mat(e)); } }
 sach(); G.nc.napno=3; G.nc.nap9=3; G.mau=50; e=quai(0,6); await chay(300,giu); G.dan.rong=0; t.moNap(); t.traLoi(G.nap.S.findIndex(x=>x.d)); await chay(800,giu); kt('napno',mat(e)>300,mat(e)); kt('nap9',G.mau>=86,G.mau);
 sach(); G.nc.gai=3; e=quai(0,7); await chay(100,giu); t.matMau(10,e); kt('gai',mat(e)>200,mat(e));
 sach(); G.nc.mo=3; { let n=0; for(let i=0;i<1000;i++){ G.mau=140; G.batTu=0; t.matMau(5,null); if(G.mau===140) n++; } kt('mo',n>200&&n<340,n/10+'%'); }
 sach(); G.nc.ne=2; G.luotN=0; G.luot=.1; t.matMau(10,null); kt('ne',G.neT>3&&G.luotN===1&&G.mau===140); G.luot=0;
 sach(); G.nc.gioi=3; { const n0=Object.values(G.tui).reduce((x,y)=>x+y,0); for(let i=0;i<3;i++) N.khiDung(); kt('gioi',Object.values(G.tui).reduce((x,y)=>x+y,0)===n0+1); }
 sach(); G.nc.kiem=3; e=quai(0,1); G.i=1; t.capSung(); await chay(500,giu); G.cho=0;G.lay=0; t.chem(0); await chay(900,giu); kt('kiem',mat(e)>50,mat(e)); G.i=0; t.capSung();
 sach(); G.nc.thap=3; for(let i=0;i<5;i++) N.khiDung(); e=quai(0,3); await chay(3000,giu); kt('thap',N2.THAP.length===3&&mat(e)>300,N2.THAP.length+' tháp '+mat(e));
 sach(); N.them('kinh'); kt('kinh',m0()/a>1.59&&G.mauTD===98,G.mauTD); 
 sach(); G.nc.lai=2; G.mau=5; t.matMau(50,null); kt('lai',G.mau===1&&G.laiT===40&&!G.het,G.mau); 
 sach(); G.nc.bang9=2; e=quai(3,3); e.x9=null; await chay(100); e.choang=0; N.khiDung(); kt('bang9',e.choang>=1.9,e.choang);
 sach(); G.nc.hanh=2; for(let k=0;k<3;k++){ sach(); G.nc.hanh=2; G.hanhI=k; e=quai(0,0); f=quai(2,0); e.x9=null; await chay(200,()=>{giu(); e.x=0;e.z=0;}); for(let i=0;i<20;i++){ ngam(e); G.cho=0; t.ban(); } await chay(1200,()=>{giu(); e.x=0;e.z=0;}); kt('hanh'+k,k===0?mat(e)>0:k===1?e.chamT>0:mat(f)>0,mat(e)+' '+mat(f)+' chậm '+(e.chamT||0).toFixed(1)); }
 sach(); G.nc.hoden=2; G.hoT=0; e=quai(0,0); f=quai(3,0); f.x9=null; await chay(200,giu); ngam(e); G.cho=0; t.ban(); const x0=f.x; await chay(1400,()=>{giu(); f.choang=3;}); const x1=f.x; await chay(500,giu); kt('hoden',x1<x0-.8&&mat(f)>200,x0.toFixed(1)+' về '+x1.toFixed(1)+' '+mat(f));
 sach(); G.nc.hon=2; e=quai(0,0); f=quai(4,0); await chay(300,giu); await chay(2000,()=>{ giu(); ngam(e); G.dan.rong=20; t.chuot.ban=1; }); t.chuot.ban=0; kt('hon',mat(f)>100,mat(f));
 /* quái nhỏ: số phát mỗi khẩu, ở màn 1 và màn 40 */
 for(const d of [1,47]){ G.dot=d; for(const s of ['nanh','ong','sam','rong','nguyet','phao','xa','phong','dao']){ const R=[]; for(const l of ['muc','doi','nhen','bom']){ sach(); if(s!=='dao'){ G.sung=[s]; G.dan[s]=t.bangCua(s); G.i=0; } else G.i=1; t.capSung(); const e=t.sinh(l,null,s==='dao'?{x:0,z:6.8}:{x:0,z:1,ta:'giap'}); e.hien=0; const hp=e.mauTD; let n=0; const giu9=()=>{ G.mucCon=0;G.toCon=0;G.hoi=null;G.con=[];G.batTu=9;G.p.x=0;G.p.z=9;if(!e.chet){e.x=0;e.z=s==='dao'?6.8:1;e.choang=3;} ngam(e); }; await chay(150,giu9); const n0=G.phat; G.quay=1; while(!e.chet&&n<12){ n++; G.cho=0;G.lay=0;G.quay=1; if(s==='dao'){ G.d9=null; t.chem(0); await chay(200,giu9);} else { ngam(e); t.ban(); await chay(s==='phao'?500:20,giu9);} } R.push(l+' '+hp+'hp '+n); } console.log('màn',t.soMan(d),s.padEnd(6),R.join(' | ')); } }
 console.log('được',ok,'hỏng',hong,'lỗi trang',A.loi.length,A.loi[0]||''); process.exit(0) })().catch(e=>{console.error(e.stack||e);process.exit(1)});
