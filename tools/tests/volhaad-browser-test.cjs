// Kiểm tra Volhaad trong phòng tập: 4 chiêu chạy hết khung, không lỗi, không sót lớp ảnh.
//   node server.js &  node tools/tests/volhaad-browser-test.cjs   (ảnh chụp: $VH_SHOTS hoặc /tmp)
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const SHOTS = process.env.VH_SHOTS || '/tmp';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ['--no-sandbox'] });
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 810 } });
    const errors = [], failed = [];
    p.on('pageerror', e => { errors.push(String(e)); console.error(e); });
    p.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); console.error(m.text()); } });
    p.on('response', r => { if (r.status() >= 400 && /volhaad/.test(r.url())) failed.push(r.url() + ' ' + r.status()); });
    await p.goto('http://127.0.0.1:3000'); await p.click('#dh [data-m=tdau]'); await p.click('#tbtn');
    await p.locator('#tpicks .tk').filter({ hasText: 'Volhaad' }).click();
    await p.evaluate(() => {
      const fx = document.querySelector('#fx');
      window.__vh = { pose: new Set(), fx: new Set(), mid: new Set(), back: new Set(), front: new Set(), maxBodies: 0 };
      const sample = () => {
        const imgs = [...document.querySelectorAll('#fx img[src*="/volhaad/"], #cam > img[src*="/volhaad/"]')].filter(i => i.style.visibility !== 'hidden');
        let bodies = 0;
        for (const i of imgs) {
          const m = i.src.match(/volhaad\/(pose|fx|mid|back|front|loop)\/(\w+?)\.webp/); if (!m) continue;
          if (/pose|mid|loop/.test(m[1])) bodies++;
          if (m[1] !== 'loop') __vh[m[1]].add(m[2]);
        }
        __vh.maxBodies = Math.max(__vh.maxBodies, bodies);
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    const shots = {
      dt1: ['dt105', 'dt107', 'dt110'], dt2: ['dt209', 'dt211', 'dt212'],
      lk: ['lk09', 'lk17', 'lk25', 'lk35', 'lk46', 'lk48', 'lk52'],
      kl: ['kl16', 'kl24', 'kl35', 'kl46', 'kl56', 'kl66', 'kl75', 'kl78', 'kl82', 'kl95']
    };
    const plan = [['hit', 'dt1', 12], ['hit', 'dt2', 18], ['combo', 'lk', 60], ['fin', 'kl', 108]];
    for (const [kind, move, count] of plan) {
      await p.evaluate(() => { ['pose', 'fx', 'mid', 'back', 'front'].forEach(k => __vh[k].clear()); __vh.maxBodies = 0; });
      const btn = '#train [data-a="' + kind + '"]';
      await p.click(btn); await p.waitForSelector(btn + ':disabled', { timeout: 15000 });
      for (const name of shots[move]) {
        await p.waitForFunction(n => [...document.querySelectorAll('#fx img')].some(i => i.src.includes('/pose/' + n + '.webp') || i.src.includes('/mid/' + n + '.webp')),
          name, { polling: 'raf', timeout: 30000 });
        await p.screenshot({ path: SHOTS + '/vh-' + name + '.jpg', type: 'jpeg', quality: 80 });
      }
      await p.waitForSelector(btn + ':enabled', { timeout: 60000 }); await p.waitForTimeout(300);
      const s = await p.evaluate(() => ({ pose: __vh.pose.size, fx: __vh.fx.size, mid: __vh.mid.size, back: __vh.back.size, front: __vh.front.size, maxBodies: __vh.maxBodies,
        left: document.querySelectorAll('#fx img[src*="/volhaad/"], #cam > img[src*="/volhaad/"]').length, enemy: document.querySelector('#c1').style.translate }));
      console.log(move, JSON.stringify(s));
      assert.ok(s.pose >= count - 2, move + ' pose frames ' + s.pose);
      assert.equal(s.maxBodies, 1, move + ' duplicate body');
      assert.equal(s.left, 0, move + ' layers left behind');
      if (move === 'kl') { assert.ok(s.back >= 60, 'back layer ' + s.back); assert.ok(s.front >= 24, 'front layer ' + s.front); }
    }
    assert.deepEqual(errors, []); assert.deepEqual(failed, []);
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
