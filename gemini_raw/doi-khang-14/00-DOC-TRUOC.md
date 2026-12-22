# Gói vẽ 14 nhân vật cho đối kháng online

## Cách dùng

1. Mở thư mục của một nhân vật, đọc `YEU-CAU.md` để xem lối đánh, bộ chiêu và danh sách dáng cần vẽ.
2. Mở một cuộc trò chuyện ChatGPT mới. Với mỗi tờ trong `PROMPT.txt`: đính kèm đúng các ảnh ghi ở dòng `===`, rồi dán khối chữ bên dưới.
3. Lưu ảnh đúng tên ghi ở dòng `===`. Đủ các tờ của một nhân vật thì gửi cho tôi, tôi tách nền, cắt dáng và ghép chiêu.

Nên làm xong tờ 1 của một nhân vật rồi gửi tôi xem trước. Đúng nét vẽ thì mới làm các tờ sau.

Khi một ô bị sai, nhắn tiếp trong cùng cuộc trò chuyện: `Redraw the same sheet. Only fix cell 3: ...`

## Kiểm tra nhanh trước khi lưu

- Nhân vật quay mặt sang phải, đủ người, đủ vũ khí, không bị cắt mép.
- Các dáng to bằng nhau, không dính vào nhau.
- Nền một màu phẳng, không có hiệu ứng, bóng đổ hay chữ.
- Tay, vũ khí và trang phục giống `00-chuan.png`.

## Luật chung cho mọi nhân vật

| Nút | Đòn | Năng lượng |
|---|---|---|
| J, J, J | ba đòn đánh thường nối nhau (Hurri Kaine có bốn) | trúng thì được cộng |
| S + J | hất đối thủ lên trời | trúng thì được cộng |
| Lướt + J | đòn lướt | trúng thì được cộng |
| Nhảy + J | đòn trên không | trúng thì được cộng |
| U | hai đòn thường của đấu từ vựng, luân phiên | nửa thanh |
| I | liên kích | 1 thanh |
| O | kết liễu | 3 thanh |

Đã đánh trúng thì được nối thẳng sang U, I hoặc O. Đối thủ bị ghìm lại cho tới khi đòn nối chạm, nên nối đúng là chắc chắn trúng. Sau S + J, giữ W để nhảy theo đánh trên không. Một chuỗi có tối đa 9 cú và sát thương giảm dần, để không ai bị khóa mãi.

## I và O đã sửa thế nào cho dễ trúng

- **I** của mỗi nhân vật có một cách bắt riêng: lao có giáp, thòng lọng, tay cát chạy ngầm, rễ cây đuổi theo, ba mũi tên. Đánh vào người đang đỡ vẫn có lợi. Đánh hụt được trả lại nửa thanh.
- **O** bắt đầu sau 1/3 giây, trong lúc đó không bị đánh ngắt, và trúng cả sân kể cả người đang nhảy. Đỡ thì chỉ mất ít máu. Đánh hụt được trả lại 1 thanh.
- Chỉ phần mở đầu thay đổi. Đoạn diễn đẹp phía sau của liên kích và kết liễu giữ nguyên.

Levi và Vexor đã chạy theo luật này trong game. 12 nhân vật còn lại cần có hình trước.

## Thứ tự nên làm

| Thứ tự | Nhân vật | Tờ dáng | Số dáng | Tờ hiệu ứng | Ghi chú |
|---|---|---|---|---|---|
| 1 | Hurri Kaine | 4 | 18 | 1 | kho dáng sẵn nhiều nhất |
| 2 | Volhaad | 5 | 25 | 1 |  |
| 3 | Zhalech | 4 | 22 | 1 |  |
| 4 | Cinder Magma | 4 | 21 | 1 |  |
| 5 | Nyxaria | 4 | 23 | 1 |  |
| 6 | Ariael | 6 | 26 | 1 |  |
| 7 | Caelor | 5 | 26 | 1 |  |
| 8 | Levi Hydrosmind | 3 | 12 | 1 | bản đang chơi được, vẽ để thay dáng mượn |
| 9 | Vexor | 4 | 18 | 1 | bản đang chơi được, vẽ để thay dáng mượn |
| 10 | Yeti Hydrosmind | 6 | 33 | 1 |  |
| 11 | Selina | 6 | 30 | 2 |  |
| 12 | Amanzo | 6 | 30 | 2 |  |
| 13 | Richter | 7 | 34 | 2 | phải vẽ nhiều |
| 14 | Mặc Dạ | 7 | 33 | 2 | phải vẽ nhiều nhất |
| | **Tổng** | **71** | **351** | **18** | |

Tờ hiệu ứng làm sau cũng được: chưa có thì tôi dùng tạm hiệu ứng cũ của nhân vật.

## Dọn dẹp

Không phải xóa file nào trong game. Khi hình mới được ghép vào, tôi tự thay các dáng mượn. Các ảnh trong thư mục `anh` chỉ để tham chiếu, làm xong nhân vật nào thì xóa cả thư mục của nhân vật đó trên máy bạn được.
