# Hướng dẫn cài đặt Backend (Google Sheets + Google Drive + Apps Script)

## Bước 1: Tạo Google Sheets
1. Truy cập [Google Sheets](https://sheets.google.com) và tạo một bảng tính mới (ví dụ: `WEB_BIDA_DB`).
2. Vào menu **Tiện ích mở rộng (Extensions)** -> **Apps Script**.

## Bước 2: Dán mã nguồn `Code.gs`
1. Xóa toàn bộ code mặc định trong file `Code.gs` của Apps Script.
2. Copy toàn bộ nội dung file `gas/Code.gs` trong dự án này và dán vào.
3. Nhấn **Lưu (Ctrl + S)**.

## Bước 3: Khởi tạo 2 Sheet & 80 ô sản phẩm
1. Trên thanh công cụ Apps Script, chọn hàm **`initSheets`** ở dropdown bên cạnh nút **Chạy (Run)**.
2. Nhấn **Chạy (Run)**.
3. Lần đầu chạy, Google sẽ yêu cầu cấp quyền:
   - Chọn **Xem lại quyền (Review permissions)** -> chọn tài khoản Google của bạn.
   - Nếu hiện cảnh báo "Ứng dụng này chưa được Google xác minh", bấm **Nâng cao (Advanced)** -> **Đi tới ... (không an toàn)** -> **Cho phép (Allow)**.
4. Sau khi chạy xong, quay lại Google Sheets kiểm tra: bạn sẽ thấy 2 sheet `SAN_PHAM` (đã có sẵn `CO-01`..`CO-50` và `PK-01`..`PK-30`) và `CAI_DAT`.

## Bước 4: Đổi mật khẩu Admin (Khuyến nghị)
1. Trong Apps Script, bấm biểu tượng bánh răng **Cài đặt dự án (Project Settings)** ở menu bên trái.
2. Kéo xuống mục **Thuộc tính tập lệnh (Script Properties)**.
3. Tìm dòng `ADMIN_PASSWORD` (mặc định là `admin123`) -> bấm **Chỉnh sửa thuộc tính tập lệnh** để đổi thành mật khẩu riêng của bạn -> **Lưu**.
4. *(Tùy chọn)* Nếu muốn chỉ định sẵn 1 thư mục Google Drive cụ thể để chứa ảnh upload, lấy ID thư mục trên URL Drive (`https://drive.google.com/drive/folders/<FOLDER_ID>`) và gán vào `DRIVE_FOLDER_ID`. Nếu để trống, script sẽ tự tạo thư mục `WEB_BIDA_IMAGES` trên Drive của bạn.

## Bước 5: Deploy Web App
1. Ở góc trên bên phải Apps Script, bấm **Triển khai (Deploy)** -> **Tạo bản triển khai mới (New deployment)**.
2. Bấm biểu tượng bánh răng ở mục *Chọn loại (Select type)* -> chọn **Ứng dụng web (Web app)**.
3. Cấu hình:
   - **Mô tả:** `Bida Store API v1`
   - **Thực thi với tư cách (Execute as):** `Tôi (Me)`
   - **Người có quyền truy cập (Who has access):** `Bất kỳ ai (Anyone)`
4. Bấm **Triển khai (Deploy)** -> copy đường dẫn **Web app URL** (dạng `https://script.google.com/macros/s/.../exec`).

## Bước 6: Kết nối với Frontend (Local & Vercel)
- **Khi chạy local:** Tạo file `.env.local` ở thư mục gốc dự án với nội dung:
  ```env
  NEXT_PUBLIC_GAS_URL=https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec
  ```
- **Khi deploy Vercel:** Vào **Project Settings -> Environment Variables**, thêm biến `NEXT_PUBLIC_GAS_URL` với giá trị là Web app URL vừa copy, sau đó Redeploy.

> **Lưu ý:** Mỗi lần bạn chỉnh sửa lại file `Code.gs` trên Apps Script, hãy chọn **Triển khai -> Quản lý các bản triển khai -> Chỉnh sửa -> Phiên bản mới** để Web App cập nhật code mới nhất.
