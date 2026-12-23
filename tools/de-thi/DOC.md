# Đề thi như thật (`public/de-thi/<cấp>/<số>.json`)

20 đề mỗi cấp JLPT, 10 đề mỗi cấp HSK (HSK 3.0, không có phần viết), 10 đề TOEIC 200 câu mỗi cấp. Số câu, thứ tự dạng bài và giờ làm theo cấu trúc kỳ thi. Câu hỏi do game tự soạn từ kho từ, ngữ pháp, câu ví dụ và các khuôn trong thư mục này, không chép từ đề đã thi.

- `node tools/de-thi/jlpt.cjs [n5]`, `node tools/de-thi/hsk.cjs [1]`, `node tools/de-thi/toeic.cjs [1]`: soạn lại đề. Mã trộn cố định nên chạy lại ra đúng đề cũ nếu dữ liệu không đổi. Đổi dữ liệu từ vựng trong `data/hoc` hoặc `public/hoc` thì đề đổi theo.
- `ja-khuon*.cjs`, `ja-chude.cjs`, `ja-nghe.cjs`, `zh-khuon*.cjs`, `en-khuon*.cjs`: khuôn bài đọc, bài nghe. Thêm khuôn vào mảng là đề có thêm bài mới.
- `chung.cjs`: bộ chọn ngẫu nhiên, hàng chờ để hết một vòng mới lặp lại.
- Cần kuromoji (`/tmp/unrar`), unicode-kanji-readings và compromise (`/tmp/kj`), fluent-emoji-flat (`/tmp/hinh`), jieba. Chỉ dùng lúc soạn, không chạy lúc deploy.
- Kiểm tra: `node tools/tests/de-thi-test.cjs`. Trang làm bài: `public/de-thi.js`.
