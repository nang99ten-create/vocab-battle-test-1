/* NÂNG CẤP THÊM của Đêm Săn Quỷ (1/1/2027, người dùng muốn "nhiều các nâng cấp đa dạng lên"): phần lớn đổi cách chơi chứ không chỉ cộng số.
 * NC: bảng nâng cấp, trộn vào BSNc.NC. ban: 1 là chỉ hiện khi chơi chung. lap(K, A): phần đánh, A là đồ nghề của BSNc (lan, gan, satM...).
 * Đòn lan đều qua A.lan nên chừa con đang mang từ. Dời hay đóng băng quái thì qua K.TIEN.keo, K.TIEN.dong để chủ phòng làm. */
window.BSNc2 = (function () {
  'use strict'; const { round, min, max, hypot, sin, cos, random } = Math;
  const NC = {
    dung: { ten: 'Đứng vững', b: 0, m: 4, ta: l => `Đứng yên nửa giây thì mạnh thêm ${l * 15}%`, h: 'M8 2h8v7h-2v6h6v3h-3v4H7v-4H4v-3h6V9H8z' },
    khong: { ten: 'Đạp gió', b: 0, m: 3, ta: l => `Bắn khi đang trên không mạnh thêm ${l * 22}%`, h: 'M12 2l5 6h-3v5h-4V8H7zM3 15c3-2 6-2 9 0s6 2 9 0v3c-3 2-6 2-9 0s-6-2-9 0z' },
    xa9: { ten: 'Thiện xạ', b: 0, m: 4, ta: l => `Trúng con ở xa hơn 12 mét đau thêm ${l * 15}%`, h: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm-1 2h2v4h4v2h-4v4h-2v-4H7v-2h4z' },
    gan9: { ten: 'Liều lĩnh', b: 0, m: 4, ta: l => `Trúng con ở gần dưới 5 mét đau thêm ${l * 18}%`, h: 'M4 20l7-7-4-1 9-10-2 7 5 1-9 10zM2 4h5v2H2zM2 9h3v2H2z' },
    tay: { ten: 'Đổi tay', b: 0, m: 3, ta: l => `Đổi vũ khí xong 3 giây đầu mạnh thêm ${l * 22}%`, h: 'M3 7h11V3l7 6-7 6v-4H3zM21 17H10v4l-7-5 7-5v3h11z' },
    thua: { ten: 'Máu dư', b: 0, m: 3, ta: l => `Máu hồi thừa thành giáp, giữ tới ${l * 25}`, h: 'M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5zm-1.500 5v3h-3v3h3v3h3v-3h3v-3h-3V7z' },
    dau9: { ten: 'Khởi đầu đẹp', b: 1, m: 3, ta: l => `Một phần tư đầu của băng đạn mạnh thêm ${l * 30}%`, h: 'M7 2h4v9H7zM13 8h4v3h-4zM5 13h14v3H5zM5 18h14v3H5z' },
    cuoi: { ten: 'Viên chót', b: 1, m: 3, ta: l => `Viên cuối của băng trúng thì nổ tung, ${l * 90} sát thương quanh đó`, h: 'M10 2h4l1 6H9zM9 9h6v5H9zM3 12l4 2-4 2zM21 12l-4 2 4 2zM8 16l-3 6 5-3 2 3 2-3 5 3-3-6z' },
    nay: { ten: 'Đạn nảy', b: 1, m: 3, ta: l => `Trúng tường thì nảy sang ${l} con gần nhất`, h: 'M2 3h2v18H2zM20 5L5 12l11 4-1 3 6-3-3-5-1 3-7-2 11-5z' },
    vet: { ten: 'Gót lửa', b: 1, m: 3, ta: l => `Lướt để lại vệt lửa cháy ${2 + l} giây, đốt quái giẫm vào`, h: 'M3 20h18v2H3zM8 18c-3-3 0-6 0-9 2 2 3 3 3 5 2-3 2-6 1-10 4 3 6 6 5 10l2-2c1 3 0 5-2 6z' },
    min: { ten: 'Dấu chân mìn', b: 1, m: 3, ta: l => `Chạy thì rải mìn, tối đa ${2 + l * 2} quả, quái tới gần là nổ`, h: 'M12 6a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM11 2h2v3h-2zM3 5l2-1 2 3-2 1zM19 4l2 1-2 3-2-1z' },
    napno: { ten: 'Nạp nổ', b: 1, m: 3, ta: l => `Trả lời đúng lúc nạp đạn thì dội một vòng ${l * 110} sát thương`, h: 'M9 7h6v10H9zM12 1l2 4h-4zM12 23l2-4h-4zM1 12l5-2v4zM23 12l-5-2v4zM4 4l4 2-2 2zM20 4l-4 2 2 2zM4 20l4-2-2-2zM20 20l-4-2 2-2z' },
    gai: { ten: 'Gai phản đòn', b: 1, m: 3, ta: l => `Bị đánh thì gai bật ra, ${l * 90} sát thương cho con ở gần`, h: 'M12 1l2 6 5-4-2 6 6 1-5 3 4 5-6-1v6l-4-5-4 5v-6l-6 1 4-5-5-3 6-1-2-6 5 4z' },
    mo: { ten: 'Thân ảnh', b: 1, m: 3, ta: l => `${l * 9}% không trúng đòn nào`, h: 'M9 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM5 11h8v6h-2v5H7v-5H5zM16 4h2v3h-2zM16 9h3v2h-3zM16 13h2v3h-2zM16 18h3v2h-3z' },
    ne: { ten: 'Né thần', b: 1, m: 2, ta: l => `Lướt né được đòn thì mạnh thêm ${l * 35}% trong 4 giây, trả lại lượt lướt`, h: 'M2 12c4-7 9-7 12-3l3-3 1 8-8-1 3-3c-3-3-6-1-8 4zM14 17h8v2h-8zM10 20h8v2h-8z' },
    gioi: { ten: 'Học trò ngoan', b: 1, m: 3, ta: l => `Cứ bắn đúng ${6 - l} từ thì được tặng một món đồ`, h: 'M12 3l11 5-11 5L1 8zM5 12l7 3 7-3v5c-4 4-10 4-14 0zM21 10h2v8h-2z' },
    kiem: { ten: 'Kiếm khí', b: 1, m: 3, ta: l => `Chém dao phóng ra lưỡi gió bay ${8 + l * 2} mét, ${l * 35}% sức dao`, h: 'M3 21C3 10 10 3 21 3c-7 3-11 7-12 12l4-2c-2 5-6 7-10 8z' },
    nap9: { ten: 'Hít một hơi', b: 1, m: 3, ta: l => `Trả lời đúng lúc nạp đạn thì hồi ${l * 12} máu, một giây không mất máu`, h: 'M12 3c5 0 8 3 8 7 0 3-2 5-4 6v5H8v-5c-2-1-4-3-4-6 0-4 3-7 8-7zm-1 4v2H9v2h2v2h2v-2h2V9h-2V7z' },
    vai: { ten: 'Kề vai', b: 1, m: 3, ban: 1, ta: l => `Đứng cạnh bạn trong 7 mét: mạnh thêm ${l * 14}%, hồi ${l} máu mỗi giây`, h: 'M7 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM17 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM2 20c0-6 2-9 5-9 2 0 4 1 5 3 1-2 3-3 5-3 3 0 5 3 5 9z' },
    yta: { ten: 'Cứu thương', b: 1, m: 1, ban: 1, ta: () => 'Cứu bạn nhanh gấp ba, bạn dậy với gần đầy máu', h: 'M3 6h18v14H3zM8 3h8v3H8zM10.500 9v2.500H8v3h2.500V17h3v-2.500H16v-3h-2.500V9z' },
    duoi: { ten: 'Đạn đuổi', b: 2, m: 2, ta: l => `Bắn trượt thì ${l * 40}% viên đạn tự bẻ sang con ở gần đường bay`, h: 'M2 18c7 0 11-3 12-9h-4l6-7 6 7h-4c-1 8-7 12-16 12z' },
    thap: { ten: 'Tháp đèn', b: 2, m: 3, ta: l => `Bắn đúng từ thì mọc một tháp đèn tự bắn quái ${10 + l * 3} giây, tối đa ${l}`, h: 'M9 2h6l1 5H8zM8 8h8l-1 3h-1v7h3l2 4H5l2-4h3v-7H9z' },
    kinh: { ten: 'Kính vỡ', b: 2, m: 1, ta: () => 'Mọi sát thương +60%, nhưng máu tối đa còn bảy phần', h: 'M4 2h16v20H4zm2 2v7l5-3-2-4zm6 0l2 4 4-2V4zm6 5l-5 3 2 8h3zm-5 11l-2-7-5 2v5z' },
    lai: { ten: 'Bất khuất', b: 2, m: 2, ta: l => `Đòn đáng lẽ làm bạn gục thì chừa lại 1 máu, ${120 - l * 40} giây một lần`, h: 'M12 2l3 5h6l-4 5 2 7-7-3-7 3 2-7-4-5h6zM11 8v3H8v2h3v2h2v-2h3v-2h-3V8z' },
    bang9: { ten: 'Kỷ băng hà', b: 2, m: 2, ta: l => `Bắn đúng từ thì quái quanh bạn đóng băng ${(1 + l * .5).toFixed(1).replace('.', ',')} giây`, h: 'M11 1h2v5l3-2v3l-3 2v2l2-1 3-3 2 2-3 1 4 2-1 2-4-2v2l-2 1 2 2 4-1-1 3-3-1 1 4-3-1-1-4-2-1v6h-2v-6l-2 1-1 4-3 1 1-4-3 1-1-3 4 1 2-2-2-1v-2l-4 2-1-2 4-2-3-1 2-2 3 3 2 1V9L8 7V4l3 2z' },
    hanh: { ten: 'Ngũ hành đạn', b: 2, m: 2, ta: l => `Mỗi băng nạp đúng mang một phép: lửa đốt, băng làm chậm, sét giật lan. Cấp ${l}`, h: 'M12 2l4 6H8zM3 12l5-3 2 6-5 2zM21 12l-5-3-2 6 5 2zM9 17h6l-1 5h-4z' },
    hoden: { ten: 'Hố đen', b: 3, m: 2, ta: l => `Cứ ${15 - l * 3} giây, phát trúng kế tiếp mở một hố đen hút quái rồi nổ`, h: 'M12 2c6 0 10 4 10 10s-4 10-10 10S2 18 2 12h3c0 4 3 7 7 7s7-3 7-7-3-7-7-7c-3 0-5 2-5 5s2 4 4 4 3-1 3-3h2c0 3-2 5-5 5s-6-2-6-6 3-7 7-7z' },
    hon: { ten: 'Song hồn', b: 3, m: 2, ta: l => `${l} hồn súng bay cạnh, bắn cùng bạn vào quái ở gần`, h: 'M2 7h9v3H7l-1 4H3l1-4H2zM13 7h9v3h-2l1 4h-3l-1-4h-4zM5 17h3v4H5zM16 17h3v4h-3z' }
  };

  function lap(K, A) {
    const { T, HI, AM, R, kep, sau } = K, { Vector3: V3, Color, Mesh, Group } = T, g9 = () => K.G, TI = () => K.TIEN, { lan, gan } = A;
    const HANH = [['#ff7a2a', 'Đạn lửa'], ['#8adfff', 'Đạn băng'], ['#c9a0ff', 'Đạn sét']];
    const batDau = G => { Object.assign(G, { yenT: 0, doiT: 0, neT: 0, laiT: 0, minT: 1, vetT: 0, dungN: 0, hoT: 4, homT: 0, hanhI: -1, vaiT: 0, chotN: 0 }); };
    const ganBan = () => { const G = g9(); if (!G.ban9) return 0; for (const q of G.ban9.values()) if (!q.guc && hypot(q.x - G.p.x, q.z - G.p.z) < 7) return 1; return 0; };
    /* nhân chung cho mọi sát thương */
    const satM = () => { const G = g9(), n = G.nc; return (n.dung && G.yenT > .5 ? 1 + n.dung * .15 : 1) * (n.khong && G.p.y > G.san + .25 ? 1 + n.khong * .22 : 1) * (n.tay && G.doiT > 0 ? 1 + n.tay * .22 : 1) * (n.ne && G.neT > 0 ? 1 + n.ne * .35 : 1) * (n.kinh ? 1.6 : 1) * (n.vai && G.vaiT ? 1 + n.vai * .14 : 1); };
    /* nhân riêng cho viên đạn: xa, gần, đầu băng */
    const danM = (e, o) => { const G = g9(), n = G.nc, d = hypot(e.x - G.p.x, e.z - G.p.z); let k = (n.xa9 && d > 12 ? 1 + n.xa9 * .15 : 1) * (n.gan9 && d < 5 ? 1 + n.gan9 * .18 : 1); if (n.dau9 && !o.dao) { const id = K.ID(); if (G.dan[id] >= K.bangCua(id) * .75 - 1) k *= 1 + n.dau9 * .3; } return k; };
    function trung(e, sat, p, o, sai) {
      const G = g9(), n = G.nc; if (n.cuoi && !o.dao) { const id = K.ID(); if (G.dan[id] <= 0 && G.chotN !== G.phat) { G.chotN = G.phat; TI().nhoN(p, 2.6, '#ffb04a'); TI().vongNo(p.x, max(.2, p.y - .4), p.z, 3.4, '#ffb04a'); for (const q of gan(p.x, p.z, 3.6, e, 8)) { lan(q, n.cuoi * 90 * A.satM('', 1)); if (g9() !== G || G.het) return; } if (!sai && !e.chet) K.trungQ(e, n.cuoi * 70 * A.satM('', 1), 0, p, { lan: 1 }); } }
      if (n.hoden && G.hoT <= 0) { G.hoT = 15 - n.hoden * 3; TI().ho(p.x, max(.8, p.y), p.z, 6.5, 1.5, n.hoden * 170 * A.satM('', 1), '#a06aff'); }
      if (n.hanh && !o.dao && !e.chet) { const nh = kep((K.SG().vien ? K.SG().nhip / K.SG().vien * 2.2 : K.SG().nhip) / .22, .12, 1); if (G.hanhI === 0) { if (!sai) TI().ngam(e, sat * .5 * n.hanh / max(.25, nh) * nh, '#ff8a2a'); } else if (G.hanhI === 1) { if (!e.trum) { if (G.khach) { if (!(e.chamT > .5)) K.ev('cl', e.id, n.hanh + 1); e.chamT = 2; } else A.lamCham(e, n.hanh + 1, nh); } } else if (G.hanhI === 2 && random() < .3 * n.hanh * nh + .04) { let a = new V3(p.x, p.y, p.z); for (const x of gan(p.x, p.z, 6, e, n.hanh + 1)) { const b = new V3(x.x, x.y + x.cau[0][1], x.z); A.set9(a, b, '#c9a0ff'); a = b; lan(x, sat * .5); if (g9() !== G || G.het) return; } } }
    }
    /* đạn không trúng con nào: nảy tường, hoặc tự bẻ. c: chỗ đạn dừng, d: hướng bay */
    function truot(o, d, c, sat, tuong) {
      const G = g9(), n = G.nc; if (n.duoi && random() < n.duoi * .4) { let b = null, m = .16; for (const e of gan(G.p.x, G.p.z, 32, null, 20)) { const x = e.x - o.x, y = e.y + e.cau[0][1] - o.y, z = e.z - o.z, l = hypot(x, y, z) || 1, a = Math.acos(kep((x * d.x + y * d.y + z * d.z) / l, -1, 1)); if (a < m) { m = a; b = { e, x, y, z, l }; } } if (b && K.tiaSan(o, { x: b.x / b.l, y: b.y / b.l, z: b.z / b.l }, b.l).t > b.l - .7) { const p = new V3(b.e.x, b.e.y + b.e.cau[0][1], b.e.z), s = new V3(o.x + d.x * b.l * .6, o.y + d.y * b.l * .6 - .1, o.z + d.z * b.l * .6); K.TIA.them({ tu: s, den: p, song: .12, day: .02, nhon: 1, ...K.mauTia('#ffe27a', 1.5) }); G.trungD = 1; G.trungT = .16; lan(b.e, sat, p); return; } }
      if (n.nay && tuong && random() < (K.SG().vien ? .3 : 1)) { let a = new V3(c.x, max(.3, c.y), c.z); const L = gan(c.x, c.z, 9, null, n.nay); for (const e of L) { const b = new V3(e.x, e.y + e.cau[0][1], e.z); K.TIA.them({ tu: a, den: b, song: .13, day: .022, nhon: 1, ...K.mauTia('#8affd0', 1.5) }); a = b; lan(e, sat * .6, b); if (g9() !== G || G.het) return; } }
    }
    const khiNap = dung => { const G = g9(), n = G.nc, P = G.p; if (!dung) { G.hanhI = -1; return; } if (n.hanh) { G.hanhI = (G.hanhI + 1) % 3; K.nhac(HANH[G.hanhI][1], null); } if (n.nap9) { K.hoi9(n.nap9 * 12); G.batTu = max(G.batTu, 1); } if (n.napno) { TI().vongNo(P.x, .2, P.z, 5.5, '#ffd76a'); AM.noNho(0); for (const e of gan(P.x, P.z, 5.8, null, 12)) { lan(e, n.napno * 110 * A.satM('', 1)); if (g9() !== G || G.het) return; } TI().dong(P.x, P.z, 5.5, .35); } };
    /* mình vừa bắn đúng từ */
    const khiDung = () => { const G = g9(), n = G.nc, P = G.p; if (n.gioi && ++G.dungN >= 6 - n.gioi) { G.dungN = 0; K.nhat(K.chonMon()); } if (n.bang9) { TI().vongNo(P.x, .15, P.z, 9, '#8adfff'); TI().dong(P.x, P.z, 12, 1 + n.bang9 * .5); } if (n.thap) moc(P.x + R(-1.5, 1.5), P.z + R(-1.5, 1.5), 10 + n.thap * 3, n.thap); };
    /* trước khi trừ máu: trả về 0 là né được */
    const neDon = () => { const G = g9(); if (G.nc.mo && random() < G.nc.mo * .09) { G.batTu = .35; K.nhac('Né', null); AM.luot(); return 1; } return 0; };
    const luotNe = () => { const G = g9(); if (!G.nc.ne || G.neT > 3.5) return; G.neT = 4; G.luotN = min(A.luotM(), G.luotN + 1); K.nhac('Né thần', null); K.HU.songTron(G.p.x, .15, G.p.z, .3, 2.6, '#7affc0', .3); };
    const biDau = () => { const G = g9(), n = G.nc.gai, P = G.p; if (!n || G.t - (G.gaiT || -9) < .6) return; G.gaiT = G.t; TI().vongNo(P.x, .4, P.z, 3.8, '#ff6a8a'); for (const e of gan(P.x, P.z, 4.2, null, 8)) { lan(e, n * 90 * A.satM('', 1)); if (g9() !== G || G.het) return; } };
    /* đòn làm gục: còn lượt thì chừa 1 máu */
    const chua = () => { const G = g9(), n = G.nc.lai; if (!n || G.laiT > 0) return 0; G.laiT = 120 - n * 40; G.mau = 1; G.batTu = 2.2; K.bao('Bất khuất', 'Còn đúng 1 máu, chạy đi'); AM.dung(); K.HU.songTron(G.p.x, .15, G.p.z, .3, 5, '#ffd23f', .5); return 1; };
    const hoiThua = d => { const G = g9(), n = G.nc.thua; if (n && d > 0 && G.giap < n * 25) G.giap = min(n * 25, G.giap + d * .6); };
    const khiChem = () => { const G = g9(), n = G.nc.kiem; if (n) TI().luoi(K.SUNG.dao.sat * A.satM('dao') * .35 * n, '#aef6ff', { r: 1.2, xa: 8 + n * 2 }); };
    const khiBan = (sat, nong) => { const G = g9(), n = G.nc.hon; if (!n || G.t < G.homT) return; G.homT = G.t + .26; const L = gan(G.p.x, G.p.z, 26, null, n); for (let i = 0; i < n; i++) { const e = L[i % max(1, L.length)]; if (!e) return; const h = HON[i], a = h ? h.position.clone() : nong, b = new V3(e.x, e.y + e.cau[0][1], e.z); K.TIA.them({ tu: a, den: b, song: .1, day: .025, nhon: 1, ...K.mauTia('#9affe0', 1.6) }); lan(e, 34 * A.satM('', 1), b); if (g9() !== G || G.het) return; } };

    /* ---------- mìn, tháp đèn, hồn súng ---------- */
    const MIN = [], KMIN = [], THAP = [], KTHAP = [], HON = []; let VLT = null;
    function hinhMin() { const q = KMIN.pop(); if (q) { q.visible = true; return q; } const H = HI.Gom(), g = new Group(), v = vl(); H.them('kim', new T.CylinderGeometry(.2, .26, .09, 18), { y: .05, mau: '#3a3040' }); H.them('kim', new T.TorusGeometry(.22, .025, 8, 24), { rx: Math.PI / 2, y: .09, mau: '#ffb04a' }); H.them('sang', new T.SphereGeometry(.07, 12, 8), { y: .12, mau: '#ff5a3a' }); H.ra(v, g); K.canh9.add(g); return g; }
    const vl = () => VLT || (VLT = { kim: new T.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: .8 }), sang: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) });
    function hinhThap() { const q = KTHAP.pop(); if (q) { q.visible = true; return q; } const H = HI.Gom(), g = new Group(); H.them('kim', new T.CylinderGeometry(.3, .42, .16, 8), { y: .08, mau: '#3a3040' }); H.them('kim', new T.CylinderGeometry(.09, .13, 1, 10), { y: .6, mau: '#b3242e' }); H.them('kim', new T.BoxGeometry(.5, .07, .5), { y: 1.12, mau: '#e2ab45' }); H.them('sang', new T.BoxGeometry(.3, .32, .3), { y: 1.32, mau: '#ffd76a' }); for (const a of [-1, 1]) for (const b of [-1, 1]) H.them('kim', new T.BoxGeometry(.045, .36, .045), { x: a * .17, y: 1.32, z: b * .17, mau: '#4a2a1a' }); H.them('kim', new T.ConeGeometry(.46, .3, 4), { y: 1.66, ry: Math.PI / 4, mau: '#7a1a26' }); H.them('sang', new T.SphereGeometry(.06, 10, 8), { y: 1.86, mau: '#ffe9a0' }); H.ra(vl(), g); K.canh9.add(g); return g; }
    function moc(x, z, T9, toi, xa) { const P = { x: kep(x, -24, 24), z: kep(z, -24, 24), va: 0 }; K.day(P, .6, 0); if (!xa) while (THAP.filter(t => !t.xa).length >= toi) boThap(THAP.find(t => !t.xa)); const q = hinhThap(); q.position.set(P.x, 0, P.z); THAP.push({ x: P.x, z: P.z, T: T9, t: 0, n: .4, q, xa }); K.HU.songTron(P.x, .1, P.z, .3, 2, '#ffd76a', .35); if (!xa) TI().nh('thap', K.r2(P.x), K.r2(P.z), T9); }
    const boThap = t => { if (!t) return; t.q.visible = false; KTHAP.push(t.q); THAP.splice(THAP.indexOf(t), 1); };
    function buoc(dt) {
      const G = g9(), n = G.nc, P = G.p, song = !P.guc && !G.nghiDot; for (const k of ['doiT', 'neT', 'laiT', 'hoT']) if (G[k] > 0) G[k] = max(0, G[k] - dt); const v = hypot(G.v.x, G.v.z); G.yenT = v < .7 && P.y <= G.san + .05 ? G.yenT + dt : 0; if (n.vai) { G.vaiT = ganBan(); if (G.vaiT && !P.guc) G.mau = min(G.mauTD, G.mau + dt * n.vai); }
      if (n.vet && G.luot > 0 && song && (G.vetT -= dt) <= 0) { G.vetT = .045; TI().vung(P.x, P.z, 1.15, 2 + n.vet, n.vet * 34 * A.satM('', 1), '#ff8a2a'); }
      if (n.min && song && v > 3 && (G.minT -= dt) <= 0 && MIN.length < 2 + n.min * 2) { G.minT = 1.5; const q = hinhMin(); q.position.set(P.x, 0, P.z); MIN.push({ x: P.x, z: P.z, t: 0, q }); }
      for (let i = MIN.length - 1; i >= 0; i--) { const m = MIN[i]; m.t += dt; if (m.t < .6) continue; const e = gan(m.x, m.z, 1.5, null, 1)[0]; if (!e && !G.nghiDot) continue; m.q.visible = false; KMIN.push(m.q); MIN.splice(i, 1); if (!e) continue; K.no(m.x, .3, m.z, 1.9, '#ff9a3a'); TI().nh('no', K.r2(m.x), .4, K.r2(m.z), 2.2, '#ff9a3a'); for (const q of gan(m.x, m.z, 3, null, 8)) { lan(q, (80 + n.min * 60) * A.satM('', 1)); if (g9() !== G || G.het) return; } }
      for (let i = THAP.length - 1; i >= 0; i--) { const t = THAP[i]; t.t += dt; t.q.scale.set(1, min(1, t.t * 4) * min(1, max(.02, (t.T - t.t) * 3)), 1); if (t.t >= t.T || (G.nghiDot === 2)) { boThap(t); continue; } if ((t.n -= dt) > 0 || G.nghiDot) continue; const e = gan(t.x, t.z, 15, null, 1)[0]; t.n = e ? .5 : .2; if (!e) continue; const a = new V3(t.x, 1.35, t.z), b = new V3(e.x, e.y + e.cau[0][1], e.z); K.TIA.them({ tu: a, den: b, song: .12, day: .03, nhon: 1, ...K.mauTia('#ffd76a', 1.6) }); if (!t.xa) { lan(e, 46 * A.satM('', 1), b); if (g9() !== G || G.het) return; } }
      const sl = P.guc ? 0 : n.hon; for (let i = 0; i < max(sl, HON.length); i++) { if (!HON[i]) { const g = new Mesh(new T.OctahedronGeometry(.05), new T.MeshBasicMaterial({ color: new Color('#9affe0').multiplyScalar(1.1), toneMapped: false })); g.scale.z = 2.6; K.canh9.add(g); HON.push(g); } const g = HON[i]; g.visible = i < sl; if (i >= sl) continue; const s = i ? 1 : -1, c = K.cam().position; g.position.set(c.x + K.phai.x * s * 1.05 + K.truoc.x * 1.7, c.y + .2 + sin(G.t * 2.4 + i * 2) * .07, c.z + K.phai.z * s * 1.05 + K.truoc.z * 1.7); g.rotation.set(0, G.yaw, 0); if (random() < .3) K.HL.them({ x: g.position.x, y: g.position.y, z: g.position.z, to: .05, r: .5, g: 1.6, b: 1.3, song: .3 }); }
    }
    /* vừa lấy một món */
    const them = k => { const G = g9(); if (k === 'kinh') { G.mauTD = round(G.mauTD * .7); G.mau = min(G.mau, G.mauTD); } };
    function don() { for (const m of MIN) { m.q.visible = false; KMIN.push(m.q); } MIN.length = 0; for (const t of THAP.slice()) boThap(t); for (const g of HON) g.visible = false; }
    return { batDau, satM, danM, trung, truot, khiNap, khiDung, neDon, luotNe, biDau, chua, hoiThua, khiChem, khiBan, buoc, them, don, moc, get MIN() { return MIN; }, get THAP() { return THAP; } };
  }
  return { NC, lap };
})();
