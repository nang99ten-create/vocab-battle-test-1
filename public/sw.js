// Bộ nhớ ảnh + âm thanh cho game (Service Worker).
// Vì sao cần: ảnh/âm thanh giờ nằm trên GitHub Pages (server.js chuyển /sprites/* sang đó để đỡ tốn
// băng thông Render). Nếu để trình duyệt tự đi theo lệnh chuyển hướng thì GitHub chỉ cho giữ ảnh 10 phút
// và mỗi ảnh phải hỏi lại Render trước, nên lúc ra chiêu ảnh bị tải/giải mã lại -> khựng.
// File này đứng giữa: trang vẫn xin /sprites/... như cũ (cùng địa chỉ game), còn đây lấy ảnh MỘT lần
// (Render tự quyết lấy từ GitHub Pages hay từ chính nó), cất vào bộ nhớ của trình duyệt và trả lại
// ngay ở các lần sau, kèm "giữ 1 năm" như trước khi chuyển. Lỗi gì cũng quay về tải bình thường.
// Muốn tắt hẳn: đổi file này thành  self.addEventListener('install',()=>self.skipWaiting());
//   self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.map(n=>caches.delete(n)))).then(()=>self.registration.unregister())));
const CACHE = 'sprites-v1';
const DAY = 86400000;
const st = { hit: 0, miss: 0, err: 0 };
const dang = new Map(); // ảnh đang tải, để 2 yêu cầu cùng lúc chỉ tải 1 lần

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sprites-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

const laSprite = u => u.origin === self.location.origin && u.pathname.startsWith('/sprites/');

async function taiVe(req, url) {
  // Hỏi Render như trang vẫn làm; Render trả ảnh hoặc chuyển sang GitHub Pages (có CORS nên đọc được)
  const r = await fetch(new Request(url.href, { mode: 'cors', credentials: 'omit', redirect: 'follow' }));
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const body = await r.blob();
  const h = {
    'Content-Type': r.headers.get('Content-Type') || body.type || 'application/octet-stream',
    'Cache-Control': url.search ? 'public, max-age=31536000, immutable' : 'public, max-age=86400',
    'X-Sw-Time': String(Date.now())
  };
  const res = new Response(body, { status: 200, headers: h });
  const c = await caches.open(CACHE);
  await c.put(url.href, res.clone());
  if (url.search) { // bỏ bản cũ của cùng file (mã ?v khác) cho đỡ chật bộ nhớ
    const cu = await c.keys(url.origin + url.pathname, { ignoreSearch: true });
    await Promise.all(cu.filter(k => k.url !== url.href).map(k => c.delete(k)));
  }
  return res;
}

function lay(req, url) {
  let p = dang.get(url.href);
  if (!p) { p = taiVe(req, url).finally(() => dang.delete(url.href)); dang.set(url.href, p); }
  return p.then(r => r.clone());
}

async function xuLy(req, url) {
  try {
    const c = await caches.open(CACHE);
    const co = await c.match(url.href);
    if (co) {
      st.hit++;
      // file không có ?v (ít gặp): dùng bản đang có, quá 1 ngày thì lặng lẽ tải bản mới cho lần sau
      if (!url.search && Date.now() - (+co.headers.get('X-Sw-Time') || 0) > DAY) lay(req, url).catch(() => {});
      return co;
    }
    st.miss++;
    return await lay(req, url);
  } catch (e) {
    st.err++;
    return fetch(req); // có trục trặc thì tải kiểu bình thường như chưa có file này
  }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (!laSprite(url)) return;
  if (url.pathname === '/sprites/__sw') { // trang kiểm tra nhanh: mở /sprites/__sw để xem bộ nhớ có chạy không
    e.respondWith(caches.open(CACHE).then(c => c.keys()).then(k => new Response(
      JSON.stringify({ bo_nho: CACHE, so_file: k.length, lay_tu_bo_nho: st.hit, tai_moi: st.miss, loi: st.err }),
      { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } })));
    return;
  }
  if (req.mode === 'navigate') return;
  e.respondWith(xuLy(req, url));
});
