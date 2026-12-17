# BÁO CÁO BÀI TẬP TRIỂN KHAI WEB

**Môn:** Các công nghệ phần mềm mới  
**Đề tài:** Backend cung cấp thông tin trung tâm tin học và khóa học  
**Sinh viên / MSSV / Lớp:** [Người nộp bài điền]

> Báo cáo phần mã nguồn và kết quả kiểm thử đã thực hiện. Phần URL GitHub, URL Render và minh chứng Postman cần bổ sung sau khi chạy và triển khai thực tế. Không xem các ví dụ JSON bên dưới là log HTTP đã chạy.

## 1. Mô tả bài toán

Theo `BTTRIENKHAIWEB.pdf` trang 1, trung tâm đào tạo tin học cần Backend Node.js và Express cung cấp thông tin trung tâm, danh sách khóa học và chi tiết khóa học. Bài tập chưa yêu cầu React hoặc kết nối Database. Dữ liệu khóa học được khai báo trong mảng đối tượng.

Trang 2 yêu cầu tìm kiếm không phân biệt chữ hoa/chữ thường, kiểm thử Postman, đưa code lên GitHub, triển khai Render và kiểm tra API qua Internet.

## 2. Thông tin khóa học

| Thuộc tính | Kiểu theo đề | Cách sử dụng |
| --- | --- | --- |
| `id` | Number | Mã nguyên dương, không trùng |
| `courseName` | String | Tên khóa học |
| `duration` | Number | Thời lượng theo giờ |
| `tuition` | Number | Học phí, bài làm quy ước đơn vị VND |
| `description` | String | Mô tả khóa học |
| `status` | Boolean | `true`: đang mở; `false`: chưa mở |

Dữ liệu mẫu gồm 8 khóa, trong đó 5 khóa đang mở và 3 khóa chưa mở. Tên trung tâm, địa chỉ, điện thoại, email và nội dung khóa học do bài làm tự tạo để minh họa; đề không cung cấp các giá trị cụ thể này.

## 3. Hiện thực chức năng

### 3.1. Kiểm tra trạng thái Server

`GET /health` trả HTTP 200 với `success: true`, `status: "ok"` và thông báo "Server đang hoạt động.". Tệp xử lý: `src/controllers/healthController.js`. Endpoint này cũng được dùng làm health check cho Render.

### 3.2. Lấy thông tin trung tâm

`GET /api/center` trả về `name`, `address`, `phone`, `email` trong thuộc tính `data`. Thông tin mẫu nằm trong `src/data/center.js`. Điện thoại là String để không mất số 0 đầu.

### 3.3. Hiển thị danh sách khóa học

`GET /api/courses` trả toàn bộ 8 khóa. `GET /api/courses?status=true` chỉ trả 5 khóa đang mở. Do đề không quy định tên tham số lọc, bài làm chọn `status`. Hàm `listCourses` dùng `filter`, không thay đổi mảng gốc.

Giá trị query nhận được là chuỗi; `parseStatus` chuyển chuỗi `true`/`false` thành Boolean. Tham số sai hoặc lặp lại trả 400. `status=false` là chức năng bổ sung.

### 3.4. Xem chi tiết khóa học

`GET /api/courses/:id` nhận `id` từ URL, kiểm tra số nguyên dương an toàn, sau đó tìm bằng `find`. Có khóa học thì trả 200; không có thì trả 404 với thông báo rõ ràng. Mã sai như `abc`, `1abc`, `0`, `1.5` trả 400, không được tự động hiểu là khóa 1.

Ví dụ response theo code khi gọi `/api/courses/1`:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "courseName": "Lập trình React cơ bản",
    "duration": 40,
    "tuition": 2500000,
    "description": "Xây dựng giao diện với component, props, state và React Hooks.",
    "status": true
  }
}
```

Ví dụ response theo code khi gọi `/api/courses/999999`:

```json
{
  "success": false,
  "message": "Không tìm thấy khóa học có mã 999999."
}
```

### 3.5. Tìm kiếm khóa học

`GET /api/courses/search?name=React` tìm các tên có chứa từ khóa. Bài làm chuẩn hóa Unicode NFC, cắt khoảng trắng đầu/cuối và chuyển thành chữ thường để so sánh. `React`, `react`, `rEaCt` đều tìm thấy khóa 1 và 5. Không khớp tên nào thì trả `data: []`, không phải lỗi 404.

Route `/search` được đặt trước `/:id` trong `src/routes/courseRoutes.js`. `name` bỏ trống, thiếu hoặc xuất hiện nhiều lần sẽ trả 400. Tìm kiếm không tự loại dấu tiếng Việt vì đề chỉ yêu cầu không phân biệt hoa/thường.

## 4. Tổ chức mã nguồn

Luồng xử lý: **Request > Route > Controller > Service > Dữ liệu mẫu > Response JSON**. Middleware xử lý CORS và lỗi dùng chung. `app.js` chỉ tạo ứng dụng, `server.js` mở cổng; việc tách hai phần cho phép bộ kiểm thử HTTP mở server trên cổng trống.

Lỗi dự kiến sử dụng `HttpError`. Middleware lỗi trả về JSON, không đưa stack trace ra response. CORS công khai chỉ phù hợp dữ liệu đọc công khai trong bài; cần thiết kế lại nếu sau này thêm đăng nhập, cookie hoặc dữ liệu riêng tư.

## 5. Kiểm thử

| Hạng mục | Trạng thái thực tế khi bàn giao |
| --- | --- |
| Cú pháp JavaScript | Đạt 18/18 tệp |
| Unit: dữ liệu, validation, service, controller, middleware | Đạt 82/82 ca |
| HTTP integration tests qua Express | Đã viết; chưa chạy do không tải được dependency |
| Postman | Đã tạo 28 request có assertion; chưa chạy trong Postman |
| URL GitHub | Chưa tạo |
| Render / API qua Internet | Chưa triển khai, chưa kiểm tra |

Log unit test nằm trong `docs/unit-test-results.txt`; phạm vi kiểm tra được ghi rõ trong `docs/KET_QUA_KIEM_THU.md`. Unit test gọi controller bằng response stub, vì vậy kết quả đạt không chứng minh server HTTP đã hoạt động hay Backend đã có trên Internet.

## 6. Cấu hình triển khai

Dự án có `package.json`, `.node-version`, `.gitignore`, `.env.example` và `render.yaml`. Build command là `npm install --omit=dev`, start command là `npm start`, health check là `/health`. Server dùng cổng từ biến môi trường và bind `0.0.0.0`. Hướng dẫn cụ thể và nguồn tài liệu Render nằm trong `docs/HUONG_DAN_TRIEN_KHAI.md`.

**GitHub repository:** [Bổ sung URL thực tế sau khi push]  
**Backend Render:** [Bổ sung URL thực tế sau khi Live]  
**Minh chứng Postman / Internet:** [Bổ sung ảnh chụp và kết quả thực tế]

## 7. Kết luận

Phần mã nguồn đã hiện thực đủ năm chức năng, đúng các trường dữ liệu khóa học và có xử lý không tìm thấy. Kiểm thử unit đã đạt. Để hoàn tất toàn bộ đề bài, cần cài dependency, chạy kiểm thử HTTP/Postman, đưa mã nguồn lên GitHub, triển khai Render và bổ sung hai đường dẫn thực tế cùng minh chứng API qua Internet.
