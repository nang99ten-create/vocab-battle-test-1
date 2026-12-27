// Chơi thử đấu từ vựng bằng trình duyệt: chọn được mọi cấp độ, 2 người đấu qua đủ các dạng câu (kể cả phát âm, mic giả lập), nộp sai rồi sửa, mic hỏng giữa trận, đấu với máy.
//   NODE_PATH=$(npm root -g) CHROMIUM_PATH=/usr/bin/google-chrome node tools/tests/dau-tu-vung-browser-test.cjs [thư mục lưu ảnh]
const assert = require('node:assert/strict'), path = require('path'), { chromium } = require('playwright'), ANH = process.argv[2]; process.env.PORT = process.env.PORT || '3123'; process.env.LUU_DIR = path.join(require('os').tmpdir(), 'dtv-' + process.pid);
const { G } = require('../../server.js'), V = require('../../tu-vung'), BD = require('../../bo-de'), U = 'http://127.0.0.1:' + process.env.PORT, cho = ms => new Promise(r => setTimeout(r, ms));
const CO = { dt: { width: 390, height: 844 }, mt: { width: 1280, height: 760 }, ngang: { width: 780, height: 360 } };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] }), loi = [];
  const mo = async (co, l, cap, mic = 1) => {
    const c = await b.newContext({ viewport: CO[co] }), p = await c.newPage(); p.ten = co; p.on('pageerror', e => { if (!/AbortError/.test(e)) loi.push(co + ' ' + e); }); /* bấm qua nhanh thì hoạt ảnh bị ngắt giữa chừng, không phải lỗi */ p.on('console', m => { if (m.type() === 'error' && !/Failed to load|ERR_|gsi/.test(m.text())) loi.push(co + ' ' + m.text()); }); p.on('dialog', d => { loi.push('hộp thoại: ' + d.message()); d.dismiss(); });
    await p.addInitScript(([l, cap, mic]) => {
      localStorage.vbhs = JSON.stringify({ ngon: [l], cap: { [l]: cap } }); delete window.SpeechRecognition; delete window.webkitSpeechRecognition; const F = function () { const o = this; let t; o.start = () => { t = setTimeout(() => { if (window.__hong) { o.onerror({ error: window.__hong }); return o.onend(); } const x = [{ transcript: window.__noi || '' }]; x.isFinal = true; o.onresult({ results: [x] }); o.onend(); }, 150); }; o.stop = o.abort = () => clearTimeout(t); }; window.SpeechRecognition = window.webkitSpeechRecognition = mic ? F : undefined;
    }, [l, cap, mic]); await p.goto(U); await p.waitForFunction(() => document.readyState === 'complete' && window.__nha.KHO && S.connected); return p;
  };
  const chup = (p, t) => (ANH ? p.screenshot({ path: path.join(ANH, t + '-' + p.ten + '.png') }) : 0), phong = async p => G.rooms[await p.evaluate(() => room.code)], cau = (p, i) => p.waitForFunction(i => cur && cur.i === i && stage < 3, i, { timeout: 30000 });
  /* trả lời câu đang hiện trên máy p. sai: nộp sai trước một lần */
  async function tra(p, r, sai) {
    const q = r.Q[r.idx], M = '#od .xep:not(.tren) .manh';
    if (!q.cl) { if (q.kieu === 'type') { await p.fill('#typ', q.w); await p.click('#gui'); await p.waitForSelector('#ow:not(.hidden) .opt'); } return p.click(`#op .opt:nth-child(${(sai ? (q.c + 1) % 4 : q.c) + 1})`); }
    if (q.cl === 'go') { if (sai) { await p.fill('#typ', 'xx'); await p.click('#gui'); await p.waitForFunction(() => $('#bad').textContent); } await p.fill('#typ', q.kieu === 'doc' && q.lang === 'zh' ? V.gapPinyin(q.r) : q.kieu === 'doc' ? V.romaji(q.r) : q.w); return p.click('#gui'); }
    if (q.cl === 'xep') { if (sai) { for (let n = await p.locator(M).count(); n; n--) await p.locator(M).last().click(); await cho(150); if (await p.evaluate(() => locked)) return; /* xếp bừa mà trúng */ const k = p.locator('#od .btn'); if (await k.isEnabled() && !await p.evaluate(() => $('#bad').textContent)) await k.click(); await p.waitForFunction(() => $('#bad').textContent); await chup(p, 'sai-' + q.kieu); while (await p.locator('#od .tren .manh').count()) await p.locator('#od .tren .manh').last().click(); }
      for (const w of q.dich) { const A = await p.locator(M).evaluateAll(B => B.map(x => x.textContent)), i = A.findIndex(x => x.normalize('NFKC').toLowerCase().replace(/’/g, "'").replace(/[\s.,!?;:"]/g, '') === w); assert(i >= 0, w + ' / ' + A); await p.locator(M).nth(i).click(); } if (q.kieu === 'dichv') await p.click('#od .btn'); return; }
    if (q.cl === 'noi') { const nt = async D => { for (let i = 0; i < q.cap.length; i++) { const a = p.locator('#od .nt').nth(0).locator('.manh').nth(i); if (await a.isDisabled()) continue; await a.click(); await p.locator('#od .nt').nth(1).locator('.manh').nth(D[i]).click(); } }, D = q.cap.map(x => q.B.indexOf(x[2])); if (sai) { const S = [...D]; [S[0], S[1]] = [S[1], S[0]]; await nt(S); await p.waitForFunction(() => $('#bad').textContent); await chup(p, 'sai-noitu'); } return nt(D); }
    if (sai) { await p.evaluate(() => { window.__noi = 'zzz'; }); await p.click('#od .mic'); await p.waitForFunction(() => /70%/.test($('#bad').textContent)); await chup(p, 'sai-noi'); } await p.evaluate(t => { window.__noi = t; }, q.w); await p.click('#od .mic');
  }
  try {
    /* 1. phòng chờ: hiện đủ cấp độ, chọn cấp khác được, mặc định trộn cả cấp */
    const p1 = await mo('mt', 'ja', 'ja-n4'); await p1.click('#qua'); await p1.click('#create'); await p1.waitForSelector('#cap button'); assert.deepEqual(await p1.$$eval('#cap button', B => B.map(x => x.firstChild.textContent)), ['N5', 'N4', 'N3', 'N2', 'N1']);
    for (const [ng, n] of [['Trung', 6], ['Anh', 6], ['Nhật', 5]]) { await p1.click(`#ng button:has-text("${ng}")`); await p1.waitForTimeout(80); assert.equal(await p1.locator('#cap button').count(), n); for (let i = 1; i <= n; i++) { await p1.click(`#cap button:nth-child(${i})`); assert.equal(await p1.getAttribute(`#cap button:nth-child(${i})`, 'aria-pressed'), 'true'); } }
    await cho(300); let r = await phong(p1); assert.deepEqual([r.cfg.set, r.cfg.loai, r.cfg.kieu], ['ja-n1', 'cap', 'tron']);
    /* 2. người thứ hai vào, đấu qua đủ các dạng câu của 3 tiếng */
    const p2 = await mo('dt', 'ja', 'ja-n4'); await p2.goto(U + '/?room=' + r.code); await p2.waitForFunction(() => S.connected); await p2.click('#join'); await p2.waitForSelector('#micw:not([hidden])'); await p2.click('#micthu'); await p2.waitForFunction(() => /Mic dùng được/.test($('#mickq').textContent)); await chup(p2, 'phong-khach'); assert.deepEqual(r.p.map(x => x.mic), [1, 1]);
    const thay = new Set(); let luot = 0;
    for (const [set, loai] of [['ja-n5', 'cap'], ['zh-2', 'bh'], ['en-t2', 'cap']]) {
      const A = BD.kieuCua(loai, set.slice(0, 2)); await p1.evaluate(([set, loai]) => { room.cfg = { ...room.cfg, set, loai, les: loai === 'bh' ? [3, 4, 5, 6] : [], kieu: 'tron', ds: '' }; guiCfg({ n: 200, hp: 1000 }); $('#fn').value = 60; }, [set, loai]); await cho(250); await p1.evaluate(k => guiCfg({ n: k, hp: 1000, secs: 30 }), A.length); await cho(250); await p1.click('#go'); await cau(p1, 0); r = await phong(p1); assert(r.Q.length >= A.length - 1, set + ' ' + r.Q.length); r.hien = {};
      for (let i = 0; i < r.Q.length; i++) {
        await Promise.all([cau(p1, i), cau(p2, i)]); const q = r.Q[i], k = q.kieu, d = await p1.evaluate(() => JSON.stringify(cur)); thay.add(k);
        if (['dichv', 'hoan', 'go', 'gtc', 'dien', 'mau'].includes(k)) assert(!JSON.parse(d).s, 'lộ câu đọc ' + k); if (['dichv', 'hoan', 'go'].includes(k)) assert(!d.includes(JSON.stringify(q.w)), 'lộ đáp án ' + d); if (k === 'doc') assert(!d.includes(q.r), 'lộ cách đọc');
        await cho(500); if (set !== 'zh-2' || !ANH || !require('fs').existsSync(path.join(ANH, k + '-dt.png'))) await Promise.all([chup(p1, k), chup(p2, k)]);
        const s = luot++ % 2, sai = !!q.cl; await tra(s ? p2 : p1, r, sai); for (let t = 0; t < 40 && !r.ans[s ? 1 : 0]; t++) await cho(50); assert(r.ans[s ? 1 : 0], 'chưa chốt ' + k); await tra(s ? p1 : p2, r, false); await p1.waitForFunction(() => stage === 3); await cho(250); if (set === 'ja-n5' || k === 'go') await Promise.all([chup(p1, 'kq-' + k), chup(p2, 'kq-' + k)]);
        const t = await Promise.all([p1, p2].map(p => p.textContent('#lydo'))); assert.deepEqual(t, ['Đúng rồi', 'Đúng rồi'], k + ' ' + t); await cho(200); await Promise.all([p1, p2].map(p => p.click('#stage', { position: { x: 60, y: 200 }, force: true }).catch(() => { })));
      }
      await p1.waitForSelector('#end:not(.hidden)', { timeout: 40000 }); await p2.waitForSelector('#end:not(.hidden)'); await p1.click('#again'); await p2.waitForSelector('#lobby:not(.hidden)'); await p1.waitForSelector('#lobby:not(.hidden)'); console.log('đạt', set, loai, r.Q.length, 'câu');
    }
    assert.deepEqual([...thay].sort(), Object.keys(BD.KD).sort(), 'thiếu dạng');
    /* 3. mic của một người hỏng giữa trận: câu đang hỏi và các câu sau đổi sang dạng khác, không mất lượt */
    await p1.evaluate(() => { room.cfg = { ...room.cfg, set: 'en-t1', loai: 'gt', les: [], kieu: 'noi' }; guiCfg({ n: 5 }); }); await cho(300); await p1.click('#go'); await Promise.all([cau(p1, 0), cau(p2, 0)]); r = await phong(p1); assert(r.Q.every(q => q.kieu === 'noi')); await p2.evaluate(() => { window.__hong = 'not-allowed'; }); await p2.click('#od .mic'); await p1.waitForFunction(() => cur.kieu !== 'noi'); await p2.waitForFunction(() => cur.kieu !== 'noi' && /Mic không dùng được/.test($('#bad').textContent)); await chup(p2, 'mic-hong'); assert(r.idx === 0 && r.Q.every(q => q.kieu !== 'noi') && r.Q.length === 5); await tra(p1, r); await tra(p2, r); await p1.waitForFunction(() => stage === 3); await p1.close(); await p2.close(); console.log('đạt mic hỏng giữa trận');
    /* 4. máy không nghe được giọng nói: không hỏi câu phát âm. Đấu với máy, màn hình nằm ngang */
    const p3 = await mo('ngang', 'zh', 'zh-1', 0); await p3.click('#qua'); await p3.click('#solo'); await p3.waitForSelector('#cap button'); await cho(300); assert(/không nhận được giọng nói/.test(await p3.textContent('#micg'))); await p3.evaluate(() => { guiCfg({ n: 32, hp: 1000 }); }); await cho(200); await p3.click('#go'); await cau(p3, 0); r = await phong(p3); assert(!r.Q.some(q => q.kieu === 'noi')); const co = new Set();
    for (let i = 0; i < r.Q.length && co.size < 15; i++) { await cau(p3, i); const k = r.Q[i].kieu; if (!co.has(k)) { co.add(k); await cho(350); await chup(p3, k); } if (i === 1 && r.Q[i].cl) await p3.click('#od .chu'); else await tra(p3, r); await p3.waitForFunction(() => stage === 3); await cho(400); await p3.click('#stage', { position: { x: 60, y: 60 }, force: true }).catch(() => { }); } console.log('đạt đấu với máy', co.size, 'dạng');
    assert.deepEqual(loi, []); console.log('ĐẠT HẾT');
  } finally { await b.close(); }
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
