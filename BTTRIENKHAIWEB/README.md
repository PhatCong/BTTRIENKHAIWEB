# Bài tập triển khai Web - Backend trung tâm tin học

**Môn: Các công nghệ phần mềm mới**  
**Đề gốc:** `de_bai/BTTRIENKHAIWEB.pdf`, 2 trang.

Backend Node.js/Express cung cấp thông tin trung tâm và khóa học. Dữ liệu lưu trong mảng đối tượng, không dùng Database và không xây dựng giao diện React, đúng phạm vi đề bài.

> **Trạng thái bàn giao:** đã viết mã nguồn, bộ kiểm thử, 28 request Postman và cấu hình Render. Đã chạy đạt **82/82 kiểm thử unit** và kiểm tra cú pháp **18/18 tệp JavaScript** trên Node.js 22.16.0. Môi trường tạo bài không truy cập được npm registry, nên **chưa chạy kiểm thử HTTP/Express hay Postman thực tế**. Chưa có repository GitHub hoặc Backend Internet vì tài khoản chưa được kết nối. Cần thực hiện phần triển khai bên dưới để hoàn tất yêu cầu nộp bài.

## 1. Chạy trên máy

Dùng Node.js **22.9 trở lên trong nhánh 22.x**, hoặc 24.x. Cấu hình Render của bài chọn nhánh 22 qua `.node-version`. Mở Terminal trong đúng thư mục có `package.json`:

```bash
npm install
npm start
```

Mở trình duyệt tại `http://localhost:3000/health` hoặc `http://localhost:3000/api/courses`.

Không bắt buộc tạo `.env`: mặc định server chạy cổng 3000. Để đổi cổng, sao chép `.env.example` thành `.env` rồi sửa `PORT`. Không đưa `.env` lên GitHub.

```bash
npm run dev        # Tu dong khoi dong lai khi sua ma nguon
npm run check      # Kiem tra cu phap, khong can Express
npm run test:unit  # Kiem thu nghiep vu, khong can Express
npm test           # Toan bo unit + HTTP; can npm install thanh cong
```

Tắt server bằng `Ctrl+C`. `npm test` tự mở server kiểm thử trên cổng trống, không cần chạy `npm start` trước.

## 2. Các API

Tất cả endpoint bắt buộc dùng phương thức **GET**, trả về JSON.

| Endpoint | Chức năng | Kết quả với dữ liệu mẫu |
| --- | --- | --- |
| `/health` | Kiểm tra server | `status: "ok"`, thông báo đang hoạt động |
| `/api/center` | Thông tin trung tâm | Tên, địa chỉ, điện thoại, email |
| `/api/courses` | Toàn bộ khóa học | 8 khóa học |
| `/api/courses?status=true` | Chỉ lấy khóa đang mở | ID 1, 2, 4, 6, 7 |
| `/api/courses/:id` | Chi tiết một khóa | Ví dụ: `/api/courses/1` |
| `/api/courses/search?name=React` | Tìm theo tên, không phân biệt hoa/thường | ID 1, 5 |

Bổ sung: `status=false` lọc khóa chưa mở; `search?name=React&status=true` kết hợp tìm kiếm và lọc. `GET /` chỉ trả JSON giới thiệu các endpoint, không phải giao diện web.

### Quy ước được chọn khi hiện thực

Đề chưa chỉ định tên tham số lọc, dữ liệu cụ thể hoặc vỏ JSON. Bài làm chọn `status=true`, dữ liệu mẫu tự tạo và cấu trúc `success` / `data` / `total`.

- Danh sách không có kết quả: HTTP **200**, `total: 0`, `data: []`.
- Mã hợp lệ nhưng không tồn tại: HTTP **404**. Mã sai định dạng, thiếu `name` hoặc `status` không hợp lệ: HTTP **400**.
- `id` là chuỗi biểu diễn số nguyên dương an toàn, không có số 0 ở đầu. `name` được cắt khoảng trắng đầu/cuối, tìm chuỗi con và không phân biệt hoa/thường; không tự bỏ dấu tiếng Việt.

