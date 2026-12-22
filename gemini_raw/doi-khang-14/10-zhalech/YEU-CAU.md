# Zhalech: đưa vào đối kháng online

**Lối đánh:** Áp sát nhanh, xuyên người.

**Kỹ năng riêng.** Bóng Lướt: lướt của Zhalech đi XUYÊN qua người đối thủ, sang phía sau lưng. Đánh từ sau lưng thì thế đỡ không chặn được.

**Cần vẽ:** 4 tờ dáng (22 dáng) và 1 tờ hiệu ứng. Prompt nằm trong `PROMPT.txt`. Về kho hình cũ: kho dáng rất hợp đối kháng: lao, chém, quét thấp, bay, hóa khói đều có. Vài ảnh có vệt sáng dính nên cần bản sạch.

## Bộ chiêu

| Nút | Tên | Đánh thế nào | Hình cần dùng |
|---|---|---|---|
| J1 | Quạt Khép | Đâm quạt khép | dùng lại 3 dáng cũ |
| J2 | Quạt Xòe | Bật quạt chém | dùng lại 3 dáng cũ |
| J3 | Xoáy Váy | Xoay người quét thấp | dùng lại 3 dáng cũ |
| S+J | Quạt Thăng (hất) | Xoáy quạt từ dưới lên. Dáng cũ có vệt sáng dính | vẽ mới: lấy đà (bản sạch) (tờ 4, ô 1), quạt thăng (lúc trúng) (bản sạch) (tờ 4, ô 2) |
| Lướt+J | Khói Trảo | Hóa khói lao qua, hiện ra chém | dùng lại 1 dáng cũ; vẽ mới: hiện ra chém (lúc trúng) (tờ 4, ô 3) |
| Nhảy+J | Quạt Bổ | Nhào xuống bằng cạnh quạt | vẽ mới: bổ quạt (lúc trúng) (tờ 4, ô 4) |
| U | Điệp Châm / Nguyệt Liêm | Giữ hai đòn cũ | dùng lại 2 dáng cũ |
| I | Ma Vũ Bách Nhận | SỬA phần mở: hóa khói lao một nửa sân cực nhanh, có giáp; nếu bị đỡ thì chui qua ra sau lưng nên khó đỡ. Phần múa quạt giữ nguyên | dùng lại 2 dáng cũ; vẽ mới: chạm lưng (lúc bắt trúng) (tờ 4, ô 5) |
| O | Hắc Nhật Phán Quyết | SỬA phần mở: gập quạt, mặt trời đen mọc trên đầu hút đối thủ lại từ mọi vị trí, kể cả đang nhảy. Phần hóa ma giữ nguyên | dùng lại 3 dáng cũ |

## Combo mẫu

- **Cơ bản:** J J J → U2 → I
- **Đổi bên:** J J → Lướt (xuyên qua) → J → S+J → U1
- **Trên không:** S+J → W → J → I

## Số đo dự kiến

60 nhịp là một giây. Sân rộng 1720, người cao 330.

| Tốc độ đi | J ra đòn | Tầm J | I ra đòn | Tầm I | I trúng bằng cách | O ra đòn | Tầm O |
|---|---|---|---|---|---|---|---|
| 5.9 | 5 nhịp | 185 | 6 nhịp | 860 | lao khói, bị đỡ thì vòng ra sau | 20 nhịp | cả sân |

## Từng ô cần vẽ

| Tờ | Ô | Mã | Dáng |
|---|---|---|---|
| 1 | 1 | di1 | đi 1 |
| 1 | 2 | di2 | đi 2 |
| 1 | 3 | di3 | đi 3 |
| 1 | 4 | di4 | đi 4 |
| 1 | 5 | lui | lướt lùi |
| 1 | 6 | nhay1 | bật nhảy |
| 2 | 1 | nhay2 | trên không |
| 2 | 2 | nhay3 | rơi xuống |
| 2 | 3 | do | đỡ đòn |
| 2 | 4 | mat | trúng mặt |
| 2 | 5 | bung | trúng bụng |
| 2 | 6 | choang | choáng |
| 3 | 1 | bay | bay ngửa |
| 3 | 2 | roi | rơi ngửa |
| 3 | 3 | nam | nằm |
| 3 | 4 | day | gượng dậy |
| 3 | 5 | thua | thua |
| 4 | 1 | hat1 | S+J: lấy đà (bản sạch) |
| 4 | 2 | hat2 | S+J: quạt thăng (lúc trúng) (bản sạch) |
| 4 | 3 | luotj2 | Lướt+J: hiện ra chém (lúc trúng) |
| 4 | 4 | khongj | Nhảy+J: bổ quạt (lúc trúng) |
| 4 | 5 | bat1 | I: chạm lưng (lúc bắt trúng) |
| hiệu ứng 1 |  | zhalech-hieu-ung-1.png | Vệt đánh thường (3 phần) |

## Ảnh trong thư mục `anh`

- `00-chuan.png`: hình chuẩn, đính kèm ở mọi tin nhắn.
- `dang-tham-chieu.jpg`, `to-N-tham-chieu.jpg`: các dáng đang có trong game gần nhất với tờ cần vẽ, để giữ nét vẽ và cỡ người. Dòng `===` của mỗi tờ ghi rõ dùng ảnh nào.
- `chieu-cu-I.jpg`, `chieu-cu-O.jpg`: ảnh chụp liên kích và kết liễu đang chạy trong game. Phần diễn sau khi trúng giữ nguyên như ảnh này, chỉ đổi phần mở đầu.
- `dang-dung-lai.jpg`: các dáng cũ sẽ dùng lại, không cần vẽ.
