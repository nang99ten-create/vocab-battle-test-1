const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const p=await b.newPage({viewport:{width:1366,height:810}});
 const errors=[], failed=[];
 p.on('pageerror',e=>errors.push(String(e)));
 p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Ariael')){errors.push(m.text());console.error(m.text())}});
 p.on('response',r=>{if(r.status()>=400&&/ariael|ardata/.test(r.url()))failed.push(r.url()+' '+r.status());});
 await p.goto('http://127.0.0.1:3000');await p.waitForSelector('#tbtn');await p.click('#tbtn');
 await p.locator('#tpicks .tk').filter({hasText:'Ariael'}).click();
 console.log('ready?',await p.evaluate(()=>arFinReady()));
 await p.evaluate(()=>{window.__observed=[];window.__maxVisible=0;window.__midCount=0;const fx=document.querySelector('#fx');new MutationObserver(()=>{fx.querySelectorAll('img[src*="/ariael/fin"], img[src*="/ariael/fx/fin"]').forEach(i=>window.__observed.push(i.src.match(/(fin(?:fx)?\d+)\.webp/)[1]))}).observe(fx,{childList:true,subtree:true}); const sample=()=>{const poses=[...fx.querySelectorAll('img[src*="/ariael/fin"],img[src*="/ariael/mid/"]')].filter(i=>+getComputedStyle(i).opacity>.05);window.__maxVisible=Math.max(window.__maxVisible,poses.length);if(poses.some(i=>i.src.includes('/mid/')))window.__midCount++;requestAnimationFrame(sample)};requestAnimationFrame(sample)});
 await p.click('#train [data-a="fin"]');
 await p.waitForSelector('#train [data-a="fin"]:disabled',{timeout:15000});
 await p.waitForSelector('img[src*="/ariael/fx/finfx25.webp"]',{timeout:25000});
 await p.waitForTimeout(80);
 await p.screenshot({path:process.env.ARIAEL_SCREENSHOT||'/tmp/ariael-fin-play.png'});
 await p.waitForSelector('#train [data-a="fin"]:enabled',{timeout:25000});
 const observed=await p.evaluate(()=>[...new Set(window.__observed)]);const quality=await p.evaluate(()=>({maxVisible:window.__maxVisible,midRendered:window.__midCount}));
 console.log('posed',observed.filter(x=>/^fin\d/.test(x)).length,'effects',observed.filter(x=>/^finfx/.test(x)).length,'errors',errors,'failed',failed,'quality',quality,'fx children',await p.locator('#fx > *').count());
 await b.close();if(observed.filter(x=>/^fin\d/.test(x)).length!==32||observed.filter(x=>/^finfx/.test(x)).length!==28||quality.maxVisible!==1||quality.midRendered<1||errors.length||failed.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)})
