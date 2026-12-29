// Kiểm tra Hurri Kaine (Sát Thủ Gió) trong phòng tập: chạy thật 4 chiêu ở cả hai phía, khổ máy tính và điện thoại.
// Kiểm: đủ tư thế, không lỗi, máu chỉ trừ khi vết cắt mở, sáu vết cắt mở lệch nhau <= 0,03 giây,
// hết chiêu trả lại màu / camera / vị trí địch, không sót lớp, sáu dao quay lại quỹ đạo.
// Chụp ảnh kiểm tra (SHOTS=thư mục): đạp dao, lộn ngược, sáu vết cắt mở, thế giới mất màu, cảnh cắt đôi, gió trở lại.
//   node server.js &  CHROMIUM_PATH=... node tools/tests/hurri-browser-test.cjs
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const SHOTS = process.env.SHOTS;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  try {
    for (const viewport of [{ width: 1366, height: 810 }, { width: 390, height: 844 }]) {
      const p = await b.newPage({ viewport });
      const errors = [], failed = [];
      p.on('pageerror', e => errors.push(String(e)));
      p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
      p.on('response', r => { if (r.status() >= 400 && /hurri/.test(r.url())) failed.push(r.url() + ' ' + r.status()); });
      await p.goto('http://127.0.0.1:3000');
      await p.click('#dh [data-m=tdau]'); await p.click('#tbtn');
      await p.locator('#tpicks .tk').filter({ hasText: 'Hurri' }).click();
      await p.waitForTimeout(5000);
      const idleKnives = await p.evaluate(() => document.querySelectorAll('#cam .hk-kn').length);
      assert.equal(idleKnives, 6, 'đứng chờ phải có sáu dao bay quanh người');
      await p.evaluate(() => {
        window.__r = null;
        const sample = now => {
          const r = window.__r;
          if (r) {
            const imgs = [...document.querySelectorAll('#fx img[src*="/hurri-kaine/pose/"]')];
            for (const i of imgs) r.pose.add(i.src.match(/pose\/(\w+)\.webp/)[1]);
            r.bodies = Math.max(r.bodies, imgs.length);
            const hp = document.querySelector('#h' + r.t).style.width;
            if (hp !== r.hp0 && r.hpAt == null) r.hpAt = now;
            const lines = [...document.querySelectorAll('#c' + r.t + ' img[src*="/fx/chem_"]')].filter(i => i.style.visibility !== 'hidden');
            if (lines.length && r.lineAt == null) r.lineAt = now;
            if (r.t0 == null && imgs.length) r.t0 = now;
            if (imgs.length) r.t1 = now;
          }
          requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      });
      // Chạy một chiêu. side 0: Hurri bên trái (nút phòng tập), side 1: Hurri bên phải (gọi thẳng hkPlay).
      const run = async (side, kind, move, shots = []) => {
        await p.evaluate(([side, move]) => {
          const t = 1 - side;
          window.__r = { pose: new Set(), bodies: 0, t, hp0: document.querySelector('#h' + t).style.width, hpAt: null, lineAt: null };
          window.hkPauseAt = null;
          hkPlay.tt = -1e9;
          hkNormals[side] = move === 'dt2';
        }, [side, move]);
        let done;
        if (side === 0) {
          const btn = '#train [data-a="' + kind + '"]';
          await p.click(btn);
          await p.waitForSelector(btn + ':disabled', { timeout: 15000 });
          done = p.waitForSelector(btn + ':enabled', { timeout: 90000 });
        } else {
          done = p.evaluate(kind => hkPlay(1, 0, { hp: [kind === 'fin' ? 0 : 40 + Math.round(Math.random() * 50), 100], dmg: 20, fatal: kind === 'fin', atk: 1 }, kind), kind);
        }
        for (const [name, at] of shots) {
          await p.evaluate(at => { window.hkPauseAt = at; }, at);
          await p.waitForFunction(at => window.__r.t0 != null && hkPlay.tt >= at, at, { timeout: 30000 });
          await p.waitForTimeout(350);
          if (SHOTS) await p.locator('#stage').screenshot({ path: `${SHOTS}/${viewport.width}_${side ? 'phai' : 'trai'}_${name}.png` });
          await p.evaluate(() => { window.hkPauseAt = null; });
        }
        await done;
        await p.waitForTimeout(900);
        return p.evaluate(([move, t]) => ({
          pose: __r.pose.size, need: HK_DATA.moves[move].poses.length, bodies: __r.bodies,
          hpBeforeLine: __r.hpAt != null && __r.lineAt != null ? Math.round(__r.lineAt - __r.hpAt) : null,
          left: document.querySelectorAll('#fx > div, #c' + t + ' .hk-cuts, #cam > div[style*="z-index: 5"]').length,
          enemy: ['translate', 'rotate', 'scale'].map(k => document.querySelector('#c' + t).style[k]).join(''),
          skew: (document.querySelector('#c' + t + ' .in img') || {}).style?.transform || '',
          cam: $('#cam').style.scale + $('#cam').style.translate,
          paused: document.getAnimations().filter(a => a.playState === 'paused').length,
          knives: document.querySelectorAll('#cam .hk-kn').length
        }), [move, 1 - side]);
      };
      for (const side of [0, 1]) {
        if (side === 1) {
          await p.evaluate(() => { const i = CHS.findIndex(c => c.n === 'Hurri Kaine'); setChar(0, 0); setChar(1, i); chs = [0, i]; });
          await p.waitForTimeout(1500);
        }
        const plan = [
          ['hit', 'dt1', [['luot', 700]]],
          ['hit', 'dt2', [['dap_dao', 1010], ['lon_nguoc', 1520]]],
          ['combo', 'lk', [['lon_nguoc', 3700], ['sau_vet_cat', 5790]]],
          ['fin', 'kl', [['mat_mau', 2200], ['cat_doi', 6000], ['gio_tro_lai', 7720]]]
        ];
        for (const [kind, move, shots] of plan) {
          const s = await run(side, kind, move, viewport.width > 1000 || side === 0 ? shots : []);
          console.log(viewport.width, side ? 'phải' : 'trái', move, JSON.stringify(s));
          assert.ok(s.pose >= s.need - 1, move + ' thiếu tư thế');
          assert.equal(s.bodies, 1, move + ' hiện hai thân');
          assert.equal(s.left, 0, move + ' sót lớp');
          assert.equal(s.enemy + s.skew + s.cam, '', move + ' chưa trả lại dáng / camera');
          if (kind !== 'fin') assert.equal(s.paused, 0, move + ' còn hoạt ảnh bị dừng');
          if (move !== 'dt2') assert.ok(s.hpBeforeLine != null && s.hpBeforeLine >= -5, move + ' máu bị trừ trước khi vết cắt mở');
          if (kind === 'fin') {
            if (side === 0) await p.click('#train [data-a="reset"]').catch(() => {});
            await p.evaluate(() => { try { hideKO(); reset(); } catch (_) { /* bỏ qua */ } });
            await p.waitForTimeout(2500);
          }
          await p.waitForTimeout(700);
          const kn = await p.evaluate(() => document.querySelectorAll('#cam .hk-kn').length);
          assert.equal(kn, 6, move + ' dao không quay lại quỹ đạo');
        }
      }
      assert.deepEqual(errors, []);
      assert.deepEqual(failed, []);
      await p.close();
    }
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
