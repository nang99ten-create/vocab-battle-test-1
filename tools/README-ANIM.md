# Làm mượt hoạt ảnh bằng khung giữa (RIFE)

Game dùng ảnh tư thế tĩnh nên khi đổi tư thế lớn sẽ "nhảy". Bộ công cụ này sinh **khung giữa** bằng RIFE
cho đúng những cặp khung mà game thật sự chuyển qua, rồi game tự chèn chúng (mỗi khung 28ms) khi đổi tư thế.

## Cách hoạt động
1. `tools/collect-pairs.js` chạy từng chiêu trong **phòng tập** bằng trình duyệt headless và ghi lại mọi cặp (khung trước → khung sau).
2. `tools/build_*.py` đọc các cặp đó, căn điểm neo của hai khung cho trùng nhau, chạy RIFE (màu + alpha), **chấm điểm** khung giữa
   (diện tích, độ nhoè, bóng ma) và **loại cặp hỏng**. Chỉ cặp đạt điểm ≥ 0.5 mới được dùng.
3. Game đọc kết quả:
   - `public/sxmid.js` + `sprites/*/mid_*.webp` → engine SX (Naruto, Hùng, Eren, Sasuke Susanoo)
   - `public/middata.js` + `sprites/*/mid/*.webp` → Luffy, Duy, Lux, Yeti, Selina, bộ phát cũ `actor()`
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

## Selina: hoá hình / vụ nổ từ video (chuỗi khung RGBA)
Bốn đoạn của Selina không dùng ảnh rời mà là chuỗi khung cắt từ 4 video tham chiếu (nền đen):
`tr` hoá hình (kết liễu), `fb` vụ nổ kết liễu, `fs` lông vũ hoá cánh-kiếm (liên kích), `cb` vụ nổ liên kích.
```bash
python3 tools/build_selina_fx.py --src-dir <thư mục chứa 4 mp4>      # ghi sprites/thienthan/fx/<chuỗi>/NN.webp + public/ttseq.js
```
- Script xoá dấu ✦ của video, mờ 4 mép khung (hiệu ứng không bị cắt vạch), trừ mức đen nền rồi đổi nền đen thành alpha.
  Bảng `SEQ` trong script quyết định khung nào được giữ (bước nhảy riêng từng đoạn). `public/ttseq.js` là file sinh ra.
- Game (public/thienthan.js): `ttSeq` vẽ lên canvas, hoà tuyến tính hai khung liền kề; `ttClock` là đồng hồ chung của một đoạn
  (dừng khi trúng đòn) và gắn sát thương / âm thanh / rung màn hình đúng vào khung đang chiếu. Âm thanh trong video KHÔNG dùng.
- Bố cục kết liễu tính trước cú phóng máy quay 1.3 lần của đòn cuối để vụ nổ và cánh không tràn khỏi sân.
