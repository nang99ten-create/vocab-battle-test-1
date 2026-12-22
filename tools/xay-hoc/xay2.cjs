(async()=>{const X=require('./xay.cjs'),{fs,R,L,K,V,TU,HAN,hira,tay,pool,chuaCo,thieu}=X,J=await require('./ja.cjs')();
const zhT=JSON.parse(fs.readFileSync('/tmp/vd/zh-tok.json')),zhG=JSON.parse(fs.readFileSync('/tmp/vd/zh-game.json'));
const boDau=s=>s.normalize('NFC').toLowerCase(),coNghia=(m,vi)=>{const v=' '+boDau(vi).replace(/[^\p{L}\d]+/gu,' ')+' ';return m.replace(/[(（][^)）]*[)）]/g,' ').split(/[,;/]/).map(x=>boDau(x).trim()).filter(x=>x.length>1).some(x=>v.includes(' '+x+' ')||v.includes(' '+x.replace(/^(sự|cái|con|việc|quả|người|chiếc|món|cuộc|nỗi|làm|bị) /,'')+' '))};
const suaDoc=(k)=>{const a=TU.ja.get(k.s);if(k.r&&a&&k.b===k.s&&!a.some(y=>hira(y.r)===hira(k.r))&&a.length===1&&k.pos==='名詞')k.r=hira(a[0].r);return k};
const DOC={日本:'にほん',私:'わたし',明日:'あした',一昨年:'おととし',一昨日:'おととい',昨日:'きのう',今日:'きょう',表:'おもて',大分:'だいぶ',日本人:'にほんじん',日本語:'にほんご',私達:'わたしたち',今年:'ことし',二人:'ふたり',一人:'ひとり',大人:'おとな',上手:'じょうず',下手:'へた'};
const doc2=(k,w)=>k.map((p,i)=>{const t=i&&k[i-1].s;if(DOC[p.s])p.r=DOC[p.s];else if(p.b==='抱く')p.r=p.r.replace(/^いだ/,'だ');else if(t==='の'&&p.s==='後')p.r='あと';else if(t==='の'&&p.s==='間')p.r='あいだ';else if(t==='の'&&p.s==='角')p.r='かど';else if(w&&p.s===w&&HAN.test(w)){const a=TU.ja.get(w);if(a&&a.length===1)p.r=hira(a[0].r)}return p});
// ---- gom câu
const C={ja:[],zh:[],en:[]};
const BAN=/尻|殺|性愛|死体|自殺|戦争|爆|奴隷|処刑|売春|屠|自杀|杀|尸|妓|强奸|天安门|suicid|\bkill|murder|\brape|\bsex|\bgay\b|lesbian|whore|bitch|damn|\bhell\b|fuck|shit|tiananmen|jehovah|slave|nazi|hitler|\bgod\b|\bbomb|terroris|bedouin|corpse|tự tử|tự sát|giết|tình dục|hiếp|đồng tính|nô lệ|xác chết|lẳng lơ|chó chết|khốn|đĩ|ngu ngốc|thằng ngu|ma túy/i;for(const l in pool)pool[l]=pool[l].filter(x=>!BAN.test(x[0]+' '+x[1]));const own={ja:[],zh:[],en:[]};for(const l in L)for(const k of L[l])for(const x of[...K.on(k).flat(),...K.np(k).flat().flatMap(g=>g.c)])own[l].push([x.f,x.m]);
const xauVi=s=>/[=<>*_\[\]]|\?\?|\.\.\./.test(s)||s.length>110;
for(const [w,s,m] of tay('ja'))C.ja.push({t:s,m,q:-2,w,k:doc2(J(s).map(suaDoc),w)});for(const [f,m] of own.ja){const t=V.cauTron(f,'ja');C.ja.push({t,m,q:-1,k:doc2(J(t).map(suaDoc))})}
for(const x of pool.ja)if(x[0].length<40&&!xauVi(x[1]))C.ja.push({t:x[0].replace(/ /g,''),m:x[1],q:x[2],k:doc2(J(x[0]).map(suaDoc))});
for(const x of zhT)if(!xauVi(x.m)&&(x.q<0||!BAN.test(x.t+' '+x.m))){const k=[];for(const [w,r] of x.k){if(!r){k.push({s:w,r:''});continue}if(w==='个人'&&k.length&&/[一二两三四五六七八九十几个]$/.test(k[k.length-1].s)){k.push({s:'个',r:'gè'},{s:'人',r:'rén'});continue}const c=X.catZh(w);if(c.length>1)for(const y of c)k.push({s:y,r:(TU.zh.get(y)||[{r:''}])[0].r});else k.push({s:w,r})}C.zh.push({t:x.t,m:x.m,q:x.q,w:x.w,k})}
for(const [f,m] of own.zh)C.zh.push({t:V.cauTron(f,'zh'),m,q:-1,f,k:V.catTu(f).flatMap(([w,r])=>r?X.catZh(w).length>1?X.catZh(w).map(y=>({s:y,r:(TU.zh.get(y)||[{r:''}])[0].r})):[{s:w,r}]:[{s:w,r}])});
const tE=s=>s.match(/[A-Za-z][A-Za-z'’-]*|[^A-Za-z]+/g)||[];for(const [w,s,m] of tay('en'))C.en.push({t:s,m,q:-2,w,k:tE(s).map(s=>({s}))});for(const [f,m] of own.en)C.en.push({t:f,m,q:-1,k:tE(f).map(s=>({s}))});for(const x of pool.en)if(x[0].length<95&&!xauVi(x[1]))C.en.push({t:x[0],m:x[1],q:1.6,k:tE(x[0]).map(s=>({s}))});
// ---- chỉ mục
const kq={},ra={},dem={};
for(const l in L){const IX=new Map,them=(w,i)=>{const a=IX.get(w);if(!a)IX.set(w,[i]);else if(a[a.length-1]!==i)a.push(i)};
 C[l].forEach((c,i)=>{let kho=0,n=0;for(const p of c.k){if(l==='en'){if(!/[A-Za-z]/.test(p.s))continue;p.g=X.gocEn(p.s);const a=p.g&&TU.en.get(p.g);n++;kho+=a?a[0].c:/^[A-Z]/.test(p.s)?1:4;if(p.g)them(p.g,i);them(p.s.toLowerCase(),i)}else{const b=p.b||p.s,a=TU[l].get(b)||TU[l].get(p.s);if(p.r||HAN.test(p.s)||p.s.length>1){n++;kho+=a?a[0].c:4}them(b,i);them(p.s,i)}}c.kho=n?kho/n:5;c.n=n;
  if(c.w)them(c.w,i);if(l!=='en')for(let a=0;a<c.k.length;a++){let s=c.k[a].s;for(let b=a+1;b<Math.min(c.k.length,a+4);b++){s+=c.k[b].s;them(s,i);const g=c.k[b].b;if(g&&g!==c.k[b].s)them(s.slice(0,-c.k[b].s.length)+g,i)}}});
 const dung=new Map;L[l].forEach((k,cap)=>{let co=0,tong=0;ra[k]={};const hoi=[];for(const b of K.lay(k))for(const w of b.w){const ma=V.ma(w[0],w[2]);if(ra[k][ma])continue;tong++;const g=l==='en'?w[0].toLowerCase():w[0].replace(/[〜～~]/g,'');let best=null,bs=1e9;for(const i of IX.get(g)||[]){const c=C[l][i];
   if(l==='ja'&&c.w!==w[0]&&w[1]&&HAN.test(w[0])){const p=c.k.find(p=>p.s===g||p.b===g);if(p&&p.b===p.s&&p.r&&hira(p.r)!==hira(w[1]))continue}
   const co1=coNghia(w[2],c.m);if(c.w&&c.w!==w[0]&&!co1)continue;if(!co1&&c.q===2)continue;const s=(c.w===w[0]?-30:c.q===-1?-1.2:c.q*1.2)+c.t.length*(l==='en'?.045:.13)+c.kho*1.6+Math.max(0,c.kho-cap)*2+(co1?0:3.5)+(c.n<3?1.5:0)+(dung.get(i)||0)*.9;if(s<bs){bs=s;best=i}}
   if(best===null){hoi.push(w[0]);continue}co++;dung.set(best,(dung.get(best)||0)+1);ra[k][ma]=best}console.log(k,co+'/'+tong,cap<2&&l!=='en'||k==='en-t1'?hoi.join(' '):'')})}
// ---- dòng câu
const hienJa=k=>k.map(p=>p.r&&HAN.test(p.s)?p.s+'['+p.r+']':p.s).join(' '),hienZh=k=>k.map(p=>p.r&&HAN.test(p.s)?p.s+'['+p.r+']':p.s).join(' ');
const G={ja:{},zh:{},en:{}},mau=[];const ghiG=(l,s,v)=>{if(v&&v.length&&!(s in G[l]))G[l][s]=v.map(x=>x.map(y=>String(y).replace(/[|~～]/g,' ').trim()).join('|')).join('~')};
for(const l in L)for(const k of L[l]){const o={};for(const ma in ra[k]){const c=C[l][ra[k][ma]];o[ma]=[l==='ja'?hienJa(c.k):l==='zh'?hienZh(c.k):c.t,c.m];c.dung=1}kq[k]=o}
for(const c of C.ja)if(c.dung)for(const p of c.k){if(/^[\s。、！？「」…・,.!?『』（）()]+$/.test(p.s))continue;const v=X.nghiaJa(p);if(v)ghiG('ja',p.s,[v]);else thieu('ja',p.b)}
for(const [f] of own.ja){const t=V.cauTron(f,'ja'),k=J(t).map(suaDoc);let a=0;const vt=k.map(p=>{const x=a;a+=p.s.length;return x});a=0;for(const [s] of V.catTu(f)){const o=[];k.forEach((p,i)=>{if(vt[i]>=a&&vt[i]<a+s.length&&!/^[\s。、！？「」…・,.!?『』（）()]+$/.test(p.s)){const v=X.nghiaJa(p);if(v)o.push(v);else thieu('ja',p.b)}});a+=s.length;ghiG('ja',s,o)}}
for(const c of C.zh)if(c.dung||c.f)for(const p of c.k){if(!HAN.test(p.s))continue;const v=X.nghiaZh(p.s,p.r);if(v)ghiG('zh',p.s,[v]);else thieu('zh',p.s)}
for(const c of C.zh)if(c.f)for(const [s,r] of V.catTu(c.f))if(r&&!(s in G.zh)){const T=X.catZh(s).length>1?X.catZh(s):(zhG[s]||[s]);const o=T.map(y=>X.nghiaZh(y,'')).filter(Boolean);if(o.length)ghiG('zh',s,o)}
for(const c of C.en)if(c.dung||c.q===-1)for(const p of c.k){if(!/[A-Za-z]/.test(p.s))continue;const v=X.nghiaEn(p.s);if(v)ghiG('en',p.s.toLowerCase(),[v]);else thieu('en',p.s.toLowerCase())}
for(const l in L){const T=Object.entries(chuaCo[l]).sort((a,b)=>b[1]-a[1]);console.log(l,'bảng nghĩa',Object.keys(G[l]).length,'chưa có',T.length);fs.writeFileSync('/tmp/vd/chua-'+l+'.json',JSON.stringify(T))}
fs.writeFileSync('/tmp/vd/kq.json',JSON.stringify({kq,G}));

// ---- ghi vào game
const O=R+'public/hoc/';fs.rmSync(O,{recursive:true,force:true});fs.mkdirSync(O,{recursive:true});let tong=0;const ghi=(f,o)=>{const x=JSON.stringify(o);fs.writeFileSync(O+f,x);tong+=x.length;return x.length};
for(const l in L)for(const k of L[l]){const o={},tt=[],W=K.lay(k),theo=new Map;for(const b of W)for(const w of b.w){const m=V.ma(w[0],w[2]);if(!theo.has(w[0]))theo.set(w[0],[]);if(!theo.get(w[0]).includes(m))theo.get(w[0]).push(m)}
 const f=R+'data/thu-tu/'+k+'.txt',da=new Set,them=(t,A)=>{A=A.filter(m=>!da.has(m)&&da.add(m));if(A.length){const c=tt.find(x=>x[0]===t);c?c[1]+=A.join(''):tt.push([t,A.join('')])}};if(fs.existsSync(f)){let t='';for(const d of fs.readFileSync(f,'utf8').split('\n')){if(d[0]==='#')t=d.slice(1).trim();else if(d.trim())them(t,d.trim().split(' ').flatMap(w=>theo.get(w)||[]))}}
 for(const b of W)them(b.t.replace(/ \(\d+\)$/,''),b.w.map(w=>V.ma(w[0],w[2])));ghi(k+'.json',{vd:kq[k],tt})}
for(const l in L)console.log('nghĩa',l,ghi('nghia-'+l+'.json',G[l]));
// Hán Việt: âm từng chữ + từ đọc khác âm chính
const hv=JSON.parse(fs.readFileSync('/tmp/dl/hv.json')),tu=JSON.parse(fs.readFileSync('/tmp/vd/hv-tu.json'));console.log('Hán Việt',ghi('han-viet.json',{chu:hv,tu}),'tổng',tong)})()
