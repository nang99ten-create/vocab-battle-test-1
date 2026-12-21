/* Mặc Dạ — nữ pháp sư bóng đêm bịt mắt, nhìn bằng mắt con mèo đen trên vai; thú bóng đêm chui ra từ bóng của cô
 * (gói phap_su_bong_dem.zip, dựng bằng tools/build_pack.py macda, chạy bằng public/pack-player.js).
 * Cô gần như đứng yên, thú làm thay: quạ, sói, rắn, báo, rồng đều bay hoặc trườn thật từ chỗ cô tới đối thủ
 * (kéo giãn theo khoảng cách thật), thú ôm người co giãn theo chiều cao thật của đối thủ.
 * Chưa có âm thanh riêng (đợi file), cú trúng dùng tiếng chung của game.
 */
const MD_PACK = pkRegister({
  key: 'macda', flag: 'md', name: 'Mặc Dạ', data: MD_DATA, root: '/sprites/macda/',
  tall: 372, c1: '#e6d6ff', c2: '#5b2a9e', color: '#b48cff',
  names: { dt1: 'Quạ Báo Tử!', dt2: 'Bóng Sói!', lk: 'CUỘC SĂN ĐÊM!', kl: 'LONG NHÃN' },
  // chậm rãi để kịp nhìn thú bay tới; kết liễu đã có sẵn các nhịp lặng trong gói
  pace: { dt1: 1.3, dt2: 1.3, lk: 1.12, kl: 1 },
  holds: {
    dt1: { 7: 90 },
    dt2: { 7: 110 },
    lk: { 8: 90, 18: 90, 24: 80, 28: 80, 32: 80, 42: 90, 50: 160 },
    kl: { 51: 100, 53: 80, 54: 100, 58: 160, 64: 120 }
  },
  // dáng đối thủ: 1 đứng, 2 bị trói chân, 3 bị nhấc bổng, 4 nằm ngang trong vòng cuộn, 5 gục
  pose: { 1: { r: 0 }, 2: { r: 0 }, 3: { r: 6 }, 4: { r: -90 }, 5: { r: -14, sy: .8 } },
  // hiệu ứng to hơn bản gốc cho có không khí điện ảnh: 0 bay giữa sân, 2 quanh cô, 3 ôm đối thủ (ít thôi để vẫn khớp người)
  grow: { 0: 1.15, 2: 1.12, 3: 1.06 },
  actorFront: true, phoneSkip: /long_qua/,
  rumble: { kl: [[39, 900, 5]] },
  lines: { kl: [[60, '“Ngủ đi.”']] },
  // kết liễu: sương đen tràn, cả sàn chìm trong tối; đối thủ chỉ còn là bóng mờ lúc đầu, sáng lại khi rồng tan
  dim: { kl: [1, 6, 66, 71, .74] }, dimFoe: f => f < 21 ? .75 : .3
});

async function mdPlay(a, t, result, kind) { return pkPlay(MD_PACK, a, t, result, kind); }
