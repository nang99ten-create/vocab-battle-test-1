# Levi Hydrosmind: đưa vào đối kháng online

**Lối đánh:** Cân bằng, tầm trung.

**Kỹ năng riêng.** Thủy Ấn: cú J thứ ba hoặc cú hất trúng thì in một dấu nước lên đối thủ trong 4 giây. Đánh I vào người đang có dấu thì thêm một cột nước cuối chiêu.

**Cần vẽ:** 3 tờ dáng (12 dáng) và 1 tờ hiệu ứng. Prompt nằm trong `PROMPT.txt`. Về kho hình cũ: đi, nhảy, đỡ, trúng đòn, ngã đã có sẵn trong game.

## Bộ chiêu

| Nút | Tên | Đánh thế nào | Hình cần dùng |
|---|---|---|---|
| J1 | Quất cuộn thư | Quất ngang mặt | dùng lại 4 dáng cũ |
| J2 | Chém ngược | Từ dưới chéo lên | dùng lại 4 dáng cũ |
| J3 | Đá bổng | Đá cao, đẩy bật lùi | dùng lại 2 dáng cũ |
| S+J | Thủy Trụ (hất) | Cuộn thư múc từ dưới đất hất thẳng lên. Bản trong game đang mượn dáng của liên kích nên cần dáng riêng | vẽ mới: lấy đà thấp (tờ 2, ô 1), hất lên (lúc trúng) (tờ 2, ô 2), thu đòn (tờ 2, ô 3) |
| Lướt+J | Lướt Sóng | Trượt sát đất, quét cuộn thư qua gối | vẽ mới: trượt tới (tờ 2, ô 4), quét (lúc trúng) (tờ 2, ô 5) |
| Nhảy+J | Lộn đá | Xoay người đá gót xuống | dùng lại 2 dáng cũ; vẽ mới: gót bổ xuống (lúc trúng) (tờ 3, ô 1) |
| U | Thủy Tiên Trảm / Ấn Thủy Pháo | Hai đòn luân phiên như cũ: roi nước dài và cá chép nước bay xa | dùng lại 2 dáng cũ |
| I | Tam Quyển Triều Dâng | SỬA phần mở: lao tới áp tay in ấn lên ngực, có giáp khi lao, phá được thế đỡ. Phần diễn phía sau giữ nguyên | dùng lại 1 dáng cũ; vẽ mới: áp ấn (lúc bắt trúng) (tờ 3, ô 2), bị đỡ, bật lùi (tờ 3, ô 3) |
| O | Vạn Hải Quy Quyển | SỬA phần mở: bắt đầu nhanh hơn, trúng cả sân, bắt được cả người đang nhảy. Phần rồng giữ nguyên | dùng lại 3 dáng cũ |

## Combo mẫu

- **Cơ bản:** J J J → U → I
- **Hất trên không:** J J → S+J → W → J (trên không) → chạm đất → U
- **Áp sát từ xa:** Lướt + J → S+J → O

## Số đo dự kiến

60 nhịp là một giây. Sân rộng 1720, người cao 330.

| Tốc độ đi | J ra đòn | Tầm J | I ra đòn | Tầm I | I trúng bằng cách | O ra đòn | Tầm O |
|---|---|---|---|---|---|---|---|
| 5.4 | 6 nhịp | 190 | 6 nhịp | 600 | lao có giáp, phá đỡ | 20 nhịp | cả sân |

## Từng ô cần vẽ

| Tờ | Ô | Mã | Dáng |
|---|---|---|---|
| 1 | 1 | lui | lướt lùi |
| 1 | 2 | dap | đáp đất |
| 1 | 3 | day | gượng dậy |
| 1 | 4 | thua | thua |
| 2 | 1 | hat1 | S+J: lấy đà thấp |
| 2 | 2 | hat2 | S+J: hất lên (lúc trúng) |
| 2 | 3 | hat3 | S+J: thu đòn |
| 2 | 4 | luotj1 | Lướt+J: trượt tới |
| 2 | 5 | luotj2 | Lướt+J: quét (lúc trúng) |
| 3 | 1 | khongj | Nhảy+J: gót bổ xuống (lúc trúng) |
| 3 | 2 | bat1 | I: áp ấn (lúc bắt trúng) |
| 3 | 3 | bat2 | I: bị đỡ, bật lùi |
| hiệu ứng 1 |  | levi-hieu-ung-1.png | Vệt đánh thường (3 phần) |

## Ảnh trong thư mục `anh`

- `00-chuan.png`: hình chuẩn, đính kèm ở mọi tin nhắn.
- `dang-tham-chieu.jpg`, `to-N-tham-chieu.jpg`: các dáng đang có trong game gần nhất với tờ cần vẽ, để giữ nét vẽ và cỡ người. Dòng `===` của mỗi tờ ghi rõ dùng ảnh nào.
- `chieu-cu-I.jpg`, `chieu-cu-O.jpg`: ảnh chụp liên kích và kết liễu đang chạy trong game. Phần diễn sau khi trúng giữ nguyên như ảnh này, chỉ đổi phần mở đầu.
- `dang-dung-lai.jpg`: các dáng cũ sẽ dùng lại, không cần vẽ.
