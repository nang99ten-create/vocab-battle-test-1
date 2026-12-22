# Dữ liệu trang Tự học (`public/hoc/`)

- `<cấp>.json`: `vd` là câu ví dụ theo mã từ `[câu có cách đọc, nghĩa]`, `tt` là thứ tự học `[chủ đề, mã 4 ký tự của từng từ]` (lấy từ `data/thu-tu/`, cấp chưa có file thì theo thứ tự bài trong `data/hoc/`).
- `nghia-ja|zh|en.json`: bảng nghĩa từng từ trong câu, dạng `gốc|cách đọc|nghĩa|ghi chú`, nhiều mảnh nối bằng `~`.
- `han-viet.json`: âm Hán Việt từng chữ và những từ đọc khác âm chính.

Sửa một câu ví dụ thì sửa thẳng trong file json. Câu tự viết nằm ở `data/vi-du/` (`từ|câu|nghĩa`).
Các script ở đây là bản lưu để tham khảo, cần tải thêm kuromoji, jieba, pypinyin, Tatoeba, TALPCo và CVDICT nên không chạy trong lúc deploy.
Đổi nghĩa hoặc chữ của một từ trong `data/hoc/` làm mã của từ đó đổi, khi đó phải đổi mã trong hai file json.
