// Kiểm tra Amanzo (Pháp Sư Rừng) trong phòng tập: chạy thật 4 chiêu, đủ khung, không lỗi, không sót lớp ảnh,
// luôn một thân pháp sư, hết chiêu trả đối thủ và camera về như cũ.
//   node server.js &  CHROMIUM_PATH=... node tools/tests/amanzo-browser-test.cjs
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ['--no-sandbox'] });
  try {
    for (const viewport of [{ width: 1366, height: 810 }, { width: 390, height: 844 }]) {
      const p = await b.newPage({ viewport });
      const errors = [], failed = [];
      p.on('pageerror', e => errors.push(String(e)));
      p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
      p.on('response', r => { if (r.status() >= 400 && /amanzo/.test(r.url())) failed.push(r.url() + ' ' + r.status()); });
      await p.goto('http://127.0.0.1:3000');
      await p.click('#dh [data-m=tdau]'); await p.click('#tbtn');
      await p.locator('#tpicks .tk').filter({ hasText: 'Amanzo' }).click();
      await p.waitForTimeout(6000);
      await p.evaluate(() => {
        window.__r = null;
        const sample = now => {
          const r = window.__r, imgs = [...document.querySelectorAll('.amz-layer img[src*="/amanzo/"]')].filter(i => i.style.visibility !== 'hidden');
          if (r && imgs.length) {
            r.t0 ??= now; r.t1 = now; r.frames++;
            if (r.last) r.gap = Math.max(r.gap, now - r.last);
            r.last = now;
            let bodies = 0;
            for (const i of imgs) { const m = i.src.match(/amanzo\/(mage|plant|fx)\/(\w+)\.webp/); if (m) { r[m[1]].add(m[2]); if (m[1] === 'mage') bodies++; } }
            r.bodies = Math.max(r.bodies, bodies);
          }
          requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      });
      for (const [kind, move] of [['hit', 'dt1'], ['hit', 'dt2'], ['combo', 'lk'], ['fin', 'kl']]) {
        await p.evaluate(() => { window.__r = { mage: new Set(), plant: new Set(), fx: new Set(), frames: 0, gap: 0, bodies: 0 }; });
        const btn = '#train [data-a="' + kind + '"]';
        await p.click(btn);
        await p.waitForSelector(btn + ':disabled', { timeout: 15000 });
        await p.waitForSelector(btn + ':enabled', { timeout: 90000 });
        await p.waitForTimeout(600);
        const s = await p.evaluate(move => {
          const need = k => new Set(AMZ_DATA.time[move].flatMap(r => [r[2], r[3], ...r[4]]).filter(n => n && n[0] === k)).size;
          return {
            mage: __r.mage.size, plant: __r.plant.size, fx: __r.fx.size, needMage: need('m'), needPlant: need('p'), needFx: need('f'),
            ms: Math.round(__r.t1 - __r.t0), fps: Math.round(__r.frames / (__r.t1 - __r.t0) * 1000), gap: Math.round(__r.gap), bodies: __r.bodies,
            left: document.querySelectorAll('.amz-layer').length,
            enemy: ['translate', 'rotate', 'scale', 'opacity'].map(k => document.querySelector('#c1').style[k]).join(''),
            mask: (document.querySelector('#c1 .in img') || {}).style?.maskImage || '',
            extra: document.querySelectorAll('#c1 .in img').length,
            cam: $('#cam').style.scale + $('#cam').style.translate, shown: document.querySelector('#c0 .in').style.opacity
          };
        }, move);
        console.log(viewport.width, move, JSON.stringify(s));
        assert.ok(s.mage >= s.needMage - 2, move + ' thiếu tư thế');
        assert.ok(s.plant >= s.needPlant - 3, move + ' thiếu khung cây');
        assert.ok(s.fx >= s.needFx - 4, move + ' thiếu hiệu ứng');
        assert.equal(s.bodies, 1, move + ' hiện hai thân');
        assert.equal(s.left, 0, move + ' sót lớp ảnh');
        assert.equal(s.enemy + s.mask + s.cam + s.shown, '', move + ' chưa trả lại dáng / camera');
        assert.equal(s.extra, 1, move + ' sót ảnh băng trên người địch');
        if (kind === 'fin') await p.click('#train [data-a="reset"]').catch(() => {});
      }
      assert.deepEqual(errors, []);
      assert.deepEqual(failed, []);
      await p.close();
    }
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
