// Kiểm tra Vexor (Rạp rối mực) trong phòng tập: chạy thật 4 chiêu ở cả hai phía, khổ máy tính và điện thoại, với nhiều đối thủ.
// Kiểm: không lỗi, đủ khung, trừ máu đúng, hết chiêu trả lại cảnh / camera / đối thủ, không sót lớp, thoát giữa chừng vẫn sạch.
//   node server.js &  node tools/tests/vexor-browser-test.cjs
// Biến: SHOTS=<thư mục> chụp ảnh; DESK=1 / PHONE=1 chỉ chạy một khổ; MOVES=dt1,kl; FOES=Yeti,Ariael; SIDES=0,1
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW || 'playwright');
const SHOTS = process.env.SHOTS, env = (k, d) => process.env[k] ? process.env[k].split(',') : d;
// [tên ảnh, mốc]: mốc = [khung Vexor, ms thêm] hoặc [tên đoạn, ms thêm] theo vxPlay.marks
const PLAN = {
  dt1: [['phong_kim', 4, 60], ['siet_chan', 7, 120], ['no_muc', 9, 60]],
  dt2: [['roi_chay', 4, 70], ['om_chan', 6, 60], ['dap', 7, 140], ['nga', 10, 40], ['ve', 12, 60]],
  lk: [['tinh_day', 8, 120], ['bung', 12, 150], ['van_xoay', 16, 60], ['van', 17, 100], ['doc_nguoc', 22, 90], ['ghim', 34, 110], ['lo_lung', 39, 300], ['roi', 41, 120], ['dam_got', 44, 180], ['ket', 46, 60]],
  kl: [['len_cot', 2, 60], ['man_khep', 'close', 300], ['mo_man', 'open', 420], ['can_a', 'face1', 500], ['den', 'bow', 560], ['tay_ha', 'hands', 260], ['buoc_day', 'lift', 60], ['cang_day', 'taut', 120],
    ['nhay_1', 23, 40], ['nhay_sau', 26, 40], ['nhay_lat', 28, 40], ['hat', 'toss', 200], ['ban_sao', 'mirror', 250], ['dam', 'p0', 60], ['da', 'p1', 60], ['huc', 'p2', 80], ['cat_1', 'cut', 520], ['cat_2', 'cut', 1050], ['mot_soi', 'hush', 350],
    ['can_b', 'face2', 560], ['chim', 'sink', 520], ['ha_man', 'fall', 420], ['om_bup_be', 'doll', 160], ['can_c', 'face3', 560], ['bup_be_lon', 'split', -60], ['vo_muc', 'split', 130], ['lo_that', 'burst', 190], ['guc', 'slump', 330], ['tan', 'leave', 330]]
};
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args: ['--no-sandbox'] });
  try {
    for (const viewport of [{ width: 1366, height: 810 }, { width: 390, height: 844 }].filter(v => v.width > 1000 ? !process.env.PHONE : !process.env.DESK)) {
      const p = await b.newPage({ viewport });
      const errors = [], failed = [];
      p.on('pageerror', e => { if (!/AbortError/.test(String(e))) errors.push(String(e)); });   // reset() của game hủy hoạt ảnh chữ bay nên luôn có AbortError vô hại
      p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
      p.on('response', r => { if (r.status() >= 400 && /vexor/.test(r.url())) failed.push(r.url() + ' ' + r.status()); });
      await p.goto(process.env.URL || 'http://127.0.0.1:3000');
      await p.click('#dh [data-m=tdau]'); await p.click('#tbtn');
      await p.locator('#tpicks .tk').filter({ hasText: 'Vexor' }).click();
      await p.waitForTimeout(2500);
      for (const foe of env('FOES', ['nom', 'Richter', 'Ariael'])) for (const side of env('SIDES', ['0', '1']).map(Number)) {
        const ok = await p.evaluate(([foe, side]) => {
          reset();
          const v = CHS.findIndex(c => c.n === 'Vexor'), o = foe === 'nom' ? -1 : CHS.findIndex(c => c.n === foe);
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
          const base = await p.evaluate(([move, side, t]) => { vxAlt[side] = move === 'dt2' ? 1 : 0; window.vxPauseAt = null; vxPlay.tt = -1; vxPlay.marks = null; setHp(t, 80, 100); const r = document.querySelector('#c' + t + ' img').getBoundingClientRect(); return [r.x, r.y, r.width]; }, [move, side, t]);
          const start = Date.now();
          const done = p.evaluate(([side, t, res, kind]) => vxPlay(side, t, res, kind), [side, t, res, kind]);
          if (SHOTS) {
            await p.waitForFunction(() => vxPlay.marks, null, { timeout: 60000 });
            for (const [name, mark, plus] of PLAN[move]) {
              const at = await p.evaluate(([mark, plus]) => {
                const m = vxPlay.marks;
                if (/^p\d$/.test(mark)) return m.blows[+mark[1]] + plus;
                return (typeof mark === 'number' ? m.frames[mark] : m.real(mark)) + plus;
              }, [mark, plus]);
              await p.evaluate(at => { window.vxPauseAt = at; }, at);
              await p.waitForFunction(at => vxPlay.tt >= at - 1, at, { timeout: 60000 });
              await p.waitForTimeout(120);
              await p.locator('#stage').screenshot({ path: `${SHOTS}/${viewport.width}_${foe}_${side ? 'phai' : 'trai'}_${move}_${name}.jpg`, type: 'jpeg', quality: 80 });
            }
            await p.evaluate(() => { window.vxPauseAt = null; });
          }
          await done;
          const took = Date.now() - start;
          await p.waitForTimeout(kind === 'fin' ? 1500 : 700);
          const s = await p.evaluate(([t, side]) => ({
            total: Math.round(vxPlay.marks.total), hp: document.querySelector('#t' + t).textContent,
            left: document.querySelectorAll('.vx-sheet').length, cam: document.querySelector('#cam').style.transform,
            foe: ['translate', 'rotate', 'scale', 'opacity', 'clipPath'].map(k => document.querySelector('#c' + t).style[k]).join(''),
            me: document.querySelector('#c' + side + ' .in').style.opacity, shade: document.querySelectorAll('.vx-noshade').length,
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
          const v = CHS.findIndex(c => c.n === 'Vexor'); setChar(0, v); setChar(1, 1); chs = [v, 1];
          await new Promise(r => setTimeout(r, 800));
          const run = vxPlay(0, 1, { atk: 0, fatal: true, dmg: 20, hp: [100, 0] }, 'fin');
          await new Promise(r => setTimeout(r, 4500));
          const mid = document.querySelectorAll('.vx-sheet').length;
          reset(); await run; await new Promise(r => setTimeout(r, 200));
          const e = document.querySelector('#c1');
          return [mid, document.querySelectorAll('.vx-sheet').length, document.querySelector('#cam').style.transform, e.style.translate + e.style.scale + e.style.clipPath + e.style.opacity, document.querySelector('#c0 .in').style.opacity].join('|');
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
