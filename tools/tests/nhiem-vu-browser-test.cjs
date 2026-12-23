// Kiểm tra nhiệm vụ mỗi ngày trên trình duyệt: trang chủ, Tự học, làm hết một ngày, nhiệm vụ thêm, ngày chậm.
//   PORT=3111 node server.js &  URL=http://127.0.0.1:3111 node tools/tests/nhiem-vu-browser-test.cjs [thư mục lưu ảnh]
const assert = require('node:assert/strict'), { chromium } = require('playwright'), U = process.env.URL || 'http://127.0.0.1:3000', ANH = process.argv[2];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] }), loi = [];
  try {
    for (const [rong, cao] of [[390, 800], [1366, 768]]) {
      const c = await b.newContext({ viewport: { width: rong, height: cao } }), p = await c.newPage(); p.on('pageerror', e => loi.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) loi.push(m.text()); });
      await p.addInitScript(() => { if (!localStorage.vbhs) localStorage.vbhs = JSON.stringify({ ngon: ['ja', 'zh'], cap: { ja: 'ja-n5', zh: 'zh-3' } }); window.__lech = +(localStorage.__lech || 0); window.__gio = () => Date.now() + window.__lech * 6e4; });
      const chup = async t => { if (ANH) await p.screenshot({ path: ANH + '/' + rong + '-' + t + '.png', fullPage: true }); }, tran = async t => { const x = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert.ok(x <= 0, t + ' tràn ngang ' + x); };
      await p.goto(U); await p.waitForFunction(() => document.querySelectorAll('#hnds .nvng').length === 2, null, { timeout: 20000 }); await chup('nha-moi'); await tran('trang chủ');
      await p.locator('.hn').nth(1).locator('.nut').click(); await p.waitForFunction(() => __th.H && __th.H.k === 'zh-3' && __th.p); await p.evaluate(() => { __th.dangLam(0); __th.ve('nay'); }); await p.waitForSelector('.nvu'); await chup('hoc-moi'); await tran('tự học');
      const nv = () => p.evaluate(() => { const x = __th.tinhNV(); return { xong: x.xong, ranh: x.ranh, k: x.viec.map(v => v.k + (v.xong ? '+' : '')).join(' '), them: x.them.map(v => v.k + (v.xong ? '+' : '')).join(' '), con: x.con, phut: x.phut, tiep: x.tiep && x.tiep.k }; });
      let x = await nv(); assert.equal(x.k, 'moi bt ht on2'); assert.ok(x.phut > 10 && x.phut < 35, 'phút ' + x.phut);
      const hocBai = () => p.evaluate(() => { const s = __th.lay(); for (const m of [...s.kh.tu, ...s.kh.np, ...s.kh.cau]) if (!s.m[m]) __th.sk({ k: 'biet', m }); });
      await hocBai(); await p.evaluate(() => BaiTap.mo(0)); await p.waitForSelector('#thv .thq'); for (let i = 0; i < 60 && !(await p.locator('#thv .big2').count()); i++) await p.locator('#thv button', { hasText: 'Bỏ qua câu này' }).click(); assert.match(await p.textContent('#thv'), /Tiếp: Hội thoại/); await chup('xong-bt');
      await p.locator('#thv .nut', { hasText: 'Tiếp: Hội thoại' }).click(); await p.locator('#thv .nut', { hasText: 'Trả lời câu hỏi' }).click(); for (let i = 0; i < 6 && !(await p.locator('#thv .big2').count()); i++) { await p.locator('#thv .opt').first().click(); await p.locator('#thv .nut', { hasText: 'Tiếp' }).click(); }
      await p.evaluate(() => __th.ve('nay')); x = await nv(); assert.equal(x.k, 'moi+ bt+ ht+ on2'); assert.ok(!x.xong && x.ranh); assert.match(await p.textContent('.nvu'), /Đợi \d+ phút nữa/); await chup('cho-10-phut');
      const on = () => p.evaluate(() => { __lech += 11; localStorage.__lech = __lech; const s = __th.lay(); for (const m of TuHoc.denHan(s, Math.floor(__gio() / 6e4))) __th.sk({ k: 'tl', m, s: 'n', src: 'on', d: 1 }); __th.ve('nay'); }); await on();
      x = await nv(); assert.ok(x.xong, JSON.stringify(x)); assert.equal(await p.evaluate(() => __nha.hs.nv.thzh), 1); const d0 = await p.evaluate(() => __nha.hs.diem); assert.ok(d0 >= 100); assert.match(await p.textContent('#thv'), /Đã xong cả 4 việc/); await chup('xong-ngay'); await tran('xong ngày');
      // học vượt
      await p.locator('.nvu').nth(1).locator('.nut', { hasText: 'Học thêm' }).click(); await p.waitForFunction(() => __th.p); await hocBai(); await p.evaluate(() => { __th.sk({ k: 'bt', n: 1, d: 90 }); __th.dangLam(0); __th.ve('nay'); }); x = await nv(); assert.ok(x.xong, 'học thêm không làm mất dấu xong'); assert.match(x.them, /moi\+ bt\+/); assert.ok(await p.evaluate(() => __nha.hs.diem) >= d0 + 40); assert.equal((await p.evaluate(() => __nha.hs.nv.thzh)), 1); await chup('hoc-vuot');
      // ngày thứ 5, nghỉ mấy hôm: có học bù, không quá 2 lượt bài
      await p.evaluate(() => { localStorage.__lech = __lech + 1440 * 5; }); await p.reload(); await p.waitForFunction(() => window.__th && document.querySelectorAll('#hnds .hn').length === 2); await p.click('#dh button[data-m=th]'); await p.evaluate(() => __th.mo('zh-3')); await p.waitForFunction(() => __th.H && __th.H.k === 'zh-3' && document.querySelector('.nvu')); x = await nv(); assert.equal(x.k, 'on moi bt kt moi bt on2'); assert.match(await p.textContent('.dnguoc'), /chậm \d+ bài/); await chup('cham');
      await p.click('#dh button[data-m=home]'); await p.waitForTimeout(300); await chup('nha-cham'); await tran('trang chủ sau');
      const tg = await p.evaluate(() => { const t = performance.now(); for (let i = 0; i < 20; i++) __th.tinhNV('zh-3'); return (performance.now() - t) / 20; }); console.log(rong, 'px xong, tính nhiệm vụ', tg.toFixed(1), 'ms'); await c.close();
    }
    assert.deepEqual(loi, []); console.log('đạt nhiệm vụ mỗi ngày');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
