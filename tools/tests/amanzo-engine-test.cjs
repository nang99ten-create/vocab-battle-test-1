/* Run the production attack functions at deterministic 60 Hz without a browser.
   Test sequencing, frame bounds, damage conservation and actor/target cleanup. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const meta=JSON.parse(read('public/amdata.js').match(/AMD=(\{.*\});/)[1]);
for(const [type,entries] of Object.entries({pose:meta.pose,fx:meta.fx}))for(const [key,m] of Object.entries(entries)){
 const f=path.join(root,'sprites/amanzo',type==='fx'?'fx':'',key+'.webp');
 assert.ok(fs.existsSync(f)&&fs.statSync(f).size>0,'Missing '+f);assert.ok(m.w>0&&m.h>0);
}
async function run(kind,attacker,normalSecond=false){
 let now=0,raf=[],timers=[],events=[],poses=[],fx=[],errors=[],maxVisible=0,peakBounds=[],damage=[],samples=0,done=false,ctx;
 function wait(ms){return new Promise(res=>timers.push({at:now+ms,res}));}
 class El{
   constructor(tag='div'){this.tag=tag;this.style={};this.dataset={};this.children=[];this.isConnected=true;this.id='';this._an=[];}
   appendChild(e){e.parent=this;e.isConnected=true;this.children.push(e);return e;}
   replaceChildren(...els){for(const child of this.children)child.isConnected=false;this.children=[];for(const child of els){this.appendChild(child);if(child.dataset.amfx)fx.push(child.dataset.amfx);if(child.dataset.pose)poses.push(child.dataset.pose)}}
   remove(){this.isConnected=false;if(this.parent)this.parent.children=this.parent.children.filter(c=>c!==this)}
   querySelector(sel){if(sel==='.in')return this.inner;if(sel==='img')return this.img;return null}
   getBoundingClientRect(){return this.rect||{left:0,top:0,bottom:600,width:1000,height:600}}
   animate(keys,opt){let finished=wait(opt.duration||0);const a={finished,cancel(){},pause(){},play(){}};this._an.push(a);return a}
   getAnimations(){return this._an}
   insertBefore(e){return this.appendChild(e)}
   insertAdjacentHTML(){this.appendChild(new El())}
   get lastElementChild(){return this.children.at(-1)}
 }
 class Img extends El{
  constructor(){super('img');this._src='';this.dataset=new Proxy({}, {set(o,k,v){o[k]=v;if(k==='pose')poses.push(v);return true}})}
  set src(v){this._src=v;assert.ok(fs.existsSync(path.join(root,v.split('?')[0])),'Unknown file '+v)}
  get src(){return this._src} decode(){return Promise.resolve()}
 }
 const fighter=i=>{const e=new El();e.id='c'+i;e.inner=new El();e.img=new El('img');e.img.rect={left:i?770:85,top:240,bottom:546,width:145,height:306};e.rect={...e.img.rect};e.appendChild(e.inner);e.inner.appendChild(e.img);return e};
 const c0=fighter(0),c1=fighter(1),stage=new El(),cam=new El(),picks=new El(),head=new El();
 stage.rect={left:0,top:0,bottom:600,width:1000,height:600};
 const els={'#c0':c0,'#c1':c1,'#fx':stage,'#cam':cam,'#picks':picks};
 const loc=e=>{const r=e.img.rect,s=(e.style.translate||'0 0').split(' ').map(parseFloat);return {x:r.left+r.width/2+(s[0]||0),y:r.top+r.height/2+(s[1]||0)}};
 const sandbox={AMD:meta,CHS:[],SPR:{},NHO:{},HOMEAX:{},CARDBB:{},NHOM_NV:{},NHOM:{},CARDS:{},ganAnhThe(){},$:s=>els[s],document:{createElement:t=>new El(t),head},Image:Img,performance:{now:()=>now},requestAnimationFrame:f=>raf.push(f),getComputedStyle:e=>({opacity:e.style.opacity??1}),easeFn:()=>p=>p*p*(3-2*p),gen:1,EVAB:Symbol(),HSV:{until:0},W:wait,ih:e=>e.img.rect.height,gnd:e=>e.img.rect.bottom,homeX:(e,i)=>loc(e).x,pos:loc,hid:(e,v)=>e.inner.style.opacity=v?'0':'',SFX:{},F:()=>({c2:'#3f6'}),shout(){},shakeStage(){},impact:(t,r,c,v,fin)=>{damage.push(-Number(v));events.push(fin);sandbox.HSV.until=now+38},setTimeout:(f,ms)=>timers.push({at:now+(ms||0),res:f}),room:{cfg:{hp:100}},pop:(v)=>{damage.push(-Number(v))},setHp:(i,v)=>{if(v===sandbox.result.hp[i])events.push(1)},hitStop:(ms)=>{sandbox.HSV.until=now+ms},showKO(){},flash(){},console:{error:(...a)=>{errors.push(a.map(String).join(' '))},log:console.log}};
 ctx=vm.createContext(sandbox);vm.runInContext(read('public/amanzo.js')+'\n'+read('public/amanzo-fin.js'),ctx);
 if(normalSecond)vm.runInContext('AMN=1',ctx);
 sandbox.result={dmg:100,fatal:false,hp:[0,0]};
 vm.runInContext(`amPlay(${attacker},${1-attacker},result,${JSON.stringify(kind)})`,ctx).then(()=>done=true,e=>{errors.push(String(e));done=true});
 for(let j=0;j<2400&&!done;j++){
   now+=1000/60;let rr=raf;raf=[];for(const f of rr)f(now);
   const ts=timers.filter(t=>t.at<=now);timers=timers.filter(t=>t.at>now);for(const t of ts)t.res();
   for(let k=0;k<14;k++)await Promise.resolve();
   let actors=stage.children.filter(c=>c.dataset.amActor&&c.children.length);
   const A=attacker?c1:c0;
   maxVisible=Math.max(maxVisible,actors.length+(A.inner.style.opacity==='0'?0:1));
   for(const el of stage.children.filter(c=>c.dataset.amFlow)) {
     const i=el.children[0];if(!i||!/^plant/.test(i.dataset.amfx)||parseFloat(el.style.opacity)<.8)continue;
     const [x,y]=(el.style.translate||'0 0').split(' ').map(parseFloat);
     const l=x+parseFloat(i.style.left),t=y+parseFloat(i.style.top),w=parseFloat(i.style.width),h=parseFloat(i.style.height);
     if(l<0||t<0||l+w>1000||t+h>600)peakBounds.push([i.dataset.amfx,l,t,w,h])
   }
   samples++;
 }
 assert.ok(done,'attack did not resolve');assert.deepEqual(errors,[]);
 const unique=a=>[...new Set(a)];
 const expected=kind==='fin'?[30,18]:kind==='combo'?[74,48]:[19,12]; // thân gồm cả khung giữa RIFE (7 + 26)
 const actual=[unique(poses).filter(p=>p!=='idle').length,unique(fx).length];
 assert.deepEqual(actual,expected,'animation count: '+kind);
 if(kind!=='fin')assert.equal(damage.reduce((a,b)=>a+b,0),100,'damage conservation'); // kết liễu không hiện số (number:false)
 assert.equal(events.filter(Boolean).length,1,'final impact count');assert.equal(maxVisible,1,'double actor');
 assert.deepEqual(peakBounds,[],'plant outside arena');assert.equal((attacker?c0:c1).inner.style.opacity||'','');
 assert.equal(stage.children.filter(c=>c.dataset.amActor||c.dataset.amFlow).length,0,'leaked FX');
 console.log(kind,attacker?'right':'left',normalSecond?'normal2':'',actual.join('/'),'frames',Math.round(now),'ms',samples+' ticks','damage',damage.join('+'),'maxVisible',maxVisible);
}
(async()=>{for(const a of [0,1]){await run('hit',a);await run('hit',a,true);await run('combo',a);await run('fin',a)}})().catch(e=>{console.error(e);process.exitCode=1})
