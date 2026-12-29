// Kiểm tra Selina (sức nặng của lông vũ) trong phòng tập: chạy thật 4 chiêu ở cả hai phía, khổ máy tính và điện thoại.
// . Kiểm: đủ tư thế, không lỗi, một thân, hết chiêu trả lại cảnh / vị trí
// địch, không sót lớp. Chụp ảnh (SHOTS=thư mục) các lúc quan trọng để tự xem.
//   node server.js &  CHROMIUM_PATH=... node tools/tests/selina-browser-test.cjs
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const SHOTS = process.env.SHOTS;
const FD = 1000 / 24, at = f => Math.round((f - 1) * FD + FD * .6);
const PLAN = [
  ['hit', 'dt1', [['long_roi', at(9)], ['ho_ap_luc', at(13)]]],
  ['hit', 'dt2', [['xep_luoi', at(11)], ['quet_nguc', at(14)]]],
  ['combo', 'lk', [['bac_1', at(11)], ['bac_3', at(20)], ['bac_5', at(29)], ['bac_7', at(38)], ['ba_vong', at(47)], ['nen_dat', at(54)]]],
  ['fin', 'kl', [['ken_canh', at(10)], ['ken_mo', at(15)], ['mo_canh', at(22)], ['can_ha', at(30)], ['long_trai', at(38)], ['dia_sap', at(42)], ['khong_lo', at(49)],
    ['cham_tran', at(55)], ['sao_roi', at(60)], ['phan_quyet', at(64)], ['phu_long', at(71)]]]
];;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ['--no-sandbox'] });
  try {
    const VIEWS = [{ width: 1366, height: 810 }, { width: 390, height: 844 }].filter(v => !process.env.DESK || v.width > 1000);
    for (const viewport of VIEWS) {
      const p = await b.newPage({ viewport });
      const errors = [], failed = [];
      p.on('pageerror', e => errors.push(String(e)));
      p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
      p.on('response', r => { if (r.status() >= 400 && /selina/.test(r.url())) failed.push(r.url() + ' ' + r.status()); });
      await p.goto('http://127.0.0.1:3000');
      await p.click('#dh [data-m=tdau]'); await p.click('#tbtn');
      await p.locator('#tpicks .tk').filter({ hasText: 'Selina' }).click();
      await p.waitForTimeout(4000);
      await p.evaluate(() => {
        const sample = () => {
          const r = window.__r;
          if (r) {
            const imgs = [...document.querySelectorAll('#fx img[src*="/selina/pose/"]')];
            imgs.forEach(i => r.pose.add(i.src.match(/pose\/(\w+)\.webp/)[1]));
            r.bodies = Math.max(r.bodies, imgs.length);
            if (imgs.length && r.t0 == null) r.t0 = 1;
          }
          requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      });
      for (const side of process.env.SIDE ? [+process.env.SIDE] : [0, 1]) {
        if (side === 1) {
          await p.evaluate(() => { const i = CHS.findIndex(c => c.n === 'Selina'); setChar(0, 0); setChar(1, i); chs = [0, i]; });
          await p.waitForTimeout(1500);
        }
        for (const [kind, move, shots] of PLAN.filter(x => !process.env.MOVES || process.env.MOVES.split(',').includes(x[1]))) {
          const t = 1 - side;
          await p.evaluate(([move]) => {
            window.__r = { pose: new Set(), bodies: 0, t0: null };
            window.slPauseAt = null; ttPlay.tt = -1e9;
            slAlt = move === 'dt2' ? 1 : 0;
          }, [move]);
          const res = { c: 0, w: 'go', sp: [1, 1], mn: [1, 1], ok: side ? [0, 1] : [1, 0], tl: [0, 0], atk: side, win: -1, ult: kind === 'combo', fatal: kind === 'fin', dmg: 20, hp: side ? [kind === 'fin' ? 0 : 60, 100] : [100, kind === 'fin' ? 0 : 60], evo: [0, 0], lv: [1, 1], sk: [0, 0], cs: [0, 0] };
          const done = p.evaluate(([side, t, res, kind]) => ttPlay(side, t, res, kind), [side, t, res, kind]);
          for (const [name, ms] of shots) {
            await p.evaluate(ms => { window.slPauseAt = ms; }, ms);
            await p.waitForFunction(ms => ttPlay.tt >= ms, ms, { timeout: 40000 });
            await p.waitForTimeout(300);
            if (SHOTS && (viewport.width > 1000 || side === 0)) await p.locator('#stage').screenshot({ path: `${SHOTS}/${viewport.width}_${side ? 'phai' : 'trai'}_${move}_${name}.png` });
            await p.evaluate(() => { window.slPauseAt = null; });
          }
          await done;
          await p.waitForTimeout(800);
          const s = await p.evaluate(([move, t]) => ({
            pose: __r.pose.size, need: SLD.moves[move].frames.length, bodies: __r.bodies,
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
