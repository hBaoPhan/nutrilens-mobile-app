# NutriLens Mobile Client (React Native + Expo SDK 58)

Ứng dụng di động **NutriLens** xây dựng bằng **React Native (Expo SDK 58)**, đạt **100% feature parity** với bản Unity AR Client mới nhất (giai đoạn 12/2026) và kết nối mặc định tới **`https://api.nutrilen.app`**.

---

## 1. Tính Năng Chính (Đồng Bộ 100% Với Unity Mới Nhất)

- **Trang Chủ (Home Dashboard)**:
  - Thẻ lời chào kèm **TikTok-style Activity Streak Flame** (hoạt họa ngọn lửa cháy khi hôm nay đã ghi nhận bữa ăn) ở góc trên bên phải.
  - **Calorie Arc Gauge** + **Cân bằng dinh dưỡng** (Đạm / Tinh bột / Chất béo chuẩn WHO/NIN có trần Purin cho bệnh Gout & trần chất béo cho Mỡ máu).
  - **Tổng quan 3 bữa ăn** (Sáng / Trưa / Tối), **Theo dõi lượng nước uống** có sequence guard chống ghi đè.
  - **Gợi Ý Bữa Ăn Thông Minh** nằm phía trên **Mẹo Dinh Dưỡng Hôm Nay**.
- **Nhật Ký Dinh Dưỡng (Diary)**:
  - Dải chọn ngày nhanh + **Modal Lịch Tháng (`DayGoalStatus`)**, bộ lọc bữa ăn, **Action Sheet Sửa / Xóa bữa ăn (`PUT / DELETE`)**, Modal chi tiết điều chỉnh khẩu phần 50%–200%.
- **Quét Món Ăn (Camera Scanner — 30 Lớp Thực Phẩm)**:
  - **Auth Gate bắt buộc đăng nhập** trước khi quét (chỉ dẫn đăng nhập rõ ràng cho khách).
  - Khung ngắm **Strict 1:1 Viewfinder Reticle Crop** (`expo-image-manipulator`), chỉ chụp bằng nút Shutter hoặc chọn ảnh thư viện.
  - Hỗ trợ đầy đủ **30 lớp thực phẩm** (14 món phức hợp + 16 nguyên liệu đơn lẻ, trái cây & sữa chua) kèm **Banner cảnh báo dị ứng & bệnh lý nền** tức thì.
- **Thống Kê Tuần (Weekly Insights)**:
  - Biểu đồ cột 7 ngày (`react-native-svg`) kèm đường nét đứt mục tiêu calo ngày, phân màu Đạt chuẩn / Vượt mức / Thiếu calo, tổng kết KPI tuần và chạm vào từng ngày để nhảy thẳng sang Nhật Ký.
- **Tài Khoản & Bảo Mật (Profile & Auth)**:
  - Tự động gửi header `X-Device-Name`, `X-Device-Platform`.
  - **Refresh Token Rotation** tự động làm mới phiên khi HTTP 401 (single-flight lock) + **Server Logout** (`POST /api/v1/auth/logout` thu hồi token trên Redis).
  - **Modal Sửa Thông Tin Tài Khoản** (`PUT /api/v1/auth/account`), **Modal Đổi Mật Khẩu** (`PUT /api/v1/auth/change-password`), **Thẻ Mục Tiêu Dinh Dưỡng** (BMR, TDEE, Calo, Macros, Nước), **Wizard 5 bước**, quản lý **Bệnh lý nền & Dị ứng**, và **Hộp thoại xác nhận đăng xuất** xóa sạch dữ liệu khách.
- **Trợ Lý Dinh Dưỡng Lâm Sàng (Floating FAB + Drawer)**:
  - Đồng bộ lịch sử 7 ngày, tóm tắt ngữ cảnh thông minh, phân trang 24/60 tin và cách ly cache theo từng tài khoản.

---

## 2. Khởi Chạy & Kiểm Thử

```powershell
cd mobile-app

# Cài đặt dependencies
npm install

# Chạy toàn bộ bộ test tự động M0–M7 + P1–P6 (24 suites / 76 tests)
npm test

# Khởi động Metro Bundler (quét QR bằng Expo Go)
npx expo start

# Chạy Android / Web
npx expo start --android
npx expo start --web
```

> **Ghi chú phát triển nội bộ:** Mặc định ứng dụng kết nối tới `https://api.nutrilen.app`. Nếu muốn trỏ về API Gateway cục bộ khi debug, đặt biến môi trường `EXPO_PUBLIC_API_URL=http://<LAN_IP>:8080` trong file `.env` (không commit `.env`).
