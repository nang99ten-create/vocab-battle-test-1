# Làm mượt hoạt ảnh bằng khung giữa (RIFE)

Game dùng ảnh tư thế tĩnh nên khi đổi tư thế lớn sẽ "nhảy". Bộ công cụ này sinh **khung giữa** bằng RIFE
cho đúng những cặp khung mà game thật sự chuyển qua, rồi game tự chèn chúng (mỗi khung 28ms) khi đổi tư thế.

## Cách hoạt động
1. `tools/collect-pairs.js` chạy từng chiêu trong **phòng tập** bằng trình duyệt headless và ghi lại mọi cặp (khung trước → khung sau).
2. `tools/build_*.py` đọc các cặp đó, căn điểm neo của hai khung cho trùng nhau, chạy RIFE (màu + alpha), **chấm điểm** khung giữa
   (diện tích, độ nhoè, bóng ma) và **loại cặp hỏng**. Chỉ cặp đạt điểm ≥ 0.5 mới được dùng.
3. Game đọc kết quả:
   - `public/sxmid.js` + `sprites/*/mid_*.webp` → engine SX (Naruto, Hùng, Eren, Sasuke Susanoo)
   - `public/middata.js` + `sprites/*/mid/*.webp` → Luffy, Duy, Lux, Yeti, bộ phát cũ `actor()`
   - `public/macda-mid.js` + `sprites/macda/char/mid_*.webp` → Mặc Dạ
4. Không có khung giữa (hoặc ảnh chưa tải xong) thì game chạy y như cũ. Muốn tắt: để `window.MIDDATA={}`, `window.SXMID={}`, `window.MACDAMID=null`.

## Luật chèn khung (public/mid.js)
- Khung trước chỉ được giữ < 80 ms ⇒ **không chèn** (chuỗi nhanh vốn đã mượt).
- Hai khung gần nhau (mặt nạ trùng > 80%) ⇒ không cần khung giữa.
- Khác nhiều ⇒ 2 khung giữa (34% và 67%); nếu hỏng thì thử 1 khung (50%).

## Thêm / đổi hình
```bash
bash tools/setup-rife.sh                      # một lần (cần mạng tới github.com)
node server.js &
node tools/collect-pairs.js 3 1               # Luffy dạng 1 (lặp cho từng nhân vật/dạng)
python3 tools/build_sx_mids.py    --pairs sx_pairs.json     --qa-dir qa/
python3 tools/build_loose_mids.py --pairs pairs_loose.json  --qa-dir qa/
python3 tools/build_macda_mids.py --pairs macda_pairs.json  --qa-dir qa/
```
Ảnh `qa/*.png` cho thấy từng cặp: khung A | khung giữa | khung B (cặp bị loại ghi "LOẠI") để bạn kiểm bằng mắt.
Đổi ảnh gốc nào thì xoá khung giữa của cặp đó trong file dữ liệu rồi chạy lại.

## Hit-stop & hiệu năng (engine SX)
- Trúng đòn: engine dừng đồng hồ 34 ms (đòn thường) / 64 ms (đòn mạnh) và tạm dừng hoạt ảnh rung của đối thủ.
- Canvas giới hạn ≤ 2.6 megapixel; chặn `dt` 66 ms thay vì 50 ms để máy yếu không bị giãn thời gian quá.

## Selina "Sức nặng của lông vũ" (gói selina.zip + selina_bo_sung_20.zip)

- Dựng ảnh: chép ảnh bổ sung vào thư mục gói rồi `python3 tools/build_selina.py --src <thư mục selina>` → `sprites/selina/{loop,pose,fx,part}` và `public/sldata.js`.
  Gói vẽ 1:1 trên sân mẫu 1920 × 1080: tư thế đặt mốc `ban_chan` ở `chan_tren_san`, hiệu ứng đặt TÂM ẢNH ở `vi_tri`; bộ cán cân dùng `ti_le` + mốc trong `can_can`.
- Code: `public/selina.js` (cờ `tt`, hàm `ttPlay`). Chỉnh nhanh ở đầu tệp: `SL_SPEED`, `SL_STOP` (khựng, `1` = im lặng), `SL_GROW`.
- Liên kích: bảy bậc (`steps`) hất địch lên theo điểm va chạm, giữ hình bậc dưới chân tới khung 58; khung 54 nện xuống.
- Kết liễu: kén cánh, mây tách, cán cân dựng bằng code từ miếng rời (cột, đòn quay theo `goc_do`, xích, mặt sau / vành trước đĩa), địch đứng trên đĩa phải, lông vũ trên đĩa trái, Selina khổng lồ + bình minh (43-56), ảnh cận A/B/C (37/49/63), phụ đề "Đã cân xong".
- Kiểm tra: `SHOTS=<thư mục> node tools/tests/selina-browser-test.cjs`.

## Nyxaria: idle động từ video + tư thế + vết chém (đòn thường)
Nyxaria dùng bộ phát DOM kiểu Selina (`nxActor` trong public/nyxaria.js, nhân bản từ `ttActor`) – không có engine mới.
```bash
python3 tools/build_nyxaria.py --video <aura.mp4> --poses <bảng 6 pose> --fx <bảng 6 hiệu ứng> [--only idle,poses,fx] [--qa qa/]
#  -> sprites/nyxaria/{idle,nho,p1..p6}.webp, sprites/nyxaria/fx/x1..x6.webp, public/nxdata.js (số đo, sinh ra)
# khung giữa (chỉ cặp đạt điểm + qua mắt người), rồi kiểm lại:
python3 tools/build_loose_mids.py --pairs pairs_nyx.json --only /sprites/nyxaria/ --qa-dir qa/
python3 tools/audit_mids.py --fix
```
- `idle.webp` là webp ĐỘNG (33 khung, 30 fps, ~1 MB) cắt từ video aura: video là bản ghi màn hình (nền caro xám, thanh điều khiển,
  watermark) nên script tự tách nền theo độ bão hoà + độ sáng, xoá thanh tiến trình, mờ mép phải (roi bị video cắt ngang) và chọn
  đúng một chu kỳ chuyển động tự nhiên (khung 27 ~ 93, ~1.1 s) rồi trộn đầu/cuối cho vòng lặp liền mạch.
