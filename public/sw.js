// Bộ giữ ảnh đã TẮT (21/12/2026): ảnh lại do Render gửi như trước vì cách cũ mượt hơn.
// File này còn lại chỉ để máy nào đã cài bản cũ tự xoá bộ nhớ ảnh và tự gỡ ra.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('sprites-')).map(k => caches.delete(k))))
    .then(() => self.registration.unregister())));
