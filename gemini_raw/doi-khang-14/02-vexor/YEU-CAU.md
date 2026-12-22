# Vexor: đưa vào đối kháng online

**Lối đánh:** Khống chế, bẫy dây.

**Kỹ năng riêng.** Chỉ Khâu: U1 trúng thì sợi chỉ còn dính trên người đối thủ 5 giây. Trong lúc đó I kéo tới được từ mọi khoảng cách.

**Cần vẽ:** 4 tờ dáng (18 dáng) và 1 tờ hiệu ứng. Prompt nằm trong `PROMPT.txt`. Về kho hình cũ: nhảy, đỡ, trúng đòn, ngã, đứng dậy đã có; bước đi đang mượn dáng cũ nên hơi trượt.

## Bộ chiêu

| Nút | Tên | Đánh thế nào | Hình cần dùng |
|---|---|---|---|
| J1 | Kim Đâm | Chích kim ngắn, nhanh nhất | vẽ mới: rút kim (tờ 3, ô 1), đâm (lúc trúng) (tờ 3, ô 2) |
| J2 | Giật Chỉ | Giật sợi chỉ làm đối thủ chúi tới | vẽ mới: quăng chỉ (tờ 3, ô 3), giật (lúc trúng) (tờ 3, ô 4) |
| J3 | Gót Rối | Đá cao bằng ủng nặng. Dáng co chân cũ dính vệt mực trong ảnh nên cần vẽ lại | dùng lại 1 dáng cũ; vẽ mới: co chân (tờ 3, ô 5) |
| S+J | Kéo May (hất) | Kéo múc từ dưới lên | dùng lại 4 dáng cũ |
| Lướt+J | Kéo Lao | Lao tới đâm kéo khép | vẽ mới: lao thấp (tờ 4, ô 1), đâm (lúc trúng) (tờ 4, ô 2) |
| Nhảy+J | Rơi Rối | Đạp xuống bằng hai ủng | vẽ mới: đạp xuống (lúc trúng) (tờ 4, ô 3) |
| U | Mũi Khâu / Đôi Rối Nghịch | Giữ hai đòn cũ | dùng lại 2 dáng cũ |
| I | Búp Bê Thế Mạng | SỬA phần mở: lao tới chụp dây lên vai đối thủ, có giáp, phá được thế đỡ. Phần diễn giữ nguyên | vẽ mới: chụp dây (lúc bắt trúng) (tờ 4, ô 4), bị đỡ, bật lùi (tờ 4, ô 5) |
| O | Đêm Diễn Cuối Cùng | SỬA phần mở: nhanh hơn, trúng cả sân. Phần rèm và rối giữ nguyên | dùng lại 3 dáng cũ |

## Combo mẫu

- **Cơ bản:** J J J → U → I
- **Kéo lại:** U1 (đâm chỉ, kéo về) → J J → S+J → O
- **Trên không:** J → S+J → W → J → chạm đất → U2

## Số đo dự kiến

60 nhịp là một giây. Sân rộng 1720, người cao 330.

| Tốc độ đi | J ra đòn | Tầm J | I ra đòn | Tầm I | I trúng bằng cách | O ra đòn | Tầm O |
|---|---|---|---|---|---|---|---|
| 5.2 | 6 nhịp | 190 | 7 nhịp | 585 | lao có giáp, phá đỡ; có chỉ khâu thì cả sân | 20 nhịp | cả sân |

## Từng ô cần vẽ

| Tờ | Ô | Mã | Dáng |
|---|---|---|---|
| 1 | 1 | di1 | đi 1 |
| 1 | 2 | di2 | đi 2 |
| 1 | 3 | di3 | đi 3 |
| 1 | 4 | di4 | đi 4 |
| 1 | 5 | lui | lướt lùi |
| 2 | 1 | dap | đáp đất |
| 2 | 2 | thua | thua |
| 2 | 3 | dotrung | đỡ bị đẩy |
| 3 | 1 | j1a | J1: rút kim |
| 3 | 2 | j1b | J1: đâm (lúc trúng) |
| 3 | 3 | j2a | J2: quăng chỉ |
| 3 | 4 | j2b | J2: giật (lúc trúng) |
| 3 | 5 | j3a | J3: co chân |
| 4 | 1 | luotj1 | Lướt+J: lao thấp |
| 4 | 2 | luotj2 | Lướt+J: đâm (lúc trúng) |
| 4 | 3 | khongj | Nhảy+J: đạp xuống (lúc trúng) |
| 4 | 4 | bat1 | I: chụp dây (lúc bắt trúng) |
| 4 | 5 | bat2 | I: bị đỡ, bật lùi |
| hiệu ứng 1 |  | vexor-hieu-ung-1.png | Vệt đánh thường (3 phần) |

## Ảnh trong thư mục `anh`

- `00-chuan.png`: hình chuẩn, đính kèm ở mọi tin nhắn.
- `dang-tham-chieu.jpg`, `to-N-tham-chieu.jpg`: các dáng đang có trong game gần nhất với tờ cần vẽ, để giữ nét vẽ và cỡ người. Dòng `===` của mỗi tờ ghi rõ dùng ảnh nào.
- `chieu-cu-I.jpg`, `chieu-cu-O.jpg`: ảnh chụp liên kích và kết liễu đang chạy trong game. Phần diễn sau khi trúng giữ nguyên như ảnh này, chỉ đổi phần mở đầu.
- `dang-dung-lai.jpg`: các dáng cũ sẽ dùng lại, không cần vẽ.