- Bảng pose có 6 khung (không phải 24): p3 chờ, p2 lấy đà, p4 tích lực + thu hồi, p1 roi duỗi (va chạm), p5 buông tay.
  Khung "cánh tay giơ cao sau đầu" và các khung vung giữa chừng không có trong bảng nên được dựng bằng nghiêng người quanh bàn chân,
  khung nhòe (smear) và vệt sáng; muốn đẹp hơn nên vẽ thêm 2–3 pose.
- Khung giữa RIFE: chỉ giữ p2>p4 và p4>p5 (điểm ≥ 0.96, sạch). p4>p1, p2>p1, p3>p1, p1>p5 bị loại bằng mắt vì có vệt tối quanh roi.
- Đòn thường: anticipation ~410 ms, vung ~110 ms, giữ đỉnh ~140 ms (hit-stop 38 ms qua `impact`), dư chấn + thu hồi ~600 ms.
  Liên kích và Kết liễu chưa thiết kế: tạm dùng đòn chung của game.

### Nyxaria – Liên Kích "Liên Kích Bóng Đêm" (36 khung)
- Engine: `public/nyxaria-combo.js` (`nxCombo`, gọi từ `nxPlay(...,'combo')`) viết trên bộ dụng cụ dùng chung `public/nyxaria-kit.js` (`nxKit`): giàn JS điều khiển `translate/rotate/scale` riêng của `#cN` kẻ địch (tôn trọng `HSV.until` = hit-stop), hạ sáng sân (`K.dim`), đặt ảnh hiệu ứng (`K.fx`), TRÓI = ảnh xích của tác giả gắn làm con của `#cN` (`K.bind`, tự theo nhấc/xoay), LỒNG hai lớp (`K.cage`: lớp sau dưới kẻ địch, lớp trước khoét mờ ở giữa → kẻ địch ở TÂM lồng). Thiết kế lại 100% từ ảnh của tác giả (k7–k36): KHÔNG vẽ canvas/xích tự chế; mỗi nhịp chỉ một ảnh hiệu ứng lớn, sắc nét.
- Build ảnh: `python3 tools/build_nyxaria.py --combo <thư mục chứa 3,4,6,7.webp 9,10.png 12,13.webp> --only combo` → `sprites/nyxaria/c*.webp` (24 tư thế), `fx/k*.webp` (23 hiệu ứng), `public/nxdata.js`.
- Giả định: bảng 5 (khung 13-18) là ảnh nhỏ, kiểu áo choàng cũ → KHÔNG dùng; dựng khung 13-18 từ tư thế bảng 4/6 + hiệu ứng bảng 10. Bảng 8 trùng bảng 7. Khung 31-35 dùng lại tư thế bảng 7 (tay mở/nắm) + lồng gai bảng 13. Ảnh 11.png (khung 36) nhỏ/mờ → dùng tư thế c25 + vệt mảnh vỡ k36. Dấu ✦ Gemini được vá.
- Lồng gai/tinh thể (k28-k35) tách alpha "đặc" (không cộng sáng) để thanh gai không thành sương.
- RIFE: chỉ giữ 7 cặp sạch (c1>c2, c2>c3, c28>c29, c29>c30, c30>c27, c27>c29, c28>c30). Các cặp có roi/hiệu ứng dính trong ảnh (c3>c4, c4>c5, c5>c6, c6>c7, c7>c8, c8>c9, c9>c10…) bị vệt đen/bóng ma → đã bỏ.
- Nhịp: 8 nhịp sát thương (6/7/9/9/10/12/13% rồi phần còn lại + KO), hit-stop 38 ms/nhịp, nhịp cuối 70–110 ms (qua `impact`). Tổng ~7 s.

### Nyxaria – Kết liễu "Bóng Đêm Nuốt Chửng" (~11 s)
- Engine: `public/nyxaria-fin.js` (`nxFin`, gọi từ `nxPlay(...,'fin')`; `finisher()` trong index.html có nhánh `c.nx` đứng đầu chuỗi). Dùng `nxActor` và `nxKit` (nyxaria-kit.js, như liên kích): kẻ địch do giàn JS điều khiển `translate/rotate/scale` riêng của `#cN`; xích quấn = ảnh k7–k10 của tác giả gắn vào kẻ địch (không vẽ canvas).
- Build ảnh: `python3 tools/build_nyxaria_fin.py --src <thư mục ảnh 14..36>` → `sprites/nyxaria/{f1-f6,t1-t6,w1-w8}.webp`, `fx/{z1-z5,b1,b3,b6,e1-e6,v28..v35}.webp`,
  gộp số đo vào `public/nxdata.js` (kể cả `kx` = chỗ kẻ địch quỳ). Ảnh 36 là bảng ngai KHÔNG có tù nhân (thay cho ảnh 20); ảnh 21, 23, 24, 32 không dùng (trùng / ô trống).
- Chuẩn hoá tỉ lệ: mọi tư thế có ngai quy về cùng cỡ ngai (bảng 36 = 1, bảng 19 × 0.98, bảng 22/27 × 1.43), neo theo vương miện ngai + chân đứng trước ngai
  → hoà chồng giữa các bảng không trượt. Tư thế có ngai tách nền bằng `matte_solid` (đá tối ĐẶC, không trong suốt); tư thế đứng dùng `matte_glow`.
- Hiệu ứng: gai/xích xám = đặc, quầng/sét tím = cộng sáng (`fx_hybrid`) → không có tấm tím đặc hay viền đen.
- Cầu gai: hai lớp (sau = dưới kẻ địch, trước = khoét lỗ bằng CSS mask) nên kẻ địch NẰM Ở TÂM cầu, bị trói + nhấc bổng.
- Nhịp sát thương: 5 nhịp (7/9/12/14% rồi phần còn lại + KO), nhịp cuối hit-stop dài qua `impact(...,1)`.
- Không dịch chuyển tức thời: kéo kẻ địch có ảnh tàn tím (`K.ghost`); đổi tư thế dùng hoà chồng dài / smear; khung giữa RIFE cho các cặp sạch.

