/* Máy chủ game trên Cloudflare (gói miễn phí).
 * - Ảnh, âm thanh, trang game: Cloudflare tự phát từ thư mục dist/ (tools/build_cf.js tạo ra), không chạy code này.
 * - /ws: kết nối WebSocket của người chơi -> một Durable Object "Game" giữ tất cả phòng đấu,
 *   chạy đúng luật trong game.js (dùng chung với server.js của Render).
 * Trình duyệt nói chuyện qua public/net.js (giả lập socket.io: S.on, S.emit, gọi lại khi máy chủ trả lời).
 */
import { makeGame } from '../game.js';
import { makeDau } from '../dau-phong.js';
import { makeChung } from '../choi-chung.js';
import { makeTaiKhoan } from '../tai-khoan.js';
import { makeVideo } from '../hoc-video.js';
import { duong } from '../dang-nhap.js';
import { hoiAI } from './hoi-ai.js';
import VOCAB, { HOC } from './vocab-data.js';

const MAX_CHARS = 40;
const IDLE_MS = 30 * 60 * 1000;   // không gửi gì 30 phút và không ở giữa trận: đóng kết nối để Durable Object được nghỉ (đỡ tốn hạn mức miễn phí)

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.pathname === '/ws') return env.GAME.get(env.GAME.idFromName('main')).fetch(req);
    if (u.pathname === '/hoi-ai') return hoiAI(req, env);
    if (u.pathname.startsWith('/dn/')) return duong(req, env, async (h, id, ten) => { await env.GAME.get(env.GAME.idFromName('main')).fetch('https://trong/fb', { method: 'POST', body: JSON.stringify({ h, id, ten }) }); });
    return env.ASSETS.fetch(req);
  }
};