Thông tin trung tâm, địa chỉ, điện thoại và học phí đều là **minh họa**, không phải thông tin được cung cấp trong đề.

## 3. Kiểm thử bằng Postman

Chạy `npm start`, sau đó import các tệp sau vào Postman:

```text
postman/BTTRIENKHAIWEB.postman_collection.json
postman/Local.postman_environment.json
postman/Render.postman_environment.json
```

Chọn environment **BTTRIENKHAIWEB - Local** với `baseUrl = http://localhost:3000`. Mở collection và chạy **Run collection**. Có **28 request**, mỗi request kèm script kiểm tra mã HTTP và nội dung JSON. Với Render, điền URL gốc thực tế vào `baseUrl` của environment Render; không thêm `/api` hay `/health`.

Kiểm tra nhanh 14 trường hợp bằng Terminal trong lúc server đang chạy:

```bash
npm run smoke
npm run smoke -- https://TEN-DICH-VU-THUC-TE.onrender.com
```

URL chứa `TEN-DICH-VU-THUC-TE` chỉ là vị trí cần thay, không phải Backend đã triển khai. `requests.http` là tệp request bổ sung cho VS Code; không thay thế minh chứng Postman mà đề yêu cầu.

## 4. Đưa lên GitHub và Render

Thực hiện theo `docs/HUONG_DAN_TRIEN_KHAI.md`. Khi tạo **Render Web Service**, dùng:

| Mục | Giá trị |
| --- | --- |
| Runtime / Language | Node |
| Build Command | `npm install --omit=dev` |
| Start Command | `npm start` |
| Health Check Path | `/health` |
| Node version | Nhánh 22, từ `.node-version` |
| Environment | `NODE_ENV=production` |
| Root Directory | Để trống khi `package.json` nằm ở gốc repo |

Có sẵn `render.yaml` cho cách triển khai bằng Blueprint. Chỉ chọn **một** cách: Web Service thủ công hoặc Blueprint, tránh tạo trùng dịch vụ. Server đọc `process.env.PORT` và lắng nghe `0.0.0.0`; không cần tự đặt `PORT` trên Render.

Gói không kèm `node_modules` hoặc `package-lock.json` giả. Lần `npm install` thành công đầu tiên sẽ tạo lockfile; hãy commit lockfile cùng mã nguồn. Sau đó có thể dùng `npm ci --omit=dev` thay cho build command để cố định dependency theo lockfile.

## 5. Cấu trúc bàn giao

```text
BTTRIENKHAIWEB/
  src/
    app.js                  # Khai bao Express va thu tu middleware
    server.js               # Mo cong HTTP, PORT va tat server an toan
    controllers/            # Tao response JSON
    routes/                 # Dinh tuyen courses, /search dung truoc /:id
    services/               # Loc, tim kiem, lay chi tiet
    data/                   # Thong tin trung tam, 8 khoa hoc mau
    middleware/             # CORS, loi 404, xu ly loi tap trung
    utils/                  # Kiem tra tham so va HttpError
  tests/                    # Unit tests va HTTP integration tests
  postman/                  # Collection + 2 environments
  scripts/                  # Kiem tra cu phap va smoke test
  docs/
    HUONG_DAN_TRIEN_KHAI.md
    BAO_CAO_BAI_LAM.md
    KET_QUA_KIEM_THU.md
    unit-test-results.txt
  de_bai/BTTRIENKHAIWEB.pdf
  .env.example
  .gitignore
  .node-version
  package.json
  render.yaml
  requests.http
  THONG_TIN_NOP_BAI.txt
```

## 6. Hoàn tất trước khi nộp

Chạy `npm install` và `npm test`, kiểm tra collection trong Postman, push mã nguồn lên GitHub, triển khai lên Render, rồi chạy lại Postman/smoke test với URL Internet. Điền hai đường dẫn thực tế vào `THONG_TIN_NOP_BAI.txt` và báo cáo. Không đánh dấu đã triển khai khi chưa có dịch vụ Live.
