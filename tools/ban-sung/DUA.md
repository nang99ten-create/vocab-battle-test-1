# Đua Phố Đêm (đua moto 3D học từ)

Mở bằng `window.moGame('duamoto')`, link mời `/?choi=dx-<mã phòng>`. Khóa lưu: `vbdua`.

Cách chơi: đường chạy một mạch từ đầu tới đích, có dốc bay, vòng lộn, đường xoắn, chướng ngại vật. Câu hỏi chỉ hiện lúc xe đang bay (phím 1 2 3 hoặc chạm), nên không phải vừa nhìn đường vừa đọc. Từ trả lời sai được hỏi lại ở dốc sau.

- `dua-moto.js`: nhà xe, vòng chơi, câu hỏi khi bay, máy đua, đấu với bạn (phòng loại `dx`, tối đa 2 người), kết quả.
- `dua-tuyen.js`: dựng đường 3D từ chuỗi khúc (T thẳng, P và Z cua, D dốc bay, L vòng lộn, X xoắn). `dua-duong.js`: 6 tuyến, mặt đường, cầu, cảnh Phố Neon và Phố Đêm Việt Nam. `dua-thien.js`: bờ biển, sa mạc, núi tuyết, thung lũng anh đào.
- `dua-lai.js`: cách xe chạy (bẻ lái, trượt, nitro, bay, máy lái). `dua-cong.js`: 19 kiểu chướng ngại vật, vệt tăng tốc, xu, lửa nitro. `dua-am.js`: tiếng máy, gió, lốp, nhạc. `viet-3d.js`: nhà ống, biển hiệu, dây điện, quán cóc.
- `pho-3d.js`: đồ dùng chung để dựng phố (nhà, biển đèn, đường ướt, trời, mưa, tuyết). `moto-3d.js`: 6 xe và người lái. `xe-3d.js`: ô tô đỗ ven đường.
- Đồ họa 3 mức `muc` 0, 1, 2. Độ nét do `giuNet` trong `ban-sung-hinh.js` giữ: máy chậm thì bỏ hiệu ứng trước, hạ nét sau, khỏe lại thì nâng lên. Người chơi chọn được Tự động, Nét nhất, Nhẹ máy (khóa `vbnet`, dùng chung cho mọi game 3D).
- Thử: `tools/tests/dua-moto-browser-test.cjs`. Cờ cho bài thử: `__dxdung` (không tự chạy vòng hình), `__dxmuc` (ép mức đồ họa), `__bskhongam` (tắt tiếng).
