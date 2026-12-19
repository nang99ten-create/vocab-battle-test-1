/* =====================================================================
 *  MID – khung hình trung gian (sinh bằng RIFE, xem tools/README-ANIM.md)
 *  Dữ liệu: window.MIDDATA = { "<ảnh A>><ảnh B>": [ {s,w,h,ax,gy,...}, ... ] }  (đường dẫn bỏ ?v=)
 *  Mỗi khung giữa có cùng đơn vị (w,h,ax,gy) với khung gốc nên bộ phát nào cũng dùng được:
 *     const m = MID.find(khungA, khungB);   // mảng khung giữa hoặc null
 *  Chỉ trả về khi ảnh đã tải + giải mã xong -> không bao giờ gây khựng; chưa sẵn sàng thì bỏ qua.
 *  Gõ  ?midlog=1  trên URL (hoặc đặt window.__MIDLOG={}) để ghi lại mọi cặp khung game chuyển qua.
 * ===================================================================== */
(function () {
  'use strict';
  const uof = f => f && (f.s || f.src);
  const key = u => String(u || '').split('?')[0];
  const DATA = () => window.MIDDATA || {};
  // AFR (chèn khung giữa RIFE) đang TẮT: khung giữa làm chuyển động lờ đờ như quay chậm.
  // Ảnh và dữ liệu khung giữa đã xoá khỏi repo (còn trong lịch sử git); bật lại cần sinh lại bằng tools/ rồi đặt AFR = true.
  const AFR = false;
  const STEP = 28;                     // ms cho mỗi khung giữa
  const loaded = new Map();            // url -> {im, ok}
  function load(u) {
    let o = loaded.get(u); if (o) return o;
    const im = new Image(); im.src = u; o = { im, ok: false };
    (im.decode ? im.decode() : Promise.resolve()).then(() => { o.ok = !!im.naturalWidth; }, () => {});
    loaded.set(u, o); return o;
  }
  const ready = list => list.every(f => load(f.s).ok);
  function prefetch(folder) {          // tải trước (nền) mọi khung giữa của một thư mục nhân vật
    if (!AFR) return;
    const d = DATA(); const pre = '/sprites/' + folder + '/';
    for (const k in d) if (k.startsWith(pre) || k.indexOf('>' + pre) > 0) d[k].forEach(f => load(f.s));
  }
  const MINGAP = 80;                    // khung trước giữ < 80ms: chuỗi vốn đã nhanh, không chèn thêm
  function find(a, b, gap) {
    if (!AFR) return null;
    if (!uof(a) || !uof(b)) return null;
    if (gap !== undefined && gap < MINGAP) return null;
    const ka = key(uof(a)), kb = key(uof(b)); if (ka === kb) return null;
    const d = DATA(); let l = d[ka + '>' + kb], rev = false;
    if (!l) { l = d[kb + '>' + ka]; rev = !!l; }
    if (!l) return null;
    if (!ready(l)) return null;
    if (window.__MIDHIT) window.__MIDHIT.n++;
    return rev ? l.slice().reverse() : l;
  }
  function log(a, b) {
    const L = window.__MIDLOG; if (!L || !uof(a) || !uof(b)) return;
    const ka = key(uof(a)), kb = key(uof(b)); if (ka === kb || ka[0] !== '/' || kb[0] !== '/') return;
    const pick = f => { const o = { s: key(uof(f)), w: f.w, h: f.h, ax: f.ax }; if (f.k !== undefined) o.k = f.k; if (f.gy !== undefined) o.gy = f.gy; if (f.u !== undefined) o.u = f.u; return o; };
    L[ka + '>' + kb] = { a: pick(a), b: pick(b) };
  }
  // Bọc actor.show(name,ms,...) (Lux / Yeti / Selina): khi đổi tư thế mà có khung giữa thì chiếu chúng trước.
  //   descOf(name) -> {s|src,w,h,ax,gy,k} | null ;  reg(tênGiả, desc) đăng ký khung giữa như một "tư thế" mới trong bảng của nhân vật.
  function wrapShow(A, descOf, reg) {
    if (!AFR) return A;
    const orig = A.show; let last = null, lastT = 0, pend = [];
    A.show = function (name, ms, ...rest) {
      pend.forEach(clearTimeout); pend = [];
      const prev = last, t = performance.now(), gap = t - lastT; last = name; lastT = t;
      const fa = prev && descOf(prev), fb = descOf(name);
      if (fa && fb && prev !== name) {
        log(fa, fb);
        const m = !(ms <= 1) && find(fa, fb, gap);
        if (m) {
          const names = m.map((f, j) => { const n = 'mid~' + prev + '>' + name + '~' + j; reg(n, f); return n; });
          let p0;
          names.forEach((n, j) => {
            const run = () => orig.call(A, n, 24).then(i => { if (i) i.dataset.pose = name; return i; });
            if (j) pend.push(setTimeout(run, j * STEP)); else p0 = run();
          });
          pend.push(setTimeout(() => orig.call(A, name, ms, ...rest), m.length * STEP));
          return p0;      // trả về ngay sau khung giữa đầu: tổng thời gian của chiêu không đổi
        }
      }
      return orig.call(A, name, ms, ...rest);
    };
    const end = A.end, kill = A.kill;
    if (end) A.end = function (...a) { pend.forEach(clearTimeout); return end.apply(A, a); };
    if (kill) A.kill = function (...a) { pend.forEach(clearTimeout); return kill.apply(A, a); };
    return A;
  }
  if (/[?&]midlog=1/.test(location.search)) window.__MIDLOG = window.__MIDLOG || {};
  window.MID = { AFR, STEP, MINGAP, key, find, log, prefetch, load, ready, wrapShow, data: DATA };
})();
