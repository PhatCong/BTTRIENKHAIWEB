# Hướng dẫn chạy, kiểm thử và triển khai

Tài liệu này hướng dẫn các thao tác cần thực hiện trên tài khoản của người nộp bài. Không có repository hay URL Render đã được tạo sẵn trong gói này.

## A. Mở và chạy dự án

1. Giải nén, mở thư mục `BTTRIENKHAIWEB` bằng VS Code.
2. Mở Terminal. Dùng `node -v` và `npm -v` để kiểm tra. Dự án hỗ trợ Node 22.9+ trong nhánh 22 và Node 24.
3. Chạy `npm install`. Bước này cần kết nối Internet để cài Express và dependency; không cần MongoDB hay hệ quản trị Database nào.
4. Chạy `npm run check`, `npm test`, rồi `npm start`.
5. Truy cập `http://localhost:3000/health`. Kết quả mong đợi:

```json
{
  "success": true,
  "status": "ok",
  "message": "Server đang hoạt động."
}
```

Lần cài đặt đầu tiên tạo `package-lock.json`; giữ và commit tệp này. `.env` là tùy chọn. Trong Windows CMD, có thể sao chép bằng `copy .env.example .env`; trong PowerShell dùng `Copy-Item .env.example .env`; macOS/Linux dùng `cp .env.example .env`.

## B. Kiểm thử Postman

### Import và chạy

Import collection và environment Local trong thư mục `postman`. Chọn environment Local và kiểm tra `baseUrl` là `http://localhost:3000`. Giữ Terminal chạy `npm start` trong khi gửi request. Chạy cả collection để kiểm tra 28 trường hợp, hoặc mở từng request và bấm Send.

Collection có các nhóm: server/trung tâm, danh sách/lọc, chi tiết, tìm kiếm và tham số sai. Mỗi request có script xác nhận status code, JSON và kết quả cụ thể của dữ liệu mẫu.

### Các trường hợp nên chụp minh chứng

| Request | HTTP | Nội dung cần thấy |
| --- | --- | --- |
| `GET /health` | 200 | Server đang hoạt động |
| `GET /api/center` | 200 | Đủ 4 thông tin trung tâm |
| `GET /api/courses` | 200 | `total = 8` |
| `GET /api/courses?status=true` | 200 | `total = 5`, tất cả `status = true` |
| `GET /api/courses/1` | 200 | Đủ 6 thuộc tính của khóa 1 |
| `GET /api/courses/999999` | 404 | Thông báo không tìm thấy |
| `GET /api/courses/search?name=rEaCt` | 200 | Khóa 1 và 5, bất kể hoa/thường |
| `GET /api/courses/search?name=ZZZZ-NO-COURSE` | 200 | `data = []`, `total = 0` |

Lưu ảnh thực tế của request và response. Không dùng response ví dụ trong báo cáo làm minh chứng đã chạy.

### Chạy collection v2.1 bằng Newman (tùy chọn)

Newman là công cụ chạy collection Postman trên dòng lệnh. Trong Terminal khác, khi server đang chạy:

```bash
npx newman run postman/BTTRIENKHAIWEB.postman_collection.json -e postman/Local.postman_environment.json
```

Lệnh cần tải Newman nếu máy chưa có. Tệp bàn giao dùng Collection **v2.1**; không đổi sang v3 khi cần tiếp tục chạy bằng Newman. Tài liệu chính thức Postman nêu Newman không hỗ trợ collection v3; có thể chọn Postman CLI cho workflow v3.

## C. Đưa mã nguồn lên GitHub

Đăng nhập GitHub, tạo repository tên `trung-tam-tin-hoc-api`. Khi tạo repo trống, không thêm README, license hay `.gitignore` tự động vì dự án đã có tệp. Chọn Public nếu cần giảng viên truy cập thuận tiện.

Chạy từ thư mục có `package.json`:

```bash
git init
git add .
git commit -m "Hoan thanh backend trung tam tin hoc"
git branch -M main
git remote add origin https://github.com/TEN-TAI-KHOAN/trung-tam-tin-hoc-api.git
git push -u origin main
```

**Phải thay `TEN-TAI-KHOAN` bằng tài khoản thực tế.** Dùng cơ chế đăng nhập GitHub trên máy của bạn; không ghi token/mật khẩu vào code hay tệp bài nộp. Sau khi push, kiểm tra repo thấy `package.json`, `src`, `render.yaml`, `.node-version` và lockfile ở gốc, không có `node_modules` hoặc `.env`.

Nếu Git chưa có danh tính, thiết lập `git config user.name "HO TEN"` và `git config user.email "EMAIL CUA BAN"` trong repo rồi commit lại. Dùng thông tin của chính bạn, không giữ chuỗi mẫu.