### Nyxaria – Làm nét lại dây leo / vết nứt / cầu gai (bộ ảnh vẽ tay mới)
- Nguyên nhân "mờ nhòe": KHÔNG phải ảnh nguồn thấp – hiệu ứng cũ bị vẽ quá nhỏ, quá nhạt (dải z4 bị kéo méo thành vệt tím mảnh, nứt đất mỏng, gai tối trên nền dim, crop k7–k18 phóng to). Thử Real-ESRGAN: bệt màu, ít hơn Lanczos → không dùng.
- Build: `python3 tools/build_nyxaria_fx2.py --src <thư mục chứa a2..a10>` (9 ảnh tác giả gửi: nứt đất, cổng + dây leo, cuộn xích, cầu gai xích, cầu sét, vòng phép/cột gai/nổ/khói) → `sprites/nyxaria/fx/{ck1-3,vp,vq,vn,vk,cw1,cw2,sp1-4,sq1-6,sr1-6}.webp` + gộp `nxdata.js` (file sinh, KHÔNG sửa tay; nếu build lỗi giữa chừng file bị cắt → `git checkout -- public/nxdata.js` rồi chạy lại).
- Tách nền `hyb()`: thân gai/dây leo ĐẶC (ngưỡng bão hoà .46), chỉ quầng/sét bão hoà mới cộng sáng → không bị mờ ma.
- Kit mới trong `nyxaria-kit.js`: `K.vine` (cổng ở tay → dây leo tới mục tiêu, tỉ lệ đều, cắt từ đầu xa), `K.cracks` (3 khung nứt mọc ra từ chân), `K.orb` (cầu hai lớp, kẻ địch ở tâm), `K.ballGeom`, `K.wrap` (cuộn xích quanh kẻ địch).
- Kết liễu: Nyxaria NGỒI trên ngai suốt từ lúc hạ xuống ngai (t3–t6) đến hết; kéo dây leo bằng tư thế ngồi w2/w3; cầu gai: `sq2→sq4→sq6` quanh kẻ địch rồi hạ vào TÂM cầu trên ma pháp trận `sr1→sr4` (`K.ballGeom` tính tâm cầu = tâm kẻ địch), co lại, nổ `sr5`, khói `sr6` neo ở mặt đất. Liên kích dùng cùng bộ.
- Asset cũ (k7–k36, z1–z5…) còn trong `nxdata.js` nhưng đã không còn được gọi.

### Nyxaria – dây gai quấn, vụ nổ mới, căn tâm kẻ địch
- `K.thorn` (nyxaria-kit.js): dây gai VẼ CANVAS quấn thân kẻ địch – 4 sợi xoắn ốc mọc dần từ chân lên đầu rồi siết lại, gai nhọn cong, hai lớp (sau/trước) để sợi vòng qua lưng và ngực, hào quang tím, giật khi trúng đòn (`thorn.hit()`). Con của `#cN` nên theo mọi chuyển động nhấc/xoay. Dùng ở liên kích (nhịp trói) và kết liễu (kéo dây leo).
- Căn tâm: `K.BODY`/`K.off` = hộp bao phần KHÔNG trong suốt của ảnh kẻ địch (ảnh có khoảng trống nên tâm ảnh lệch tâm thân, nhất là hình nộm có cột). `K.ex()/K.ey()`, `K.wrap`, `K.thorn` và đích hạ kẻ địch vào cầu (`CAGE_Y=pt.y+K.off.y-cyb`) đều theo tâm THÂN -> kẻ địch nằm đúng tâm cầu gai.
- Vụ nổ mới `K.boom` từ ảnh tác giả (đã có alpha, `tools/build_nyxaria_fx3.py --src <thư mục chứa 72/73.webp>` -> `fx/xp.webp`, `fx/xs.webp`, vá dấu ✦): `xp` (gai tím) cho LIÊN KÍCH, `xs` (đầu lâu gai) cho KẾT LIỄU; có quầng sáng, 2 vòng xung kích, tia lửa, đầu lâu rung như gầm. Đã bỏ vụ nổ cũ (sr5 + khói sr6); kẻ địch chỉ rơi xuống sau khi vụ nổ bùng ra.

### Voltra (nhân vật thứ 12) – Đòn thường 2 dạng + Liên Kích "Thiên Lôi Liên Hoàn"
- Engine: `public/voltra.js` (`vlPlay`, gọi từ `hit()` qua `c.vl`; `vlHit1`/`vlHit2` đánh thường luân phiên, `vlCombo` khi `r.ult`). Dùng bản sao của `nxActor` (`vlActor`, thêm `face()` để quay mặt) và ngữ cảnh `vlCtx` (fx, ring, trail, beam, ball, wpOn/wpOff). Kết liễu: `public/voltra-fin.js` (`vlFin`, xem mục bên dưới).
- Build ảnh: `python3 tools/build_voltra.py --src <thư mục ảnh 37..52> [--only idle,poses,dash,fx]` → `sprites/voltra/*.webp` (+`fx/`), `public/vldata.js` (file sinh ra, KHÔNG sửa tay). `server.js` `MAX_CHARS = 12`.
- Ảnh (đánh số theo tác giả 1..16): 1 idle (ảnh tĩnh + CSS thở/nhấp nháy điện, chưa có video); 2 lướt tới + vệt (`vr1`); 3 chém hất lên (`s1,s2`); 4 lùi (`r2`,`vr2`);
  5 hạ vũ khí (`l1..l6`); 6 hai vũ khí cắm đất (lớp `wp`); 7/8 tụ lực + chưởng (`g1..g5`, tia `bm`); 9 đâm xuyên (`m3`,`r3`,`vr3`); 10 quay người (`n0`);
  11/12 đâm liên hoàn (`m1..m12`); 13 tụ cầu (`q1..q6`); 14 ném (`t1..t6`); 15 cầu điện (`o1..o6`); 16 vòng/luồng điện nổ (`r1..r6`).
