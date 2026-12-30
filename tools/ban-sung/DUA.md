# Đua Phố Đêm (đua moto 3D học từ)

Mở bằng `window.moGame('duamoto')`, link mời `/?choi=dx-<mã phòng>`. Khóa lưu: `vbdua`.

- `dua-moto.js`: nhà xe, vòng chơi, câu hỏi ở cổng, máy đua, đấu với bạn (phòng loại `dx`, tối đa 2 người), kết quả.
- `dua-lai.js`: cách xe chạy (bẻ lái, trượt, nitro, trợ lái, máy lái). `dua-cong.js`: cổng ba màu, vệt tăng tốc, xu, lửa nitro, vệt đèn. `dua-am.js`: tiếng máy, gió, lốp, nhạc.
- `dua-duong.js`: 6 đường đua và cảnh Phố Neon, Phố Đêm Việt Nam. `dua-thien.js`: bờ biển, sa mạc, núi tuyết, thung lũng anh đào. `viet-3d.js`: nhà ống, biển hiệu, dây điện, quán cóc.
- `pho-3d.js`: đồ dùng chung để dựng phố (nhà, biển đèn, đường ướt, trời, mưa, tuyết). `moto-3d.js`: 6 xe và người lái. `xe-3d.js`: ô tô đỗ ven đường.
- Đồ họa 3 mức `muc` 0, 1, 2; tự hạ độ nét khi máy chậm.
- Thử: `tools/tests/dua-moto-browser-test.cjs`. Cờ cho bài thử: `__dxdung` (không tự chạy vòng hình), `__dxmuc` (ép mức đồ họa), `__bskhongam` (tắt tiếng).