## D. Triển khai trên Render

### Cách 1: Tạo Web Service thủ công

Đăng nhập Render, chọn **New > Web Service**, kết nối GitHub và chọn repository vừa tạo. Không chọn Static Site.

| Thiết lập | Giá trị |
| --- | --- |
| Name | Tên dịch vụ của bạn |
| Branch | `main` |
| Language / Runtime | `Node` |
| Root Directory | Để trống nếu `package.json` ở gốc repo |
| Build Command | `npm install --omit=dev` |
| Start Command | `npm start` |
| Health Check Path | `/health` |
| Environment Variables | `NODE_ENV=production` |
| Compute / Instance plan | Chọn Free nếu tài khoản có tùy chọn này |

Render đọc `.node-version` để dùng nhánh Node 22. Không tự đặt biến `NODE_VERSION` khác, vì biến này có thứ tự ưu tiên cao hơn tệp. Server đã lắng nghe `0.0.0.0` và lấy cổng từ `process.env.PORT`; để Render quản lý cổng.

Tạo dịch vụ, theo dõi build/deploy logs và kiểm tra trạng thái **Live**. Lấy đúng URL Render cấp trên Dashboard, không tự đoán tên miền. Chọn gói tính phí chỉ khi bạn chủ động chấp nhận chi phí; bài không bắt buộc gói trả phí.

### Cách 2: Dùng Blueprint

Thay cho cách 1, chọn **New > Blueprint**, kết nối repo và để Render đọc `render.yaml` ở gốc. Tệp đã khai báo web service Node, gói `free`, build/start command, health check và `NODE_ENV`. Kiểm tra cấu hình trước khi xác nhận. Không thực hiện cả hai cách cho cùng một bài.

## E. Kiểm tra trên Internet

Mở URL dịch vụ và thêm `/health`, sau đó kiểm tra các endpoint bắt buộc. Trong Postman, chọn environment Render, đặt `baseUrl` bằng URL gốc của dịch vụ, rồi chạy lại collection.

```bash
npm run smoke -- https://TEN-DICH-VU-THUC-TE.onrender.com
```

Lệnh trên chỉ gửi GET để kiểm tra, không sửa dữ liệu. Với gói Free, dịch vụ có thể ngủ sau 15 phút không nhận truy cập; request đầu tiên có thể bị chậm khi khởi động lại. Mở `/health` trước khi chạy collection và kiểm tra logs nếu có lỗi.

Lưu URL repo, URL Backend và ảnh kiểm thử thực tế. Hoàn thành `THONG_TIN_NOP_BAI.txt`. Đây mới là bước đạt yêu cầu "Backend hoạt động trên Internet" của đề.

## F. Xử lý một số lỗi

| Hiện tượng | Cách kiểm tra |
| --- | --- |
| `Cannot find package 'express'` | Chạy `npm install` trong thư mục có `package.json` |
| `EAI_AGAIN` hoặc `ENOTFOUND` tại npm registry | Kiểm tra mạng/DNS, sau đó chạy lại `npm install` |
| Node báo không nhận `--env-file-if-exists` | Dùng Node 22.9+ trong nhánh 22 hoặc Node 24 |
| PowerShell chặn `npm.ps1` | Dùng CMD hoặc thay `npm` bằng `npm.cmd` |
| `EADDRINUSE` | Tắt server cũ hoặc đổi `PORT` trong `.env` |
| Render không thấy `package.json` | Sửa Root Directory cho đúng; ưu tiên đặt source ở gốc repo |
| Render không phát hiện cổng | Xem logs; phải dùng `npm start`, giữ bind `0.0.0.0` và `PORT` |
| Request `/search` báo ID sai | Kiểm tra thứ tự `/search` trước `/:id` trong router |
| Postman dùng nhầm máy chủ | Kiểm tra environment đang chọn và giá trị `baseUrl` |

## G. Tài liệu kỹ thuật đối chiếu

Các hướng dẫn triển khai bổ sung cho đề được đối chiếu tài liệu chính thức ngày 17/12/2026:

- Render Express: `https://render.com/docs/deploy-node-express-app`
- Cổng HTTP / host: `https://render.com/docs/web-services`
- Chọn Node version: `https://render.com/docs/node-version`
- Blueprint: `https://render.com/docs/blueprint-spec`
- Giới hạn Free: `https://render.com/docs/free`
- Node CLI: `https://nodejs.org/api/cli.html`
- Postman/Newman: `https://learning.postman.com/docs/collections/using-newman-cli/installing-running-newman`
- Postman collection v3 / Newman: `https://learning.postman.com/latest-v-12/docs/reference/overview`

Cấu hình và tên mục giao diện dịch vụ có thể thay đổi; luôn kiểm tra Dashboard thực tế.
