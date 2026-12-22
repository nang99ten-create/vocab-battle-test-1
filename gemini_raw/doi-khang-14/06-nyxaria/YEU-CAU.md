# Nyxaria: đưa vào đối kháng online

**Lối đánh:** Roi tầm dài, kiểm soát.

**Kỹ năng riêng.** Gai Bám: đòn roi trúng ở đầu roi (tầm xa nhất) thì gai bám lại, mất thêm chút máu trong 3 giây và hồi năng lượng nhiều hơn.

**Cần vẽ:** 4 tờ dáng (23 dáng) và 1 tờ hiệu ứng. Prompt nằm trong `PROMPT.txt`. Về kho hình cũ: kho dáng rất giàu: quất, đá gót, lao thấp, nhảy quất đều dùng lại được.

## Bộ chiêu

| Nút | Tên | Đánh thế nào | Hình cần dùng |
|---|---|---|---|
| J1 | Quất Ngang | Roi ngắn quất ngang | dùng lại 3 dáng cũ |
| J2 | Gót Gai Ngắn | Đá thẳng bằng gót | dùng lại 3 dáng cũ |
| J3 | Quất Vòng | Xoay người quất vòng, đẩy bật | dùng lại 1 dáng cũ; vẽ mới: quất vòng (lúc trúng) (tờ 4, ô 1) |
| S+J | Đuôi Hất | Quay lưng quất đuôi từ dưới lên | vẽ mới: hạ thấp quay lưng (tờ 4, ô 2), đuôi hất (lúc trúng) (tờ 4, ô 3) |
| Lướt+J | Trượt Gót | Trượt dài, gót đâm trước | dùng lại 1 dáng cũ; vẽ mới: trượt đá (lúc trúng) (tờ 4, ô 4) |
| Nhảy+J | Quất Xuống | Quất từ trên không | dùng lại 1 dáng cũ |
| U | Nguyệt Hồn Tiên / Gót Gai | Giữ hai đòn cũ | dùng lại 2 dáng cũ |
| I | Ngục Vườn Gai Đen | SỬA phần mở: quăng thòng lọng gai tầm rất dài (gần 2/3 sân), móc được cả người đang nhảy và người đang đỡ. Phần ngục gai giữ nguyên | dùng lại 1 dáng cũ; vẽ mới: quăng thòng lọng (tờ 4, ô 5), giật về (tờ 4, ô 6) |
| O | Ngai Vương Vĩnh Dạ | SỬA phần mở: búng tay, gai mọc từ mọi phía sàn khóa đối thủ ở đâu cũng trúng. Phần ngai giữ nguyên | dùng lại 3 dáng cũ |

## Combo mẫu

- **Cơ bản:** J J J → U2 → I
- **Tầm xa:** U1 (roi dài) → I (quăng dây kéo về) → J J → S+J
- **Đuôi:** J → S+J (đuôi hất) → W → J → O

## Số đo dự kiến

60 nhịp là một giây. Sân rộng 1720, người cao 330.

| Tốc độ đi | J ra đòn | Tầm J | I ra đòn | Tầm I | I trúng bằng cách | O ra đòn | Tầm O |
|---|---|---|---|---|---|---|---|
| 4.9 | 7 nhịp | 260 | 12 nhịp | 1050 | thòng lọng, bắt cả người đỡ và nhảy | 20 nhịp | cả sân |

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
| 4 | 1 | j3b | J3: quất vòng (lúc trúng) |
| 4 | 2 | hat1 | S+J: hạ thấp quay lưng |
| 4 | 3 | hat2 | S+J: đuôi hất (lúc trúng) |
| 4 | 4 | luotj2 | Lướt+J: trượt đá (lúc trúng) |
| 4 | 5 | bat1 | I: quăng thòng lọng |
| 4 | 6 | bat2 | I: giật về |
| hiệu ứng 1 |  | nyxaria-hieu-ung-1.png | Vệt đánh thường (3 phần) |

## Ảnh trong thư mục `anh`

- `00-chuan.png`: hình chuẩn, đính kèm ở mọi tin nhắn.
- `dang-tham-chieu.jpg`, `to-N-tham-chieu.jpg`: các dáng đang có trong game gần nhất với tờ cần vẽ, để giữ nét vẽ và cỡ người. Dòng `===` của mỗi tờ ghi rõ dùng ảnh nào.
- `chieu-cu-I.jpg`, `chieu-cu-O.jpg`: ảnh chụp liên kích và kết liễu đang chạy trong game. Phần diễn sau khi trúng giữ nguyên như ảnh này, chỉ đổi phần mở đầu.
- `dang-dung-lai.jpg`: các dáng cũ sẽ dùng lại, không cần vẽ.
