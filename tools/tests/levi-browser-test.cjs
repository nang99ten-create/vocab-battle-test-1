// Kiểm tra Levi Hydrosmind trong phòng tập: chạy thật 4 chiêu, đủ khung, không lỗi, không sót lớp ảnh, luôn một thân.
//   node server.js &  CHROMIUM_PATH=... node tools/tests/levi-browser-test.cjs
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ['--no-sandbox'] });
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 810 } });
    const errors = [], failed = [];
    p.on('pageerror', e => errors.push(String(e)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
    p.on('response', r => { if (r.status() >= 400 && /levi/.test(r.url())) failed.push(r.url() + ' ' + r.status()); });
    await p.goto('http://127.0.0.1:3000');
    await p.click('#dh [data-m=tdau]'); await p.click('#tbtn');
    await p.locator('#tpicks .tk').filter({ hasText: 'Levi Hydrosmind' }).click();
    await p.waitForTimeout(6000);
    await p.evaluate(() => {
      window.__r = null;
      const sample = now => {
        const r = window.__r, imgs = [...document.querySelectorAll('img[src*="/levi-hydrosmind/pose/"],img[src*="/levi-hydrosmind/fx/"]')].filter(i => i.style.visibility !== 'hidden');
        if (r && imgs.length) {
          r.t0 ??= now; r.t1 = now; r.frames++;
          if (r.last) r.gap = Math.max(r.gap, now - r.last);
          r.last = now;
          let bodies = 0;
          for (const i of imgs) { const m = i.src.match(/(pose|fx)\/(\w+)\.webp/); r[m[1]].add(m[2]); if (m[1] === 'pose') bodies++; }
          r.bodies = Math.max(r.bodies, bodies);
        }
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    for (const [kind, move] of [['hit', 'dt1'], ['hit', 'dt2'], ['combo', 'lk'], ['fin', 'kl']]) {
      await p.evaluate(() => { window.__r = { pose: new Set(), fx: new Set(), frames: 0, gap: 0, bodies: 0 }; });
      const btn = '#train [data-a="' + kind + '"]';
      await p.click(btn);
      await p.waitForSelector(btn + ':disabled', { timeout: 15000 });
      await p.waitForSelector(btn + ':enabled', { timeout: 60000 });
      await p.waitForTimeout(400);
      const s = await p.evaluate(move => ({
        pose: __r.pose.size, fx: __r.fx.size, ms: Math.round(__r.t1 - __r.t0), fps: Math.round(__r.frames / (__r.t1 - __r.t0) * 1000), gap: Math.round(__r.gap), bodies: __r.bodies,
        needPose: LH_DATA.pose[move].length, needFx: new Set(LH_DATA.time[move].ticks.flatMap(t => t[5])).size,
        left: document.querySelectorAll('.lh-layer,img[src*="/levi-hydrosmind/pose/"]').length,
        enemy: ['translate', 'rotate', 'scale'].map(k => document.querySelector('#c1').style[k]).join(''), shown: document.querySelector('#c0 .in').style.opacity
      }), move);
      console.log(move, JSON.stringify(s));
      assert.ok(s.pose >= s.needPose - 2, move + ' thiếu tư thế');
      assert.ok(s.fx >= s.needFx - 3, move + ' thiếu hiệu ứng');
      assert.equal(s.bodies, 1, move + ' hiện hai thân');
      assert.equal(s.left, 0, move + ' sót lớp ảnh');
      assert.equal(s.enemy + s.shown, '', move + ' chưa trả lại dáng');
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(failed, []);
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
