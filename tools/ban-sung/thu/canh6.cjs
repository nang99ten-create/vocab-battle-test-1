/* chụp các cảnh: node canh6.cjs <cảnh 0..5,...> <tên> [muc] [góc: a,b,c] [WxH] */
const {T,MAY,may,chay,bam}=require('./bs.cjs'); const NC=require('@napi-rs/canvas'),fs=require('fs');
const DS=process.argv[2].split(',').map(Number),ten=process.argv[3],muc=+(process.argv[4]??1),[W,H]=(process.argv[6]||'640x360').split('x').map(Number);
/* [x,z,yaw độ,pit độ,y]: yaw 0 nhìn bắc(-z), 90 nhìn tây */
const GOC={bac:[0,9,0,4],nam:[0,-10,180,4],tay:[6,3,90,4],dong:[-6,3,-90,4],tb:[14,16,40,3],dn:[-14,-14,-140,3],cao:[0,26,0,-38,22],gt:[-25,-4,0,2],gd:[25.5,10,20,0],gn:[10,25.5,80,2]};
const chonG=(process.argv[5]||'bac,nam,tay,dong,tb,dn').split(',');
(async()=>{ const A=await may({ten:'An',fps:60,W,H,muc,luu:{vbbsc:'en-t1',vbbscanh:DS[0]}}); const t=A.t;
 const M=A.w.BSCanh; for(const i of DS){ const t0=Date.now(); t.doiCanh(i); const SAN=t.SAN?t.SAN():null; const cam=t.cam; const info=()=>{const r=t.ren||null; return r?r.info.render:{}};
  const cot=chonG.length>4?3:Math.min(2,chonG.length); const hg=Math.ceil(chonG.length/cot); const c=NC.createCanvas(W*cot,H*hg),x=c.getContext('2d'); let k=0;
  for(const g of chonG){ const [X,Z,yaw,pit,Y]=GOC[g]||g.split('_').map(Number); cam.position.set(X,Y||1.62,Z); cam.rotation.set(pit*Math.PI/180,yaw*Math.PI/180,0); cam.fov=78; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); t.ve(); const p=A.chup('t'+process.pid+'.jpg'); x.drawImage(await NC.loadImage(p),(k%cot)*W,(k/cot|0)*H); fs.unlinkSync(p); k++; }
  fs.writeFileSync('ra/'+ten+'_'+i+'.jpg',c.toBuffer('image/jpeg',86)); console.log(i,ten,Date.now()-t0,'ms lỗi',A.loi.length,A.loi[0]||''); }
 process.exit(0)})().catch(e=>{console.error(e.stack||e);process.exit(1)});
