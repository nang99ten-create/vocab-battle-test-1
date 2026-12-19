// Kiểm tra Cinder Magma trong phòng tập: 4 chiêu chạy hết khung, không lỗi, không sót lớp ảnh.
//   node server.js &  node tools/tests/cinder-browser-test.cjs   (ảnh chụp: $CM_SHOTS hoặc /tmp)
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const SHOTS = process.env.CM_SHOTS || '/tmp';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ['--no-sandbox'] });
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 810 } });
    const errors = [], failed = [];
    p.on('pageerror', e => { errors.push(String(e)); console.error(e); });
    p.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); console.error(m.text()); } });
    p.on('response', r => { if (r.status() >= 400 && /cinder/.test(r.url())) failed.push(r.url() + ' ' + r.status()); });
    await p.goto('http://127.0.0.1:3000'); await p.click('#tbtn');
    await p.locator('#tpicks .tk').filter({ hasText: 'Cinder Magma' }).click();
    await p.evaluate(() => {
      const fx = document.querySelector('#fx');
      window.__cm = { pose: new Set(), fx: new Set(), mid: new Set(), maxBodies: 0 };
      const sample = () => {
        const imgs = [...fx.querySelectorAll('img[src*="/cinder-magma/"]')].filter(i => i.style.visibility !== 'hidden');
        let bodies = 0;
        for (const i of imgs) {
          const m = i.src.match(/cinder-magma\/(pose|fx|mid|loop)\/(\w+?)\.webp/); if (!m) continue;
          if (m[1] !== 'fx') bodies++;
          if (m[1] !== 'loop') __cm[m[1]].add(m[2]);
        }
        __cm.maxBodies = Math.max(__cm.maxBodies, bodies);
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    const shots = { dt1: ['dt108', 'dt110'], dt2: ['dt207', 'dt209'], lk: ['lk10', 'lk23', 'lk30', 'lk44'], kl: ['kl10', 'kl24', 'kl39', 'kl46', 'kl49'] };
    const plan = [['hit', 'dt1', 12], ['hit', 'dt2', 12], ['combo', 'lk', 48], ['fin', 'kl', 60]];
    for (const [kind, move, count] of plan) {
      await p.evaluate(() => { __cm.pose.clear(); __cm.fx.clear(); __cm.mid.clear(); __cm.maxBodies = 0; });
      const btn = '#train [data-a="' + kind + '"]';
      await p.click(btn); await p.waitForSelector(btn + ':disabled', { timeout: 15000 });
      for (const name of shots[move]) {
        await p.waitForFunction(n => [...document.querySelectorAll('#fx img')].some(i => i.src.includes('/pose/' + n + '.webp') || i.src.includes('/mid/' + n + '.webp')),
          name, { polling: 'raf', timeout: 30000 });
        await p.screenshot({ path: SHOTS + '/cm-' + name + '.jpg', type: 'jpeg', quality: 80 });
      }
      await p.waitForSelector(btn + ':enabled', { timeout: 40000 }); await p.waitForTimeout(300);
      const s = await p.evaluate(() => ({ pose: __cm.pose.size, fx: __cm.fx.size, mid: __cm.mid.size, maxBodies: __cm.maxBodies,
        left: document.querySelectorAll('#fx img[src*="/cinder-magma/"]').length, enemy: document.querySelector('#c1').style.translate }));
      console.log(move, JSON.stringify(s));
      assert.ok(s.pose >= count - 2, move + ' pose frames ' + s.pose);
      assert.equal(s.maxBodies, 1, move + ' duplicate body');
      assert.equal(s.left, 0, move + ' layers left behind');
    }
    assert.deepEqual(errors, []); assert.deepEqual(failed, []);
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
