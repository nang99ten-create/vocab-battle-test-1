/* Máy chủ game trên Cloudflare (gói miễn phí).
 * - Ảnh, âm thanh, trang game: Cloudflare tự phát từ thư mục dist/ (tools/build_cf.js tạo ra), không chạy code này.
 * - /ws: kết nối WebSocket của người chơi -> một Durable Object "Game" giữ tất cả phòng đấu,
 *   chạy đúng luật trong game.js (dùng chung với server.js của Render).
 * Trình duyệt nói chuyện qua public/net.js (giả lập socket.io: S.on, S.emit, gọi lại khi máy chủ trả lời).
 */
import { makeGame } from '../game.js';
import { makeDau } from '../dau-phong.js';
import { makeTaiKhoan } from '../tai-khoan.js';
import { hoiAI } from './hoi-ai.js';
import VOCAB, { HOC } from './vocab-data.js';

const MAX_CHARS = 40;
const IDLE_MS = 30 * 60 * 1000;   // không gửi gì 30 phút và không ở giữa trận: đóng kết nối để Durable Object được nghỉ (đỡ tốn hạn mức miễn phí)

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/ws') return env.GAME.get(env.GAME.idFromName('main')).fetch(req);
    if (u.pathname === '/hoi-ai') return hoiAI(req, env);
    return env.ASSETS.fetch(req);
  }
};

// Tài khoản lưu trong SQLite của Durable Object: còn nguyên khi máy chủ nghỉ hoặc cập nhật bản mới
function khoSql(sql) {
  sql.exec('CREATE TABLE IF NOT EXISTS tk (u TEXT PRIMARY KEY, r TEXT NOT NULL)');
  sql.exec('CREATE TABLE IF NOT EXISTS phien (h TEXT PRIMARY KEY, u TEXT NOT NULL, han INTEGER NOT NULL)');
  sql.exec('CREATE TABLE IF NOT EXISTS hoc (u TEXT NOT NULL, k TEXT NOT NULL, r TEXT NOT NULL, PRIMARY KEY (u, k))');   // tiến độ tự học
  const mot = (q, ...a) => sql.exec(q, ...a).toArray()[0] || null;
  return {
    lay: u => { const x = mot('SELECT r FROM tk WHERE u = ?', u); return x && JSON.parse(x.r); },
    luu: (u, r) => { sql.exec('INSERT OR REPLACE INTO tk (u, r) VALUES (?, ?)', u, JSON.stringify(r)); },
    phien: h => mot('SELECT u, han FROM phien WHERE h = ?', h),
    themPhien: (h, u, han) => { sql.exec('DELETE FROM phien WHERE han < ?', Date.now()); sql.exec('INSERT OR REPLACE INTO phien (h, u, han) VALUES (?, ?, ?)', h, u, han); },
    xoaPhien: h => { sql.exec('DELETE FROM phien WHERE h = ?', h); },
    xoaPhienCua: u => { sql.exec('DELETE FROM phien WHERE u = ?', u); },
    hoc: (u, k) => { const x = mot('SELECT r FROM hoc WHERE u = ? AND k = ?', u, k); return x && JSON.parse(x.r); },
    luuHoc: (u, k, x) => { sql.exec('INSERT OR REPLACE INTO hoc (u, k, r) VALUES (?, ?, ?)', u, k, JSON.stringify(x)); },
    xoa: u => { sql.exec('DELETE FROM tk WHERE u = ?', u); sql.exec('DELETE FROM hoc WHERE u = ?', u); sql.exec('DELETE FROM phien WHERE u = ?', u); }
  };
}

export class Game {
  constructor(state, env) {
    this.socks = new Map();   // id -> người chơi
    const self = this;
    const send = (s, msg) => { try { s.ws.send(msg); } catch (_) { /* đã đóng */ } };
    const pack = (e, d) => JSON.stringify(d === undefined ? { e } : { e, d });
    const toTarget = (t, except) => ({
      emit(e, d) {
        const msg = pack(e, d);
        const one = self.socks.get(t);
        if (one) { if (one !== except) send(one, msg); return; }
        for (const s of self.socks.values()) if (s !== except && s.rooms.has(t)) send(s, msg);
      }
    });
    this.io = { to: t => toTarget(t) };
    this.pack = pack; this.send = send; this.toTarget = toTarget;
    this.game = makeGame(this.io, () => VOCAB, MAX_CHARS, HOC);
    this.dau = makeDau(this.io);
    this.tk = makeTaiKhoan(khoSql(state.storage.sql));
    this.timer = null;
  }

  async fetch(req) {
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Cần WebSocket', { status: 426 });
    const pair = new WebSocketPair(), client = pair[0], ws = pair[1];
    ws.accept();
    this.add(ws, req.headers.get('CF-Connecting-IP') || '');
    return new Response(null, { status: 101, webSocket: client });
  }

  add(ws, ip) {
    const id = 'p' + crypto.randomUUID().replace(/-/g, '').slice(0, 15);
    const h = Object.create(null);
    const s = {
      id, ws, ip, rooms: new Set(), last: Date.now(),
      on: (e, f) => { (h[e] = h[e] || []).push(f); },
      emit: (e, d) => this.send(s, this.pack(e, d)),
      join: r => s.rooms.add(r),
      to: r => this.toTarget(r, s)
    };
    s.rooms.add(id);
    this.socks.set(id, s);
    this.game.onConnection(s); this.dau.onConnection(s); this.tk.onConnection(s);
    this.send(s, JSON.stringify({ e: '__id', d: id }));
    ws.addEventListener('message', ev => {
      let m;
      try { m = JSON.parse(ev.data); } catch (_) { return; }
      if (!m || typeof m.e !== 'string') return;
      if (m.e === '__ping') return this.send(s, '{"e":"__pong"}');   // giữ đường truyền, không tính là đang chơi
      s.last = Date.now();
      const f = h[m.e];
      if (!f || m.e === 'disconnect') return;
      const ack = m.a != null ? d => this.send(s, JSON.stringify({ a: m.a, d })) : undefined;
      for (const x of f) try { x(m.d === undefined ? {} : m.d, ack); } catch (err) { console.log('lỗi', m.e, err && err.stack); }
    });
    const gone = () => {
      if (!this.socks.has(id)) return;
      this.socks.delete(id);
      for (const f of h.disconnect || []) try { f(); } catch (err) { console.log('lỗi disconnect', err && err.stack); }
    };
    s.gone = gone;
    ws.addEventListener('close', gone);
    ws.addEventListener('error', gone);
    if (!this.timer) this.timer = setInterval(() => this.sweep(), 60000);
  }

  // đóng kết nối ngồi không quá lâu (ngoài trận), để phòng trống thì Durable Object ngừng chạy
  sweep() {
    const now = Date.now(), R = this.game.rooms;
    for (const s of [...this.socks.values()]) {
      const r = R[s.rc];
      if (r && r.state === 'play') continue;
      if (now - s.last > IDLE_MS) { try { s.ws.close(4000, 'idle'); } catch (_) { /* bỏ qua */ } s.gone(); }
    }
    if (!this.socks.size) { clearInterval(this.timer); this.timer = null; }
  }
}
