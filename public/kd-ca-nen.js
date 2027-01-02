/* KỸ SƯ ĐIỆN: máy sinh ca hỏng. Lấy một tủ điện lành, liệt kê mọi kiểu hỏng có thể (từng dây, từng tiếp điểm, từng cuộn, chỉnh sai, lỗi cơ khí, lỗi nguồn),
 * làm hỏng một hoặc hai chỗ rồi chạy mạch để biết triệu chứng. Không có DOM nên chạy thử được bằng Node. Ghi chú: tools/ky-su-dien/DOC.md */
(function () {
  'use strict';
  const KD = window.KD, VC = KD.VC, { MT, dol, dsDOL, KTDOL, KTI, bat, chon } = VC, { abs, min } = Math, viec = id => KD.VIEC.find(v => v.id === id), b4 = (a, b, c, d) => [a, b, c, d];

  /* ================= CÁC TỦ LÀNH ================= */
  const ben = { t: b4('Chạy liên tục 60 giây không nhảy, không nóng quá', 'Runs 60 s without tripping or overheating', '60秒連続運転で異常なし', '连续运行60秒不跳闸不过热'), sai: b4('Chạy một lúc thì bảo vệ cắt hoặc dòng vượt định mức. Xem lại mức chỉnh, số pha, tải cơ.', 'It trips after a while or draws too much. Check settings, phases and mechanical load.', 'しばらくすると停止。設定・欠相・機械負荷を確認。', '运行一段时间后跳闸或过流。检查整定、缺相、机械负载。') };
  const KTB = (st, tai = 'M1') => ({ ...ben, f: m => { bat(m, ...Object.keys(m.d).filter(i => /^(cb|rcd)$/.test(m.d[i].l))); m.chay(.4); if (/^S/.test(st)) m.nhan9(st); else if (m.d.S1 && m.d.S1.l === 'xoay') m.dat('S1', { vt: 1 }); m.chay(60); const d = m.d[tai]; return !d.chay && !d.lech && abs(d.n) > (m.d.A1 ? .8 : .9) && d.i < d.iw * 1.15 && !Object.values(m.d).some(q => q.nhay); } });
  const nhom3 = (i, t4, pw) => ({ id: i, l: 'tai', hinh: 'den', pw, ben: 1, ten: t4 });
  const BOM = q => dol(q, { ds: dsDOL(q, [{ id: 'S2', l: 'xoay', nhan: 'MAN · 0 · AUTO' }, { id: 'B1', l: 'ct1', nhan: 'FLOAT' }, { id: 'H2', l: 'den', nhan: 'FAULT', mau: '#ff5a3c' }]), cua: ['S2', 'S1', 'S0', 'H1', 'H2'], ngoai: ['M1', 'B1'], dk: [{ a: 'Q2:2', b: 'NG:N', m: [{ s: [['F1:95-96', 'S0:11-12', { s: [['S2:13-14', { s: [['S1:13-14'], ['KM1:13-14']] }], ['S2:23-24', 'B1:L-1']] }, { s: [['KM1:A1-A2'], ['H1:X1-X2']] }], ['F1:97-98', 'H2:X1-X2']] }] }] });
  const LO = { s: 4, sdk: 1, ds: [{ id: 'NG', l: 'nguon3' }, { id: 'Q1', l: 'cb', p: 3, in: 20, c: 'C' }, { id: 'Q2', l: 'cb', p: 1, in: 4, c: 'C' }, { id: 'KM1', l: 'ctt', ie: 25 }, { id: 'XN', l: 'cau', n: 6 }, { id: 'S0', l: 'nut', nc: 1, nhan: 'STOP' }, { id: 'S1', l: 'nut', no: 1, nhan: 'START' }, { id: 'H1', l: 'den', nhan: 'HEAT' }, ...[1, 2, 3].map(i => ({ id: 'R' + i, l: 'tai', hinh: 'nuoc', pw: 3000, ben: 1, ten: b4('Thanh đốt ' + i, 'Heater ' + i, 'ヒーター' + i, '加热管' + i) }))], hang: [['NG', 'Q1', 'Q2'], ['KM1', 'XN']], cua: ['S1', 'S0', 'H1'], ngoai: ['R1', 'R2', 'R3'], cotTai: 3,
    luoi: ['p NG:L1 Q1:1 Q2:1', 'p NG:L2 Q1:3', 'p NG:L3 Q1:5', 'p Q1:2 KM1:1', 'p Q1:4 KM1:3', 'p Q1:6 KM1:5', 'p KM1:2 R1:L', 'p KM1:4 R2:L', 'p KM1:6 R3:L', 'n NG:N XN:* R1:N R2:N R3:N', 'e NG:PE R1:PE', 'e R1:PE R2:PE', 'e R2:PE R3:PE'], so: { NG: [0, 0], Q1: [0, 1], Q2: [1, 1], KM1: [0, 2], R1: [0, 3], R2: [1, 3], R3: [2, 3] }, dk: [{ a: 'Q2:2', b: 'NG:N', m: ['S0:11-12', { s: [['S1:13-14'], ['KM1:13-14']] }, { s: [['KM1:A1-A2'], ['H1:X1-X2']] }] }] };
  const KHO = { s: 2.5, sdk: 1, ds: [{ id: 'NG', l: 'nguon3' }, { id: 'Q1', l: 'cb', p: 3, in: 16, c: 'C' }, { id: 'Q2', l: 'cb', p: 1, in: 4, c: 'C' }, { id: 'KM1', l: 'ctt' }, { id: 'XN', l: 'cau', n: 6 }, { id: 'S1', l: 'ct1', nhan: 'LIGHT' }, nhom3('H1', b4('Dãy đèn A (12 bộ)', 'Lamp row A (12)', '照明列A(12台)', '灯排A(12盏)'), 1200), nhom3('H2', b4('Dãy đèn B (8 bộ)', 'Lamp row B (8)', '照明列B(8台)', '灯排B(8盏)'), 800), nhom3('H3', b4('Dãy đèn C (4 bộ)', 'Lamp row C (4)', '照明列C(4台)', '灯排C(4盏)'), 400)], hang: [['NG', 'Q1', 'Q2'], ['KM1', 'XN']], ngoai: ['S1', 'H1', 'H2', 'H3'], cotTai: 4,
    luoi: ['p NG:L1 Q1:1 Q2:1', 'p NG:L2 Q1:3', 'p NG:L3 Q1:5', 'p Q1:2 KM1:1', 'p Q1:4 KM1:3', 'p Q1:6 KM1:5', 'p KM1:2 H1:L', 'p KM1:4 H2:L', 'p KM1:6 H3:L', 'n NG:N XN:* H1:N H2:N H3:N KM1:A2', 'd Q2:2 S1:L', 'd S1:1 KM1:A1', 'e NG:PE H1:PE', 'e H1:PE H2:PE', 'e H2:PE H3:PE'], so: { NG: [0, 0], Q1: [0, 1], Q2: [2, 1], KM1: [0, 2], S1: [2, 2], H1: [0, 3], H2: [1, 3], H3: [2, 3] } };
  const sang = (m, L) => L.every(i => m.d[i].sang > .8 && m.d[i].sang < 1.25);
  const T9 = (a, f, sai) => ({ t: a, f, sai });
  const KTBOM = [T9(b4('MAN: nhấn START chạy và tự giữ', 'MAN: START runs and holds', 'MAN:STARTで運転・自己保持', '手动:按START运行并自锁'), m => { bat(m, 'Q1', 'Q2'); m.dat('S2', { vt: 1 }); m.nhan9('S1'); m.chay(3); return m.d.M1.n > .9 && m.d.KM1.hut && m.d.H1.sang > .5; }), T9(b4('STOP dừng được máy', 'STOP stops it', 'STOPで停止', 'STOP可停机'), m => { bat(m, 'Q1', 'Q2'); m.dat('S2', { vt: 1 }); m.nhan9('S1'); m.chay(1); const a = m.d.KM1.hut; m.nhan9('S0'); m.chay(.5); return a && !m.d.KM1.hut; }), T9(b4('AUTO: phao báo cạn thì bơm chạy, đầy thì dừng', 'AUTO: float low starts, full stops', 'AUTO:渇水で運転、満水で停止', '自动:低水位启动,满水停止'), m => { bat(m, 'Q1', 'Q2'); m.dat('S2', { vt: 2 }).dat('B1', { on: 1 }).chay(3); const a = m.d.M1.n > .9; m.dat('B1', { on: 0 }).chay(1); return a && !m.d.KM1.hut; }), T9(b4('Quá tải: máy dừng, đèn FAULT sáng', 'Overload: stops, FAULT lamp on', '過負荷:停止し故障灯点灯', '过载:停机且故障灯亮'), m => { bat(m, 'Q1', 'Q2'); m.dat('F1', { nhay: 1 }).chay(.5); return m.d.H2.sang > .5; }), KTI, { ...KTB('x'), f: m => { bat(m, 'Q1', 'Q2'); m.dat('S2', { vt: 2 }).dat('B1', { on: 1 }).chay(60); return m.d.M1.n > .9 && m.d.M1.i < m.d.M1.iw * 1.15 && !m.d.F1.nhay && m.d.Q1.on; } }];
  const KTLO = [T9(b4('START: cả ba thanh đốt nóng, đèn HEAT sáng', 'START: all three heaters on, lamp on', 'START:3本とも加熱、灯点灯', 'START:三根加热管都工作,灯亮'), m => { bat(m, 'Q1', 'Q2'); m.nhan9('S1'); m.chay(1); return sang(m, ['R1', 'R2', 'R3']) && m.d.H1.sang > .5; }), T9(b4('STOP: cả ba thanh đốt hết điện', 'STOP: all heaters dead', 'STOP:全て無電圧', 'STOP:三根都断电'), m => { bat(m, 'Q1', 'Q2'); m.nhan9('S1'); m.chay(1); const a = m.d.KM1.hut; m.nhan9('S0'); m.chay(.5); return a && ['R1', 'R2', 'R3'].every(i => m.d[i].sang < .02); }), T9(b4('Chạy 30 giây không nhảy', 'Runs 30 s without tripping', '30秒運転', '运行30秒不跳闸'), m => { bat(m, 'Q1', 'Q2'); m.nhan9('S1'); m.chay(30); return m.d.Q1.on && m.d.Q2.on && m.d.KM1.hut; })];
  const KTKHO = [T9(b4('Bật công tắc: cả ba dãy đèn sáng bình thường', 'Switch on: all three rows normal', '入:3列とも正常点灯', '合开关:三排灯正常'), m => { bat(m, 'Q1', 'Q2'); m.dat('S1', { on: 1 }).chay(2); return sang(m, ['H1', 'H2', 'H3']); }), T9(b4('Tắt công tắc: tắt hết', 'Switch off: all off', '切:全消灯', '关开关:全灭'), m => { bat(m, 'Q1', 'Q2'); m.dat('S1', { on: 1 }).chay(.6); const a = m.d.KM1.hut; m.dat('S1', { on: 0 }).chay(.6); return a && ['H1', 'H2', 'H3'].every(i => m.d[i].sang < .02); })];
  const mo = o => ({ ...o, san: 'het', song: 1 });
  /* may: tên máy, ai: người báo, kieu: cách quan sát */
  KD.CA_NEN = [
    { id: 'bt', nh: 'cn', noi: 'nhamay', cap: 1, may: b4('Băng tải số 2', 'Conveyor 2', '2号コンベヤ', '2号输送带'), de: r => dol(chon(r, MT.slice(1, 4))), kt: () => [...KTDOL.slice(0, 4), KTI, KTB('S1')], st: 'S1', sp: 'S0' },
    { id: 'qh', nh: 'cn', noi: 'xuong', cap: 1, may: b4('Quạt hút bụi xưởng mộc', 'Wood-shop dust fan', '木工場の集塵機', '木工车间除尘风机'), de: r => dol(chon(r, MT.slice(2))), kt: () => [...KTDOL.slice(0, 4), KTI, KTB('S1')], st: 'S1', sp: 'S0' },
    { id: 'b2', nh: 'cn', noi: 'nhamay', cap: 2, may: b4('Bơm nước làm mát, hai hộp nút', 'Cooling pump, two stations', '冷却水ポンプ(2か所操作)', '冷却水泵(两地控制)'), v: 'cn2', kt: v => [...v.kt9.filter(k => k !== KTI), KTI, KTB('S1')], st: 'S1', sp: 'S0', st2: 'S3', sp2: 'S2' },
    { id: 'pb', nh: 'cn', noi: 'ktdien', cap: 2, may: b4('Bơm nước sinh hoạt tầng hầm', 'Basement water pump', '地下の給水ポンプ', '地下室生活水泵'), de: r => BOM(chon(r, MT.slice(1, 4))), kt: () => KTBOM, st: 'S1', sp: 'S0', man: 'S2' },
    { id: 'lo', nh: 'cn', noi: 'xuong', cap: 1, may: b4('Lò sấy điện trở', 'Resistance oven', '抵抗加熱炉', '电阻烘箱'), de: () => LO, kt: () => KTLO },
    { id: 'kho', nh: 'tn', noi: 'ktdien', cap: 1, may: b4('Đèn nhà kho', 'Warehouse lighting', '倉庫照明', '仓库照明'), de: () => KHO, kt: () => KTKHO },
    { id: 'nha', nh: 'tn', noi: 'nha', cap: 1, may: b4('Tủ điện căn hộ', 'Apartment board', '住戸の分電盤', '住户配电箱'), v: 'tn2' },
    { id: 'ct', nh: 'tn', noi: 'nha', cap: 1, may: b4('Đèn cầu thang hai công tắc', 'Two-way stair light', '階段の3路スイッチ', '楼梯双控灯'), v: 'tn1' },
    { id: 'cua', nh: 'cn', noi: 'nhamay', cap: 2, may: b4('Cửa cuốn kho hàng', 'Warehouse roller door', '倉庫シャッター', '仓库卷帘门'), v: 'cn3', st: 'S1', sp: 'S0', st2: 'S2' },
    { id: 'nen', nh: 'cn', noi: 'nhamay', cap: 3, may: b4('Máy nén khí sao – tam giác', 'Star-delta compressor', 'スターデルタ始動コンプレッサ', '星三角空压机'), v: 'cn4', st: 'S1', sp: 'S0', lau: 9 },
    { id: 'ats', nh: 'cn', noi: 'ktdien', cap: 3, may: b4('Tủ chuyển nguồn ATS', 'ATS panel', 'ATS盤', 'ATS双电源柜'), v: 'cn5' },
    { id: 'bte', kt: v => [...v.kt9, KTB('x')], nh: 'td', noi: 'nhamay', cap: 3, may: b4('Bơm tăng áp dùng biến tần', 'Booster pump on a drive', 'インバータ駆動ポンプ', '变频增压泵'), v: 'dc2' },
    { id: 'plc', nh: 'td', noi: 'xuong', cap: 3, may: b4('Trạm đếm sản phẩm dùng PLC', 'PLC counting station', 'PLCカウント装置', 'PLC计数站'), v: 'pl1' }
  ];
  /* dựng bản vẽ lành cho một tủ */
  const lam = (n, r) => { const v = n.v && viec(n.v), DE = n.de ? n.de(r) : v.de ? v.de(r, 'thi') : v.tu, ds = DE.ds.map(d => ({ ...d })), M1 = ds.find(d => d.l === 'motor'), q = i => ds.find(d => d.id === i); if (q('F1') && q('F1').l === 'nhiet' && M1) q('F1').dat = M1.iw; if (q('KT1')) q('KT1').t = 5; if (q('A1') && q('A1').l === 'bt') { q('A1').ts = { udm: 400, idm: M1.iw, fdm: 50, ndm: M1.nd, nguonlenh: 1, tang: 5, giam: 5, fmax: 50 }; q('A1').fdat = 45; } const dau = {}; for (const d of ds) if (/^(cb|rcd)$/.test(d.l)) dau[d.id] = { on: 1 }; return { DE: mo({ ...DE, ds, dau, loi: null }), kt: n.kt ? n.kt(v) : v.kt9 }; };

  /* ================= LIỆT KÊ KIỂU HỎNG ================= */
  const TEN = {
    ho: (a, b) => b4(`${a}: tiếp điểm ${b} không thông (cháy, mòn)`, `${a}: contact ${b} does not conduct (burnt, worn)`, `${a}:接点${b}が導通しない`, `${a}:触点${b}不通(烧蚀、磨损)`),
    dinh: (a, b) => b4(`${a}: tiếp điểm ${b} hàn dính, không nhả`, `${a}: contact ${b} welded shut`, `${a}:接点${b}が溶着`, `${a}:触点${b}粘连`),
    chap: (a, b) => b4(`${a}: tiếp điểm ${b} lúc ăn lúc không`, `${a}: contact ${b} is intermittent`, `${a}:接点${b}が断続的`, `${a}:触点${b}时通时断`),
    cuon: a => b4(`${a}: đứt cuộn hút A1–A2`, `${a}: coil A1–A2 open`, `${a}:コイルA1–A2断線`, `${a}:线圈A1–A2断`),
    dut: (a, b) => b4(`Dây ${a} → ${b} đứt ngầm trong vỏ`, `Wire ${a} → ${b} broken inside its insulation`, `電線${a}→${b}が被覆内で断線`, `导线${a}→${b}绝缘内断芯`),
    long: (a, b) => b4(`Đầu dây ${a} → ${b} lỏng, lúc ăn lúc không`, `Wire ${a} → ${b} loose, intermittent`, `電線${a}→${b}の緩み(断続)`, `导线${a}→${b}松动,时通时断`),
    dat: a => b4(`${a} chỉnh thấp hơn dòng trên biển máy`, `${a} set below nameplate current`, `${a}の設定が銘板電流より低い`, `${a}整定低于铭牌电流`),
    datcao: a => b4(`${a} chỉnh cao hơn dòng trên biển máy`, `${a} set above nameplate current`, `${a}の設定が銘板電流より高い`, `${a}整定高于铭牌电流`),
    gio: (a, b) => b4(`${a} đặt thời gian sai (${b} s)`, `${a} timer set wrong (${b} s)`, `${a}の設定時間が不適切(${b}秒)`, `${a}时间整定错误(${b}秒)`),
    mcuon: (a, b) => b4(`${a}: đứt cuộn dây ${b}1–${b}2`, `${a}: winding ${b}1–${b}2 open`, `${a}:巻線${b}1–${b}2断線`, `${a}:绕组${b}1–${b}2断`),
    mvo: (a, b) => b4(`${a}: cuộn ${b} chạm vỏ`, `${a}: winding ${b} shorted to frame`, `${a}:巻線${b}が地絡`, `${a}:绕组${b}碰壳`),
    ket: () => b4('Kẹt cơ khí ở máy, phần điện tốt', 'Machine mechanically jammed, electrics are fine', '機械の噛み込み。電気側は正常', '机械卡死,电气正常'),
    nang: () => b4('Tải cơ quá nặng (đầy liệu, bạc đạn khô), phần điện tốt', 'Mechanical overload (clogged, dry bearing), electrics are fine', '機械側の過負荷。電気側は正常', '机械过载(堵料、轴承缺油),电气正常'),
    mat: a => b4(`Nguồn tới mất pha ${a}, lỗi ở phía trên tủ`, `Incoming phase ${a} missing, fault is upstream`, `受電側の${a}相が欠相(上位側の故障)`, `进线缺${a}相,故障在上级`),
    nguoc: () => b4('Thứ tự pha nguồn tới bị đảo sau khi đấu lại cáp', 'Supply phase order reversed after cable work', 'ケーブル工事後に相順が逆', '电缆重接后进线相序反了'),
    thap: () => b4('Điện áp nguồn tới quá thấp', 'Supply voltage too low', '受電電圧が低すぎる', '进线电压过低'),
    matN: () => b4('Mất trung tính ở nguồn tới', 'Incoming neutral lost', '受電側の中性線断', '进线断零'),
    chay: a => b4(`${a} cháy, hở mạch`, `${a} burnt open`, `${a}が焼損・断線`, `${a}烧毁开路`),
    ro: a => b4(`${a} rò điện ra vỏ`, `${a} leaks to its frame`, `${a}が漏電`, `${a}对外壳漏电`),
    crhong: a => b4(`${a} không còn nhảy khi có dòng rò`, `${a} no longer trips on leakage`, `${a}が漏電で動作しない`, `${a}漏电时不动作`),
    lenh: a => b4(`${a}: nguồn lệnh đang để ở bàn phím`, `${a}: command source left on keypad`, `${a}:運転指令がパネルのまま`, `${a}:命令源仍设为面板`),
    fmax: a => b4(`${a}: tần số tối đa bị đặt 20 Hz`, `${a}: max frequency set to 20 Hz`, `${a}:上限周波数が20Hz`, `${a}:最高频率被设为20Hz`),
    npn: a => b4(`${a}: lắp nhầm cảm biến NPN thay cho PNP`, `${a}: NPN sensor fitted instead of PNP`, `${a}:PNPの代わりにNPNを取付け`, `${a}:误装NPN传感器代替PNP`)
  };
  const CK = [['1', '2'], ['3', '4'], ['5', '6']];
  /* mỗi kiểu hỏng: { k: mã, loai, ten, coc: các cọc phải đo để chứng minh, ap(m): làm hỏng, cach: thay|day|siet|chinh|co|nguon, khet } */
  function liet(m) {
    const L = [], D = Object.values(m.d), dung = new Set(m.w.flatMap(w => [w.a, w.b])), co = (i, a) => dung.has(i + ':' + a), them = (loai, a, b, ten, coc, cach, ap, khet) => L.push({ k: loai + '|' + a + '|' + (b || ''), loai, vat: a, ten, coc, cach, ap, khet });
    const tiepd = (d, a, b, L9) => { if (!co(d.id, a) || !co(d.id, b)) return; const q = a + '-' + b, n = a + '–' + b, c = [d.id + ':' + a, d.id + ':' + b]; if (L9.includes('ho')) them('ho', d.id, q, TEN.ho(d.id, n), c, 'thay', x => { x.d[d.id].hong = { [q]: 'ho' }; }, d.l === 'ctt'); if (L9.includes('dinh')) them('dinh', d.id, q, TEN.dinh(d.id, n), c, 'thay', x => { x.d[d.id].hong = { [q]: 'dinh' }; }, d.l === 'ctt'); if (L9.includes('chap')) them('chap', d.id, q, TEN.chap(d.id, n), c, 'thay', x => { x.d[d.id].chap = q; }); };
    for (const d of D) {
      const i = d.id;
      if (d.l === 'cb') for (const [a, b] of d.p === 2 ? CK.slice(0, 2) : CK.slice(0, d.p)) tiepd(d, a, b, ['ho']);
      if (d.l === 'ctt') { for (const [a, b] of CK) tiepd(d, a, b, ['ho']); if (co(i, '2')) { const q = CK.filter(([a]) => co(i, a)); them('dinh', i, 'luc', TEN.dinh(i, '1–2, 3–4, 5–6'), [i + ':1', i + ':2'], 'thay', x => { x.d[i].hong = Object.fromEntries(q.map(c => [c.join('-'), 'dinh'])); }, 1); } tiepd(d, '13', '14', ['ho', 'dinh', 'chap']); tiepd(d, '21', '22', ['ho']); them('cuon', i, '', TEN.cuon(i), [i + ':A1', i + ':A2'], 'thay', x => { x.d[i].hong = { cuon: 'ho' }; }, 1); }
      if (d.l === 'nhiet') { tiepd(d, '95', '96', ['ho', 'chap']); for (const [a, b] of CK) tiepd(d, a, b, ['ho']); tiepd(d, '97', '98', ['ho']); them('dat', i, '', TEN.dat(i), [i + ':2'], 'chinh', x => { x.d[i].dat = +(x.d[i].dat * .55).toFixed(1); }); them('datcao', i, '', TEN.datcao(i), [i + ':2'], 'chinh', x => { x.d[i].dat = +(x.d[i].dat * 1.5).toFixed(1); }); }
      if (d.l === 'nut') { tiepd(d, '11', '12', ['ho', 'dinh', 'chap']); tiepd(d, '13', '14', ['ho', 'dinh']); }
      if (d.l === 'xoay') { tiepd(d, '13', '14', ['ho']); tiepd(d, '23', '24', ['ho']); }
      if (d.l === 'ct1') { tiepd(d, 'L', '1', ['ho', 'dinh']); } if (d.l === 'ct2') { tiepd(d, 'L', '1', ['ho']); tiepd(d, 'L', '2', ['ho']); }
      if (d.l === 'role') { for (const q of [['11', '12'], ['11', '14'], ['21', '24'], ['21', '22']]) tiepd(d, ...q, ['ho']); them('cuon', i, '', TEN.cuon(i), [i + ':A1', i + ':A2'], 'thay', x => { x.d[i].hong = { cuon: 'ho' }; }); }
      if (d.l === 'tgian') { tiepd(d, '15', '16', ['ho']); tiepd(d, '15', '18', ['ho']); them('cuon', i, '', TEN.cuon(i), [i + ':A1', i + ':A2'], 'thay', x => { x.d[i].hong = { cuon: 'ho' }; }); for (const s of [.5, 10]) them('gio', i, s, TEN.gio(i, s), [], 'chinh', x => { x.d[i].t = s; }); }
      if (d.l === 'baopha') { tiepd(d, '11', '14', ['ho']); }
      if (d.l === 'rcd') { tiepd(d, '1', '2', ['ho']); tiepd(d, 'N1', 'N2', ['ho']); them('crhong', i, '', TEN.crhong(i), [i + ':2'], 'thay', x => { x.d[i].hongRo = 1; }); }
      if (d.l === 'motor') { for (const q of 'UVW') { them('mcuon', i, q, TEN.mcuon(i, q), [i + ':' + q + '1', i + ':' + q + '2'], 'thay', x => { x.d[i].hong = { [q]: 'ho' }; }, 1); them('mvo', i, q, TEN.mvo(i, q), [i + ':' + q + '1', i + ':PE'], 'thay', x => { x.d[i].cd = { [q]: 1.2 }; }, 1); } them('ket', i, '', TEN.ket(), [i + ':U1'], 'co', x => { x.d[i].ket = 1; }, 1); them('nang', i, '', TEN.nang(), [i + ':U1'], 'co', x => { x.d[i].nang = 1.6; }); }
      if (d.l === 'tai') { them('chay', i, '', TEN.chay(i), [i + ':L', i + ':N'], 'thay', x => { x.d[i].chay = 1; }, 1); if (d.pe !== 0) them('ro', i, '', TEN.ro(i), [i + ':L', i + ':PE'], 'thay', x => { x.d[i].cd = D.some(q => q.l === 'rcd') ? 2200 : 1.5; }); }
      if (d.l === 'den') them('chay', i, '', TEN.chay(i), [i + ':X1', i + ':X2'], 'thay', x => { x.d[i].chay = 1; });
      if (d.l === 'psu') them('chay', i, '', TEN.chay(i), [i + ':+', i + ':-'], 'thay', x => { x.d[i].chay = 1; }, 1);
      if (d.l === 'cbien') { them('chay', i, '', TEN.chay(i), [i + ':BK', i + ':BU'], 'thay', x => { x.d[i].chay = 1; }); them('npn', i, '', TEN.npn(i), [i + ':BK', i + ':BU'], 'thay', x => { x.d[i].npn = 1; x.d[i].coLoi = 1; }); }
      if (d.l === 'bt') { them('lenh', i, '', TEN.lenh(i), [i + ':DI1', i + ':COM'], 'chinh', x => { x.d[i].ts = { ...x.d[i].ts, nguonlenh: 0 }; }); them('fmax', i, '', TEN.fmax(i), [i + ':U', i + ':V'], 'chinh', x => { x.d[i].ts = { ...x.d[i].ts, fmax: 20 }; }); }
      if (d.l === 'nguon3' && i === 'NG') { for (const q of ['L1', 'L2', 'L3']) them('mat', i, q, TEN.mat(q), [i + ':' + q], 'nguon', x => { x.d[i].mat = [q]; }); if (D.some(q => q.l === 'motor')) them('nguoc', i, '', TEN.nguoc(), [i + ':L1', i + ':L2'], 'nguon', x => { x.d[i].nguoc = 1; }); them('thap', i, '', TEN.thap(), [i + ':L1', i + ':N'], 'nguon', x => { x.d[i].u = 150; }); if (D.some(q => q.l === 'cau')) them('matN', i, '', TEN.matN(), [i + ':N'], 'nguon', x => { x.d[i].hongN = 1; }); }
      if (d.l === 'nguon1') them('matN', i, '', TEN.matN(), [i + ':N', i + ':L'], 'nguon', x => { x.d[i].hongN = 1; });
    }
    for (const w of m.w) { if (/:PE|XPE/.test(w.a + w.b)) continue; const tim = x => x.w.find(q => q.a === w.a && q.b === w.b); them('dut', w.a, w.b, TEN.dut(w.a, w.b), [w.a, w.b], 'day', x => { const q = tim(x); if (q) { q.dut = 1; q.coLoi = 1; } }); them('long', w.a, w.b, TEN.long(w.a, w.b), [w.a, w.b], 'siet', x => { const q = tim(x); if (q) { q.chap = 1; q.coLoi = 1; } }); }
    return L;
  }

  /* ================= QUAN SÁT: mạch hỏng thì người đứng máy thấy gì ================= */
  const sach = m => { const x = m.nhan(); for (const i in x.d) { const q = x.d[i]; if (q.on != null && !/^nguon/.test(q.l)) q.on = 0; if (/^nguon/.test(q.l)) q.tat = 0; Object.assign(q, { an: 0, vt: 0, nhay: 0, h: 0, hut: 0, co: 0, khoa: 0, f: 0, chay9: 0 }); if (q.l === 'motor') q.n = 0; if (q.chap) { q.hong = { [q.chap]: 'ho' }; } } for (const w of x.w) if (w.chap) w.dut = 1; x.chap = []; x.ban = 1; x.chay(.15); x.sk.length = 0; return x; };
  const thu = (m, kt, S) => kt.map(k => { try { return k.f(sach(m), S || { m, d: m.d, nk: [] }) ? 1 : 0; } catch (e) { return 0; } });
  function quan(m, n) {
    const x = sach(m), cb = Object.keys(x.d).filter(i => /^(cb|rcd)$/.test(x.d[i].l)), nhay = () => cb.some(i => !x.d[i].on), cc = Object.values(m.d).some(d => d.chap) || m.w.some(w => w.chap); bat(x, ...cb); x.chay(.8); if (nhay()) return 'nhayNgay';
    if (!n.st) return cc ? 'chapchon' : ''; const M = x.d.M1, KM = () => Object.values(x.d).some(d => d.l === 'ctt' && d.hut); if (cc) return 'chapchon'; if (abs(M.n) > .05 || M.ke && M.i > .5) return 'tuChay'; if (n.man) x.dat(n.man, { vt: 1 }); const chay = st => { x.dat(st, { an: 1 }).chay(2.5); if (nhay()) return 'nhayChay'; if (!KM() && abs(M.n) < .05) return 'im'; if (M.ke || (abs(M.n) < .1 && M.i > .5)) return 'u'; if (abs(M.n) < .1) return 'hutKhongQuay'; const ng = M.n < 0; x.dat(st, { an: 0 }).chay(2.5); if (x.d.F1 && x.d.F1.nhay) return 'nhayLau'; if (!KM() && x.d.KM1) return 'thaDung'; return ng ? 'nguoc' : ''; };
    const a = chay(n.st); if (a) return a; if (x.d.H1 && x.d.H1.l === 'den' && x.d.H1.sang < .4) return 'denTat'; x.chay(n.lau || 3); if (nhay()) return 'nhayChay'; if (n.lau && abs(M.n) < .9) return 'yeu'; x.nhan9(n.sp); x.chay(1.5); if (KM() || M.i > .3) return 'khongDung';
    x.nhan9(n.st); x.chay(50); if (nhay() || x.d.F1 && x.d.F1.nhay || M.chay) return 'nhayLau'; x.nhan9(n.sp); x.chay(5); if (n.st2) { x.dat(n.st2, { an: 1 }).chay(2.5); const ok = abs(M.n) > .3 && !nhay(); x.dat(n.st2, { an: 0 }).chay(1); if (!ok) return 'nut2'; if (!KM()) return 'thaDung'; x.nhan9(n.sp2 || n.sp); x.chay(1); if (KM()) return 'khongDung'; } return '';
  }

  /* ================= SINH CA ================= */
  /* m: mạch lành đã dựng xong. so: số chỗ hỏng. Trả { loi, kieu, cd } */
  function sinh(n, m, kt, r, so = 1, S) {
    const L = liet(m), theo = {}; for (const f of L) (theo[f.loai] = theo[f.loai] || []).push(f); const nang = { dut: 3, long: 2, ho: 4, cuon: 2, mcuon: 1, mvo: 1, datcao: .6, gio: 1, mat: 1.2 }, NH = Object.keys(theo), tong = NH.reduce((a, k) => a + (nang[k] || 1), 0), boc = () => { let x = r() * tong; for (const k of NH) { x -= nang[k] || 1; if (x <= 0) return chon(r, theo[k]); } return chon(r, L); };
    const hong = F => { const x = m.nhan(); for (const f of F) f.ap(x); return x; }; let loi = null, ky = '', ket = null, qs = '';
    for (let i = 0; i < 60; i++) { const F = [boc()]; if (so > 1) { const g = boc(); if (g.vat === F[0].vat || g.cach === 'nguon' && F[0].cach === 'nguon') continue; F.push(g); } const x = hong(F), R = thu(x, kt, S && { ...S, m: x, d: x.d }); if (R.every(Boolean)) continue; if (so > 1 && thu(hong([F[1]]), kt, S).every(Boolean)) continue; loi = F; ket = R; qs = quan(x, n); ky = R.join('') + qs; break; }
    if (!loi) { loi = [L.find(f => f.loai === 'cuon') || L[0]]; ket = thu(hong(loi), kt, S); qs = quan(hong(loi), n); }
    /* đáp án nhiễu: ưu tiên kiểu hỏng cho cùng triệu chứng, nên chỉ đo mới phân biệt được */
    const ma = F => F.map(f => f.k).sort().join('+'), co = new Set([ma(loi)]), nhieu = [], gan = []; for (let i = 0; i < 26 && nhieu.length < 4; i++) { const F = so > 1 ? (i % 2 ? [loi[0], boc()] : [boc(), loi[1]]) : [boc()]; if (so > 1 && F[0].k === F[1].k || co.has(ma(F))) continue; co.add(ma(F)); const x = hong(F), R = thu(x, kt, S && { ...S, m: x, d: x.d }); if (R.every(Boolean)) continue; (R.join('') + quan(x, n) === ky ? nhieu : gan).push(F); }
    while (nhieu.length < 4 && gan.length) nhieu.push(gan.pop()); const gop = F => F.length === 1 ? F[0].ten : [0, 1, 2, 3].map(i => F.map(f => f.ten[i]).join('  +  ')); const ds = [loi, ...nhieu].map((F, i) => [gop(F), i]).sort(() => r() - .5);
    return { loi, kieu: qs, hongKT: kt.filter((_, i) => !ket[i]), cd: { chon: ds.map(d => d[0]), dung: ds.findIndex(d => d[1] === 0) } };
  }
  KD.CA = { lam, liet, sinh, quan, thu, sach, TEN }; void min;
})();