- Xử lý nền: ảnh nền đen → alpha dốc (xoá khoảng tối, chỉ giữ nét điện rõ), hiệu ứng dùng màu bão hoà; mép chạm viền ô được mờ dần (`edge_fade`); dấu ✦ Gemini được vá; neo theo bàn chân.
- Giả định: tỉ lệ pose 0.9 / dash 1.1 đơn vị-trên-pixel; điểm tay/cầu (`PTS`) đọc tay từ ảnh; chưa dựng khung giữa RIFE cho Voltra.
- Nhịp: đánh thường 1 ≈ 1.1 s, đánh thường 2 ≈ 2.3 s, liên kích ≈ 5.7 s với 9 nhịp sát thương (8/5.5/6/6.5/7/8/9.5/8% rồi phần còn lại + KO), hit-stop qua `impact` (nhịp cuối dài).
- Vệt lướt (vr1/vr2/vr3, vd1/vd2): người và vệt cắt từ CÙNG một ảnh, nối bằng dốc alpha bù nhau (xa..xb). Điểm nối của vệt phải đặt đúng toạ độ gốc xb (người bên phải) / xa (người bên trái) – trước đây r1–r3 lệch một đoạn dốc nên vệt bị tách khỏi lưng; nay `build_dash` luôn dùng cách đặt đúng (`tdx` mới).
- Chùm tia sét theo sau (v2, thay vệt ảnh cũ `vr*/vd*`): `C.streak` (voltra.js) vẽ canvas: quầng aura bao thân + đuôi sáng, 9 tia răng cưa nhấp nháy (viền vàng, lõi trắng) + tia rẽ nhánh, hồ quang bò quanh thân, tia lửa văng ra sau. Đầu chùm dính lưng nhân vật, hướng = ngược hướng di chuyển thật, dài ra theo quãng lướt. **Tự thu về lưng và tắt (~0.25 s) khi nhân vật đứng yên >80 ms** (hoặc `tr.stop(ms)`, tối đa 320 ms) nên không bao giờ sót lại sau khi di chuyển xong. `C.trail` / `C.vtrail` gọi lại nó (đòn thường, liên kích, kết liễu).
- Kết liễu: cú 1 lao xuyên kẻ địch ra khỏi màn hình; cú 2, 3 xuất hiện từ mép màn hình đâm thẳng sang mép bên kia, bay cao dần theo kẻ địch bị hất; cú 4 xuất hiện từ mép dưới màn hình rồi bay thẳng lên.
- Liên kích: quả cầu điện/chùm sáng vẽ liền trong tư thế ném (t2..t6) đã bị XOÁ khỏi ảnh (`THROW_CUT` trong build_voltra.py; bị cắt cụt ở mép ô và trùng với quả cầu bay ra); quả cầu giờ là lớp riêng `C.ball` rời tay ngay từ lúc đẩy (t2). Quả cầu tụ ở tay khi gồng (q1..q6) giữ nguyên.

### Voltra – Kết liễu "Thiên Lôi Giáng Thế" (~8 s)
- Engine: `public/voltra-fin.js` (`vlFin`, gọi từ `vlPlay(...,'fin')`; `finisher()` có nhánh `c.vl`). Mở rộng `vlCtx` bằng `vlFinExt` (dim, fxs, col, burst, wave, bolt, vtrail, spear) và giàn `vlRig` (nhấc / xoay kẻ địch, tôn trọng hit-stop).
- Build ảnh: `python3 tools/build_voltra.py --src <thư mục ảnh 53..67> --only fin` (ảnh tác giả 1..15 = tệp 53..67). Chạy từng phần an toàn: `load_meta()` gộp `public/vldata.js` đang có.
- Nhịp: (1) giải phóng sức mạnh f1–f6, ở khung 4 bùng nổ + sóng điện toả hết map (gây sát thương) → (2) sáu cú đâm: cú 1 trái→phải (ngang, lao ra khỏi màn hình), cú 2–5 xen kẽ phải→trái / trái→phải từ mép màn hình, cao dần theo kẻ địch, rồi cú 6 đâm thẳng từ dưới lên (`u1`); mỗi cú hất kẻ địch lên một chút →
  (3) ghép hai vũ khí j1–j6, xoay giáo k1–k6, đâm thẳng xuống `p1` kéo kẻ địch xuống + sóng điện khổng lồ → (4) giáo cắm lại toả điện (lặp e1–e6), Voltra lướt về tay không `d2` → (5) phẩy tay c1–c5, sét khổng lồ giáng xuống a1–a6, KO; Voltra giữ nguyên tư thế cuối c6.
- Vệt điện dài (ảnh 57/58/61/63 rộng tới 1873 px) KHÔNG co tỉ lệ mà cắt dần từ đầu xa nhân vật (mask-image + mờ dần) cho vừa sân; vệt luôn dính vào lưng nhân vật khi lao, khi dừng đầu vệt giữ ở chỗ lưng và co nhanh về đó.
- Sát thương chia 9 nhịp (10/9/9/10/12/10/4/4% rồi phần còn lại + KO); nhịp cuối hit-stop dài qua `impact(...,1)`.
- Chiều cao nhất quán: idle trong trận = pose `l1` (tư thế sẵn sàng), mọi pose dùng cùng hệ số `VLS=1.07`; ảnh đứng thẳng cao gốc (`nho.webp`) chỉ dùng làm ảnh chọn nhân vật.
- Giả định: vòng điện ảnh 56 ≈ ảnh 52 nên tái dùng `r1..r6`; khung f3/f4 (bùng sáng) tách bằng `matte_bright` (mờ dần dạng elip, không có tấm vuông sáng).

### Richter (nguyên tố Thổ – Cát) – bản mới (áo poncho tua rua, khoanh tay)
- Code: `public/richter.js` (đăng ký, `rcActor`, `rcCtx`, `rcExt`, `rcRig`, đòn thường `rcHit1/rcHit2`, liên kích `rcCombo`), `public/richter-fin.js` (`rcFin`).
- Build ảnh: `python3 tools/build_richter2.py [--only poses,card,fx|sand|gate|arm|rocks|giant|debris|pile]`, ảnh gốc ở `gemini_raw/richter2/`.
  Sinh `sprites/richter/*.webp`, `sprites/richter/fx/*.webp`, `nho.webp`, `sprites/chon/c12.webp` và `public/rcdata.js`.
  Hiệu ứng cũ `s/g/x/k` (gai đá, tảng đá, nổ đá, cột đá) giữ nguyên ảnh và số đo; `tools/build_richter.py` cũ chỉ còn dùng làm thư viện hàm.
