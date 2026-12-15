// Thu thập các cặp khung (trước>sau) mà game THẬT SỰ chuyển khi chạy từng chiêu trong phòng tập.
//   1) npm i --no-save playwright   2) node server.js &   3) node tools/collect-pairs.js <chỉ số nhân vật> <dạng 1|2>
// Ghi logs/<ch>_<form>.json gồm: sx (cặp của engine SX), midfull (cặp ảnh rời), macda (cặp của Mặc Dạ).
// Gộp các file log -> pairs_loose.json / sx_pairs.json / macda_pairs.json rồi chạy tools/build_*.py (xem tools/README-ANIM.md).
const { chromium } = require('playwright'); const fs = require('fs');
const URL = process.env.URL || 'http://localhost:3000/';
(async () => {
  const ch = +process.argv[2], form = +process.argv[3] || 1;
  const hits = +(process.env.HITS || 4), combos = +(process.env.COMBOS || 2);
  fs.mkdirSync('logs', { recursive: true });
  const browser = await chromium.launch({ args: ['--no-sandbox', '--use-gl=swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(URL, { waitUntil: 'load' }); await page.waitForTimeout(1200);
  const out = await page.evaluate(async ({ ch, form, hits, combos }) => {
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    window.__SXLOG = {}; window.__MIDLOG = {}; window.__MACDALOG = {};
    trEnter(ch); await sleep(600);
    if (form === 2) { await TA.evo(TR.tok); await sleep(300) }
    const t = () => TR.tok;
    for (let i = 0; i < hits; i++) { await TA.hit(t()); await sleep(200) }
    for (let i = 0; i < combos; i++) { await TA.combo(t()); await sleep(200) }
    await TA.fin(t());
    return { name: CHS[ch].n, sx: Object.keys(window.__SXLOG), mid: Object.keys(window.__MIDLOG), midfull: window.__MIDLOG, macda: Object.keys(window.__MACDALOG||{}) };
  }, { ch, form, hits, combos }).catch(e => ({ err: String(e) }));
  fs.writeFileSync(`logs/${ch}_${form}.json`, JSON.stringify({ ...out, errs }, null, 1));
  console.log(ch, form, out.name, 'sx', (out.sx || []).length, 'mid', (out.mid || []).length, errs.slice(0, 2));
  await browser.close();
})();
