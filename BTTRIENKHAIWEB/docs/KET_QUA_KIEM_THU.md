# Kết quả kiểm thử khi tạo bài

**Ngày:** 17/12/2026  
**Runtime thực tế:** Node.js v22.16.0, npm 10.9.2.

## Đã chạy

`npm run check`: **18/18 tệp JavaScript hợp lệ cú pháp**.

`npm run test:unit`: **82 tests, 82 pass, 0 fail, 0 skipped**. Log thực tế được giữ trong `unit-test-results.txt`.

Phạm vi gồm kiểu dữ liệu sáu thuộc tính, tính duy nhất của ID, dữ liệu trung tâm, lọc trạng thái, tìm chi tiết, tìm kiếm hoa/thường và Unicode, lỗi 400/404, kết quả rỗng, validation cổng, response controller, middleware lỗi và CORS. Các controller/middleware được kiểm tra bằng request/response stub, không qua socket HTTP.

## Chưa chạy

Môi trường tạo bài không truy cập được `registry.npmjs.org`. Thử `npm install` trả về lỗi DNS:

```text
npm error code EAI_AGAIN
npm error syscall getaddrinfo
npm error request to https://registry.npmjs.org/express failed
```

Vì chưa cài được Express, chưa chạy `npm start`, `npm test`, `npm run test:api`, Postman/Newman hay smoke test đến một server thực tế. Collection Postman, HTTP tests và smoke script đã được viết để chạy sau khi cài dependency.

Không có thông tin xác thực GitHub/Render đã kết nối, nên chưa có repository, dịch vụ Live hoặc kết quả kiểm thử API qua Internet.

## Xác minh trên máy của người nộp

```bash
npm install
npm run check
npm test
npm start
```

Sau khi server chạy, mở Terminal khác và dùng `npm run smoke`; tiếp đó chạy collection bằng Postman. Lưu kết quả thực tế bổ sung, không thay thế bằng dữ liệu kỳ vọng trong code.