- Tư thế (bảng 3x2 nền đen): `s1..s6` dậm chân, `r1..r6` giơ hai tay, `t1..t6` vung tay ném, `w1..w6` dang tay, `p1..p6` chỉ tay.
  Mỗi bảng một tỉ lệ (khung 1 khoanh tay cao 384); neo = chiếc giày sau (khối nâu sẫm cao, bụi đất bị loại). Dáng đứng trong trận = `s1`.
- Đòn thường (luân phiên): ĐỊA CHẤN `s1..s6` dậm chân -> vệt nứt -> cột đá `k*`; THẠCH CẦU `r1..r6` tụ khối đất `g1..g4` trên đầu -> `t1..t6` ném -> `g5,g6` bay -> nổ `x*`.
- Liên kích SA MẠC BÁCH QUYỀN: lớp cát `sd1..sd4` (kéo giãn hết bề ngang, đáy ở mép sàn `RC_FLOOR=.865`, chèn vào `#cam` trước `#c0`
  -> sau nhân vật, trước nền) dâng lên; 13 cổng `gt1..gt3` (`RC_GATES`, lật ngang khi Richter bên phải, mở từ cổng gần kẻ địch ra xa);
  mỗi cổng một cánh tay `arm` to (dày = 0.5 đường kính cổng) ĐẤM LIÊN TỤC trong `RC_BARRAGE` = 4 s, không giới hạn số cú (~170 cú):
  tay nằm trong khung xoay theo hướng tới kẻ địch, phần sau tâm cổng bị che (chui ra từ cổng), rút về tới cổ tay (`wrist`) rồi đấm tiếp;
  tay hướng sang trái thì lật dọc. Ảnh tay được nối dài bằng chính chu kỳ mảnh ghép của nó (156 px x 11).
  Mỗi cú một tiếng đấm `sprites/audio/rcpunch.mp3` (cắt từ `gemini_raw/richter2/punch_src.mp3`, clip `rcp` qua `playClip`, đổi cao độ ngẫu nhiên).
  Sát thương rải theo thời gian (~92% trong 4 s, chỉ hiện số khi tăng), cứ 9 cú một `impact`; phần còn lại ở cú chốt + KO.
- Kết liễu CỰ NHÂN SA MẠC: lùi lại, chỉ tay `p1..p6`; kẻ địch nhấc lên (`rcRig`), 26 viên đất đá `ro*` bay vào từ mọi mép màn hình và dính vào
  một khung bám theo kẻ địch; kẻ địch bay lên rồi lơ lửng 2 giây, sau đó người khổng lồ `gi1..gi7` (sàn xanh trong ảnh = mép sàn đấu) trồi lên ở lớp sau, đập tay `gs1..gs5`
  (tay giơ lên ở sau kẻ địch; lúc vung xuống `gs4`,`gs5` mới có bản sao phần cánh tay ở lớp trước để đè lên kẻ địch; cao = 0.6 chiều cao sân) -> đá vụn `db*` văng (vật lý đơn giản) -> KO; nhấc tay: đống cát `pile` (giữ tới khi game reset).

## Ảnh Gemini vẽ thêm (mỗi khung một ảnh) – Nyxaria & Voltra
Nguyên tắc: **vẽ riêng thân người và riêng hiệu ứng**. Thân người: roi/giáo trơn, không sét, không phát sáng → chuyển khung không kéo theo hiệu ứng, khung giữa RIFE sạch hơn.
Hiệu ứng: ảnh nền đen riêng, game chồng lên bằng `mix-blend-mode:screen`.

**Luật khung ảnh (bắt buộc):**
- Mỗi khung **một ảnh riêng** (không vẽ bảng lưới 3×2: Gemini luôn vẽ kín ô → hình chạm mép/bị cắt, và mỗi khung chỉ ~300 px). Ảnh đơn cho nhân vật cao ~600 px.
- Viền trống quanh hình ≥ 2–3 %, **không được chạm mép ảnh** (chạm mép = mất nét → vẽ lại). Câu prompt hiệu quả nhất:
  *"shoes on a ground line at 80% of the image height, 20% empty white band below; at least 15% empty space on every side"*.
- Hiệu ứng dài / toàn sân: cũng mỗi khung một ảnh.
- Mọi khung của một chuỗi: *"same character, same size and same position as image 1"*.

Ảnh gốc: `gemini_raw/<nhân vật>/<chuỗi>_<1..6>.png` (nền trắng: thân người; nền đen: hiệu ứng).
```bash
# thân người (một tỉ lệ chung cho cả chuỗi: --height = chiều cao khung tham chiếu theo đơn vị game; --punit dùng lại tỉ lệ chuỗi khác;
# --fit ép chiều cao riêng từng khung khi Gemini vẽ to/nhỏ lệch)
python3 tools/build_gemini_sheet.py --frames gemini_raw/nyxaria/whip_1.png,...,whip_6.png --kind pose --names g1,...,g6 \
    --out sprites/nyxaria --height 431 --ref 0 --data public/nxdata.js --var NXD --section pose --qa /tmp/qa.png
# hiệu ứng (bảng cũ 3x2 nền đen): --anchor cell giữ vị trí như Gemini vẽ
python3 tools/build_gemini_sheet.py --sheet gemini_raw/voltra/fx_slash.png --kind fx --anchor cell --names sl1,...,sl6 \
    --out sprites/voltra/fx --unit .9 --data public/vldata.js --var VLD --section fx
```
- Tách nền trắng: chỉ xoá nền **trắng tinh, trung tính** nối với mép + khe kín trắng tinh; vải trắng của nhân vật (áo Voltra) hơi ngả màu nên được giữ.
- Xoá dấu ✦ Gemini (khối xám trung tính nhỏ ở góc dưới phải). Mỗi ảnh có mã phiên bản riêng `v` trong file dữ liệu (`NXU/VLU(n,v)`).

