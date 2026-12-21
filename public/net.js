/* Kết nối máy chủ khi game chạy trên Cloudflare (không có socket.io).
 * Giả lập đúng phần socket.io mà game dùng: io(), S.on, S.emit (có hàm gọi lại khi máy chủ trả lời),
 * S.id, S.connected, S.disconnect(), S.connect(), sự kiện 'connect' và 'disconnect',
 * tự nối lại khi rớt mạng, giữ các lệnh gửi lúc đang mất kết nối rồi gửi bù.
 * Trên máy và Render, socket.io thật đã có sẵn thì file này không làm gì.
 */
(function () {
  if (window.io) return;
  window.io = function () {
    const h = {}, q = [], acks = {};
    let ws = null, up = false, idle = false, n = 0, tries = 0, timer = null;
    const S = { id: null, connected: false };
    const fire = (e, ...a) => (h[e] || []).slice().forEach(f => { try { f(...a); } catch (err) { console.error(err); } });
    const url = () => (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
    function open() {
      if (ws) return;
      idle = false; clearTimeout(timer);
      const w = ws = new WebSocket(url());
      w.onmessage = ev => {
        let m;
        try { m = JSON.parse(ev.data); } catch (_) { return; }
        if (m.a != null) { const f = acks[m.a]; delete acks[m.a]; if (f) f(m.d); return; }
        if (m.e === '__pong') return;
        if (m.e === '__id') {
          S.id = m.d; S.connected = up = true; tries = 0;
          q.splice(0).forEach(x => w.send(x));
          fire('connect');
          return;
        }
        fire(m.e, m.d);
      };
      w.onclose = ev => {
        if (ws !== w) return;
        const was = up;
        ws = null; S.connected = up = false;
        if (was) fire('disconnect');
        if (ev.code === 4000) { idle = true; return; }   // máy chủ đóng vì ngồi không quá lâu: nối lại khi người chơi quay lại
        timer = setTimeout(open, Math.min(5000, 400 * 2 ** tries++));
      };
    }
    S.on = (e, f) => { (h[e] = h[e] || []).push(f); return S; };
    S.off = (e, f) => { h[e] = f ? (h[e] || []).filter(x => x !== f) : []; return S; };
    S.emit = (e, d, cb) => {
      const m = { e };
      if (d !== undefined) m.d = d;
      if (typeof cb === 'function') { m.a = ++n; acks[n] = cb; }
      const msg = JSON.stringify(m);
      if (up && ws && ws.readyState === 1) ws.send(msg); else { q.push(msg); open(); }
      return S;
    };
    S.disconnect = () => {
      clearTimeout(timer);
      const w = ws, was = up;
      ws = null; S.connected = up = false;
      if (w) { w.onclose = null; try { w.close(1000); } catch (_) { /* bỏ qua */ } }
      if (was) fire('disconnect');
      return S;
    };
    S.connect = () => { open(); return S; };
    setInterval(() => { if (up && ws && ws.readyState === 1) ws.send('{"e":"__ping"}'); }, 30000);
    const back = () => { if (idle && document.visibilityState === 'visible') open(); };
    document.addEventListener('visibilitychange', back);
    addEventListener('pointerdown', back, true);
    addEventListener('online', () => { if (!ws) open(); });
    open();
    return S;
  };
})();
