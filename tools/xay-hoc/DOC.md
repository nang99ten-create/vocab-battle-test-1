# Dữ liệu trang Tự học (`public/hoc/`)

- `<cấp>.json`: `vd` là câu ví dụ theo mã từ `[câu có cách đọc, nghĩa]`, `tt` là thứ tự học `[chủ đề, mã 4 ký tự của từng từ]` (đúng theo thứ tự bài trong `data/hoc/`), `cau` là câu giao tiếp `[chủ đề, câu có cách đọc, nghĩa]` lấy từ `data/giao-tiep/`, trong đó `rieng` câu đầu là của chính cấp đó, phần sau mượn của cấp gần nhất cho đủ mỗi ngày 1 đến 2 câu ở cả 3 nhịp học.
- `nghia-ja|zh|en.json`: bảng nghĩa từng từ trong câu, dạng `gốc|cách đọc|nghĩa|ghi chú`, nhiều mảnh nối bằng `~`.
- `han-viet.json`: âm Hán Việt từng chữ và những từ đọc khác âm chính.

Sửa một câu ví dụ thì sửa thẳng trong file json. Câu tự viết nằm ở `data/vi-du/` (`từ|câu|nghĩa`).
Các script ở đây là bản lưu để tham khảo, cần tải thêm kuromoji, jieba, pypinyin, Tatoeba, TALPCo và CVDICT nên không chạy trong lúc deploy.
Đổi nghĩa hoặc chữ của một từ trong `data/hoc/` làm mã của từ đó đổi, khi đó phải đổi mã trong hai file json.

## Đổi thứ tự bài, thêm câu giao tiếp
1. `python3 tools/xep-bai.py`: xếp lại `data/hoc/` và `data/ngu-phap/` từ dễ đến khó (sửa thứ tự tay trong `data/thu-tu/`, ngữ pháp là file `np-<cấp>.txt`).
2. `node tools/xay-hoc/xay-cau.cjs`: ghi thứ tự và câu giao tiếp vào `public/hoc/`.
3. `python3 tools/xay-hoc/ipa.py` rồi `node tools/xay-hoc/tim.cjs`: phiên âm IPA cho tiếng Anh, bảng tra của Tiểu Khô Lâu.
`python3 tools/xay-hoc/net.py` dựng nét mẫu tập viết.