**Đã dùng trong game:**
- Nyxaria đòn thường: `g1..g6` (thủ thế → lấy đà → vung qua đầu + cầu sét `o1..o3` tụ ở tay `NXH.g3` → quất thẳng → dư chấn chữ S → thu roi), nổ `o4..o6` tại kẻ địch (kèm vết chém cũ). Hàm `nxOrb`.
- Nyxaria liên kích đoạn A–C: `c1 c2 c3 y1 | y2 y3 y4 | y5 y6 c10` (giơ roi → quật → roi sát đất khi dây leo quấn → kéo căng → giật lên → giơ cao).
- Voltra đòn thường 1: `l1 v1 v2(lướt) v3(phanh) v4(chém hất + vệt sl1..sl6) v5 r2(lướt lùi) v6 idle`. Hàm `vlSeq`.
- Voltra liên kích đoạn C: `w1..w6` (thủ thế, đâm phải, thu, đâm trái, gồng, hai giáo cùng đâm) – 6 nhịp sát thương giữ nguyên, mỗi cú trúng có `th1..th6`.
- Khung giữa RIFE: chỉ nhận cặp đạt điểm (bóng ma/vỡ hình bị loại). Cặp đạt: g1>g2, g2>g3, c3>y1, y6>c10, l1>v1, v5>r2, r2>v6, v6>idle, m3>w1.
- Còn lại (nên vẽ thêm): vệt chém `sl` và tia đâm `th` đang cắt từ bảng 3×2 cũ (th1 đã làm mờ mép bị cắt) → nên vẽ lại mỗi khung một ảnh; cầu sét `o1..o6` cũng từ bảng 3×2 (không chạm mép).

**Richter (Gemini, tháng 12/2026):** bản cũ (z01..z32, e01..e24) đã được thay bằng bản mới ở mục Richter phía trên.
- Gemini: tài khoản hết lượt thì đổi sang tài khoản Google khác đã đăng nhập (giao diện tiếng Việt: nút "Gửi", "Lựa chọn khác" -> "Sao chép").
  Tải lên GitHub: chờ 3–4 giây sau khi dán ảnh cuối rồi mới Commit (commit quá sớm -> trang lỗi, mất cả lượt).
- Hiệu ứng là **vật thể đặc** (thiên thạch, rồng đá, khối đá) thì cắt với `--matte solid`: thân vật đặc 100%, chỉ lửa/khói mảnh ở rìa trong suốt.
  Mặc định `--matte glow` (alpha theo độ sáng) làm đá xám tối thành nửa trong suốt, nhạt nhoà. Richter: `e07..e12`, `e19..e23` dùng `solid`.
- Diễn viên (vlActor, rcActor): mỗi lần đổi tư thế xoá ngay ảnh sót (khung giữa RIFE / tư thế đang hoà dở), chỉ giữ ảnh ngay trước để hoà;
  kết thúc ở dáng `idle` thì đổi sang ảnh gốc ngay (không mờ dần chồng lên ảnh gốc) => không bao giờ hiện 2 thân cùng lúc.

## Ariael "Người giữ sách" (gói ariael.zip)

- Dựng ảnh: `python3 tools/build_ariael_book.py <thư mục gói đã giải nén>` → `sprites/ariael/{loop,pose,fx,part}` và `public/ardata.js` (khung, điểm neo, hiệu ứng, cú trúng của gói; 24 khung/giây, ô tư thế 576×576, gốc chân 288,544).
- Code: `public/ariael.js`. Chỉnh nhanh ở đầu tệp: `AR_SPEED` (tốc độ từng chiêu), `AR_STOP` (khựng ở khung trúng, ms; `1` = im lặng), `AR_GROW` (độ to hiệu ứng).
- Từ vựng: chỉ lấy từ ĐÃ trả lời đúng (sự kiện `res`), xóa khi trận mới bắt đầu; dự phòng light/truth/hope/word/dawn. Chữ vẽ bằng canvas (phông có chân, vàng, viền xanh đen), tự thu nhỏ vào `text_rect`, không bao giờ bị lật.
- Kết liễu: cảnh thật gập theo mảng, địch hóa giấy (làm một lần), tháp 5 tầng, sách nghiêng, lật trang che dần, chữ đã học bay về đầu bút, giọt mực im lặng 0,5 giây, hai bìa khép + màn tối 0,3 giây, cảnh thật trở lại rồi mới K.O. Mọi mốc của phần dựng bằng code chạy theo đồng hồ chiêu (khựng là đứng hết).
- Kiểm tra: `SHOTS=<thư mục> node tools/tests/ariael-browser-test.cjs` (4 chiêu, hai phía, máy tính + điện thoại, từ "go" và "responsibility").

## Bộ ảnh chuẩn "mô tả chiêu thức" (Zhalech đánh thường v2; Amanzo v4 cũ đã thay bằng Pháp Sư Rừng, xem cuối tệp)
Gói ảnh theo chuẩn: thân 3×2 ô 512×384 với **mốc chân cố định (224, 346)**, hiệu ứng 3×1 ô 512×512 (mốc giữa) hoặc ảnh đơn 1920×960.
`tools/sheet_cut.py` cắt theo đúng mốc đó (không tự đo tâm thân) nên bước tới / trượt vẽ sẵn trong ô được giữ nguyên;
mỗi chiêu một tỉ lệ U cho cả thân và hiệu ứng (`sc` trong dữ liệu hiệu ứng) để hiệu ứng đúng cỡ so với người.
```bash
python3 tools/build_zhalech_normals.py   # gemini_raw/zhalech/normal-v2 -> dc01..12, nl01..12, fx/dcx*, fx/nlx*, idle, nho
```
- **Dáng đứng yên = khung 01** của đòn thường mới (cùng tệp ảnh) → không lệch tông/ngoại hình giữa lúc đứng và lúc ra đòn.
- Điểm neo hiệu ứng theo mô tả nằm trong bảng ở đầu mỗi script (đầu đũa/chóp quạt `tip` của tư thế, đầu sao chổi, mảnh lá vàng…).
- Engine: Zhalech dùng `zhRun` (thêm `gap`, `stop`, `light`).
- Khung giữa RIFE (nội suy, gấp đôi số khung thân): `python3 tools/build_amzh_mids.py --qa /tmp/qa` sinh mọi cặp + ảnh kiểm,
  `python3 tools/build_amzh_mids.py` ghi các cặp trong `KEEP` (đã duyệt bằng mắt) thành tư thế `<khung>m`. `amRun`/`zhRun` hiện
  khung giữa ở nửa sau thời lượng mỗi khung. Cặp vung đũa/quạt nhanh hay mất tay hoặc có vệt đen nên bị loại dù điểm cao.
