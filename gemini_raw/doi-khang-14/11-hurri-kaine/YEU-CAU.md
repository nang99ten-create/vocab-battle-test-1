# Hurri Kaine: đưa vào đối kháng online

**Lối đánh:** Nhanh nhất, đòn chuỗi dài.

**Kỹ năng riêng.** Vết Cắt Hiện Sau: đòn J, U chỉ để lại vết mờ. Khi Hurri bấm S+J hoặc I, mọi vết mở ra cùng lúc và mới trừ phần máu còn lại. Càng nhiều vết càng đau (tối đa 6).

**Cần vẽ:** 4 tờ dáng (18 dáng) và 1 tờ hiệu ứng. Prompt nằm trong `PROMPT.txt`. Về kho hình cũ: kho dáng giàu nhất: chạy, trượt, lộn, đá, bổ nhào đều có. Ít phải vẽ nhất, nên làm đầu tiên.

## Bộ chiêu

| Nút | Tên | Đánh thế nào | Hình cần dùng |
|---|---|---|---|
| J1 | Nhát Một | Chém nhanh | dùng lại 3 dáng cũ |
| J2 | Nhát Hai | Đâm vươn người | dùng lại 2 dáng cũ |
| J3 | Đá Trượt | Ngả người đá | dùng lại 1 dáng cũ |
| J4 | Gót Lộn | Lộn tay đá xoay, đẩy bật | dùng lại 2 dáng cũ; vẽ mới: gót lộn (lúc trúng) (tờ 4, ô 1) |
| S+J | Phong Thăng (hất) | Bật từ dưới lên chém ngược | dùng lại 1 dáng cũ; vẽ mới: chém ngược lên (lúc trúng) (tờ 4, ô 2) |
| Lướt+J | Cắt Ngang | Lướt sát đất cắt ngang hông | dùng lại 2 dáng cũ |
| Nhảy+J | Bổ Nhào | Lao đầu xuống | dùng lại 2 dáng cũ |
| U | Nhất Tức / Đạp Nhận | Giữ hai đòn cũ | dùng lại 2 dáng cũ |
| I | Lục Phong Bộ | SỬA phần mở: biến mất rồi hiện ra ngay cạnh đối thủ ở bất kỳ khoảng cách nào trong 2/3 sân. Phần sáu nhát giữ nguyên | vẽ mới: biến mất (tờ 4, ô 3), hiện ra cạnh địch (lúc bắt trúng) (tờ 4, ô 4) |
| O | Vô Phong | SỬA phần mở: búng dao lên, cả thế giới đứng yên nên đối thủ đang ở đâu, đang làm gì cũng bị giữ lại. Chỉ ai đang đỡ mới thoát | dùng lại 3 dáng cũ |

## Combo mẫu

- **Chuỗi 4 đòn:** J J J J (chỉ Hurri có đòn thứ tư) → U1 → I
- **Đổi bên:** U1 (lướt xuyên) → J J → Lướt + J → S+J (vết cắt mở)
- **Trên không:** S+J → W → J → J → O

## Số đo dự kiến

60 nhịp là một giây. Sân rộng 1720, người cao 330.

| Tốc độ đi | J ra đòn | Tầm J | I ra đòn | Tầm I | I trúng bằng cách | O ra đòn | Tầm O |
|---|---|---|---|---|---|---|---|
| 6.4 | 4 nhịp | 175 | 5 nhịp | 1000 | hiện ra cạnh đối thủ | 20 nhịp | cả sân |

## Từng ô cần vẽ

| Tờ | Ô | Mã | Dáng |
|---|---|---|---|
| 1 | 1 | di1 | đi 1 |
| 1 | 2 | di2 | đi 2 |
| 1 | 3 | di3 | đi 3 |
| 1 | 4 | di4 | đi 4 |
| 1 | 5 | lui | lướt lùi |
| 1 | 6 | nhay3 | rơi xuống |
| 2 | 1 | do | đỡ đòn |
| 2 | 2 | mat | trúng mặt |
| 2 | 3 | bung | trúng bụng |
| 2 | 4 | choang | choáng |
| 2 | 5 | bay | bay ngửa |
| 3 | 1 | roi | rơi ngửa |
| 3 | 2 | nam | nằm |
| 3 | 3 | thua | thua |
| 4 | 1 | j4b | J4: gót lộn (lúc trúng) |
| 4 | 2 | hat2 | S+J: chém ngược lên (lúc trúng) |
| 4 | 3 | bat1 | I: biến mất |
| 4 | 4 | bat2 | I: hiện ra cạnh địch (lúc bắt trúng) |
| hiệu ứng 1 |  | hurri-kaine-hieu-ung-1.png | Vệt đánh thường (3 phần) |

## Ảnh trong thư mục `anh`

- `00-chuan.png`: hình chuẩn, đính kèm ở mọi tin nhắn.
- `dang-tham-chieu.jpg`, `to-N-tham-chieu.jpg`: các dáng đang có trong game gần nhất với tờ cần vẽ, để giữ nét vẽ và cỡ người. Dòng `===` của mỗi tờ ghi rõ dùng ảnh nào.
- `chieu-cu-I.jpg`, `chieu-cu-O.jpg`: ảnh chụp liên kích và kết liễu đang chạy trong game. Phần diễn sau khi trúng giữ nguyên như ảnh này, chỉ đổi phần mở đầu.
- `dang-dung-lai.jpg`: các dáng cũ sẽ dùng lại, không cần vẽ.
