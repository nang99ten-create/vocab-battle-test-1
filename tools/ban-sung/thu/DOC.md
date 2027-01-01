# Chạy thử Đêm Săn Quỷ bằng máy giả, không cần trình duyệt
Trong thư mục này: `npm i --no-save gl jsdom @napi-rs/canvas`, `mkdir -p ra`, rồi `Xvfb :99 &` và đặt `DISPLAY=:99`.
- `bs.cjs`: dựng nhiều máy trong một tiến trình, dùng `public/chung-mang.js` và `choi-chung.js` thật. Mạng có độ trễ, rung, kẹt; mỗi máy một tốc độ khung hình, cỡ màn hình, mức đồ họa. Đồng hồ ảo nên chạy nhanh hơn thật.
- `node tro.cjs <dia|cap|ghep|nghe|cua> <thuong|lech|chuyeu|toi> [số người]`: cả phòng chơi chung một trò, so đề và vị trí từng khung. `ROT=1` cho máy 1 rớt mạng 6 giây, `AN=1` cho máy 1 ẩn tab.
- `node canh.cjs <bo|motbo|ep|vaogiua|roigiua|chuve|roicho|ba|menu>`: các tình huống khó.
- `node mot.cjs <trò>`: chơi một mình.
- `node tien.cjs`, `node nc.cjs`, `node cu.cjs` (tập tin lưu cũ), `BAC=3 node doi.cjs <thuong|lech|chu> <giây> <màn>`, `node hinh.cjs rong,dao:vuot [ban]`, `node choi.cjs <kem|vua|gioi> <phút> [súng]`.
- Quái và trùm: `node don9.cjs <màn> <tên,...>` (từng con ra đòn, trúng, chết), `node ne.cjs <trùm> <lần> [gian]` (từng chiêu né được không), `node doitrum.cjs <thuong|lech|chu> <giây> <trùm,...>` (hai máy khớp bẫy), `node nang.cjs <trum|quai> <tên...>` và `node dem.cjs` (lệnh vẽ, số mặt), `CANH=3 CACH=9 node quai.cjs <tên,...|trum:tên,...> [chiêu] [ms]` (chụp hình), `node luoi.cjs <ra> <cột> <tên...>` (ghép lưới).
- Cảnh: `node xuyen.cjs <cảnh>` (dò chỗ nhìn xuyên, `XEM=1` in chi tiết; còn lại vài chục chỗ là cờ, cành lá mỏng lúc nhảy hai lần), `node canh6.cjs <cảnh,...> <tên> <mức> [góc,...] [WxH]`, `node do6.cjs <cảnh,...>`, `node ket.cjs <cảnh> [giây]`, `node cho.cjs`, `node quaicanh.cjs <cảnh>`.
