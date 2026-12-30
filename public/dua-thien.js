/* Cảnh Việt Nam. Gom các khối cùng hình theo từng đoạn để cắt cảnh xa. */
(() => {
  'use strict';
  const T=window.T3, DD=window.DuaDuong, HI=window.BSHinh;
  const {sin,cos,PI,abs}=Math;
  function build(C){
    const {R9:R,g,r,muc,id}=C, city=id==='hanoi', hill=id==='nui', w=R.rong/2;
    C.nenD=city?'#aba69c':hill?'#44664d':'#9fb348';
    C.troi={tren:hill?'#427ca0':'#327aca',giua:'#99cfef',chan:'#ffe6bf',sang:'#e8bd84',huong:[-.65,.48,-.6],dia:.026,sao:0,may:.55,mauMay:'#fffaf2',trang:0};
    C.choi=[.08,1.3]; C.suong=[hill?'#bfd5da':'#e2e4d9',hill?.005:.0035];
    C.hemi=['#cee6ff','#e3c699',1.5]; C.mt=['#ffe4b8',2.05,[-54,66,-30]];
    C.env=[]; C.envK=.52; C.denPha=10; C.mauDuong='#b0b5be'; C.vachO={sang:0};
    DD.congDich(C,'#af3223','#12746d');
    const shapes=[new T.BoxGeometry(),new T.IcosahedronGeometry(1,0),new T.CylinderGeometry(1,1,1,20),new T.ConeGeometry(1,1,4).rotateY(PI/4)];
    const groups=new Map(), mat=new T.MeshStandardMaterial({roughness:.93}), tmp=new T.Object3D();
    let route=R;
    function put(s,d,h,a,b,c,color,type=0,turn=0){
      const p=route.tai(s,d), key=type+':'+Math.floor(s/180);
      if(!groups.has(key)) groups.set(key,[]);
      tmp.position.set(p.x,p.y+h,p.z); tmp.rotation.set(0,p.goc+turn,0); tmp.scale.set(a,b,c); tmp.updateMatrix();
      groups.get(key).push([tmp.matrix.clone(),color]);
    }
    function strip(q,cat,color){
      const m=new T.Mesh(DD.dai(route,cat,q.start,q.start+q.n),new T.MeshStandardMaterial({color,side:T.DoubleSide}));
      m.receiveShadow=true; g.add(m);
    }
    function tree(s,d,h=0){
      const k=.8+r()*.5;
      put(s,d,h+2*k,.32,4*k,.32,'#65462d');
      put(s,d,h+4.7*k,2.35*k,2.8*k,2.25*k,r()<.5?'#50863e':'#277152',1);
      if(muc) put(s+1,d+.7,h+4.1*k,1.6*k,1.9*k,1.75*k,'#78a83c',1);
    }
    const signs=['PHỞ HÀ NỘI','BÁNH MÌ','CÀ PHÊ','NHÀ SÁCH','BÚN CHẢ','TRÀ SEN'].map((name,i)=>{
      const map=HI.anhVe(512,96,c=>{
        c.fillStyle=['#96302b','#146957','#243855'][i%3]; c.fillRect(0,0,512,96);
        c.fillStyle='#fff1c5'; c.font='bold 62px sans-serif'; c.textAlign='center'; c.fillText(name,256,70);
      });
      return new T.MeshBasicMaterial({map});
    });
    const panel=new T.PlaneGeometry(6.8,1.32);
    function house(s,side){
      const floors=2+Math.floor(r()*4), d=side*18;
      put(s,d,floors*1.65,10,floors*3.3,7.85,['#e9c382','#eedbc3','#a6c6c0','#d99272'][Math.floor(r()*4)]);
      put(s,side*12.95,1.6,.2,3,5.8,'#455366');
      put(s,side*12,2.85,2.2,.16,7.6,'#9e462b');
      put(s,side*12.73,1.45,.2,2.9,.16,'#ffe2b7');
      for(const z of [-2.6,2.6]) put(s+z,side*12.65,1.4,.28,2.8,.27,'#ddd2bd');
      for(let j=1;j<floors;j++){
        put(s,side*12.88,j*3.3+1.45,.25,1.9,4.8,'#36546a');
        put(s,side*12.45,j*3.3+.18,1.45,.3,7.8,'#fff1d1');
        if(muc) put(s,side*12,j*3.3+.84,.12,.15,7.6,'#30333d');
      }
      const p=route.tai(s,side*11.65), m=new T.Mesh(panel,signs[Math.floor(r()*6)]);
      m.position.set(p.x,p.y+3.4,p.z); m.rotation.y=p.goc-side*PI/2; g.add(m);
    }
    function car(s,d){
      put(s,d,.63,1.9,.76,4.3,r()<.5?'#cf5033':'#f1ece0');
      put(s,d,1.26,1.65,.64,2.6,'#244356');
      put(s,d,1.62,1.72,.12,2.7,'#bbcdd1');
      for(const x of [-.91,.91]) for(const z of [-1.35,1.35]) put(s+z,d+x,.36,.22,.7,.76,'#191f24',1);
    }
    function cross(s,half){
      put(s,half?26:0,-.05,half?52:104,.09,13,'#535965');
      for(const side of [-1,1]){
        for(let d=-7;d<=7;d+=1.2) put(s+side*9,d,.029,.64,.025,3.4,'#efeddf');
        put(s+side*8,side*8.6,2.6,.18,5.2,.18,'#36404a');
        put(s+side*8,side*8.6,4.6,.8,2.1,.5,'#141c23');
        for(let j=0;j<3;j++) put(s+side*8-.28,side*8.6,5.2-j*.6,.24,.24,.1,['#752826','#856123','#21fa81'][j],1);
      }
    }
    for(const [index,q] of R.K.entries()){
      const start=q.s,end=start+q.n*R.ds,mid=(start+end)/2,split='YO'.includes(q.l);
      if(q.l==='H'){
        for(const side of [-1,1]){
          put(mid,side*(w+1.3),4,2.6,8,q.a,'#505e62');
          for(let s=start;s<end;s+=10){
            put(s,side*(w-.1),5,.4,.25,5,'#fff2b8');
            put(s,side*16,4,9,17+r()*12,12,'#596352',1);
          }
        }
        put(mid,0,8.6,19,2,q.a,'#424c53');
        for(let s=start+5;s<end;s+=12) put(s,0,17,19,10,18,'#566c4d',1);
        continue;
      }
      if(q.l==='B'){
        if(!q.dy) {
          put(mid,0,-R.y[q.start]+.13,420,.18,city?18:136,city?'#454c53':'#479fa8');
          if(city) for(let d=-60;d<=60;d+=10) put(mid,d,-R.y[q.start]+.24,6,.02,.2,'#fff0ac');
        }
        for(const side of [-1,1]) strip(q,[[side*w,0],[side*w,1.1],[side*(w+.3),1.1]],'#b9c5c4');
        continue;
      }
      if(q.l==='O'){
        const radius=Math.hypot(R.tai(mid).x-R.right.tai(mid).x,R.tai(mid).z-R.right.tai(mid).z)/2;
        put(mid,radius,.35,radius-10,.7,49,'#dcd4be',2);
        put(mid,radius,.78,radius-11,.22,48,'#579341',2);
        put(mid,radius,3,4,5,4,'#be7144',2);
        put(mid,radius,7,3,3,3,'#ebbc46',1);
        for(let j=0;j<16;j++) tree(mid+(j-8)*3,radius+12,.75);
      }
      for(const side of [-1,1]){
        route=split&&side===1?R.right:R;
        const edge=side*w;
        if(city){
          if(q.l==='Q'&&side===1) cross(start+58,index%3===0);
          if(q.l==='Q'||split) {
            for(let s=start+5;s<end-4;s+=8){
              if(q.l==='Q'&&abs(s-start-58)<14 || q.l==='O'&&abs(s-mid)<15) continue;
              house(s,side);
              if((s-start-5)%16===0) tree(s,side*10.9);
              else if(r()<.36) car(s,side*9.35);
            }
          } else for(let s=start;s<end;s+=12) tree(s,side*11);
          continue;
        }
        strip(q,[[edge,-.05],[edge+side*2,-.13],[edge+side*6,hill?-10:-2],[edge+side*6,-R.y[q.start]-45]],hill?'#7d8065':'#7a9e38');
        if(hill){
          strip(q,[[edge,.55],[edge,.95],[edge+side*.17,.95]],'#dce3dd');
          for(let s=start;s<end;s+=5) put(s,edge,.42,.15,1,.2,'#58636c');
          const cliff=q.l==='P'?-1:q.l==='Z'?1:-1;
          for(let s=start+4;s<end;s+=9){
            if(side===cliff) {
              put(s,side*18,0,10,14+r()*18,13,r()<.5?'#787969':'#61665e',1);
              if(r()<.6) tree(s,side*9,-.6);
            } else if(r()<.25) {
            const p=route.tai(s,side*165);
            if(!C.gan(p.x,p.z,94)) put(s,side*165,-59,65,60+r()*60,78,'#58785e',1);
          }
          }
        } else {
          const river=split&&side===1;
          strip(q,[[side*13,-1.88],[side*(river?64:17),-1.88]],river?'#428d9f':'#62a7a3');
          for(let s=start+12;s<end-10;s+=24){
            const h= -1.96;
            if(!river) for(let j=0;j<4;j++){
              put(s,side*(30+j*24),h,23.6,.16,23.6,['#c2c449','#89b53f','#e1bc4d'][Math.floor(r()*3)]);
              if(muc) for(let i=0;i<6;i++) put(s+i*4-10,side*(30+j*24),h+.1,23,.14,.38,'#adbe41');
            }
            if(!river && (split || r()<.19)){
              put(s,side*24,.16,8,4,11,'#ffe2ad');
              put(s,side*24,3.7,7,3.3,9,'#b54d2d',3);
              put(s,side*19.9,-.26,.3,3,2,'#573c2f');
              put(s,side*24,2.06,9,.25,12.6,'#923520');
              for(const z of [-3.4,3.4]) {
                put(s+z,side*19.9,.4,.4,1.75,1.9,'#325c5c');
                put(s+z,side*19.5,.1,.23,3.8,.22,'#f8e7b6');
              }
              tree(s+7,side*20,h);
            }
            if(r()<.65) tree(s,side*10,-.5);
          }
        }
      }
      route=R;
      if(split&&!city) {
        // Đắp đất giữa hai nhánh ở cùng cao độ.
        for(let s=start;s<end;s+=5){
          const p=R.tai(s),v=R.right.tai(s),d=Math.hypot(p.x-v.x,p.z-v.z);
          const a=tmp; a.scale.set(d+2*w,2,5.3);
          a.position.set((p.x+v.x)/2,p.y-1.22,(p.z+v.z)/2); a.rotation.y=R.tai(start).goc; a.updateMatrix();
          const key='0:'+Math.floor(s/180);
          if(!groups.has(key)) groups.set(key,[]);
          groups.get(key).push([a.matrix.clone(),hill?'#718654':'#a2b743']);
        }
      }
    }
    for(const [key,list] of groups){
      const m=new T.InstancedMesh(shapes[+key.split(':')[0]],mat,list.length);
      list.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(c));});
      m.receiveShadow=true; m.castShadow=muc>1; g.add(m);
    }
  }
  DD.CANH.hanoi=DD.CANH.que=DD.CANH.nui=build;
})();
