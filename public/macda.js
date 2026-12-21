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
  pace: { dt1: 1.3, dt2: 1.3, lk: 1.05, kl: 1 },
  holds: {
    dt1: { 7: 90 },
    dt2: { 7: 110 },
    // liên kích: dừng sau mỗi con thú để người chơi kịp thấy từng bước (đánh dấu, rắn, ba sói, bầy quạ, báo)
    lk: { 8: 320, 18: 240, 24: 120, 28: 120, 32: 200, 42: 320, 50: 380 },
    kl: { 51: 100, 53: 80, 54: 100, 58: 160, 64: 120 }
  },
  // dáng đối thủ: 1 đứng, 2 bị trói chân, 3 bị nhấc bổng, 4 nằm ngang trong vòng cuộn, 5 gục
  pose: { 1: { r: 0 }, 2: { r: 0 }, 3: { r: 6 }, 4: { r: -90 }, 5: { r: -14, sy: .8 } },
  // hiệu ứng to hơn gói gốc 1,4–2,8 lần; thú ôm người phóng quanh thân đối thủ để vẫn ôm đúng chỗ
  growOf: (n, cls) => MD_GROW.find(([re]) => re.test(n))?.slice(1) || (cls === 3 ? [1.6, 'b'] : [2, 'c']),
  actorFront: true, phoneSkip: /long_qua/,
  rumble: { kl: [[39, 900, 5]] },
  lines: { kl: [[60, '“Ngủ đi.”']] },
  // kết liễu: sương đen tràn, cả sàn chìm trong tối; đối thủ chỉ còn là bóng mờ lúc đầu, sáng lại khi rồng tan
  dim: { lk: [1, 5, 52, 55, .42], kl: [1, 6, 66, 71, .74] }, dimFoe: (f, move) => move === 'lk' ? 0 : f < 21 ? .75 : .3,
  liftTop: .16,
  alphaOf: n => /rong_siet_truoc/.test(n) ? .62 : 1,   // vòng cuộn phía trước hơi trong để vẫn thấy người bị siết bên trong   // bị nhấc bổng vẫn nằm gọn trong khung hình
});

const MD_GROW = [
  [/hieu_ung_(bong|rut)_/, 2, 'y'],                                  // bóng trườn trên sàn: dày thêm, vẫn nối chân cô tới chân đối thủ
  [/ba_qua|long_qua|ran_truon|soi_\d_lao/, 2.2, 'c'],               // thú bay, trườn tới
  [/xuyen|no_bong/, 2.8, 'b'],
  [/mat_meo/, 2.6, 'c'],                               // nổ khói, mắt mèo lóe
  [/soi_\d_tan|bien_bao|bao_vo/, 2.3, 'b'],
  [/qua_tung/, 1.9, 'b'],
  [/soi_can|soi_\d_can/, 1.7, 'b'],
  [/qua_vay|qua_nhac/, 1.5, 'b'],                 // cắn, quắp: phóng quanh thân để vẫn ôm người
  [/ran_quan|ran_siet|ran_tan/, 1.3, 'f'],                           // rắn cuộn chân: phóng quanh chân
  [/meo_nhay|thu_meo|khan/, 1.5, 'c'],
  [/mat_dem/, 2.5, 'c'],
  [/bong_chan/, 2.2, 'f'],
  [/rong_(lan|duoi|tan)_/, 1.7, 'c'],
  [/rong_(ngoam|lac)_/, 1.5, 'b'],
  [/rong_siet_/, 1.25, 'b'],                                         // cuộn siết: vẫn thấy người bên trong
  [/van_thu|tieu_tan/, 1.2, 'c'],
  [/rong_(long_nhan|hien|gam)_/, 1.45, 'c']
];

async function mdPlay(a, t, result, kind) { return pkPlay(MD_PACK, a, t, result, kind); }
