# Kỹ Sư Điện (mô phỏng nghề điện 3D)
Mở bằng `moKySuDien()` (nút `data-game="kysudien"`). Chỉ tải khi bấm vào. Mô hình, tiếng, bản vẽ đều dựng bằng code.
Nguyên tắc: **mạch phải được tính, không diễn sẵn**. Người chơi làm sai thì hậu quả do mạch tính ra.

| Tệp trong `public/` | Việc |
|---|---|
| ky-su-dien.js, kd.css | bảng chọn, máy quay (đi bộ `di`, cúi sát `soi`), bảng bên, lời dẫn, biên bản, tai nạn, lưu ở khóa `vbkd` |
| kd-goc.js | ngôn ngữ (`KD.t`, `KD.u`), vật liệu, khối, âm thanh |
| kd-mach.js | bộ giải mạch AC và DC, các loại thiết bị `KDMach.D`, bảng dòng dây `IZ` |
| kd-ve.js | đọc danh sách nối dây, tự vẽ sơ đồ |
| kd-tbi.js, kd-tu.js, kd-canh.js | mô hình thiết bị, dựng tủ và đi dây, 7 hiện trường |
| kd-tay.js | tay và dụng cụ góc nhìn thứ nhất, vẽ đè sau cảnh chính |
| kd-plc.js | PLC, máy giả lập, soạn bậc thang |
| kd-kieu.js, kd-rieng.js | các kiểu việc: tu, tinh, chon, plc, huong, thaotac, dongbo, dodat, duongday, song |
| kd-ca-nen.js | 13 tủ cho ca trực, liệt kê mọi kiểu hỏng (`KD.CA.liet`), sinh ca và đáp án nhiễu (`KD.CA.sinh`) |
| kd-ca.js | ca trực: cuộc gọi, tủ đồ nghề, hỏi người vận hành, gọi hỗ trợ, chấm điểm |
| kd-dtu.js, kd-ban.js | giải mạch điện tử (Newton), 8 bo mạch `KD.BM`, bàn sửa bo, chỉnh PID |
| kd-hoi.js | câu kỹ thuật, số đổi mỗi lần, đáp án sai kèm lỗi đã mắc |
| kd-viec.js đến kd-viec4.js, kd-dien.js | danh sách việc, cảnh tình huống có người |
| kd-hoc.js, kd-hoc-bang.js, kd-hoc-bai.js, kd-hoc-bai2.js | buổi học việc với thợ cả: khuôn bước, bảng vẽ sống (`KD.BANG`), nội dung 9 buổi |
| kd-nguoi.js | nặn bàn tay và người bằng `CT.tac` (ct-goc.js, ct-tac.js) |
| kd-chu.js | chữ giao diện, từ điển thiết bị |

- Chỉ có bản Việt và bản Nhật. Chữ là mảng [Việt, Anh, Nhật, Trung], chỉ ô 0 và 2 được dùng; việc mới viết bằng `KD.v2(Việt, Nhật)`.
- Thêm tủ cho ca trực: thêm vào `KD.CA_NEN`. Kiểu hỏng tự sinh, không phải viết tay. Chạy thử để chắc tủ lành đạt hết `kt`.
- Thêm bo mạch: thêm vào `KD.BM`. Tọa độ trên lưới vừa là sơ đồ vừa là mạch: hai điểm trùng nhau là nối nhau.
- Thêm câu hỏi: thêm vào `KD.HOI`, mỗi đáp án sai phải là kết quả của một lỗi thật (`SAI`).
- Số liệu: IEC 60364-5-52 (dây PVC, kiểu B1), 5 bước EN 50110-1, QCVN 25:2025/BCT (khoảng cách an toàn, thay QCVN 01:2020 từ 08/08/2025). Quy định đổi thì sửa ở kd-chu.js và các việc nhánh `at`, `tba`.
- Thêm tệp mới thì khai ở `ban-sung-mo.js` (đúng thứ tự nhóm) và danh sách trong `tools/build_cf.js`.
- Thử: `node tools/tests/ky-su-dien-test.cjs` (mạch, hỏng hóc, câu hỏi, đủ Việt, Nhật) và `node tools/tests/ky-su-dien-browser-test.cjs` (bấm thật trong trình duyệt). Tay cầm thử: `KySuDien.thu`.
