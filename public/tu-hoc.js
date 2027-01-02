/* LUẬT TỰ HỌC (chạy giống hệt nhau ở trình duyệt và máy chủ): lộ trình, chọn bài mỗi ngày, lịch ôn, chọn kỹ năng yếu.
 * Mọi thay đổi đều là một "sự kiện" có mã riêng, gửi trùng thì chỉ tính một lần. Giờ tính bằng phút UTC, ngày học theo giờ Việt Nam. */
(function (goc, tao) { if (typeof module === 'object' && module.exports) module.exports = tao(); else goc.TuHoc = tao(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /* Số tháng một người học trung bình cần cho RIÊNG cấp độ đó (đã xong cấp trước). Sửa số ở đây là số từ mỗi ngày tự đổi theo. Nguồn: xem data/LO-TRINH.md */
  const THANG = { 'ja-n5': 5, 'ja-n4': 5, 'ja-n3': 9, 'ja-n2': 10, 'ja-n1': 19, 'zh-1': 3, 'zh-2': 2.5, 'zh-3': 4, 'zh-4': 8.5, 'zh-5': 12, 'zh-6': 18, 'en-t1': 4.5, 'en-t2': 5, 'en-t3': 5, 'en-t4': 5, 'en-t5': 5, 'en-t6': 6.5 };
  const NHANH = .7;                                   // học nhanh hơn trung bình 30%
  const RIENG = {};                                   // muốn tự đặt cho cấp nào thì ghi, ví dụ 'ja-n5': { tu: 10, np: 1 }
  /* Số bài của từng cấp, mỗi bài học trong 1 ngày ở nhịp Chuẩn. Do tools/xay-hoc/giao-trinh.cjs chia, bộ kiểm thử so lại với public/hoc */
  const SOBAI = {'ja-n5': 109, 'ja-n4': 115, 'ja-n3': 205, 'ja-n2': 220, 'ja-n1': 408, 'zh-1': 72, 'zh-2': 58, 'zh-3': 90, 'zh-4': 194, 'zh-5': 268, 'zh-6': 396, 'en-t1': 107, 'en-t2': 125, 'en-t3': 124, 'en-t4': 117, 'en-t5': 119, 'en-t6': 145};
  const NHIP = { nhe: ['Nhẹ', .5], vua: ['Chuẩn', 1], nhanh: ['Nhanh', 1.5] }, KHOI = 3, QUA = 70;      // cứ 3 bài có 1 bài kiểm tra, đúng từ 70% mới học tiếp
  /* Số phút mỗi ngày của 3 nhịp [Nhẹ, Chuẩn, Nhanh], do tools/xay-hoc/thoi-gian.cjs học thử cả lộ trình rồi ghi vào */
  const MOI_NGAY = {'ja-n5': [15,27,38], 'ja-n4': [14,26,36], 'ja-n3': [17,30,42], 'ja-n2': [17,30,42], 'ja-n1': [18,29,40], 'zh-1': [12,21,30], 'zh-2': [12,21,30], 'zh-3': [14,24,34], 'zh-4': [13,23,33], 'zh-5': [15,25,35], 'zh-6': [13,22,31], 'en-t1': [18,32,45], 'en-t2': [19,33,46], 'en-t3': [16,29,41], 'en-t4': [14,25,36], 'en-t5': [14,25,36], 'en-t6': [13,22,32]};
  const HEN = [0, 10, 1440, 4320, 10080, 20160, 43200, 129600];   // cấp 1: 10 phút, rồi 1, 3, 7, 14, 30, 90 ngày
  const MIN3 = 3, KN = { n: 'Nhìn chữ, chọn nghĩa', c: 'Nhìn nghĩa, chọn chữ', x: 'Xếp thành câu', l: 'Nghe hiểu', d: 'Gõ cách đọc', g: 'Gõ đúng chữ', m: 'Nhận diện mẫu', v: 'Vận dụng mẫu', k: 'Điền từ vào câu', e: 'Nghe rồi xếp câu', p: 'Nói theo', h: 'Hoàn thành câu', y: 'Dịch sang tiếng đang học' };
  const CAU = { e: 1, p: 1 };                         // luyện cả câu: chỉ ghi thống kê, không đưa vào sổ lỗi
  function loTrinh(set, soTu, soNp, soCau) {                 // tính từ số từ, số mẫu có thật trong kho
    const tb = THANG[set] || 5, ngay = Math.max(1, Math.round(tb * NHANH * 30.4)), r = RIENG[set] || {}, tu = soTu ? r.tu || Math.max(1, Math.ceil(soTu / ngay - 1e-9)) : 0, np = soNp ? r.np || Math.max(1, Math.ceil(soNp / ngay - 1e-9)) : 0;
    const can = Math.max(tu ? Math.ceil(soTu / tu) : 0, np ? Math.ceil(soNp / np) : 0);
    return { tb, thang: tb * NHANH, ngay, tu, np, cau: soCau ? 1 : 0, can, phut: Math.round((tu * 40 + np * 110 + (tu + np) * 7 * 8) / 60) };   // khoảng 40 giây 1 từ mới, 110 giây 1 mẫu, ngày đều có chừng 7 lượt ôn cho mỗi mục mới, 8 giây 1 lượt
  }
  /* ---------- lộ trình theo giáo trình: B = [{ c: chương, w: [mã từ], g: [mã mẫu], s: [mã câu] }], mỗi phần tử là 1 bài ---------- */
  /* Mẫu ngữ pháp nằm trong giáo trình cấp này nhưng đề cương chính thức xếp vào cấp cao hơn: chỉ gắn nhãn, không đổi thứ tự bài. Mã = V.ma(tên mẫu, 'np') */
  const NANGCAO = { 'zh-6': ['HSK 7 đến 9', 'Sk-hoxrr8mSrY8itMetQUSQabns-G-VHP7YL6JDqg7QZST33vbM0irt0NtgQzF7u3mUOoz99'] }, nangCao = (set, m) => { const x = NANGCAO[set]; return x && m[0] === 'g' && x[1].match(/.{4}/g).includes(m.slice(1)) ? x[0] : ''; };
  const thieu = (s, b) => [...b.w, ...b.g].filter(k => !s.m[k]), laVao = (s, k) => !!(VAO[s.set] && VAO[s.set][k]);
  const baiXong = (s, b) => { const T = thieu(s, b); return !T.length || !!(s.nv && T.every(k => laVao(s, k)) && ((s.bt || {})[b.i] != null || quaKT(s, Math.floor(b.i / KHOI)) || [...b.w, ...b.g].some(k => !laVao(s, k)))); }, viTri = (s, B) => B.findIndex(b => !baiXong(s, b));
  const quaKT = (s, n) => (s.kt || {})[n] >= QUA;
  /* Bài kiểm tra đang chặn đường: 3 bài vừa xong mà chưa kiểm tra đạt. Trả về số thứ tự nhóm 3 bài, hoặc -1 */
  function canThi(s, B) { const i = viTri(s, B), n = i < 0 ? Math.ceil(B.length / KHOI) - 1 : Math.floor(i / KHOI) - 1; return n >= 0 && !quaKT(s, n) ? n : -1; }
  /* Bài cho hôm nay. Chuẩn: 1 bài. Nhanh: 3 bài trong 2 ngày. Nhẹ: 1 bài trong 2 ngày. Không bao giờ vượt qua mốc kiểm tra chưa đạt */
  function rutBai(s, B, phut) {
    const d = ngayVN(phut), nh = nhipNgay(s, d), i = viTri(s, B), e = { k: 'kh', d, v: 4, b: [], tu: [], np: [], cau: [], ct: [0, 0, 0] }, con = a => a.filter(k => !s.m[k]);
    const bu = s.nv ? B.slice(0, i < 0 ? B.length : i).flatMap(b => thieu(s, b)).filter(k => k[0] === 't') : [];      // từ mới chuyển tới nằm trong bài đã học: học bù dần
    if (canThi(s, B) >= 0) return e; if (i < 0) { const tu = bu.slice(0, 8); return { ...e, tu, ct: [tu.length, 0, 0] }; }
    const het = Math.min(B.length, (Math.floor(i / KHOI) + 1) * KHOI), L = [i]; if (nh === 'nhanh' && i % KHOI < KHOI - 1 && i + 1 < het) L.push(i + 1);
    while (nh !== 'nhe' && L.flatMap(j => con(B[j].w)).length < L.flatMap(j => B[j].w).length * .4 && L[L.length - 1] + 1 < het) L.push(L[L.length - 1] + 1);        // phần lớn từ của bài đã biết rồi: ghép luôn bài sau
    let tu = L.flatMap(j => con(B[j].w)), np = L.flatMap(j => con(B[j].g)), cau = L.flatMap(j => con(B[j].s).slice(0, 1));
    if (nh === 'nhe' && tu.length > 2 && tu.length > B[i].w.length / 2) tu = tu.slice(0, Math.ceil(B[i].w.length / 2)); if (nh === 'nhanh' && cau.length < 2) cau = con(B[i].s).slice(0, 2);
    tu = [...tu, ...bu.slice(0, nh === 'nhe' ? 1 : 2)];
    return { ...e, b: L, tu, np, cau: cau.slice(0, 2), ct: [tu.length, np.length, cau.slice(0, 2).length] };
  }
  /* Phần trăm hoàn thành cấp độ: 80% từ việc học bài mới, 20% từ bài tập. Học vượt được tính đủ cả hai */
  function phanTram(s, set, tong) { const n = SOBAI[set] || 1, da = Math.min(1, Object.keys(s.m).filter(k => k[0] !== 'c').length / Math.max(1, tong)), bt = Math.min(1, Object.keys(s.bt || {}).length / n + (s.vu || 0) / Math.max(1, tong)); return Math.min(100, da * 80 + bt * 20); }
  const soNgay = (n, nh) => Math.ceil(n / NHIP[NHIP[nh] ? nh : 'vua'][1]);
  /* Đếm ngược: từ ngày bắt đầu tới hạn, đang nhanh hay chậm bao nhiêu bài. i: số bài đã xong */
  function demNguoc(s, set, i, phut) {
    const N = SOBAI[set], x = s.lt || { d: ngayVN(phut), b: i, nh: s.nh }, ngay = soNgay(N - x.b, x.nh), qua = Math.round((Date.parse(ngayVN(phut)) - Date.parse(x.d)) / 864e5), nen = Math.min(N, x.b + Math.floor(qua * NHIP[x.nh][1]));   // nen: đáng lẽ hết hôm qua phải xong tới bài này
    return { nen, ngay, thu: Math.min(ngay, qua + 1), con: Math.max(0, ngay - qua), han: new Date(Date.parse(x.d) + ngay * 864e5).toISOString().slice(0, 10), cham: Math.max(0, nen - i), nhanh: Math.max(0, i - nen - 1) };
  }
  const chiTieu = (L, nhip) => { const k = (NHIP[nhip] || NHIP.vua)[1]; return { tu: L.tu ? Math.max(1, Math.round(L.tu * k)) : 0, np: L.np ? Math.max(1, Math.round(L.np * k)) : 0, cau: L.cau ? (nhip === 'nhanh' ? 2 : 1) : 0 }; };   // câu giao tiếp: mỗi ngày 1 câu, nhịp Nhanh thì 2 câu
  const ngayVN = phut => new Date(phut * 6e4 + 7 * 36e5).toISOString().slice(0, 10);
  const moi = set => ({ v: 1, xl: DOT, set, rev: 0, ev: [], kh: null, cu: {}, m: {}, loi: {}, tk: {}, nh: 'vua', nhm: null });
  /* Từ trùng đã gộp hoặc bỏ khỏi kho (mã cũ -> mã mới, 0 = bỏ hẳn): chuyển tiến độ sang từ còn lại để không kẹt bài hôm nay, không đếm mục ma */
  const DOI = { 'ja-n5': { tRrfx: 'tM2vL', tuDEq: 'tDCx9', tCq99: 't-UOo', t06YY: 'tix7w' }, 'ja-n4': { tjN1F: 0 }, 'ja-n2': { t74xl: 'tUmUI' }, 'ja-n1': { twV9H: 0, tUNKD: 0, tMG91: 0, thER1: 0 }, 'en-t4': { tjAVE: 0, tIkJH: 'trfOC' }, 'en-t5': {}, 'en-t6': { tXTra: 'tjnB8', 'tA-Of': 0, t4YI6: 0 } };
  /* từ đã chuyển xuống cấp dễ hơn (25/12/2026): bỏ khỏi tiến độ của cấp cũ, nếu không sẽ thành mục ôn không bao giờ xong */
  const XUONG = {'en-t4':'A2_1-tOaGBiTR1q2337DNZNUTY0uzqyEW4qzsYpvKtPFpo6ZSfc1mEIn7IcfnsdRLLTPgEJO_hBuHZ22W7GmC2gCf1iDeAWoD7rUBCyrcfMsj5x6KclxTDcDPM9-fw7flKqRZX6i-Tj0naIDfcaG7zkr5SRIqZvnXt8uTSf7rU-nrTkI6PjjIEmiiWtRxt7CLGvBLAuHLTpkdo5lkwXbW4jRxUpMiVN7VYHo_x3GLHQ7v4MMwc7V','en-t5':'YkIvJBIxceuHmQjpMYhS7tDswGV6dsHpnfOeaMvJmVstjxJGWgHHKEe_lBZJzEZuPNWLUNZy3HU1rrOrfZaxd4G8O91dfboFFHgnonzKfrqC--yOnQJlQj285mR7CgBfSLGf5qqaPwGxO_a2Pv0m00AigxWgjHd4nwTac_WGPjqIDoqnaKInUHyiEYnRJ2GgCdVXvlYz8wKWdDBU4_lArXzMv_KGJTiX-_lYPm8Kmlt-yVom5TAgv5TzdkOMfQ72ukh_bB9OBP2hEYXn_VxktBoRBg5zu65z5XfMMb7JQpdoYAlH6ZHM','en-t6':'DPIlsfqKc2c0klUDc_qW5q2ZaIjeX9nbiHMiGsHKdY9Mas1wJC74USmFlIQ3xVDZjrHxzBM_JpDxaHaSsPJL0mTwj0N-xl4Ndc7HObsVb6fn3ref7R3hubWr5KcOFxO_jr3ueDurvDEJDu9q60cdl8fphJgsTP89i-xXCAf7ldQPkW3njFaavNGu5ssrx0l1jP3a451dW5NkdGVnTQbNW7_IPw1HDWB_QKyV-G_R5PM7J6W6AmqsLaHPQK5uRLVen1EM15ivJ8fVUXmf7-uXAvRlTm1Q1t-gzQ1rSJ0N6Uk2toQryfOE0TFD_sg0TMspA4xiZ-_zHtqPDlik6Zjt9UewqemLI3ZQjWNFGZ8to29SDVtSiLvDy1TnGRFn'};
  for (const k in XUONG) for (const m of XUONG[k].match(/.{4}/g)) DOI[k]['t' + m] = 0;
  /* Xếp lại từ TOEIC theo độ khó thật (28/12/2026, tools/xay-hoc/doi-cap.cjs). 'cũ>mới': mã các từ đổi cấp. DOICHO: từ vẫn ở cấp đó nhưng sang bài khác.
   * Từ đã thuộc ở cấp cũ thì mang nguyên lịch ôn sang cấp mới (nhanTu). Người đã học trước hôm đổi thì không bị kéo về bài cũ vì mấy từ mới tới (baiXong), mỗi ngày học bù 2 từ (rutBai) */
  const CHUYEN = {'en-t2>en-t1':'NPXwWlrnp457tPlyu9uoF5EKDqgstKeGyQ57MIKpyCsbQmXooRfkWxfX9pEoB2nFm8Gt1dVd0wUPv7szyGImcLEO6PjjaJViOUmiq6NHqQ9dzA0fEv59brwH6m37a3-8LnropiOCbrNEBXU1337DSDtoDtrQAqPFHvpWTxtynQJlfGi8ZyXq5n6xCstzyHzEIOocvr-UpvvXoH-ceAWoW4jRUDdwXYHJAXLPc46XD5pQwMXaNYzjp0oxT-uYtRxp-XXzIaws01lxReiOLGvBBKdffdEH0kqIC2gCTGnTFZqutKMdVjesjEAKKOaDijlAromJIT7RgaK2pA1iJ2Ggi1TD5XfMykGmXsX3rvlIxKS3MgyEh8ncWaLv4_bSCtTxyPeq1Gz3JuCD2zg-lDFmEYnRs84pCVrxF1Gbsa9BVHTBCOKtzgdKRtt2G2p0Cgw20N_RpGJMsPn9OxzlqPV0hb5jX5UJjp3-sRhKKqc3izxsQypboQvlAu5yN8NEc_WG6lH7Et47PTMEKuMc0nVyCq3Lo70tyRPA','en-t3>en-t2':'oAMdoSUHt7fkuWWE6r2mvNGux0l1f1iDfZaxUNZyGdTdXroxGnMwqxDQPwGxnRgFmqhM1KusJhclqk87OafX0wNW74wh2iOmPUFv0-O5MCeWC8-RdIMQljtDom90GnEZJC74ysyitpIjlWECoFuvR8EF_JIwqNUUcm2A3PbfYYwCTm1QlKqRVqK1931yZX6iJpDxH1BBphp1e0Q4R14FcBmabO6qW_aj7ky7JjBimR_yo0x37aPCbzBxBEGnTNb40SVt_hAAjbfeTUI2v1xPjWJyugyID7rUdCTfwB-EI_1Kbj5-36zzjHd43RQoRI4GCt4rwpWamknu-MYFiVN71uW6-_lYxiNpj3xJQ5QvJs-TM8GCu9iP3RzFHX19ToUOfd2d_Rcl7Z9piuHxDO_k8Z6H-DJo539U0tJfS-4grPut_BeGLTpkdo5lREOIDoqnTws2ODMFbpBB','en-t1>en-t2':'rYPPoQBOZUF2TuRwY3lbL6K0qXweDPdxmtCufvsoEBkwrjFZHL1H7aqYIjlvmioGj9nDr3luYO0IJdL4jlA7tx4kmU3Mq8DfFUjs3fJ-Oqw4OARkIKXe6xw7wofjweiaESM61R3pw6iHTvNkTxF9wzaV5tE3uwelQcV4kVi-C_lP_2yAGuOfSF2B6LVoSWxyXqsEhJi8arXah5lqQs80ZRQGPLnXZPnaofueu1Gy_-4y2t79IRTyb0KkclDskXk2U3lr-P4xq-nlz-vo2__rt8ZpN4ns1t46vZqAYdTjYZ05vLrcyMFcYC4YjTK61xpVdkOIB3HYTor9lUm9UVoogTTN_xBWD4I6FIiS92lB5U5RBKiTpZkEgAj5iCErn0NdTgf3ivt0Gurx_EhXXbwMrEIxgKe0seNC2ZWK5OpwdyoAj_ovwfpq-PoYcOGdDTpQ4PkxfNB-rQ9vV1MDbseWfGkNZUHYDFaLwyuCZ3n0jAl0XE7CwtLyERLjnFdpAjYYvLzt3oVjMtbLRfPLA-49Z9CDGOHAm5E6','en-t2>en-t3':'Io56ehqY4sJJ78ZerIOeJsvIusPwwwsdnOg7HgiA3HxFOXRD5SZYf65L07y_pZ8822Jy3wRv6NOYiOpUOXpVZkzuiavYDSyYz_qpTIWYRpv608poMwM-RANQqFg9NnwFQLVkrR9c2wWAj7aFvTQdfiL2UAadELSfLh1AUW52OV7s3Wc2ecYQAmjX9jkQfl2FoChLfiM3FAbJVUfK6z4fBMJAmrP44ib0Jd2KyEjCn_8GVlRQcnhxqgSNoJJJQTG1LKNPVeIk1TL22tjnynJTt-GVGzlhdIuvxUu8hC22va8-X8lPJO4MP39oB9fSWRg1tD6fYVS-mbho9CKtoKFpKB88uwVoAURQ2yJ2tRF0leCYtVymB7ada1xMzV_V-9AmtrrhGGWo9xP2G5xqfA6J-r6X0hMx6N5hv8yR6VFWnrCuXQmhBJmwetFm7EWNXkFEwGpF9esKRv8H','en-t4>en-t3':'qGxlgFO6BJl-JeQz2SghcCTgGiCysg6NzAIKXeh288ns7S2aAv0Sg8Z-MBYyVpzwHMgqojkQAwi55M_J89rHdKIUClEH3irEPRhh','en-t3>en-t4':'fl6k1p7VDeAVarq_nLf2r_D9gdhvqqhFBN1l41f80zc5hFopT5wWl_AxK1b_lN-gmkRbwLMMEIjwkGXis9neHikg2N4iO_4QhfpZ','en-t5>en-t4':'5-fXsjsMeMcIJuHiQHiVnkIWe91lHU454mAIdseMvdjyvHauwOJMDW-Gsx-2LeyFjuvCkLu2TQTaRmUV','en-t6>en-t4':'mT8prafS7n5u7RI2-Qe48VYBtRxnMkXEXsRqy1ml8wmsUODWjTkZzI1f_IOYmvuE','en-t4>en-t5':'UpNvSsyupQ5Az1e4ByAnczRrgHd9EvZ48AdCNu7NdXpyzCt3d_g8RXlc3OJROLvd4hSjexACqCPyjcpb','en-t4>en-t6':'wA6xWV3QwrQo62HXAX24a0dJ-tzqRpOTbgEFOIUdHXxh5jjNpI55WhCULYiuwM9V'};
  const DOICHO = {'en-t1':'w9B_ZuIDr5_pGQ4mKZfmrE9lmGxnHZwzjKxvYV_a5orRTeDm0RW535djvImErVQav9ty','en-t2':'PFn84ZCgx6MJLc9v9t7iJBVJNsotIzBbnCWigpFX4J5JzJJe6Sl_l3H8dwK315iv8Ck77_IaLbeTFBcjNTcETrjkKwt77vtS5uN9vNtm','en-t3':'xUpMEYXnu65ztBoRMb7J5KcOjr3uv4MMFZWp4w9dqJu63zBbdDBUeXiNBP2hbVavEfOqeTWG5IhpUwoX8ddjobj2MHHhFuONKsZKy1TnQpdoz3xleR6F-EWAH45K7v3JEbQEwc7VsXqU'}, DOT = 2, DEN = {}, VAO = {};       // DOT: đợt xếp lại, lần sau xếp nữa thì tăng lên
  for (const x in CHUYEN) { const [a, b] = x.split('>'); for (const m of CHUYEN[x].match(/.{4}/g)) { (DOI[a] = DOI[a] || {})['t' + m] = 0; (DEN[b] = DEN[b] || {})['t' + m] = a; (VAO[b] = VAO[b] || {})['t' + m] = 1; } }
  for (const k in DOICHO) for (const m of DOICHO[k].match(/.{4}/g)) (VAO[k] = VAO[k] || {})['t' + m] = 1;
  const sangCap = k => Object.keys(CHUYEN).filter(x => x.startsWith(k + '>')).map(x => x.split('>')[1]);
  /* Lấy tiến độ của những từ vừa chuyển tới cấp này. layKhac(cấp) trả về tiến độ của cấp khác. Trả về số từ nhận được, -1 nếu đợt này đã nhận rồi */
  function nhanTu(s, layKhac) {
    const D = s && DEN[s.set]; if (!D || s.dot === DOT) return -1; const nguon = {}; let n = 0; s.dot = DOT;
    for (const k in D) { const a = D[k], o = a in nguon ? nguon[a] : (nguon[a] = layKhac(a) || {}), x = (o.m || {})[k] || (o.di || {})[k]; if (x && !s.m[k]) { s.m[k] = x; delete s.cu[k]; n++; } }
    if (n) s.rev++; return n;
  }
  function chuyen(s) {
    const D = s && DOI[s.set]; if (!D) return s; if (!s.xl) { s.xl = DOT; if (VAO[s.set] && Object.keys(s.m).length) s.nv = 1; }      // nv: đã học từ trước hôm xếp lại từ
    for (const k in D) { if (!D[k] && s.m[k]) (s.di = s.di || {})[k] = s.m[k]; const n = D[k]; for (const o of [s.m, s.loi, s.cu, s.kn]) if (o && k in o) { if (n && !(n in o) && !(o !== s.m && s.m[n])) o[n] = o[k]; delete o[k]; } if (n && s.m[n]) { delete s.cu[n]; if (s.kn) delete s.kn[n]; } const K = s.kh; if (K && K.tu.includes(k)) { K.tu = K.tu.includes(n) || !n ? K.tu.filter(x => x !== k) : K.tu.map(x => (x === k ? n : x)); if (k in K.x) { if (n) K.x[n] = K.x[k]; delete K.x[k]; } } }
    return s;
  }
  const DS = K => [...K.tu, ...K.np, ...(K.cau || [])];   // mọi mục mới của một ngày: t = từ, g = ngữ pháp, c = câu giao tiếp
  const so2 = (s, k) => { const x = s.m[k]; return x ? x[3] || {} : {}; };
  const nhipNgay = (s, d) => (s.nhm && s.nhm.tu <= d ? s.nhm.v : s.nh);

  /* Rút bài cho 1 ngày: từ và ngữ pháp đều lấy lần lượt theo thứ tự giáo trình (từ dễ, gần gũi trước). Trả về sự kiện, chưa lưu */
  function rut(s, dsTu, dsNp, L, phut, dsCau = []) {
    const d = ngayVN(phut), c = chiTieu(L, nhipNgay(s, d)), ban = k => !s.m[k] && !s.cu[k] && !(s.kh && s.kh.x[k]), T = [...new Set(dsTu)].filter(ban), G = [...new Set(dsNp)].filter(ban), C = [...new Set(dsCau)].filter(ban);
    return { k: 'kh', d, v: 3, tu: T.slice(0, c.tu), np: G.slice(0, c.np), cau: C.slice(0, c.cau || 0), ct: [c.tu, c.np, c.cau || 0] };
  }
  const NHAN = { n: 1, m: 1 };                        // nhận biết: 1, tự nhớ hoặc vận dụng: 2
  const tkNgay = (s, d) => (s.tk[d] = s.tk[d] || [0, 0, 0, {}]);

  /* Nhật ký của riêng hôm nay, để biết nhiệm vụ nào đã xong. n: các lượt bài đã rút, o: số mục cũ đã ôn, l: số lỗi trong sổ lúc đầu ngày, kt: bài kiểm tra đã làm, s: mục mới ôn lại bị sai, w: việc khác đã làm (LAM) */
  const LAM = ['ht', 'tr', 'tc', 'boss', 'on', 'thi', 'nt', 'pa'], nkMoi = (s, d) => ({ d, n: [], o: 0, l: Object.keys(s.loi).length, kt: [], s: [], w: {} });
  const nkNgay = (s, d) => (s.nk && s.nk.d > d ? nkMoi(s, d) : s.nk && s.nk.d === d ? s.nk : (s.nk = nkMoi(s, d)));   // sự kiện của hôm trước tới muộn: không đụng nhật ký hôm nay

  /* Áp 1 sự kiện vào tiến độ. Trả về true nếu có thay đổi, false nếu trùng hoặc không hợp lệ */
  /* đã làm bài tập của mọi bài trong ngày chưa (ngày không có gì để học thì coi như xong) */
  const duBt = s => !s.kh || !(s.kh.tu.length + s.kh.np.length) || (s.kh.b || []).every(i => (s.bt || {})[i] != null);
  function ap(s, e) {
    if (!e || s.ev.includes(e.id)) return false; chuyen(s); const t = e.t, d = ngayVN(t), nk = nkNgay(s, d); let doi = true;
    if (e.k === 'kh') {
      if (s.kh && s.kh.d === e.d && e.v === 3 && (s.kh.v || 1) < 3 && !xepLai(s, e)) { s.kh.cau = (e.cau || []).filter(k => !s.m[k] && !s.cu[k]); s.kh.v = 3; s.kh.ct[2] = s.kh.cau.length; }   // đang học dở danh sách kiểu cũ: chỉ thêm câu giao tiếp
      else if (s.kh && s.kh.d >= e.d && !xepLai(s, e)) doi = false;          // mỗi ngày chỉ có một danh sách, không bốc lại
      else { if (s.kh) for (const k of DS(s.kh)) if (s.kh.x[k] && !s.m[k]) s.cu[k] = s.kh.x[k] & 3; if (s.nhm && s.nhm.tu <= e.d) { s.nh = s.nhm.v; s.nhm = null; } const cu4 = e.v === 4 ? s.cu : null, ok = k => !s.m[k] && (cu4 || !s.cu[k]); s.kh = { d: e.d, tu: e.tu.filter(ok), np: e.np.filter(ok), cau: (e.cau || []).filter(ok), ct: e.ct, x: {}, ...(e.v ? { v: e.v } : {}), ...(e.b ? { b: e.b } : {}) }; if (cu4) for (const k of DS(s.kh)) if (k in cu4) { s.kh.x[k] = cu4[k]; delete cu4[k]; } if (e.v === 4 && e.b.length && (!s.lt || s.lt.nh !== s.nh)) s.lt = { d: e.d, b: e.b[0], nh: s.nh }; if (e.v === 4 && e.b.length && nk.n.length < 40) nk.n.push(e.b); }
    } else if (e.k === 'xem') { if (s.kh && !s.m[e.m] && DS(s.kh).includes(e.m)) s.kh.x[e.m] = (s.kh.x[e.m] || 0) | 4; else doi = false; }
    else if (e.k === 'biet') { const c = trong(s, e.m); if (c && !s.m[e.m]) xong(s, e.m, t, d); else doi = false; }
    else if (e.k === 'nhip') s.nhm = { v: e.v, tu: ngayVN(t + 1440) };
    else if (e.k === 'pa') { s.pa = [...new Set([...(s.pa || []), e.n])]; nk.w.pa = (nk.w.pa || 0) + 1; }
    else if (e.k === 'lam') nk.w[e.w] = (nk.w[e.w] || 0) + 1;   // học xong một bài phát âm
    else if (e.k === 'kt') { s.kt = s.kt || {}; if (!nk.kt.includes(e.n)) nk.kt.push(e.n); s.kt[e.n] = Math.max(s.kt[e.n] || 0, e.d); if (e.d >= QUA && s.kh && !s.kh.tu.length && !s.kh.np.length) s.kh = null; }      // bài kiểm tra 3 bài. Đạt thì mở bài mới ngay
    else if (e.k === 'bt') { s.bt = s.bt || {}; s.bt[e.n] = Math.max(s.bt[e.n] || 0, e.d); }                       // làm xong bài tập của bài n
    else if (e.k === 'them') { if (s.kh && [...s.kh.tu, ...s.kh.np].every(k => s.m[k]) && duBt(s)) s.kh = null; else doi = false; }   // học thêm 1 bài trong ngày: phải làm xong bài tập của hôm nay
    else if (e.k === 'bo') s.bo = e.b ? 1 : 0;           // bỏ qua phần học đọc (bảng chữ, phát âm)
    else if (e.k === 'vuot') doi = vuot(s, e, t);
    else if (e.k === 'kp') { if (s.loi[e.m]) delete s.loi[e.m]; else doi = false; }
    else if (e.k === 'tl') tl(s, e, t, d); else doi = false;
    s.ev.push(e.id); if (s.ev.length > 400) s.ev = s.ev.slice(-300); s.rev++; return doi;
  }
  /* Danh sách hôm nay bốc theo cách cũ (xáo trộn) mà chưa đụng tới mục nào: cho xếp lại theo thứ tự mới */
  const xepLai = (s, e) => !!(e.v && s.kh && (s.kh.v || 1) < e.v && s.kh.d === e.d && !Object.keys(s.kh.x).length && !DS(s.kh).some(k => s.m[k]));
  const trong = (s, k) => (k in s.cu ? s.cu : s.kh && DS(s.kh).includes(k) ? s.kh.x : null);
  function xong(s, k, t, d) { s.m[k] = [1, t + HEN[1], t, (s.kn && s.kn[k]) || {}]; if (s.kn) delete s.kn[k]; if (s.kh && k in s.kh.x) s.kh.x[k] |= 3; delete s.cu[k]; const q = tkNgay(s, d); if (k[0] === 'c') q[4] = (q[4] || 0) + 1; else q[k[0] === 'g' ? 1 : 0]++; }
  /* Học vượt: đã làm đúng từ 90% bài kiểm tra thì cả phần đó coi như đã học, vào lịch ôn từ cấp 4. Ngày ôn rải đều 30 ngày để không dồn một lúc */
  const DAT = .9;
  function vuot(s, e, t) {
    const L = e.ds.filter(k => !s.m[k]); if (!L.length) return false; s.vu = (s.vu || 0) + L.length; L.forEach((k, i) => { s.m[k] = [4, t + 4320 + ((e.i || 0) + i) % 27 * 1440, t, (s.kn && s.kn[k]) || {}]; if (s.kn) delete s.kn[k]; delete s.cu[k]; });
    const W = s.kh ? DS(s.kh).filter(k => k[0] === 't') : [], V = new Set(L); if (W.some(k => V.has(k)) && W.every(k => s.m[k])) s.kh = null; return true;           // từ của hôm nay nằm trong phần vừa vượt: bốc bài mới
  }
  function tl(s, e, t, d) {
    const k = e.m, dung = e.d && !e.g, X = s.m[k];
    if (e.src !== 'dau' && e.src !== 'boss' && !e.sua && e.d !== null) {  // thống kê kỹ năng: chỉ lần đầu của câu độc lập, giữ 10 lần gần nhất
      const K = X ? (X[3] = X[3] || {}) : ((s.kn = s.kn || {})[k] = s.kn[k] || {}), a = K[e.s] || ['', 0]; K[e.s] = [(a[0] + (dung ? 1 : 0)).slice(-10), t];
      const g = tkNgay(s, d)[3], b = g[e.s] || [0, 0]; g[e.s] = [b[0] + (dung ? 1 : 0), b[1] + 1];
    }
    if (e.src === 'moi') { const c = trong(s, k); if (c && !X && dung) { c[k] = (c[k] || 0) | (NHAN[e.s] || 2); if ((c[k] & 3) === 3) xong(s, k, t, d); } }
    if (e.src === 'on' && X && !e.sua && toiHan(X, t) && e.d !== null) {   // đúng 1 lượt cho mỗi hạn ôn
      { const nk = nkNgay(s, d); if (ngayVN(X[2]) < d) nk.o++; else if (!dung && X[0] === 1 && nk.s.length < 200 && !nk.s.includes(k)) nk.s.push(k); }
      const c0 = X[0]; X[0] = dung ? Math.min(7, c0 + 1) : e.d ? c0 : Math.max(1, c0 - 2); X[1] = t + (dung ? HEN[X[0]] : HEN[1]); X[2] = t; tkNgay(s, d)[2]++;
      const L = s.loi[k]; if (L && dung && ++L[4] >= 2) delete s.loi[k];                              // khắc phục sau 2 lần đúng ở 2 lượt ôn khác nhau
    }
    if (e.src === 'luyen' && dung && !X && !e.sua && s.loi[k] && ++s.loi[k][4] >= 2) delete s.loi[k];   // mục chưa vào lịch ôn: luyện lại đúng 2 lần là xong
    if (e.src === 'boss' && e.d) { delete s.loi[k]; if (!s.m[k] && !e.o) { s.m[k] = [1, t + HEN[1], t, {}]; delete s.cu[k]; if (k[0] !== 'c') tkNgay(s, d)[k[0] === 't' ? 0 : 1]++; } }   // hạ được câu sai: ra khỏi sổ lỗi, vào sổ từ
    if (!e.d && !e.sua && !CAU[e.s]) { const L = s.loi[k] || [0]; s.loi[k] = [L[0] + 1, t, e.s, e.ch || '', 0, e.l || 'chon']; }
  }
  /* Hạn từ 1 ngày trở lên tính theo ngày: tới ngày đó là ôn được từ đầu ngày, không phải chờ đúng giờ. Cách lần trước ít nhất 6 tiếng để người học quanh nửa đêm không ôn dồn */
  const toiHan = (x, phut) => x[1] <= phut || (x[0] > 1 && phut - x[2] >= 360 && ngayVN(x[1]) <= ngayVN(phut));
  const denHan = (s, phut) => Object.keys(s.m).filter(k => toiHan(s.m[k], phut)).sort((a, b) => s.m[a][1] - s.m[b][1]);
  const tiLe = a => { const n = a ? a[0].length : 0; return { d: a ? [...a[0]].filter(x => x === '1').length : 0, n, du: n >= MIN3 }; };
  /* Chọn kỹ năng để ôn: kỹ năng đủ dữ liệu có tỉ lệ đúng thấp nhất. Chưa đủ dữ liệu, hoặc kỹ năng đã đo đều tốt, thì thăm dò kỹ năng ít làm nhất */
  function kyNang(s, k, co) {
    const K = so2(s, k), A = co.map(x => ({ x, ...tiLe(K[x]), t: K[x] ? K[x][1] : 0 })), du = A.filter(a => a.du).sort((a, b) => a.d / a.n - b.d / b.n || a.t - b.t), it = A.filter(a => !a.du).sort((a, b) => a.n - b.n || a.t - b.t);
    if (it.length && (!du.length || du[0].d / du[0].n >= .8)) return it[0].x; return du.length ? du[0].x : co[0];
  }
  const tienDo = s => { const K = s.kh, x = A => A.filter(k => s.m[k]).length; return K ? { tu: x(K.tu), soTu: K.tu.length, np: x(K.np), soNp: K.np.length, cau: x(K.cau || []), soCau: (K.cau || []).length, ct: K.ct, con: DS(K).filter(k => !s.m[k]), cu: Object.keys(s.cu) } : null; };

  /* ---------- NHIỆM VỤ MỖI NGÀY ----------
   * viec: việc phải làm để kịp tiến độ. them: việc thêm khi đã xong hết (học vượt). Mỗi việc: { k, xong, khoa, a: đã làm, n: tổng, phut: cả việc, con: còn lại }.
   *   pa  bảng chữ, phát âm (người mới)      on  ôn mục cũ tới hạn, tối đa TOI_ON mục     moi  bài mới (bu: bài học bù)      bt  bài tập của bài đó
   *   kt  kiểm tra sau mỗi 3 bài              ht, tr  hội thoại, bài đọc                    boss  đánh trùm khi sổ lỗi nhiều    on2  ôn lại mục vừa học, sau 10 phút
   *   vd  ôn từ đã lưu khi xem video (public/tu-video.js), chỉ có khi có từ tới hạn
   *   de, thi  đề ôn tập, thi thử (học hết cấp)                                             tc  trò chuyện     them  mời học bài tiếp theo
   * Xếp lịch theo nhóm 3 bài: ngày 1 hội thoại và đánh trùm, ngày 2 bài đọc, ngày 3 kiểm tra (không thêm việc khác). Chậm thì mỗi ngày bù thêm 1 lượt bài, không dồn hết vào một hôm. */
  const TOI_ON = 100, GIAY = { t: 40, g: 110, c: 60, on: 8 }, PHUT = { ht: 4, tr: 4, tc: 5, boss: 4, pa: 5, kt: 5, de: 15, thi: 40 };
  function nhiemVu(s, B, set, phut, o = {}) {
    const d = ngayVN(phut), nk = s.nk && s.nk.d === d ? s.nk : nkMoi(s, d), w = nk.w, kh = s.kh && s.kh.d >= d ? s.kh : rutBai(s, B, phut), KH = DS(kh), toc = o.toc || 1, len = B.length, viec = [], them = [];
    const lam = (L, k, x) => { const v = { k, xong: false, khoa: false, a: 0, n: 1, ...x }; v.phut = (x.phut || PHUT[k] || 0) * toc; v.con = v.xong ? 0 : v.phut * (1 - Math.min(1, v.a / Math.max(1, v.n))); L.push(v); return v; };
    const giay = L => L.reduce((a, k) => a + GIAY[k[0]], 0) / 60, i = viTri(s, B) < 0 ? len : viTri(s, B), th = canThi(s, B), dn = demNguoc(s, set, i, phut);
    // các lượt bài của hôm nay: lượt cuối là danh sách đang học
    const luot = nk.n.map(b => ({ b, ds: b.filter(j => B[j]).flatMap(j => [...B[j].w, ...B[j].g]) })), cuoi = luot[luot.length - 1], cung = (a, b) => a.length === b.length && a.every((x, j) => x === b[j]); if (KH.length) { if (cuoi && cung(cuoi.b, kh.b || [])) cuoi.ds = KH; else luot.push({ b: kh.b || [], ds: KH }); luot[luot.length - 1].nay = 1; }
    for (const l of luot) { l.a = l.ds.filter(k => s.m[k]).length; l.xong = l.a === l.ds.length && !(l.nay && Object.keys(s.cu).length); const co = new Set(l.ds); l.het = l.b.filter(j => B[j] && [...B[j].w, ...B[j].g].every(k => s.m[k] || co.has(k))); }   // het: những bài học trọn trong lượt này
    const xongNay = new Set(luot.flatMap(l => l.b)); const daHoc = [...xongNay].filter(j => B[j] && baiXong(s, B[j])).length, cham0 = Math.max(0, dn.nen - (i - daHoc)), can = 1 + (cham0 ? 1 : 0);
    // chưa rút tới (đang chờ kiểm tra, hoặc lượt học bù): đoán trước bài sẽ học để hiện sẵn trong danh sách
    let tiep = Math.max(i, ...luot.flatMap(l => l.b.map(j => j + 1))); while (luot.length < can && tiep < len) { luot.push({ b: [tiep], ds: [...B[tiep].w, ...B[tiep].g, ...B[tiep].s.slice(0, 1)], a: 0, xong: false, cho: 1, het: s.nh === 'nhe' ? [] : [tiep] }); tiep++; }
    const nhom = l => [...new Set(l.het.filter(j => j % KHOI === KHOI - 1 || j === len - 1).map(j => Math.floor(j / KHOI)))], daXep = new Set(luot.flatMap(nhom));
    const thi = (L, n, x) => lam(L, 'kt', { nhom: n, xong: quaKT(s, n), ...x }), xepLuot = (L, l, j) => { const truoc = L.some(v => !v.xong && ['moi', 'bt', 'kt'].includes(v.k)); lam(L, 'moi', { b: l.b, bu: j > 0 && j < can, a: l.a, n: l.ds.length, dem: ['t', 'g', 'c'].map(c => l.ds.filter(k => k[0] === c).length), xong: l.xong, khoa: !!l.cho && truoc, cho: l.cho, phut: giay(l.ds) }); if (l.het.length) lam(L, 'bt', { b: l.het, xong: l.het.every(x => (s.bt || {})[x] != null), khoa: !l.xong, phut: l.het.reduce((a, x) => { const n = B[x].w.length; return a + (9 + Math.min(9, n) + Math.min(6, n)) * 16 / 60; }, 0) }); for (const n of nhom(l)) thi(L, n, { khoa: th !== n && !quaKT(s, n) }); };
    if (o.pa > 0 || w.pa || w.nt) { const a = Math.max(w.pa || 0, w.nt || 0), n = Math.min(2, a + (o.pa || 0)); if (n) lam(viec, 'pa', { a: Math.min(a, n), n, xong: a >= n, phut: n * PHUT.pa }); }
    if (o.vd && o.vd.con + o.vd.da) { const n = Math.min(30, o.vd.con + o.vd.da); lam(viec, 'vd', { a: Math.min(n, o.vd.da), n, xong: !o.vd.con || o.vd.da >= n, phut: n * GIAY.on / 60 }); }
    const trongB = new Set(B.flatMap(b => [...b.w, ...b.g])), han = denHan(s, phut).filter(k => k[0] === 'c' || trongB.has(k)), cu = han.filter(k => ngayVN(s.m[k][2]) < d).length, nOn = Math.min(TOI_ON, nk.o + cu); if (nOn) lam(viec, 'on', { a: Math.min(nk.o, nOn), n: nOn, du: cu, xong: nk.o >= nOn, phut: nOn * GIAY.on / 60 });
    for (const n of new Set([...nk.kt, ...(th >= 0 ? [th] : [])])) if (!daXep.has(n) && (!luot.length || n * KHOI < Math.min(...luot.map(l => l.b[0] || 0), len))) thi(viec, n, {});       // còn nợ bài kiểm tra từ hôm trước
    const chinh = luot.slice(0, can), phu = luot.slice(can), L0 = chinh[0]; chinh.forEach((l, j) => xepLuot(viec, l, j));
    const ngay3 = L0 && L0.het.length ? L0.het[0] % KHOI : -1, coKt = chinh.some(l => nhom(l).length), bai = L0 && L0.het.length ? L0.het[0] : Math.max(0, i - 1); let nghe = '';
    if (L0 && L0.het.length && !coKt) { nghe = ngay3 === 1 ? 'tr' : 'ht'; lam(viec, nghe, { bai, xong: !!w[nghe], khoa: !L0.xong }); }
    const trum = !coKt && (nk.l >= 15 || (nk.l >= 5 && (ngay3 === 0 || !L0))); if (trum) lam(viec, 'boss', { xong: !!w.boss, loi: Object.keys(s.loi).length });
    if (!L0 && i >= len && th < 0) { if (o.de > 0 || w.on) lam(viec, 'de', { xong: !!w.on }); else if (o.thi || w.thi) lam(viec, 'thi', { xong: !!w.thi }); }
    // mục vừa học: ôn lần đầu sau 10 phút. Mục của phần học thêm thì tính riêng
    const rieng = new Set(phu.flatMap(l => l.ds)), vua = Object.keys(s.m).filter(k => s.m[k][0] === 1 && ngayVN(s.m[k][2]) === d && !nk.s.includes(k)), v2 = vua.filter(k => !rieng.has(k)), v3 = vua.filter(k => rieng.has(k)), doi = L => (L.length ? Math.max(0, Math.min(...L.map(k => s.m[k][1])) - phut) : 0), hoc = chinh.every(l => l.xong), nMoi = chinh.reduce((a, l) => a + l.ds.length, 0);
    if (nMoi) lam(viec, 'on2', { n: nMoi, a: hoc ? nMoi - Math.min(nMoi, v2.length) : 0, con2: v2.length, doi: doi(v2), xong: hoc && !v2.length, khoa: !hoc && !v2.length, phut: nMoi * GIAY.on / 60 });
    const xong = viec.every(v => v.xong), ranh = viec.every(v => v.xong || (v.k === 'on2' && v.doi > 0));     // ranh: chỉ còn chờ 10 phút để ôn lại
    phu.forEach(l => xepLuot(them, l, 9)); if (v3.length) lam(them, 'on2', { n: v3.length, con2: v3.length, doi: doi(v3), phut: v3.length * GIAY.on / 60 });
    if (i < len && th < 0 && !them.some(v => !v.xong && v.k !== 'on2') && ranh) lam(them, 'them', { b: [i], phut: giay([...B[i].w, ...B[i].g, 'c']), nhieu: phu.length >= 2 });
    if (len && (i || hoc)) { const b2 = luot.length ? luot[luot.length - 1].b.slice(-1)[0] || 0 : Math.max(0, i - 1); for (const k of ['ht', 'tr', 'tc']) if (k !== nghe) lam(them, k, { bai: Math.min(len - 1, b2), xong: !!w[k] }); } if (!trum && (w.boss || Object.keys(s.loi).length)) lam(them, 'boss', { xong: !!w.boss, loi: Object.keys(s.loi).length });
    const tong = (L, x) => L.reduce((a, v) => a + v[x], 0); return { viec, them, xong: xong && viec.length > 0, ranh, dn, cham0, i, xongViec: viec.filter(v => v.xong).length, phut: Math.round(tong(viec, 'phut')), con: Math.max(xong ? 0 : 1, Math.round(tong(viec, 'con'))), themXong: them.filter(v => v.xong).length, tiep: viec.find(v => !v.xong && !v.khoa && !(v.k === 'on2' && v.doi > 0)) || null };
  }

  /* Chấm nghĩa tiếng Việt người học tự gõ. Trả về 2 = đúng, 1 = gần đúng (thiếu dấu, sai 1 chữ), 0 = sai. Chỉ cần đúng một nghĩa của từ */
  const boDau = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'), DAU1 = /^(cái|con|chiếc|quả|trái|cây|người|sự|việc|cuộc|nỗi|niềm|món|bị|được|thì|là|một|những|các|cô|ông|bà|anh|chị)\s+(?=\S)/;
  const gonNghia = s => { let x = String(s || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim(); for (let i = 0; i < 2; i++) x = x.replace(DAU1, ''); return x; };
  function khac(a, b) { const m = a.length, n = b.length; if (Math.abs(m - n) > 3) return 9; let t = Array.from({ length: n + 1 }, (_, i) => i); for (let i = 1; i <= m; i++) { const u = [i]; for (let j = 1; j <= n; j++) u[j] = Math.min(t[j] + 1, u[j - 1] + 1, t[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); t = u; } return t[n]; }
  function dungNghia(nghia, go) {
    const g = gonNghia(go); if (!g) return 0; const N = []; const ngoac = String(nghia).replace(/[(（][^)）]*[)）]/g, ' '); for (const s of ngoac.split(/[,;/]|\bhoặc\b/)) { const x = gonNghia(s); if (x) N.push(x); } const ca = gonNghia(ngoac); if (ca) N.push(ca); const B = go.split(/[,;/]/).map(gonNghia).filter(Boolean); let tot = 0;
    for (const a of [...B, g]) for (const n of N) {
      if (a === n) return 2; const x = boDau(a), y = boDau(n), khongDau = x === a; if (x === y) { tot = Math.max(tot, 1); continue; }
      if (y.length > 4 && khac(khongDau ? x : a, khongDau ? y : n) <= (y.length > 9 ? 2 : 1)) { tot = Math.max(tot, 1); continue; }
      const p = (khongDau ? x : a).split(' '), q = (khongDau ? y : n).split(' '), c = q.filter(w => p.includes(w)).length; if (c / q.length >= .6 && c / p.length >= .5 && c > 1) tot = Math.max(tot, 1); else if (q.length === 1 && p.length <= 3 && p.includes(q[0]) && q[0].length > 2) tot = Math.max(tot, 1);
    } return tot;
  }

  /* ---------- lọc dữ liệu lạ (máy chủ dùng) ---------- */
  const ID = /^[tgc][\w-]{4}$/, nguyen = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || 0));
  function sach(e, nay) {
    if (!e || typeof e !== 'object' || !/^[\w-]{6,24}$/.test(e.id)) return null; const o = { id: e.id, t: nguyen(e.t, nay - 43200, nay), k: e.k }, ds = a => (Array.isArray(a) ? [...new Set(a.filter(x => typeof x === 'string' && ID.test(x)))].slice(0, 80) : []);
    if (e.k === 'kh') { o.d = ngayVN(o.t); o.tu = ds(e.tu).filter(x => x[0] === 't'); o.np = ds(e.np).filter(x => x[0] === 'g'); o.cau = ds(e.cau).filter(x => x[0] === 'c').slice(0, 4); o.ct = [0, 1, 2].map(i => nguyen(e.ct && e.ct[i], 0, 80)); if (e.v === 2 || e.v === 3) o.v = e.v; if (e.v === 4) { o.v = 4; o.b = (Array.isArray(e.b) ? e.b : []).slice(0, 6).map(x => nguyen(x, 0, 999)); } return o; }
    if (e.k === 'kt' || e.k === 'bt') { o.n = nguyen(e.n, 0, 999); o.d = nguyen(e.d, 0, 100); return o; } if (e.k === 'them') return o;
    if (e.k === 'pa') { o.n = nguyen(e.n, 0, 30); return o; } if (e.k === 'lam') { if (!LAM.includes(e.w)) return null; o.w = e.w; return o; }
    if (e.k === 'nhip') { o.v = NHIP[e.v] ? e.v : 'vua'; return o; }
    if (e.k === 'bo') { o.b = e.b ? 1 : 0; return o; } if (e.k === 'vuot') { o.ds = (Array.isArray(e.ds) ? [...new Set(e.ds.filter(x => typeof x === 'string' && ID.test(x)))] : []).slice(0, 120); o.i = nguyen(e.i, 0, 9999); return o.ds.length ? o : null; }
    if (!ID.test(e.m)) return null; o.m = e.m; if (['biet', 'xem', 'kp'].includes(e.k)) return o; if (e.k !== 'tl' || !KN[e.s] || !['moi', 'on', 'luyen', 'dau', 'bt', 'kt', 'boss'].includes(e.src)) return null;
    o.s = e.s; o.src = e.src; o.d = e.d === null ? null : e.d ? 1 : 0; if (e.g) o.g = 1; if (e.sua) o.sua = 1; if (e.o) o.o = 1; if (e.ch) o.ch = String(e.ch).slice(0, 80); if (['go', 'chon', 'het'].includes(e.l)) o.l = e.l; return o;
  }
  /* Nhập tiến độ khách vào tài khoản: giữ nguyên mọi thứ tài khoản đã có, chỉ thêm mục còn thiếu */
  function gop(s, g, nay) {
    if (!g || typeof g !== 'object') return s; const O = o => (o && typeof o === 'object' ? o : {}), KNs = K => { const r = {}; for (const x in KN) if (O(K)[x] && /^[01]{1,10}$/.test(K[x][0])) r[x] = [K[x][0], nguyen(K[x][1], 0, nay)]; return r; }; let n = 0;
    for (const k of Object.keys(O(g.m)).slice(0, 6000)) { const x = g.m[k]; if (ID.test(k) && Array.isArray(x) && !s.m[k]) { s.m[k] = [nguyen(x[0], 1, 7), nguyen(x[1], 0, nay + 129600), nguyen(x[2], 0, nay), KNs(x[3])]; delete s.cu[k]; n++; } }
    for (const k of Object.keys(O(g.loi)).slice(0, 3000)) { const x = g.loi[k]; if (ID.test(k) && Array.isArray(x) && !s.loi[k] && KN[x[2]]) s.loi[k] = [nguyen(x[0], 1, 999), nguyen(x[1], 0, nay), x[2], String(x[3] || '').slice(0, 80), nguyen(x[4], 0, 1), ['go', 'chon', 'het'].includes(x[5]) ? x[5] : 'chon']; }
    for (const d of Object.keys(O(g.tk)).slice(-400)) { const x = g.tk[d]; if (/^\d{4}-\d\d-\d\d$/.test(d) && Array.isArray(x) && !s.tk[d]) { const q = {}; for (const y in KN) if (O(x[3])[y]) q[y] = [nguyen(x[3][y][0], 0, 9999), nguyen(x[3][y][1], 0, 9999)]; s.tk[d] = [nguyen(x[0], 0, 999), nguyen(x[1], 0, 999), nguyen(x[2], 0, 9999), q]; if (x[4]) s.tk[d][4] = nguyen(x[4], 0, 999); } }
    for (const a of ['kt', 'bt']) for (const n of Object.keys(O(g[a])).slice(0, 999)) if (/^\d{1,3}$/.test(n)) { s[a] = s[a] || {}; s[a][n] = Math.max(s[a][n] || 0, nguyen(g[a][n], 0, 100)); } if (g.vu && !s.vu) s.vu = nguyen(g.vu, 0, 9999); if (!s.lt && g.lt && /^\d{4}-\d\d-\d\d$/.test(g.lt.d) && NHIP[g.lt.nh]) s.lt = { d: g.lt.d, b: nguyen(g.lt.b, 0, 999), nh: g.lt.nh };
    if (g.bo) s.bo = 1; if (Array.isArray(g.pa)) s.pa = [...new Set([...(s.pa || []), ...g.pa.slice(0, 40).map(x => nguyen(x, 0, 30))])];
    const H = O(g.kh); if (!s.kh && /^\d{4}-\d\d-\d\d$/.test(H.d)) { const e = sach({ id: 'gopgop', t: nay, k: 'kh', tu: H.tu, np: H.np, cau: H.cau, ct: H.ct, v: H.v, b: H.b }, nay); s.kh = { d: H.d, tu: e.tu, np: e.np, cau: e.cau, ct: e.ct, x: {}, ...(e.v ? { v: e.v } : {}), ...(e.b ? { b: e.b } : {}) }; for (const k of DS(e)) if (O(H.x)[k]) s.kh.x[k] = nguyen(H.x[k], 0, 7); }
    for (const k of Object.keys(O(g.cu)).slice(0, 500)) if (ID.test(k) && !s.m[k] && !(k in s.cu)) s.cu[k] = nguyen(g.cu[k], 0, 3);
    if (VAO[s.set] && (g.nv || !g.xl) && Object.keys(O(g.m)).length) s.nv = 1; for (const k of Object.keys(O(g.di)).slice(0, 2000)) { const x = g.di[k]; if (ID.test(k) && Array.isArray(x) && !(s.di || {})[k]) (s.di = s.di || {})[k] = [nguyen(x[0], 1, 7), nguyen(x[1], 0, nay + 129600), nguyen(x[2], 0, nay), KNs(x[3])]; }
    chuyen(s); s.rev++; s.gop = n; return s;
  }
  return { nhiemVu, MOI_NGAY, toiHan, TOI_ON, SOBAI, KHOI, QUA, baiXong, viTri, canThi, duBt, quaKT, rutBai, phanTram, demNguoc, soNgay, DAT, THANG, NHANH, NHIP, HEN, KN, loTrinh, chiTieu, ngayVN, moi, rut, ap, denHan, tiLe, kyNang, tienDo, sach, gop, trong, xepLai, dungNghia, chuyen, nhanTu, sangCap, CHUYEN, DOICHO, NANGCAO, nangCao };
});
