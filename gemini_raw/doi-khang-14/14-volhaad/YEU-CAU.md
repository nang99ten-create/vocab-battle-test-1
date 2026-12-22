# Volhaad: đưa vào đối kháng online

**Lối đánh:** Kéo địch lại gần, hút hồn.

**Kỹ năng riêng.** Gom Hồn: mỗi lần làm đối thủ ngã thì đèn lồng giữ một hồn (tối đa 3). Bấm giữ S một giây để nuốt một hồn, hồi 40 máu.

**Cần vẽ:** 5 tờ dáng (25 dáng) và 1 tờ hiệu ứng. Prompt nằm trong `PROMPT.txt`. Về kho hình cũ: nhiều dáng cầm hái và đi bộ dùng lại được; thiếu đòn ngắn, đòn trên không và các dáng bị đánh.

## Bộ chiêu

| Nút | Tên | Đánh thế nào | Hình cần dùng |
|---|---|---|---|
| J1 | Đèn Lồng | Quất đèn lồng | vẽ mới: vung đèn (tờ 4, ô 1), quất đèn (lúc trúng) (tờ 4, ô 2) |
| J2 | Hái Ngang | Quét hái | dùng lại 2 dáng cũ |
| J3 | Hái Bổ | Bổ mũi hái xuống | dùng lại 1 dáng cũ; vẽ mới: bổ hái (lúc trúng) (tờ 4, ô 3) |
| S+J | Móc Hất | Lưỡi hái móc từ dưới lên | dùng lại 2 dáng cũ |
| Lướt+J | Bóng Ma Lướt | Tan nửa thân thành khói rồi cắt ngang | vẽ mới: lướt ma (tờ 4, ô 4), cắt ngang (lúc trúng) (tờ 4, ô 5) |
| Nhảy+J | Hái Trăng | Xoay hái từ trên không | vẽ mới: hái xuống (lúc trúng) (tờ 5, ô 1) |
| U | Móc Hồn / Lìa Xác | Giữ hai đòn cũ | dùng lại 2 dáng cũ |
| I | Gặt Hồn | SỬA phần mở: giơ đèn, bóng của Volhaad dài ra trên sàn và một bàn tay ma trồi dưới chân đối thủ ở tầm 2/3 sân. Đỡ cũng bị nắm. Phần gặt giữ nguyên | dùng lại 1 dáng cũ; vẽ mới: giơ đèn gọi bóng (tờ 5, ô 2), kéo đèn xuống (lúc bắt trúng) (tờ 5, ô 3) |
| O | Ngục Vạn Hồn | SỬA phần mở: đèn tắt, cả sân thành sông âm phủ trong 1/3 giây, đứng hay nhảy đều bị tay hồn giữ. Phần sau giữ nguyên | dùng lại 3 dáng cũ |

## Combo mẫu

- **Cơ bản:** J J J → U2 → I
- **Kéo:** U1 (móc hồn kéo về) → J J → S+J → I
- **Trên không:** S+J → W → J → U1 → O

## Số đo dự kiến

60 nhịp là một giây. Sân rộng 1720, người cao 330.

| Tốc độ đi | J ra đòn | Tầm J | I ra đòn | Tầm I | I trúng bằng cách | O ra đòn | Tầm O |
|---|---|---|---|---|---|---|---|
| 4.3 | 7 nhịp | 220 | 14 nhịp | 1050 | tay ma trồi dưới chân, đỡ cũng bị nắm | 20 nhịp | cả sân |

## Từng ô cần vẽ

| Tờ | Ô | Mã | Dáng |
|---|---|---|---|
| 1 | 1 | di3 | đi 3 |
| 1 | 2 | di4 | đi 4 |
| 1 | 3 | luot | lướt tới |
| 1 | 4 | lui | lướt lùi |
| 1 | 5 | nhay1 | bật nhảy |
| 1 | 6 | nhay2 | trên không |
| 2 | 1 | nhay3 | rơi xuống |
| 2 | 2 | dap | đáp đất |
| 2 | 3 | do | đỡ đòn |
| 2 | 4 | mat | trúng mặt |
| 2 | 5 | bung | trúng bụng |
| 2 | 6 | choang | choáng |
| 3 | 1 | bay | bay ngửa |
| 3 | 2 | roi | rơi ngửa |
| 3 | 3 | nam | nằm |
| 3 | 4 | day | gượng dậy |
| 3 | 5 | thua | thua |
| 4 | 1 | j1a | J1: vung đèn |
| 4 | 2 | j1b | J1: quất đèn (lúc trúng) |
| 4 | 3 | j3b | J3: bổ hái (lúc trúng) |
| 4 | 4 | luotj1 | Lướt+J: lướt ma |
| 4 | 5 | luotj2 | Lướt+J: cắt ngang (lúc trúng) |
| 5 | 1 | khongj | Nhảy+J: hái xuống (lúc trúng) |
| 5 | 2 | bat1 | I: giơ đèn gọi bóng |
| 5 | 3 | bat2 | I: kéo đèn xuống (lúc bắt trúng) |
| hiệu ứng 1 |  | volhaad-hieu-ung-1.png | Vệt đánh thường (3 phần) |

## Ảnh trong thư mục `anh`

- `00-chuan.png`: hình chuẩn, đính kèm ở mọi tin nhắn.
- `dang-tham-chieu.jpg`, `to-N-tham-chieu.jpg`: các dáng đang có trong game gần nhất với tờ cần vẽ, để giữ nét vẽ và cỡ người. Dòng `===` của mỗi tờ ghi rõ dùng ảnh nào.
- `chieu-cu-I.jpg`, `chieu-cu-O.jpg`: ảnh chụp liên kích và kết liễu đang chạy trong game. Phần diễn sau khi trúng giữ nguyên như ảnh này, chỉ đổi phần mở đầu.
- `dang-dung-lai.jpg`: các dáng cũ sẽ dùng lại, không cần vẽ.