// Tài khoản lưu trong SQLite của Durable Object: còn nguyên khi máy chủ nghỉ hoặc cập nhật bản mới
function khoSql(sql) {
  sql.exec('CREATE TABLE IF NOT EXISTS tk (u TEXT PRIMARY KEY, r TEXT NOT NULL)');
  sql.exec('CREATE TABLE IF NOT EXISTS phien (h TEXT PRIMARY KEY, u TEXT NOT NULL, han INTEGER NOT NULL)');
  sql.exec('CREATE TABLE IF NOT EXISTS hoc (u TEXT NOT NULL, k TEXT NOT NULL, r TEXT NOT NULL, PRIMARY KEY (u, k))');   // tiến độ tự học
  sql.exec('CREATE TABLE IF NOT EXISTS xh (u TEXT NOT NULL, k TEXT NOT NULL, w TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (u, k))');   // xếp hạng tuần: số từ mới mỗi cấp độ
  sql.exec('CREATE TABLE IF NOT EXISTS nhom (u TEXT PRIMARY KEY, ma TEXT NOT NULL)');
  sql.exec('CREATE TABLE IF NOT EXISTS phong (ma TEXT PRIMARY KEY, r TEXT NOT NULL, t INTEGER NOT NULL)');   // bản sao phòng đấu đang chơi, để cập nhật máy chủ không làm mất trận
  sql.exec('CREATE TABLE IF NOT EXISTS lk (k TEXT PRIMARY KEY, u TEXT NOT NULL)');                       // Google, Facebook nối với tài khoản nào
  sql.exec('CREATE TABLE IF NOT EXISTS video (id TEXT NOT NULL, l TEXT NOT NULL, ten TEXT, kenh TEXT, phut INTEGER, t INTEGER, r TEXT NOT NULL, PRIMARY KEY (id, l))');   // phụ đề song ngữ, xem hoc-video.js
  sql.exec('CREATE TABLE IF NOT EXISTS vluot (u TEXT NOT NULL, d TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (u, d))');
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
    xhGhi: (u, k, w, n) => { sql.exec('INSERT OR REPLACE INTO xh (u, k, w, n) VALUES (?, ?, ?, ?)', u, k, w, n); },
    xhNguoi: (w, u) => (mot('SELECT SUM(n) AS n FROM xh WHERE u = ? AND w = ?', u, w) || {}).n || 0,
    xhTuan: (w, n) => sql.exec('SELECT u, SUM(n) AS n FROM xh WHERE w = ? GROUP BY u HAVING SUM(n) > 0 ORDER BY n DESC LIMIT ?', w, n).toArray(),
    nhomCua: u => (mot('SELECT ma FROM nhom WHERE u = ?', u) || {}).ma || '',
    nhomDs: ma => sql.exec('SELECT u FROM nhom WHERE ma = ? LIMIT 40', ma).toArray().map(x => x.u),
    nhomVao: (ma, u) => { sql.exec('INSERT OR REPLACE INTO nhom (u, ma) VALUES (?, ?)', u, ma); },
    nhomRoi: u => { sql.exec('DELETE FROM nhom WHERE u = ?', u); },
    lkLay: k => (mot('SELECT u FROM lk WHERE k = ?', k) || {}).u || '',
    lkGhi: (k, u) => { sql.exec('INSERT OR REPLACE INTO lk (k, u) VALUES (?, ?)', k, u); },
    lkCua: u => sql.exec('SELECT k FROM lk WHERE u = ?', u).toArray().map(x => x.k[0]),
    vdDoc: (id, l) => { const x = mot('SELECT r FROM video WHERE id = ? AND l = ?', id, l); return x && JSON.parse(x.r); },
    vdGhi: (id, l, r) => { sql.exec('INSERT OR REPLACE INTO video (id, l, ten, kenh, phut, t, r) VALUES (?, ?, ?, ?, ?, ?, ?)', id, l, r.ten, r.kenh, Math.max(1, Math.round((r.c.length ? r.c[r.c.length - 1][1] : 0) / 60)), r.t, JSON.stringify(r)); },
    vdDs: (l, rieng, n) => sql.exec('SELECT id, ten, kenh, phut FROM video WHERE l = ? OR l = ? ORDER BY t DESC LIMIT ?', l, rieng || l, n).toArray(),
    vdLuot: (u, d) => (mot('SELECT n FROM vluot WHERE u = ? AND d = ?', u, d) || {}).n || 0,
    vdCong: (u, d) => { sql.exec('DELETE FROM vluot WHERE d < ?', d); sql.exec('INSERT INTO vluot (u, d, n) VALUES (?, ?, 1) ON CONFLICT (u, d) DO UPDATE SET n = n + 1', u, d); },
    vdNgay: d => (mot('SELECT SUM(n) AS n FROM vluot WHERE d = ?', d) || {}).n || 0,
    phong: {
      ghi: (ma, r) => { sql.exec('INSERT OR REPLACE INTO phong (ma, r, t) VALUES (?, ?, ?)', ma, r, Date.now()); },
      doc: ma => { const x = mot('SELECT r, t FROM phong WHERE ma = ?', ma); return x && Date.now() - x.t < 120000 ? x.r : null; },   // quá 2 phút thì coi như trận đã bỏ
      xoa: ma => { sql.exec('DELETE FROM phong WHERE ma = ? OR t < ?', ma, Date.now() - 864e5); }
    },
    xoa: u => { sql.exec('DELETE FROM lk WHERE u = ?', u); sql.exec('DELETE FROM video WHERE l IN (?, ?, ?)', 'ja~' + u, 'zh~' + u, 'en~' + u); sql.exec('DELETE FROM xh WHERE u = ?', u); sql.exec('DELETE FROM nhom WHERE u = ?', u); sql.exec('DELETE FROM tk WHERE u = ?', u); sql.exec('DELETE FROM hoc WHERE u = ?', u); sql.exec('DELETE FROM phien WHERE u = ?', u); }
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
    const kho = khoSql(state.storage.sql);
    // kho câu cho trận đấu lấy từ file tĩnh khi cần, không gói vào máy chủ cho nhẹ (gói miễn phí giới hạn 3 MB)
    const taiCau = async k => { const r = await env.ASSETS.fetch('https://trong/hoc/' + k + '.json'); if (!r.ok) throw new Error('hoc ' + r.status); return r.json(); };
    this.game = makeGame(this.io, () => VOCAB, MAX_CHARS, HOC, kho.phong, taiCau);
    this.dau = makeDau(this.io);
    this.chung = makeChung(this.io);
    this.tk = makeTaiKhoan(kho, env);
    this.vd = makeVideo(kho, env);
    this.timer = null;
  }

  async fetch(req) {
    if (new URL(req.url).pathname === '/fb' && req.method === 'POST') { const d = await req.json(); this.tk.fbXong(d.h, d.id, d.ten); return new Response('ok'); }   // chỉ worker gọi được: từ ngoài vào chỉ có /ws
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
    this.game.onConnection(s); this.dau.onConnection(s); this.tk.onConnection(s); this.vd.onConnection(s); this.chung.onConnection(s);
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