- Hiệu ứng (Amanzo v4, Zhalech đánh thường/liên kích/kết liễu) được cắt giữ MỌI điểm có alpha > 0 và lưu WebP **không nén mất**:
  so với ảnh gốc khớp 100% alpha và độ sáng (trước đó khung mờ mất ~0,5–1%). Kết liễu Amanzo không còn hoà mờ khung hiệu ứng
  kế tiếp đè lên khung hiện tại (`blend`), tránh bản sao nửa trong suốt.

## Levi Hydrosmind v2 – Thủy Quyển pháp sư (12/2026)
- Bốn chiêu: Thủy Tiên Trảm, Ấn Thủy Pháo (đòn thường, luân phiên), Tam Quyển Triều Dâng (liên kích), Vạn Hải Quy Quyển (kết liễu). 120 tư thế + 114 hiệu ứng + ảnh cận mắt.
- Dựng ảnh: `python3 tools/build_levi.py --src <thư mục ảnh gốc> --frames gemini_raw/levi-hydrosmind-v2/frames.json` (ảnh thô ~220 MB, đặt tên theo mã `DT1-N1.png`, `KL-H08.png`…, không đưa vào git).
  `tools/levi_cut.py` tách khung theo vùng liền nhau (không cắt ngang giọt nước), bỏ sương mờ và mảng trắng nền cũ.
- **Không dùng khung nội suy**, không quay chậm thêm ở kết liễu. Tốc độ từng chiêu: `LH_SPEED`, khựng lúc trúng đòn: `LH_STOP` (ms), đều ở `public/levi-hydrosmind.js`.
- Cỡ và chỗ đặt từng hiệu ứng: bảng `LH_FX` (`lhFull` = phủ cả sân). Phản ứng đối thủ: `LH_ENEMY`. Âm thanh và rung: `LH_CUES`.
- Kiểm tra: `node server.js &` rồi `CHROMIUM_PATH=... node tools/tests/levi-browser-test.cjs`.
- `gemini_raw/levi-hydrosmind/` là ảnh gốc của bộ chiêu cũ, không còn dùng.

## Amanzo – Pháp Sư Rừng (12/2026)
- Bốn chiêu đánh xa: Gieo Hoa, Nấm Bật (đòn thường, luân phiên), Một Đời Cây (liên kích), Vườn Đói (kết liễu). Ảnh gốc: gói `Phap_Su_Rung.zip`
  (khung cảnh 1536×864, pháp sư neo (308, 766), điểm tác động x = 1080, `timeline.json` mỗi chiêu). Ảnh gốc ~150 MB, không đưa vào git.
- Dựng ảnh: `python3 tools/build_amanzo_forest.py --src <thư mục Phap_Su_Rung> --portrait <ảnh chân dung.png>` -> `sprites/amanzo/{mage,plant,fx,cut,part,loop}`
  và `public/amanzo-data.js`. Mỗi khung cắt sát, khung trùng dùng chung tệp. Hiệu ứng bay giữa hai người được chia 3 dải: dải trái theo
  pháp sư, dải giữa kéo giãn, dải phải ghim vào địch, nên đúng cả khi khoảng cách trong game khác gói ảnh (điện thoại dựng đứng).
- **Không dùng khung nội suy.** Tốc độ `AMZ_SPEED`, khựng `AMZ_STOP` (ms), giữ khung thêm `AMZ_HOLD`, đều ở đầu `public/amanzo.js`.
- Địch bị điều khiển thật theo beat trong `enemyPose`: hạt bám ngực (Gieo Hoa), đứng trên mũ nấm rồi bị hất (Nấm Bật), lọt trong tán cây và
  bị đóng băng (Một Đời Cây, có lớp lá che phía trước), bị tung hứng – ngoạm – nuốt (khối phồng ở cổ, bóng địch trong bầu) – nhả ra (Vườn Đói).
  Số đo trên ảnh: `AMZ_CAP` (mũ nấm), `AMZ_TREE` (ngọn tán), `AMZ_BITES`, `AMZ_MOUTH`, `AMZ_NECK`, `AMZ_BULB`.
- Kiểm tra: `node server.js &` rồi `CHROMIUM_PATH=... node tools/tests/amanzo-browser-test.cjs` (máy tính và điện thoại dựng đứng).
  Đặt `window.amzPauseAt = <beat>` trong trình duyệt để dừng chiêu ở một nhịp khi chụp ảnh kiểm tra.
- `gemini_raw/amanzo/` là ảnh gốc của bộ chiêu cũ, không còn dùng.

## Vexor "Rạp rối mực" (gói vexor.zip, mô tả ở gemini_raw/vexor-rap-roi)

- Dựng ảnh: `python3 tools/build_vexor.py --src <thư mục vexor đã giải nén>` → `sprites/vexor/<nhóm>/NN[s|t].webp` và `public/vexor-data.js` (gồm cả lịch ghép mẫu trong frames.json).
- Code: `public/vexor.js`. Hai canvas kẹp đối thủ thật ở giữa; mọi hình là ảnh PNG của gói. Chỉnh nhanh ở đầu tệp: `VX_PACE` (ms mỗi khung), `VX_STOP` (khựng khi trúng), `VX_GROW` (độ to).
- Âm thanh thật: đặt `sprites/audio/vexor/vexor-<tên>.mp3` rồi thêm `<tên>: 1` vào `VX_FILES`; danh sách tên và câu lệnh tạo ở `gemini_raw/vexor-rap-roi/am-thanh-vexor.md`.
- Kiểm tra: `node tools/tests/vexor-browser-test.cjs` (SHOTS=<thư mục> để chụp ảnh).

