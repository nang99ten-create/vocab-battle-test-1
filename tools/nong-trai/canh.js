const {P,png,R,rnd,tron,nhieu}=require('./co.js'),V=require('./vat.js');const W=480,Hh=270,p=new P(W,Hh),n1=nhieu(3,26),n2=nhieu(9,7),n3=nhieu(5,3),r=rnd(77);
/* ---- mặt đất ---- */
const doan=(x,y,x0,y0,x1,y1)=>{const a=x1-x0,b=y1-y0,t=Math.max(0,Math.min(1,((x-x0)*a+(y-y0)*b)/(a*a+b*b)));return Math.hypot(x-x0-a*t,(y-y0-b*t)*1.15)};
const hopT=(x,y,a,b,c,d,k)=>{const u=Math.max(a+k-x,x-c+k,0),v=Math.max(b+k-y,y-d+k,0);return Math.hypot(u,v)-k};
const duong=(x,y)=>{const j=(n2(x,y)-.5)*7+(n3(x,y)-.5)*3;return Math.min(doan(x,y,88,124,88,152)-15,doan(x,y,88,154,262,163)-13,doan(x,y,262,163,490,158)-12,doan(x,y,196,162,204,290)-14,hopT(x,y,180,36,416,158,14),hopT(x,y,278,174,474,240,12))+j};
const ao=(x,y)=>{const j=(n2(x+50,y)-.5)*5;const a=(x-58)/66,b=(y-236)/36,c=(x-104)/36,d=(y-252)/24;return Math.min(Math.sqrt(a*a+b*b)-1,Math.sqrt(c*c+d*d)-1)*34+j};
const L=new Uint8Array(W*Hh);for(let y=0;y<Hh;y++)for(let x=0;x<W;x++)L[y*W+x]=ao(x,y)<0?2:duong(x,y)<0?1:0;const g=(x,y)=>L[Math.max(0,Math.min(Hh-1,y))*W+Math.max(0,Math.min(W-1,x))];
for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const k=g(x,y);let c;
 if(k===0){const v=n1(x,y)*.7+n2(x+9,y*1.3)*.3;c=R.co[v>.62?4:v<.33?2:3];if(v>.62)c=tron(R.co[3],R.co[4],.55);if(v<.33)c=tron(R.co[3],R.co[2],.6);const mep=(x*7+y*3)%5<2?2:3;if(g(x,y+1)!==0)c=R.co[1];else if(g(x,y+mep)!==0)c=R.co[2];else if(g(x,y-1)!==0||g(x-1,y)!==0)c=R.co[4];else if(g(x+1,y)!==0)c=R.co[2]}
 else if(k===1){const v=n1(x*1.2,y*1.6);c=v>.7?tron(R.dat[3],R.dat[4],.6):v<.24?tron(R.dat[3],R.dat[2],.55):R.dat[3];const h=g(x,y-1)===0?1:g(x,y-2)===0?2:g(x,y-3)===0?3:0;if(h)c=h===1?R.dat[0]:h===2?R.dat[1]:R.dat[2];else if(g(x-1,y)===0)c=R.dat[1];else if(g(x,y+1)===0)c=R.dat[2]}
 else{const h=[1,2,3,4,5,6,7].find(i=>g(x,y-i)!==2)||0,s=Math.sin(y*.75+Math.sin(x*.08)*2.2+n1(x,y)*5);c=R.nuoc[s>.93&&n2(x,y)>.42?4:n1(x+40,y)>.6?3:2];if(h&&h<5)c=h===1?R.go[0]:tron(R.dat[0],R.dat[1],(h%2)*.6);else if(h&&h<7)c=R.nuoc[5];else if([1,2].some(i=>g(x+i,y)!==2||g(x-i,y)!==2||g(x,y+i)!==2))c=R.nuoc[4]}
 p.s(x,y,c)}
