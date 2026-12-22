# Ariael: đưa vào đối kháng online

**Lối đánh:** Tầm trung, sách xích.

**Kỹ năng riêng.** Viết Chữ: mỗi đòn trúng viết thêm một chữ cái của một từ bạn đang học lên trên đầu đối thủ. Viết xong cả từ thì nổ thêm sát thương và đọc to từ đó.

**Cần vẽ:** 6 tờ dáng (26 dáng) và 1 tờ hiệu ứng. Prompt nằm trong `PROMPT.txt`. Về kho hình cũ: dáng cũ nhiều và đẹp: quăng sách, chấm bút, quỳ, bay đều dùng lại được.

## Bộ chiêu

| Nút | Tên | Đánh thế nào | Hình cần dùng |
|---|---|---|---|
| J1 | Gáy Sách | Thúc gáy sách | dùng lại 1 dáng cũ; vẽ mới: thúc gáy sách (lúc trúng) (tờ 5, ô 1) |
| J2 | Ngòi Bút | Rạch bút ngang | dùng lại 1 dáng cũ; vẽ mới: rạch bút (lúc trúng) (tờ 5, ô 2) |
| J3 | Sách Xích | Vung sách một vòng ngắn | dùng lại 3 dáng cũ |
| S+J | Gạch Lên (hất) | Bút gạch từ đất lên trời | dùng lại 1 dáng cũ; vẽ mới: gạch lên (lúc trúng) (tờ 5, ô 3) |
| Lướt+J | Bút Phi | Bay sát đất đâm bút | dùng lại 1 dáng cũ; vẽ mới: bay lao (tờ 5, ô 4) |
| Nhảy+J | Sách Nện | Quật sách từ trên xuống | dùng lại 1 dáng cũ; vẽ mới: quật sách xuống (lúc trúng) (tờ 6, ô 1) |
| U | Thánh Thư Trùy / Ấn Thư | Giữ hai đòn cũ | dùng lại 2 dáng cũ |
| I | Thánh Pháp Chấm Câu | SỬA phần mở: vẽ dấu hỏi khổng lồ trong không khí, cái móc bay hết 2/3 sân kéo đối thủ về. Phần chấm câu giữ nguyên | dùng lại 1 dáng cũ; vẽ mới: vẽ dấu hỏi (tờ 6, ô 2), kéo móc về (lúc bắt trúng) (tờ 6, ô 3) |
| O | Trang Cuối Cùng | SỬA phần mở: ném sách mở xuống sàn, trang giấy trải ra cả sân, ai đứng hay nhảy trên đó đều bị gập vào trang. Phần sau giữ nguyên | dùng lại 3 dáng cũ |

## Combo mẫu

- **Cơ bản:** J J J → U2 → I
- **Kéo:** I (dấu hỏi móc) bắt được từ xa; hoặc U1 → Lướt + J → S+J
- **Trên không:** S+J → W → J (sách nện) → U1

## Số đo dự kiến

60 nhịp là một giây. Sân rộng 1720, người cao 330.

| Tốc độ đi | J ra đòn | Tầm J | I ra đòn | Tầm I | I trúng bằng cách | O ra đòn | Tầm O |
|---|---|---|---|---|---|---|---|
| 4.7 | 7 nhịp | 210 | 13 nhịp | 1000 | móc dấu hỏi bay thẳng | 20 nhịp | cả sân |

## Từng ô cần vẽ

| Tờ | Ô | Mã | Dáng |
|---|---|---|---|
| 1 | 1 | di1 | đi 1 |
| 1 | 2 | di2 | đi 2 |
| 1 | 3 | di3 | đi 3 |
| 1 | 4 | di4 | đi 4 |
| 1 | 5 | luot | lướt tới |
| 1 | 6 | lui | lướt lùi |
| 2 | 1 | nhay1 | bật nhảy |
| 2 | 2 | nhay2 | trên không |
| 2 | 3 | nhay3 | rơi xuống |
| 2 | 4 | dap | đáp đất |
| 2 | 5 | do | đỡ đòn |
| 2 | 6 | mat | trúng mặt |
| 3 | 1 | bung | trúng bụng |
| 3 | 2 | choang | choáng |
| 3 | 3 | bay | bay ngửa |
| 3 | 4 | roi | rơi ngửa |
| 4 | 1 | nam | nằm |
| 4 | 2 | day | gượng dậy |
| 4 | 3 | thua | thua |
| 5 | 1 | j1b | J1: thúc gáy sách (lúc trúng) |
| 5 | 2 | j2b | J2: rạch bút (lúc trúng) |
| 5 | 3 | hat2 | S+J: gạch lên (lúc trúng) |
| 5 | 4 | luotj1 | Lướt+J: bay lao |
| 6 | 1 | khongj | Nhảy+J: quật sách xuống (lúc trúng) |
| 6 | 2 | bat1 | I: vẽ dấu hỏi |
| 6 | 3 | bat2 | I: kéo móc về (lúc bắt trúng) |
| hiệu ứng 1 |  | ariael-hieu-ung-1.png | Vệt đánh thường (3 phần) |

## Ảnh trong thư mục `anh`

- `00-chuan.png`: hình chuẩn, đính kèm ở mọi tin nhắn.
- `dang-tham-chieu.jpg`, `to-N-tham-chieu.jpg`: các dáng đang có trong game gần nhất với tờ cần vẽ, để giữ nét vẽ và cỡ người. Dòng `===` của mỗi tờ ghi rõ dùng ảnh nào.
- `chieu-cu-I.jpg`, `chieu-cu-O.jpg`: ảnh chụp liên kích và kết liễu đang chạy trong game. Phần diễn sau khi trúng giữ nguyên như ảnh này, chỉ đổi phần mở đầu.
- `dang-dung-lai.jpg`: các dáng cũ sẽ dùng lại, không cần vẽ.
