/* TIẾNG CHIÊU THU SẴN: mỗi nhân vật có bảng FILES { tên: phiên bản }. Có file thì phát file, chưa có thì phát tiếng tổng hợp thay tạm.
 * File đặt ở sprites/audio/<thư mục>/<tiền tố>-<tên>.mp3. Thêm tên vào FILES là game tự dùng, không phải sửa chiêu. */
function taoTieng(dir, prefix, files, gains) {
  const url = n => '/sprites/audio/' + dir + '/' + prefix + '-' + n + '.mp3?v=' + files[n], thieu = new Set();
  return {
    play(n, thay) { try { if (files[n] && SND.play(url(n), { gain: (gains && gains[n]) || 1 })) return; if (window.__TIENG) window.__TIENG.push(n); thieu.add(n); if (thay) thay(); } catch (_) { /* máy không có âm thanh */ } },
    warm() { Object.keys(files).forEach(n => { try { SND.load(url(n)); } catch (_) { /* bỏ qua */ } }); }
  };
}
/* GIỌNG: L = { pick, fin }. Có tệp trong VO_URL (<tiền tố>_pick, <tiền tố>_fin) thì phát, chưa có thì nhờ giọng đọc tiếng Việt của máy. */
function taoGiong(prefix, name, L, rate, pitch) {
  const say = (w, kenh) => {
    try {
      if (muted) return;
      if (VO_URL[prefix + '_' + w]) { VO.play(kenh || prefix, prefix + '_' + w, { max: 0 }); return; }
      const v = speechSynthesis.getVoices().find(x => /^vi/i.test(x.lang)); if (!v) return;
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(L[w]); u.lang = 'vi-VN'; u.voice = v; u.rate = rate; u.pitch = pitch; u.volume = vol * .85; speechSynthesis.speak(u);
    } catch (_) { /* không có giọng thì thôi */ }
  };
  document.addEventListener('click', e => { const k = e.target.closest('#picks .pk,#tpicks .tk'); if (k && (CHS[+k.dataset.i] || {}).n === name) say('pick', 'pick'); });
  return say;
}
