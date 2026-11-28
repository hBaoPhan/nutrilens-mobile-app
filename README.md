# AR-NutriLens Mobile Client (React Native + Expo SDK 58)

Ứng dụng di động **AR-NutriLens** được xây dựng lại hoàn chỉnh từ phiên bản Unity AR Client (`unity-ar-client`) sang **React Native (Expo SDK 58)** theo lộ trình **8 module kiểm thử độc lập (M0 → M7)**, đồng bộ 100% với kiến trúc microservices qua **API Gateway (`:8080`)**.

---

## 1. Ma Trận 8 Module & Tính Năng (100% Parity Với Unity)

| Module | Phạm vi & Tính năng | Kiểm thử tự động |
| :--- | :--- | :--- |
| **M0** | Unified API Gateway Client (`:8080`), JWT Bearer interceptor, timeout, Design Tokens, 24-class food taxonomy & alias mapping, Jest harness | `__tests__/m0/` |
| **M1** | Auth JWT (Login/Register), Profile, **Bệnh lý nền (`healthConditions`) & Dị ứng (`allergies`)**, Clinical Warning Engine, cấu hình mạng LAN/Cloud + **Live Server Ping** | `__tests__/m1/` |
| **M2** | **5-Step Health & Biometrics Onboarding Wizard** (Giới tính/Tuổi → Chiều cao → Cân nặng → Mục tiêu & Vận động → Tổng kết BMR/TDEE/Macros chuẩn WHO/NIN + giới hạn Gout/Mỡ máu) | `__tests__/m2/` |
| **M3** | Thanh điều hướng 5 vị trí + Modal Tiện ích, Home Dashboard (Calorie Arc Gauge, Clinical Macros, 3 thẻ bữa nhanh, Tips, AI RAG Recommendation) & **Water Intake Tracker** có sequence guard | `__tests__/m3/` |
| **M4** | Nhật ký bữa ăn theo ngày, **Modal Lịch Tháng (`DayGoalStatus`)**, Action Sheet **Sửa/Xóa bữa ăn (`PUT/DELETE`)** & Modal chi tiết khẩu phần (50%–200%) | `__tests__/m4/` |
| **M5** | Camera Scanner toàn màn hình, **Strict 1:1 Viewfinder Reticle Crop** (`expo-image-manipulator`), YOLOv8-seg upload, Multi-Volumetric Analysis & **Cảnh báo dị ứng/bệnh lý ngay trên Result Sheet** | `__tests__/m5/` |
| **M6** | **Clinical Nutrition RAG Chatbot**: Floating FAB xanh ngọc, Drawer chat hỗ trợ bàn phím, đồng bộ lịch sử (`GET/POST/DELETE`), phân trang 24/60 tin & tách biệt cache theo tài khoản | `__tests__/m6/` |
| **M7** | Micro-interaction animations (`Animated`), `ErrorBoundary` chống crash, tích hợp toàn bộ `App.js`, Full E2E Regression & Android/Web Export | `__tests__/m7/` |

---

## 2. Lệnh Chạy & Kiểm Thử

```powershell
cd mobile-app

# Cài đặt dependencies
npm install

# Chạy toàn bộ bộ test tự động M0–M7 (Jest + React Native Testing Library)
npm test

# Khởi động Metro Bundler (quét QR bằng Expo Go)
npx expo start

# Chạy Android / Web
npx expo start --android
npx expo start --web
```

### Cấu Hình Kết Nối API Gateway
- Mặc định mọi yêu cầu (Auth, Nutrition, Meal, Water, Recommendations, Tips, AI Vision, Clinical Chatbot) đi qua **API Gateway cổng `8080`**.
- Mở tab **Hồ Sơ → Cấu Hình API Gateway**, nhập IP LAN máy chủ (hoặc domain Railway/Render) rồi bấm **📡 Kiểm Tra Kết Nối** để kiểm tra độ trễ thực tế.
