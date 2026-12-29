// Kiểm tra Cinder Magma (gói cinder_magma) trong phòng tập: chạy thật 4 chiêu ở cả hai phía, khổ máy tính và điện thoại, với nhiều đối thủ.
// Kiểm: không lỗi, đủ khung, trừ máu đúng, hết chiêu trả lại cảnh / camera / đối thủ, không sót lớp, thoát giữa chừng vẫn sạch.
//   node server.js &  node tools/tests/vexor-browser-test.cjs
// Biến: SHOTS=<thư mục> chụp ảnh; DESK=1 / PHONE=1 chỉ chạy một khổ; MOVES=dt1,kl; FOES=Yeti,Ariael; SIDES=0,1
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const SHOTS = process.env.SHOTS, env = (k, d) => process.env[k] ? process.env[k].split(',') : d;
// [tên ảnh, khung của gói, ms thêm] theo cmPlay.marks
const PLAN = {
  dt1: [['cay_ranh', 5, 40], ['trung', 10, 60], ['da_dinh', 13, 40], ['da_roi', 16, 40]],
  dt2: [['nut', 4, 40], ['phien_bat', 12, 60], ['lo_lung', 14, 40], ['sao_lua', 17, 60], ['sap', 22, 40]],
  lk: [['huc', 5, 60], ['len_de', 12, 60], ['nhat_3', 28, 80], ['tren_dau', 34, 40], ['quat', 38, 60], ['soi', 45, 40], ['soi_cang', 49, 60], ['dung_riu', 52, 60], ['toi_thep', 58, 80], ['hoi_tan', 64, 40]],
  kl: [['quy', 6, 40], ['mat', 11, 40], ['bo_san', 21, 60], ['san_vo', 24, 40], ['roi_1', 28, 40], ['roi_2', 33, 40], ['ho', 42, 40], ['nho_len', 47, 40], ['van', 53, 40], ['tro_len', 63, 30], ['tro_len_2', 64, 60], ['cot_phun', 58, 40], ['tren_cot', 65, 120], ['nhay_bo', 68, 40], ['bo_trung', 70, 30], ['vach_tach', 70, 260], ['roi_xuong', 71, 120], ['cham_dat', 72, 120], ['vo_da', 74, 40], ['vo_nut', 78, 60]]
};
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ['--no-sandbox'] });
  try {
    for (const viewport of [{ width: 1366, height: 810 }, { width: 390, height: 844 }].filter(v => v.width > 1000 ? !process.env.PHONE : !process.env.DESK)) {
      const p = await b.newPage({ viewport });
      const errors = [], failed = [];
      p.on('pageerror', e => { if (!/AbortError/.test(String(e))) errors.push(String(e)); });   // reset() của game hủy hoạt ảnh chữ bay nên luôn có AbortError vô hại
      p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
      p.on('response', r => { if (r.status() >= 400 && /cinder/.test(r.url())) failed.push(r.url() + ' ' + r.status()); });
      await p.goto(process.env.URL || 'http://127.0.0.1:3000');
      await p.click('#dh [data-m=tdau]'); await p.click('#tbtn');
      await p.locator('#tpicks .tk').filter({ hasText: 'Cinder Magma' }).click();
      await p.waitForTimeout(2500);
      for (const foe of env('FOES', ['nom', 'Richter', 'Ariael'])) for (const side of env('SIDES', ['0', '1']).map(Number)) {
        const ok = await p.evaluate(([foe, side]) => {
          reset();
          const v = CHS.findIndex(c => c.n === 'Cinder Magma'), o = foe === 'nom' ? -1 : CHS.findIndex(c => c.n === foe);
          if (o < 0 && foe !== 'nom') return 'không có ' + foe;
          const me = side, you = 1 - side;
          document.querySelector('#c1').classList.toggle('dummy', foe === 'nom' && side === 0);
          if (foe === 'nom' && side === 1) return 'bỏ qua';
          setChar(me, v);
          if (foe === 'nom') document.querySelector('#c1 .in').innerHTML = `<img src="${DUMMY}" alt="" draggable="false" style="--w:150">`; else setChar(you, o);
          chs = side ? [o < 0 ? 0 : o, v] : [v, o < 0 ? 1 : o];
          return '';
        }, [foe, side]);
        if (ok) { console.log(foe, side, ok); continue; }
        await p.waitForTimeout(1500);
        for (const move of env('MOVES', ['dt1', 'dt2', 'lk', 'kl'])) {
          const t = 1 - side, kind = move === 'lk' ? 'combo' : move === 'kl' ? 'fin' : 'hit';
          const res = { atk: side, win: -1, ult: kind === 'combo', fatal: kind === 'fin', dmg: 20, hp: side ? [kind === 'fin' ? 0 : 60, 100] : [100, kind === 'fin' ? 0 : 60] };
          const base = await p.evaluate(([move, side, t]) => { cmAlt[side] = move === 'dt2' ? 1 : 0; window.cmPauseAt = null; cmPlay.tt = -1; cmPlay.marks = null; setHp(t, 80, 100); const r = document.querySelector('#c' + t + ' img').getBoundingClientRect(); return [r.x, r.y, r.width]; }, [move, side, t]);
          const start = Date.now();
          const done = p.evaluate(([side, t, res, kind]) => cmPlay(side, t, res, kind), [side, t, res, kind]);
          if (SHOTS) {
            await p.waitForFunction(() => cmPlay.marks, null, { timeout: 60000 });
            for (const [name, mark, plus] of PLAN[move]) {
              const at = await p.evaluate(([mark, plus]) => {
                const m = cmPlay.marks;
                return m.frames[mark] + plus;
              }, [mark, plus]);
              await p.evaluate(at => { window.cmPauseAt = at; }, at);
              await p.waitForFunction(at => cmPlay.tt >= at - 1, at, { timeout: 60000 });
              await p.waitForTimeout(120);
              await p.locator('#stage').screenshot({ path: `${SHOTS}/${viewport.width}_${foe}_${side ? 'phai' : 'trai'}_${move}_${name}.jpg`, type: 'jpeg', quality: 80 });
            }
            await p.evaluate(() => { window.cmPauseAt = null; });
          }
          await done;
          const took = Date.now() - start;
          await p.waitForTimeout(kind === 'fin' ? 1500 : 700);
          const s = await p.evaluate(([t, side]) => ({
            total: Math.round(cmPlay.marks.total), hp: document.querySelector('#t' + t).textContent,
            left: document.querySelectorAll('.cm-sheet').length, cam: document.querySelector('#cam').style.transform,
            foe: ['translate', 'rotate', 'scale', 'opacity', 'clipPath'].map(k => document.querySelector('#c' + t).style[k]).join(''),
            me: document.querySelector('#c' + side + ' .in').style.opacity, shade: document.querySelectorAll('.cm-noshade').length,
            rect: (r => [r.x, r.y, r.width])(document.querySelector('#c' + t + ' img').getBoundingClientRect())
          }), [t, side]);
          console.log(viewport.width, foe, side ? 'phải' : 'trái', move, 'dài', s.total, 'ms, thật', took, 'ms, máu', s.hp);
          assert.equal(s.left, 0, 'sót lớp'); assert.equal(s.cam, '', 'camera chưa trả'); assert.equal(s.foe, '', 'đối thủ chưa trả'); assert.equal(s.me, ''); assert.equal(s.shade, 0);
          assert.equal(parseInt(s.hp, 10), res.hp[t], 'máu sai');
          if (kind !== 'fin') assert.ok(Math.abs(s.rect[0] - base[0]) < 3 && Math.abs(s.rect[2] - base[2]) < 3, 'đối thủ lệch chỗ');
          if (kind === 'fin') { await p.evaluate(() => { hideKO(); reset(); }); await p.waitForTimeout(400); }
        }
      }
      // thoát giữa chừng: reset() lúc đang trong nhà hát thì mọi thứ phải sạch
      if (!SHOTS) {
        const clean = await p.evaluate(async () => {
          reset();
          const v = CHS.findIndex(c => c.n === 'Cinder Magma'); setChar(0, v); setChar(1, 1); chs = [v, 1];
          await new Promise(r => setTimeout(r, 800));
          const run = cmPlay(0, 1, { atk: 0, fatal: true, dmg: 20, hp: [100, 0] }, 'fin');
          await new Promise(r => setTimeout(r, 4500));
          const mid = document.querySelectorAll('.cm-sheet').length;
          reset(); await run; await new Promise(r => setTimeout(r, 200));
          const e = document.querySelector('#c1');
          return [mid, document.querySelectorAll('.cm-sheet').length, document.querySelector('#cam').style.transform, e.style.translate + e.style.scale + e.style.clipPath + e.style.opacity, document.querySelector('#c0 .in').style.opacity].join('|');
        });
        console.log('thoát giữa chừng', clean);
        assert.equal(clean, '2|0|||');
      }
      assert.deepEqual(errors, []);
      assert.deepEqual(failed, []);
      await p.close();
    }
    console.log('ĐẠT');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
