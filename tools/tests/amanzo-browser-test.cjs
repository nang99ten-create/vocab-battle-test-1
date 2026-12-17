const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 const p=await b.newPage({viewport:{width:1366,height:810}});
 const errors=[],failed=[];
 p.on('pageerror',e=>{errors.push(String(e));console.error(e)});
 p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Amanzo')){errors.push(m.text());console.error(m.text())}});
 p.on('response',r=>{if(r.status()>=400&&/amanzo|amdata/.test(r.url()))failed.push(r.url()+' '+r.status())});
 await p.goto('http://127.0.0.1:3000');await p.click('#tbtn');
 await p.locator('#tpicks .tk').filter({hasText:'Amanzo'}).click();
 await p.evaluate(()=>{
   window.__sample={poses:[],fx:[],maxVisible:0,blankFrames:0,peakBounds:[],birth:[]};
   let last={};const el=document.querySelector('#fx');
   const visible=i=>{let e=i;while(e&&e!==document.body){let s=getComputedStyle(e);if(+s.opacity<=.05||s.visibility==='hidden'||s.display==='none')return false;e=e.parentElement}return true};
   new MutationObserver(()=>{for(const i of el.querySelectorAll('[data-pose],[data-amfx]')){
     let key=i.dataset.pose?'poses':'fx',name=i.dataset.pose||i.dataset.amfx;
     if(!__sample[key].includes(name))__sample[key].push(name);
   }}).observe(el,{childList:true,subtree:true});
   function sample(){
     const bodies=[...document.querySelectorAll('#c0 .in img,#fx [data-am-actor] img')].filter(visible);
     if(document.querySelector('#fx [data-am-actor]')){__sample.maxVisible=Math.max(__sample.maxVisible,bodies.length);if(!bodies.length)__sample.blankFrames++;}
     for(const i of el.querySelectorAll('[data-amfx]')){
       let k=i.dataset.amfx,op=+getComputedStyle(i.parentElement).opacity;
       if(last[k]===undefined)__sample.birth.push([k,op]);last[k]=op;
       if(/^plant/.test(k)&&op>.8){let r=i.getBoundingClientRect(),f=el.getBoundingClientRect();if(r.left<f.left-1||r.right>f.right+1||r.top<f.top-1||r.bottom>f.bottom+1)__sample.peakBounds.push(k)}
     }
     requestAnimationFrame(sample);
   }requestAnimationFrame(sample);
 });
 for(const [kind,count,effects,shot] of [['hit',8,6,'leaf3'],['hit',8,6,'root3'],['combo',32,24,'wallPeak'],['fin',32,27,'plantOpen']]){
   await p.evaluate(()=>{window.__sample={poses:[],fx:[],maxVisible:0,blankFrames:0,peakBounds:[],birth:[]}});
   const btn='#train [data-a="'+kind+'"]';
   await p.click(btn);await p.waitForSelector(btn+':disabled',{timeout:15000});
   await p.waitForSelector('[data-amfx="'+shot+'"]',{timeout:25000});await p.waitForTimeout(140);
   await p.screenshot({path:'/tmp/am-'+shot+'.png'});
   if(kind==='fin'){
     for(const name of ['plantLunge','plantOverload','plantDissolve']){
       await p.waitForSelector('[data-amfx="'+name+'"]',{timeout:15000});await p.waitForTimeout(180);await p.screenshot({path:'/tmp/am-'+name+'.png'})
     }
   }
   await p.waitForSelector(btn+':enabled',{timeout:30000});await p.waitForTimeout(200);
   const s=await p.evaluate(()=>({...__sample,fxRemaining:document.querySelectorAll('#fx [data-am-flow],#fx [data-am-actor]').length,targetOpacity:document.querySelector('#c1 .in').style.opacity}));
   console.log(kind,JSON.stringify(s), 'errors',errors,'failed',failed);
   assert.equal(s.poses.filter(x=>x!=='idle').length,count,'pose count');assert.equal(s.fx.length,effects,'effect count');assert.equal(s.maxVisible,1,'duplicate actor');assert.equal(s.blankFrames,0,'missing actor');assert.equal(s.fxRemaining,0,'effect leaked');assert.equal(s.targetOpacity,'','target still hidden');assert.equal(s.peakBounds.length,0,'plant clips arena');
   assert.ok(s.poses.length<=45&&s.fx.length<=45);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
