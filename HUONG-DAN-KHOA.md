# Gắn khóa cho Học qua video và đăng nhập Google, Facebook

Khóa nào chưa gắn thì phần đó tự ẩn, web vẫn chạy bình thường. **Không gửi khóa vào chat, không ghi vào code.**

## Chỗ dán khóa trên Cloudflare
1. Vào https://dash.cloudflare.com , chọn **Workers & Pages**, bấm vào Worker của game.
2. **Settings** → **Variables and Secrets** → **Add**.
3. Type chọn **Secret**, điền đúng tên trong bảng, dán khóa, bấm **Deploy**.

| Tên | Để làm gì |
|---|---|
| `SUPADATA_KEY` | Lấy phụ đề có sẵn của YouTube (miễn phí 100 video mỗi tháng) |
| `GEMINI_KEY` | Nhờ AI nghe video không có phụ đề |
| `GOOGLE_CLIENT_ID` | Nút đăng nhập Google |
| `FB_APP_ID`, `FB_APP_SECRET` | Nút đăng nhập Facebook, cần cả hai |

## Lấy khóa
**SUPADATA_KEY:** vào https://supadata.ai , đăng ký, chép API key.

**GEMINI_KEY:** vào https://aistudio.google.com , đăng nhập, bấm **Get API key**, tạo rồi chép.

**GOOGLE_CLIENT_ID:** vào https://console.cloud.google.com
1. Tạo một project, mở **Google Auth Platform**, điền tên web và email, đối tượng chọn **External**.
2. Vào **Clients** → **Create client**, loại **Web application**.
3. Ô **Authorized JavaScript origins** điền `https://play.vocabbattle.workers.dev` . Bấm **Create**, chép **Client ID**.
4. Vào **Audience**, bấm **Publish app** để ai cũng đăng nhập được.

**FB_APP_ID, FB_APP_SECRET:** vào https://developers.facebook.com/apps
1. **Create app**, chọn mục đăng nhập bằng Facebook (Facebook Login).
2. Trong phần cài đặt Facebook Login, ô **Valid OAuth Redirect URIs** điền `https://play.vocabbattle.workers.dev/dn/fb/ve`
3. **App settings** → **Basic**: chép **App ID**, **App secret**. Ô **Privacy Policy URL** điền `https://play.vocabbattle.workers.dev/rieng-tu.html` , ô **User data deletion** điền `https://play.vocabbattle.workers.dev/rieng-tu.html#xoa`
4. Chuyển ứng dụng sang **Live**. Chưa Live thì chỉ mình bạn đăng nhập được. Facebook có thể đòi xác minh thêm.

Đổi địa chỉ web thì phải sửa lại các địa chỉ ở trên.

## Các file liên quan (để Claude sau này biết)
| File | Việc |
|---|---|
| `hoc-video.js` | Máy chủ: lấy phụ đề, dịch, lưu, giới hạn (`MOI_NGAY` video mới mỗi người, `CA_WEB` cả web, `DAI` giây tối đa) |
| `public/hoc-video.js` | Trang học: trình phát, phụ đề, bấm từ, bài tập, buổi ôn, ô ở trang chủ |
| `public/tu-video.js` | Sổ từ của video và lịch ôn, dùng chung máy chủ và trình duyệt |
| `dang-nhap.js` | Kiểm tra đăng nhập Google, Facebook. Phần tài khoản nằm ở `tai-khoan.js` (`vaoNgoai`) |
| `tools/tests/hoc-video-test.cjs`, `hoc-video-browser-test.cjs` | Kiểm thử, dùng `gia-lap-video.cjs` để giả lập AI và mạng |
