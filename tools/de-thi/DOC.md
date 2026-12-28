# Đề thi như thật (`public/de-thi/<cấp>/<số>.json`)

20 đề mỗi cấp JLPT, 10 đề mỗi cấp HSK (HSK 3.0, không có phần viết), 10 đề TOEIC 200 câu mỗi cấp. Số câu, thứ tự dạng bài và giờ làm theo cấu trúc kỳ thi. Câu hỏi do game tự soạn từ kho từ, ngữ pháp, câu ví dụ và các khuôn trong thư mục này, không chép từ đề đã thi.

- `node tools/de-thi/jlpt.cjs [n5]`, `node tools/de-thi/hsk.cjs [1]`, `node tools/de-thi/toeic.cjs [1]`: soạn lại đề. Mã trộn cố định nên chạy lại ra đúng đề cũ nếu dữ liệu không đổi. Đổi dữ liệu từ vựng trong `data/hoc` hoặc `public/hoc` thì đề đổi theo.
- `ja-khuon*.cjs`, `ja-chude.cjs`, `ja-nghe.cjs`, `zh-khuon*.cjs`, `en-khuon*.cjs`: khuôn bài đọc, bài nghe. Thêm khuôn vào mảng là đề có thêm bài mới.
- `chung.cjs`: bộ chọn ngẫu nhiên, hàng chờ để hết một vòng mới lặp lại.
- Cần kuromoji (`/tmp/unrar`), unicode-kanji-readings và compromise (`/tmp/kj`), fluent-emoji-flat (`/tmp/hinh`), jieba. Chỉ dùng lúc soạn, không chạy lúc deploy.
- Kiểm tra: `node tools/tests/de-thi-test.cjs`. Trang làm bài: `public/de-thi.js`.

## Đề TOEIC rút gọn cho cấp 1 và 2 (29/12/2026)
- TOEIC 1: 60 câu, 40 phút. TOEIC 2: 100 câu, 65 phút. Có `gon: 1` trong file đề, chấm trên 200 điểm, không quy ra thang 990 (`cham` trong `public/de-thi.js`).
- Số câu mỗi phần, khuôn nào dùng cho cấp nào: hằng `GON` trong `toeic.cjs`. Khuôn dễ (từ A1, A2): `en-khuon-de.cjs`.
- Đo ngày 29/12: từ trên A2 trong đề TOEIC 1 giảm từ 8,3% còn 0,3%; từ trên B1 trong đề TOEIC 2 giảm từ 3,1% còn dưới 2%.
