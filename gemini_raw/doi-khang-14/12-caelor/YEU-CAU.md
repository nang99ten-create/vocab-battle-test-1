# Caelor: đưa vào đối kháng online

**Lối đánh:** Cung thủ, vừa lùi vừa bắn.

**Kỹ năng riêng.** Nhịp Tim: ba mũi tên trúng liên tiếp thì tim đối thủ đập mạnh, choáng 0,7 giây. Trúng đòn hoặc quá 4 giây thì đếm lại.

**Cần vẽ:** 5 tờ dáng (26 dáng) và 1 tờ hiệu ứng. Prompt nằm trong `PROMPT.txt`. Về kho hình cũ: dáng giương cung, quỳ bắn, bay bắn đều có; thiếu đòn cận chiến.

## Bộ chiêu

| Nút | Tên | Đánh thế nào | Hình cần dùng |
|---|---|---|---|
| J1 | Gạt Cung | Đập cánh cung | vẽ mới: thu cung (tờ 4, ô 1), gạt (lúc trúng) (tờ 4, ô 2) |
| J2 | Cánh Quạt | Xoay người, cánh quạt ngang | vẽ mới: cánh quạt (lúc trúng) (tờ 4, ô 3) |
| J3 | Tên Kề | Bắn tên sát người, đẩy bật | dùng lại 2 dáng cũ |
| S+J | Tên Thăng (hất) | Quỳ bắn chếch lên | dùng lại 1 dáng cũ; vẽ mới: bắn chếch lên (lúc trúng) (tờ 4, ô 4) |
| Lướt+J | Lướt Bắn | Bật lùi trong khi bắn: đòn lướt duy nhất tạo khoảng cách | vẽ mới: bật lùi bắn (lúc trúng) (tờ 4, ô 5) |
| Nhảy+J | Mưa Tên | Bắn chéo xuống | vẽ mới: bắn chéo xuống (lúc trúng) (tờ 5, ô 1) |
| U | Tâm Tiễn / Song Dực Họa Tâm | Giữ hai đòn cũ | dùng lại 2 dáng cũ |
| I | Thiên Nga Vũ Khúc | SỬA phần mở: bắn ba mũi cùng lúc cao, ngang, thấp phủ kín đường bay, nhảy hay cúi đều dính. Trúng mũi nào cũng bị lông thiên nga trói lại. Phần múa giữ nguyên | dùng lại 1 dáng cũ; vẽ mới: ba mũi tên (tờ 5, ô 2), thả ba mũi (tờ 5, ô 3) |
| O | Khế Ước Tim Đen | SỬA phần mở: bắn tên đen thẳng lên trời, tên rơi xuống tim đối thủ ở bất cứ đâu. Phần ác ma giữ nguyên | dùng lại 2 dáng cũ |

## Combo mẫu

- **Cơ bản:** J J J (mũi tên đẩy bật) → U1 → I
- **Vừa lùi vừa bắn:** Lướt lùi + J → U1 → U2
- **Trên không:** S+J → W → J (bắn chéo xuống) → O

## Số đo dự kiến

60 nhịp là một giây. Sân rộng 1720, người cao 330.

| Tốc độ đi | J ra đòn | Tầm J | I ra đòn | Tầm I | I trúng bằng cách | O ra đòn | Tầm O |
|---|---|---|---|---|---|---|---|
| 5.0 | 7 nhịp | 195 | 14 nhịp | 1700 | ba mũi tên cao, ngang, thấp | 20 nhịp | cả sân |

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
| 2 | 2 | nhay3 | rơi xuống |
| 2 | 3 | dap | đáp đất |
| 2 | 4 | do | đỡ đòn |
| 2 | 5 | mat | trúng mặt |
| 2 | 6 | bung | trúng bụng |
| 3 | 1 | choang | choáng |
| 3 | 2 | bay | bay ngửa |
| 3 | 3 | roi | rơi ngửa |
| 3 | 4 | nam | nằm |
| 3 | 5 | day | gượng dậy |
| 3 | 6 | thua | thua |
| 4 | 1 | j1a | J1: thu cung |
| 4 | 2 | j1b | J1: gạt (lúc trúng) |
| 4 | 3 | j2b | J2: cánh quạt (lúc trúng) |
| 4 | 4 | hat2 | S+J: bắn chếch lên (lúc trúng) |
| 4 | 5 | luotj | Lướt+J: bật lùi bắn (lúc trúng) |
| 5 | 1 | khongj | Nhảy+J: bắn chéo xuống (lúc trúng) |
| 5 | 2 | bat1 | I: ba mũi tên |
| 5 | 3 | bat2 | I: thả ba mũi |
| hiệu ứng 1 |  | caelor-hieu-ung-1.png | Vệt đánh thường (3 phần) |

## Ảnh trong thư mục `anh`

- `00-chuan.png`: hình chuẩn, đính kèm ở mọi tin nhắn.
- `dang-tham-chieu.jpg`, `to-N-tham-chieu.jpg`: các dáng đang có trong game gần nhất với tờ cần vẽ, để giữ nét vẽ và cỡ người. Dòng `===` của mỗi tờ ghi rõ dùng ảnh nào.
- `chieu-cu-I.jpg`, `chieu-cu-O.jpg`: ảnh chụp liên kích và kết liễu đang chạy trong game. Phần diễn sau khi trúng giữ nguyên như ảnh này, chỉ đổi phần mở đầu.
- `dang-dung-lai.jpg`: các dáng cũ sẽ dùng lại, không cần vẽ.