/* cỏ lưa thưa, sỏi, hoa dại */
for(let i=0;i<620;i++){const x=r()*W|0,y=r()*Hh|0;if(g(x,y)===0&&g(x,y+3)===0&&g(x+3,y)===0&&g(x-2,y)===0){const c=R.co[r()<.55?2:5];p.s(x-1,y-1,c).s(x,y,c).s(x+1,y-1,c);if(r()<.4)p.s(x+2,y-2,c)}}
for(let i=0;i<190;i++){const x=r()*W|0,y=r()*Hh|0;if(g(x,y)===1&&g(x,y-4)===1&&g(x+3,y)===1){if(r()<.3){p.r(x,y,3,2,R.da[3]).r(x,y,2,1,R.da[5]).r(x,y+2,3,1,R.dat[1])}else p.r(x,y,2,1,R.dat[r()<.5?1:5])}}
const hoaD=(x,y,D)=>{if(g(x,y)!==0||g(x,y+2)!==0)return;p.s(x,y-1,D[4]).s(x-1,y,D[4]).s(x+1,y,D[3]).s(x,y+1,D[3]).s(x,y,R.vang[5]).s(x,y+2,R.co[1])};
for(const [cx,cy,n,D] of [[150,190,9,R.dao],[256,20,8,R.kem],[446,140,16,R.tim],[452,96,14,R.dao],[20,166,10,R.vang],[250,215,10,R.kem],[160,258,9,R.xanh],[432,40,8,R.vang],[244,250,7,R.dao]])for(let i=0;i<n;i++)hoaD(cx+(r()-.5)*44|0,cy+(r()-.5)*24|0,D);
/* ---- luống đất: từng ô, khô hoặc đã tưới ---- */
const luong=(x0,y0,c,h,uot)=>{for(let y=-2;y<h*16+2;y++)for(let x=-2;x<c*16+2;x++){const bx=x<0||x>=c*16,by=y<0||y>=h*16,goc=(x<1||x>=c*16-1)&&(y<1||y>=h*16-1);if(goc&&(bx||by))continue;const D=uot(Math.max(0,Math.min(c-1,x>>4)),Math.max(0,Math.min(h-1,y>>4)))?R.uot:R.luong;let k;if(bx||by)k=y<0||x<0?1:0;else{const q=y%8,nh=n3(x*1.3+x0,y*2+y0);k=q<1?1:q<3?4-(nh<.4?1:0):q<6?(nh>.66?4:3):2;if(nh<.2)k=Math.max(1,k-1);if((x%16)===0)k=Math.max(1,k-1)}p.s(x0+x,y0+y,D[k])}for(let x=-1;x<c*16+1;x++)p.s(x0+x,y0+h*16+2,R.dat[1])};
const VT=[];const dat=(o,x,y)=>VT.push({o,x,y});
const giuong=(x0,y0,c,h,uot,f)=>{luong(x0,y0,c,h,uot);for(let j=0;j<h;j++)for(let i=0;i<c;i++){const o=f(i,j);if(o)dat(o,x0+i*16+8,y0+j*16+12)}};
giuong(200,62,4,2,()=>1,(i,j)=>V.ngo([3,4,5,5][i]));
giuong(276,62,4,2,()=>1,(i,j)=>i%2?null:V.dan(i?5:4,j?R.tim:R.tim));
giuong(352,62,3,2,()=>1,(i,j)=>V.bapcai([3,4,5][j?i:2-i],j?R.co:R.tim));
giuong(200,114,4,2,(i,j)=>i>0||j<1,(i,j)=>i===3&&j===1?V.bi(4):V.bi([2,3,5,5][i]));
giuong(276,114,4,2,()=>1,(i,j)=>j?V.dau([3,4,5,5][i]):V.trang([2,3,4,5][i]));
giuong(352,114,3,2,()=>1,(i,j)=>j?V.cu([4,5,5][i],R.cam):V.hoa([4,5,5][i],R.vang));
/* ---- đặt đồ ---- */
dat(V.nha(),88,136);dat(V.go(),24,146);dat(V.lua(),128,156);dat(V.lua(),48,156);dat(V.bien(),238,182);dat(V.bunhin(),188,104);
for(const [x,y,s,D,o] of [[196,44,1,R.la],[238,36,2,R.dao],[290,40,5,R.la,{qua:[R.cam,10]}],[340,34,7,R.la],[384,42,9,R.dao],[428,36,4,R.la],[470,60,12,R.la,{qua:[R.do,9]}],[6,60,6,R.dao],[4,196,15,R.la],[474,172,13,R.la]])dat(V.cay(s,D,o),x,y);
dat(V.thong(3),164,42);dat(V.thong(8),458,40);dat(V.thong(6),2,130);
for(const [x,y,s,h] of [[430,150,3,R.dao],[178,60,4,0],[420,64,5,R.kem],[150,150,6,R.dao],[140,212,8,0],[420,264,9,R.kem],[356,262,14,0],[262,206,12,0]])dat(V.bui(s,R.la,h||undefined),x,y);
dat(V.ong(),434,92);dat(V.ong(),462,100);dat(V.ong(),440,122);
for(let i=0;i<26;i++){const x=r()*W|0,y=r()*Hh|0;if(g(x,y)===0&&g(x,y+3)===0)dat(V.cum(i),x,y)}
/* chuồng */
const rao=(x0,x1,y)=>{for(let x=x0;x<=x1;x+=16){if(x<x1)dat(V.raoN(),x,y);dat(V.coc(),x,y+.2)}};rao(280,472,188);rao(280,472,242);for(const y of [206,224]){dat(V.coc(),280,y);dat(V.coc(),472,y)}
dat(V.tong(),457,204);dat(V.bo(),326,212);dat(V.cuu(),380,212);dat(V.heo(),420,210);dat(V.ga(),356,227);dat(V.ga(R.bo),296,226);dat(V.con(),311,227);dat(V.con(),321,226);dat(V.con(),374,227);dat(V.tho(),396,228);dat(V.cuu(),448,228);
/* ao */
for(const [x,y,s] of [[34,232,1],[50,240,2],[96,252,3],[92,264,4],[22,250,5]])dat(V.sua(s),x,y);dat(V.sen(),36,231);dat(V.sen(),94,263);dat(V.vit(),72,234);dat(V.vit(),66,262);
dat(V.tkl({binh:1}),182,150);
/* bóng đổ rồi tới vật, xếp theo chân */
const toi=(x,y,k=.34)=>{const c=p.g(x,y);if(c>=0)p.s(x,y,tron(c,0x2c1f63,k))};
for(const v of VT){const b=v.o.bong;if(b){const d=new Set();for(let y=-b[1];y<=b[1];y++)for(let x=-b[0];x<=b[0];x++)if((x/b[0])**2+(y/b[1])**2<=1)toi(Math.round(v.x+x+2),Math.round(v.y+y))}if(v.o.bongV){const [a,e,f,h]=v.o.bongV;for(let y=0;y<h;y++)for(let x=a;x<e;x++)toi(v.x-v.o.cx+x+3,v.y-v.o.cy+f+y)}}
VT.sort((a,b)=>a.y-b.y);for(const v of VT)p.chep(v.o.p,v.x-v.o.cx,v.y-v.o.cy);
/* giọt nước tưới, khói bếp, cánh hoa, bướm */
for(const [x,y] of [[207,133],[210,136],[213,132],[215,138],[209,140],[217,135],[212,142],[206,138]])p.r(x,y,1,2,R.nuoc[4]).s(x,y+2,R.nuoc[5]);
for(const [x,y,k] of [[130,4,5],[135,-3,6]])p.khoi(x,y,k,k*.8,R.long,{tu:3});
for(let i=0;i<34;i++){const x=r()*W|0,y=r()*Hh|0;p.s(x,y,R.dao[4]).s(x+1,y,R.dao[3])}
for(const [x,y,D] of [[422,112,R.vang],[168,118,R.xanh],[262,206,R.tim],[150,200,R.kem]])p.r(x-2,y-1,2,2,D[4]).r(x+1,y-1,2,2,D[3]).s(x-1,y+1,D[3]).s(x+1,y+1,D[2]).r(x,y-1,1,3,R.den[0]);
for(const [x,y] of [[428,70],[452,82],[434,106],[455,110]])p.r(x,y,2,1,R.vang[4]).s(x+1,y,R.den[0]).s(x,y-1,0xffffff);
/* ---- khung điều khiển ---- */
const N=R.ngoi,khung=(x,y,w,h,D=[0x211848,0x2f2259,0x3a2b6b])=>{p.r(x+1,y,w-2,h,R.go[0]).r(x,y+1,w,h-2,R.go[0]).r(x+1,y+1,w-2,h-2,R.vang[2]).r(x+1,y+1,w-2,1,R.vang[4]).r(x+1,y+1,1,h-2,R.vang[3]).r(x+3,y+3,w-6,h-6,D[1]).r(x+3,y+3,w-6,1,D[0]).r(x+3,y+3,1,h-6,D[0]).r(x+3,y+h-4,w-6,1,D[2]);for(const [a,b] of [[1,1],[w-3,1],[1,h-3],[w-3,h-3]])p.r(x+a,y+b,2,2,R.vang[5])};
khung(364,4,112,50);p.khoi(376,42,4,4,R.vang,{tu:2})  .r(375,40,2,4,R.vang[5]).vien;p.khoi(376.5,17,4.4,4.4,R.vang,{tu:3});for(let i=0;i<8;i++)p.s(376+Math.cos(i*.785)*6.4,17+Math.sin(i*.785)*6.4,R.vang[4]);
khung(4,4,96,26);{const b=new P(16,18);b.r(3,4,10,12,R.bo[3]).r(3,4,2,12,R.bo[4]).r(11,4,2,12,R.bo[2]).r(4,2,8,2,R.bo[4]).r(3,5,10,1,R.do[2]).r(6,8,4,5,R.la[4]).r(7,9,2,4,R.la[3]);b.vien(.75);p.chep(b,8,8)}
const X0=139,Y0=243;khung(X0,Y0,202,26);const IC=[()=>{const b=new P(18,18);b.r(4,7,7,7,R.xanh[2]).r(4,7,2,7,R.xanh[4]).duong(11,10,15,7,R.xanh[3],2).r(14,5,3,3,R.xanh[4]).r(1,6,1,6,R.vang[3]).r(1,5,5,1,R.vang[4]).vien(.75);return b},()=>{const b=new P(18,18);b.duong(4,15,12,5,R.go[3],2).duong(4,14,12,4,R.go[4]).r(8,2,8,3,R.da[4]).r(8,2,8,1,R.da[5]).r(14,4,2,3,R.da[3]).vien(.75);return b},()=>{const b=new P(18,18);b.r(4,4,10,11,R.bo[3]).r(4,4,2,11,R.bo[4]).r(5,2,8,2,R.bo[4]).r(4,5,10,1,R.do[2]).r(7,8,4,5,R.la[4]).vien(.75);return b},()=>{const b=new P(18,18);for(const [x,w] of [[-3,3.6],[3,3.6],[0,4]])b.khoi(9+x,10,w,5,R.cam,{tu:1});b.r(8,3,2,3,R.la[3]).vien(.75);return b},()=>{const b=new P(18,18);for(const [x,y] of [[5,7],[9,7],[12,7],[7,10],[11,10],[9,13]])b.khoi(x,y,2.3,2.3,R.tim,{tu:2});b.r(8,2,2,3,R.go[3]).r(10,3,4,2,R.la[4]).vien(.75);return b},()=>{const b=new P(18,18);b.khoi(9,8,5,5,R.do,{tu:2}).r(6,11,6,3,R.do[2]).r(8,14,2,1,R.do[2]).r(5,3,8,2,R.co[4]).s(7,8,R.vang[5]).s(11,8,R.vang[5]).s(9,11,R.vang[4]).vien(.75);return b},()=>{const b=new P(18,18);b.khoi(9,9,4.4,5.6,R.kem,{tu:2}).vien(.75);return b},()=>{const b=new P(18,18);b.r(5,6,8,10,0xffffff).r(11,6,2,10,R.long[3]).r(6,2,5,4,R.long[4]).r(5,2,7,2,R.xanh[3]).r(5,9,8,4,R.xanh[3]).vien(.75);return b},()=>{const b=new P(18,18);b.r(4,6,10,9,R.vang[3]).r(4,6,3,9,R.vang[4]).r(3,3,12,3,R.bo[3]).r(3,3,12,1,R.bo[4]).r(6,9,6,4,R.kem[4]).vien(.75);return b},()=>{const b=new P(18,18);b.khoi(9,9.5,6,5.6,R.heo,{tu:1}).duong(4,8,12,4,R.heo[1]).duong(4,11,14,6,R.heo[1]).duong(6,14,14,10,R.heo[1]).duong(14,14,16,15,R.heo[2]).vien(.72);return b}];
IC.forEach((f,i)=>{const x=X0+4+i*19.4|0;p.r(x,Y0+4,18,18,0x4a3a86).r(x,Y0+4,18,1,0x211848).r(x,Y0+4,1,18,0x211848).r(x,Y0+21,18,1,0x6c5ab0);if(!i){p.r(x-1,Y0+3,20,1,R.vang[5]).r(x-1,Y0+22,20,1,R.vang[5]).r(x-1,Y0+3,1,20,R.vang[5]).r(x+18,Y0+3,1,20,R.vang[5]);}p.chep(f(),x,Y0+4)});
/* bảng câu hỏi khi tưới */
khung(104,176,96,62,[0xd9bd90,0xf6e3bf,0xfdf1d6]);for(let i=0;i<8;i++){const w=7-i;p.r(178-w,178-i,w*2+1,1,0xf6e3bf).s(178-w-1,178-i,i<2?0xf6e3bf:R.vang[2]).s(178+w+1,178-i,i<2?0xf6e3bf:R.vang[2])}[0,1,2].forEach(i=>{const y=200+i*11;p.r(109,y,86,10,R.go[1]).r(110,y,84,9,i===0?R.co[3]:R.go[4]).r(110,y,84,1,i===0?R.co[4]:R.go[5])});
module.exports=p;if(require.main===module){png(p,'canh.png',1);png(p,'canh4.png',4)}
