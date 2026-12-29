// Kiểm tra Ariael (người giữ sách) trong phòng tập: chạy thật 4 chiêu ở cả hai phía, khổ máy tính và điện thoại,
// với từ ngắn ("go") và từ dài ("responsibility"). Kiểm: đủ tư thế, không lỗi, một thân, hết chiêu trả lại cảnh / vị trí
// địch, không sót lớp. Chụp ảnh (SHOTS=thư mục) các lúc quan trọng để tự xem.
//   node server.js &  CHROMIUM_PATH=... node tools/tests/ariael-browser-test.cjs
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const SHOTS = process.env.SHOTS;
const FD = 1000 / 24, at = f => Math.round((f - 1) * FD + FD * .6);
const PLAN = [
  ['hit', 'dt1', 'go', [['sach_trung', at(10)]]],
  ['hit', 'dt2', 'responsibility', [['dau_an', at(16)], ['chu_tren_dich', at(18)]]],
  ['combo', 'lk', 'go', [['gach_chan', at(12)], ['dau_hoi', at(21)], ['no_hoi', at(25)], ['ngoac', at(29)], ['no_ngoac', at(32)], ['no_phay', at(37)],
    ['kiem_lui', at(40)], ['kiem_dam', at(43)], ['cham_than', at(51)]]],
  ['fin', 'kl', 'responsibility', [['canh_giay', at(20)], ['thap', at(25)], ['hat', at(28)], ['in_trang', at(36)], ['lat_trang', at(46)],
    ['chu_bay', at(52)], ['no_hong', at(60)], ['an_muc', at(62)], ['khep_sach', at(64)], ['het_truyen', at(68)]]]
];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ['--no-sandbox'] });
  try {
    const VIEWS = [{ width: 1366, height: 810 }, { width: 390, height: 844 }].filter(v => !process.env.DESK || v.width > 1000);
    for (const viewport of VIEWS) {
      const p = await b.newPage({ viewport });
      const errors = [], failed = [];
      p.on('pageerror', e => errors.push(String(e)));
      p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
      p.on('response', r => { if (r.status() >= 400 && /ariael/.test(r.url())) failed.push(r.url() + ' ' + r.status()); });
      await p.goto('http://127.0.0.1:3000');
      await p.click('#dh [data-m=tdau]'); await p.click('#tbtn');
      await p.locator('#tpicks .tk').filter({ hasText: 'Ariael' }).click();
      await p.waitForTimeout(4000);
      await p.evaluate(() => {
        const sample = () => {
          const r = window.__r;
          if (r) {
            const imgs = [...document.querySelectorAll('#fx img[src*="/ariael/pose/"]')];
            imgs.forEach(i => r.pose.add(i.src.match(/pose\/(\w+)\.webp/)[1]));
            r.bodies = Math.max(r.bodies, imgs.length);
            if (imgs.length && r.t0 == null) r.t0 = 1;
          }
          requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      });
      for (const side of [0, 1]) {
        if (side === 1) {
          await p.evaluate(() => { const i = CHS.findIndex(c => c.n === 'Ariael'); setChar(0, 0); setChar(1, i); chs = [0, i]; });
          await p.waitForTimeout(1500);
        }
        for (const [kind, move, word, shots] of PLAN.filter(x => !process.env.MOVES || process.env.MOVES.split(',').includes(x[1]))) {
          const t = 1 - side;
          await p.evaluate(([move, word, side]) => {
            window.__r = { pose: new Set(), bodies: 0, t0: null };
            window.arPauseAt = null; arPlay.tt = -1e9;
            arAlt = move === 'dt2' ? 1 : 0;
            AR_WORDS[side] = [word];
          }, [move, word, side]);
          const res = { c: 0, w: word, sp: [1, 1], mn: [1, 1], ok: side ? [0, 1] : [1, 0], tl: [0, 0], atk: side, win: -1, ult: kind === 'combo', fatal: kind === 'fin', dmg: 20, hp: side ? [kind === 'fin' ? 0 : 60, 100] : [100, kind === 'fin' ? 0 : 60], evo: [0, 0], lv: [1, 1], sk: [0, 0], cs: [0, 0] };
          const done = p.evaluate(([side, t, res, kind]) => arPlay(side, t, res, kind), [side, t, res, kind]);
          for (const [name, ms] of shots) {
            await p.evaluate(ms => { window.arPauseAt = ms; }, ms);
            await p.waitForFunction(ms => arPlay.tt >= ms, ms, { timeout: 40000 });
            await p.waitForTimeout(300);
            if (SHOTS && (viewport.width > 1000 || side === 0)) await p.locator('#stage').screenshot({ path: `${SHOTS}/${viewport.width}_${side ? 'phai' : 'trai'}_${move}_${name}.png` });
            await p.evaluate(() => { window.arPauseAt = null; });
          }
          await done;
          await p.waitForTimeout(kind === 'fin' ? 3200 : 800);
          const s = await p.evaluate(([move, t]) => ({
            pose: __r.pose.size, need: ARD.moves[move].frames.length, bodies: __r.bodies,
            left: document.querySelectorAll('#fx > div, #cam > div[style*="z-index: 5"]').length,
            canv: document.querySelectorAll('#c' + t + ' > canvas').length,
            enemy: ['translate', 'rotate', 'scale', 'opacity', 'clipPath'].map(k => document.querySelector('#c' + t).style[k]).join('')
          }), [move, t]);
          console.log(viewport.width, side ? 'phải' : 'trái', move, JSON.stringify(s));
          assert.ok(s.pose >= s.need - 1, move + ' thiếu tư thế');
          assert.equal(s.bodies, 1, move + ' hiện hai thân');
          assert.equal(s.left + s.canv, 0, move + ' sót lớp');
          assert.equal(s.enemy, '', move + ' chưa trả lại địch');
          if (kind === 'fin') { await p.evaluate(() => { try { hideKO(); reset(); } catch (_) { /* bỏ qua */ } }); await p.waitForTimeout(1500); }
        }
      }
      assert.deepEqual(errors, []);
      assert.deepEqual(failed, []);
      await p.close();
    }
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
