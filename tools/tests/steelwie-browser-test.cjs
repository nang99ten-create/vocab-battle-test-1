// Kiểm tra Steelwie trong phòng tập: 4 chiêu chạy hết khung, không lỗi, không sót lớp ảnh,
// vũ khí đổi Kiếm -> Rìu -> Kiếm đúng thứ tự.
//   node server.js &  node tools/tests/steelwie-browser-test.cjs   (ảnh chụp: $SW_SHOTS hoặc /tmp)
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const SHOTS = process.env.SW_SHOTS || '/tmp';
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ['--no-sandbox'] });
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 810 } });
    const errors = [], failed = [];
    p.on('pageerror', e => { errors.push(String(e)); console.error(e); });
    p.on('console', m => { if (m.type() === 'error') { errors.push(m.text()); console.error(m.text()); } });
    p.on('response', r => { if (r.status() >= 400 && /steelwie/.test(r.url())) failed.push(r.url() + ' ' + r.status()); });
    await p.goto('http://127.0.0.1:3000'); await p.click('#dh [data-m=tdau]'); await p.click('#tbtn');
    await p.locator('#tpicks .tk').filter({ hasText: 'Steelwie' }).click();
    await p.evaluate(() => {
      const fx = document.querySelector('#fx');
      window.__vh = { pose: new Set(), fx: new Set(), mid: new Set(), maxBodies: 0 };
      const sample = () => {
        const imgs = [...document.querySelectorAll('#fx img[src*="/steelwie/"]')].filter(i => i.style.visibility !== 'hidden');
        let bodies = 0;
        for (const i of imgs) {
          const m = i.src.match(/steelwie\/(pose|fx|mid|loop)\/(\w+?)\.webp/); if (!m) continue;
          if (/pose|mid|loop/.test(m[1])) bodies++;
          if (m[1] !== 'loop') __vh[m[1]].add(m[2]);
        }
        __vh.maxBodies = Math.max(__vh.maxBodies, bodies);
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    const shots = {
      dt1: ['dt101', 'dt107', 'dt109', 'dt110', 'dt114', 'dt118'], dt2: ['dt201', 'dt207', 'dt210', 'dt212', 'dt218'],
      lk: ['lk03', 'lk09', 'lk13', 'lk17', 'lk21', 'lk27', 'lk33', 'lk36', 'lk40', 'lk44', 'lk48'],
      kl: ['kl03', 'kl07', 'kl09', 'kl11', 'kl14', 'kl18', 'kl22', 'kl28', 'kl34', 'kl37', 'kl41', 'kl45', 'kl48']
    };
    const idle = () => p.evaluate(() => document.querySelector('#c0 .in img').getAttribute('src'));
    assert.match(await idle(), /idle-k/);
    // Kiếm -> đánh thường 1 -> Rìu -> liên kích (mở bằng rìu) -> Kiếm -> đánh thường 1 -> Rìu -> đánh thường 2 -> Kiếm -> kết liễu.
    const plan = [['hit', 'dt1', 18, /idle-r/], ['combo', 'lk', 48, /idle-k/], ['hit', 'dt1', 18, /idle-r/], ['hit', 'dt2', 18, /idle-k/], ['fin', 'kl', 48, /idle-k/]];
    const shot = new Set();
    for (const [kind, move, count, after] of plan) {
      await p.evaluate(() => { ['pose', 'fx', 'mid'].forEach(k => __vh[k].clear()); __vh.maxBodies = 0; });
      const btn = '#train [data-a="' + kind + '"]';
      await p.click(btn); await p.waitForSelector(btn + ':disabled', { timeout: 15000 });
      for (const name of shot.has(move) ? [] : shots[move]) {
        await p.waitForFunction(n => [...document.querySelectorAll('#fx img')].some(i => i.src.includes('/pose/' + n + '.webp') || i.src.includes('/mid/' + n + '.webp')),
          name, { polling: 'raf', timeout: 30000 });
        await p.screenshot({ path: SHOTS + '/sw-' + name + '.jpg', type: 'jpeg', quality: 80, clip: await p.evaluate(() => { const r = document.querySelector('#stage').getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height }; }) });
      }
      shot.add(move);
      await p.waitForSelector(btn + ':enabled', { timeout: 60000 }); await p.waitForTimeout(300);
      const s = await p.evaluate(() => ({ pose: __vh.pose.size, fx: __vh.fx.size, mid: __vh.mid.size, maxBodies: __vh.maxBodies,
        left: document.querySelectorAll('#fx img[src*="/steelwie/"]').length, enemy: document.querySelector('#c1').style.translate,
        opacity: document.querySelector('#c1').style.opacity }));
      console.log(move, JSON.stringify(s));
      assert.ok(s.pose >= count - 2, move + ' pose frames ' + s.pose);
      assert.equal(s.maxBodies, 1, move + ' duplicate body');
      assert.equal(s.left, 0, move + ' layers left behind');
      assert.ok(s.fx >= count, move + ' effect pieces ' + s.fx);
      assert.notEqual(s.opacity, '0', move + ' opponent left hidden');
      assert.match(await idle(), after, move + ' weapon after the move');
    }
    assert.deepEqual(errors, []); assert.deepEqual(failed, []);
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