### Vexor: rối buông thõng (kênh `L`)
Khi đối thủ thành con rối (Búp Bê Thế Mạng từ lúc bị vặn; Đêm Diễn Cuối Cùng từ lúc buộc dây), `vxPlay` cắt chính ảnh của họ
thành đầu / thân / chân (clone `img.vx-limp`, clip-path) và xoay quanh cổ và hông: đầu gục, vai sụp, chân đung đưa trễ nhịp theo thân,
rũ theo trọng lực khi lộn ngược. Không vẽ thêm gì; tay vẫn giữ dáng cũ (muốn tay buông thật cần ảnh riêng cho từng nhân vật).
Hết chiêu mọi clone bị xóa và ảnh gốc hiện lại.

## Cinder Magma (gói cinder_magma, 4 chiêu mới)
`python3 tools/build_cinder.py --src <thư mục giải nén hai phần>` dựng `sprites/cinder-magma/` và `public/cinder-data.js`.
Gói ghi sẵn cách ghép từng nhịp (ticks[].draw, khung 864×486, camera đã tính vào). Công cụ đổi các ô về sân mẫu (bỏ camera),
bỏ hình nộm xám (chỉ giữ khung để đặt đối thủ thật), xếp loại lớp: sân / Cinder / bám Cinder / ôm đối thủ / dán màn hình.
`cmPlay` đặt lại theo sân game: tỉ lệ theo chiều cao Cinder, camera game theo bản mẫu (không lộ mép sân), lớp ôm người co giãn theo
chiều cao thật của đối thủ, đối thủ xoay theo dáng hình nộm. Chỉnh nhanh: CM_PACE (tốc độ), CM_STOP (đứng hình), CM_CLOSE (ai lấp
khoảng cách), CM_POSE (góc xoay theo dáng). Tiếng thu sẵn: sprites/audio/cinder/cinder-<tên>.mp3 + CM_FILES; giọng cinder_pick/cinder_fin.
Thử: `node tools/tests/cinder-browser-test.cjs` (SHOTS, DESK, PHONE, MOVES, FOES, SIDES như bài thử Vexor).
Sửa sau (21/12): hiệu ứng đòn thường và liên kích to thêm 25% (CM_GROW, đạo cụ khớp người giữ cỡ: CM_KEEP); hiệu ứng thường
vẽ sau cả hai nhân vật, chỉ các lớp che có lý (CM_FRONT: mép hồ, mép đe, mép hố, vỏ đá, lớp bám trước người, sợi nham) ở trước;
kết liễu: đối thủ đứng trên đỉnh cột tới lúc bổ trúng, vách nứt đôi rồi mới rơi (kl_ending trong build_cinder.py);
cảnh lòng đất hiện dần / mờ dần (CM_BGFADE), camera mượt hai đầu, không thu nhỏ nhân vật dưới CM_ZMIN.

## Rối khớp (bộ phần rời) — đợt 1: Richter
Phần rời của nhân vật (gói Bo-13-nhan-vat) lắp thành con rối 2D: `tools/rig/<tên>.json` ghi ảnh từng phần, tâm xoay, điểm gắn,
tỉ lệ (mỗi phần được vẽ một tỉ lệ khác nhau, nên co giãn riêng cho khớp ảnh đứng), `cut` bỏ khớp tròn thừa ở đầu dưới bắp tay, đùi,
`dark` làm tối tay chân phía xa, thứ tự vẽ, dáng đứng. `python3 tools/build_rig.py --src <Bo-13-nhan-vat>` sinh sprites/rig/ và public/rig-data.js.
`public/rig.js` (RIG): thay ảnh đứng bằng các phần ghép khi cần; khớp có lò xo nên tay chân đung đưa, rũ theo trọng lực.
Đang dùng ở: liên kích và kết liễu Vexor (rũ như rối, rối nhảy theo dây, dây buộc đúng cổ tay / khuỷu / vai / gối),
và `collapse()` lúc K.O. (loạng choạng, khuỵu gối, gục đầu, ngã ngửa). Nhân vật chưa có tệp json thì vẫn như cũ.
Thêm nhân vật: chép richter.json, sửa số đo, chạy lại build_rig.py, so ảnh lắp thử với ảnh đứng.
Đợt 2 (13 nhân vật): `tools/rig_auto.py` lắp tự động theo tên tệp (thân, đầu, tay, chân, tóc sau, cánh, áo choàng, tà sau, đuôi, hào quang...)
và mốc cơ thể chấm trên ảnh đứng (`tools/rig_chars.py`, bảng C; chỉnh riêng trong OVER). Thân lấy cùng tỉ lệ với chân vì nhiều phần thân
gồm cả váy dài. Vũ khí cầm tay không gắn (con rối buông vũ khí). Chạy rig_chars.py rồi ghi tools/rig/<tên>.json, sau đó build_rig.py.

## Volhaad và Mặc Dạ (bộ chạy chung từ gói frames.json)
- Dựng: `python3 tools/build_pack.py volhaad <thư mục gói>` và `python3 tools/build_pack.py macda <thư mục gói>`
  -> `sprites/volhaad/`, `sprites/macda/`, `public/volhaad-data.js`, `public/macda-data.js`.
- Chạy: `public/pack-player.js` (`pkRegister`, `pkPlay`), cấu hình riêng trong `public/volhaad.js`, `public/macda.js`
  (nhịp chậm `pace`, đứng hình `holds`, dáng đối thủ `pose`, độ to hiệu ứng `grow`, màn đêm `dim`, câu chữ `lines`).
- Gói Mặc Dạ có camera phóng/lùi ghép sẵn: build_pack gỡ camera (độ phóng theo cỡ Mặc Dạ, mốc ngang theo đối thủ đứng).
- Volhaad: linh hồn = ảnh đối thủ nhuộm ma trơi bằng bộ lọc màu; hồn bị đánh trước, thân giật theo sau 40 ms;
  kết liễu có 4–6 nhân vật khác (3 trên điện thoại) thành hồn ma bị xích vào ngực.
- Chưa có âm thanh riêng cho hai nhân vật này (cú trúng dùng tiếng chung SFX.hit / SFX.boom).
- Kiểm tra: /home/claude/work/pk.cjs (CH=Volhaad hoặc "Mặc Dạ", FOES, SIDES, PHONE).
