# HAL MAISON — Website Thương Mại Điện Tử Nội Thất Cao Cấp

Nền tảng thương mại điện tử nội thất thượng lưu phong cách Ý & Kiến trúc đương đại (**Quiet Luxury**), xây dựng với **React 18 + Vite + SCSS**, **Node.js + Express REST API**, **PostgreSQL 16** và đóng gói sẵn sàng triển khai với **Docker Compose & Cloud Deploy**.

---

## Kiến Trúc Hệ Thống
- **Database (`PostgreSQL 16`)**: 11 bảng quan hệ chuẩn hóa (`categories`, `collections`, `products`, `product_reviews`, `users`, `vouchers`, `orders`, `order_items`, `consultations`, `articles`, `showrooms`) tại `hal-boutique-server/src/db/schema.sql`, giao dịch ACID tự động khởi tạo schema & seed dữ liệu mẫu ngay lần chạy đầu tiên.
- **Backend (`hal-boutique-server`)**: Node.js 22 + Express 4, `pg` connection pool, JWT (`jsonwebtoken`), `bcrypt`, API tải nhiều hình ảnh sản phẩm lưu trữ qua Docker Volume (`/app/uploads`), kèm trang Interactive API Docs tại `/api-docs`.
- **Frontend (`hal-boutique-client`)**: React 18, React Router v6, SASS/SCSS, Vite 5, đóng gói multi-stage cùng **Nginx 1.27 Alpine** tích hợp Reverse Proxy cho `/api` và `/uploads`.

---

## Cách 1: Chạy Toàn Bộ Hệ Thống Bằng Docker Compose *(Khuyên dùng để triển khai & Deploy VPS)*

Chỉ với 1 lệnh duy nhất, Docker sẽ tự động dựng **PostgreSQL 16 + Express Backend + React Nginx Frontend**:

```bash
docker compose up -d --build
```

Sau khi container khởi chạy hoàn tất:
- **Website Cửa hàng**: http://localhost:8080
- **Trang Quản trị Enterprise (`/admin`)**: http://localhost:8080/admin
- **Tài liệu & Test REST API trực tiếp**: http://localhost:8080/api-docs *(hoặc http://localhost:3000/api-docs)*
- **Kiểm tra trạng thái kết nối PostgreSQL**: http://localhost:3000/api/health

*(Tùy chọn)* Khởi chạy thêm giao diện quản lý CSDL **pgAdmin 4** tại http://localhost:5050 (`admin@halmaison.vn` / `admin123`):
```bash
docker compose --profile tools up -d
```

Làm mới (reset) lại dữ liệu mẫu trong PostgreSQL bất cứ lúc nào:
```bash
docker compose exec backend npm run seed
```

---

## Cách 2: Chạy Môi Trường Phát Triển (Local Dev với PostgreSQL Docker)

1. Bật container PostgreSQL:
   ```bash
   docker compose up -d postgres
   ```
2. Chạy Backend Express (cổng `3000`):
   ```bash
   cd hal-boutique-server
   cp .env.example .env
   npm install
   npm run dev
   ```
3. Chạy Frontend Vite (cổng `5173`):
   ```bash
   cd hal-boutique-client
   npm install
   npm run dev
   ```
*(Nếu không đặt biến `DATABASE_URL`, Backend vẫn hỗ trợ tự động chuyển về chế độ JSON Fallback cục bộ để chạy thử hoặc kiểm thử offline với `npm test`).*

---

## Hướng Dẫn Deploy Lên Môi Trường Production

### Phương án A — Deploy lên VPS (Ubuntu / DigitalOcean / AWS EC2 / Vietnix / Vultr) bằng Docker
1. Cài Docker & Docker Compose trên VPS, clone source code về máy chủ.
2. Tạo file `.env` từ `.env.example` và đổi `POSTGRES_PASSWORD`, `JWT_SECRET`, `FRONTEND_PORT=80`:
   ```bash
   cp .env.example .env
   docker compose up -d --build
   ```
3. Toàn bộ dữ liệu PostgreSQL (`pgdata`) và ảnh sản phẩm tải lên (`uploads_data`) được bảo toàn bền vững trong Docker Named Volumes.

### Phương án B — Deploy Đám Mây Miễn Phí / Managed PaaS (Render / Railway / Supabase + Vercel)
- **Render 1-Click Blueprint**: Đẩy code lên GitHub → vào Render chọn **New → Blueprint** → chọn repo này. File `render.yaml` ở thư mục gốc sẽ tự động khởi tạo **PostgreSQL + Express Web Service + React Static Site**.
  - Sau khi Backend có domain (VD: `https://hal-maison-api.onrender.com`), đặt biến `VITE_API_URL=https://hal-maison-api.onrender.com/api` bên dịch vụ Frontend và `PUBLIC_SERVER_URL=https://hal-maison-api.onrender.com` bên dịch vụ Backend.

---

## Tài Khoản Trải Nghiệm Có Sẵn
- **Khách hàng VIP**: `khachhang` / `123456`
- **Quản trị viên Atelier (Admin)**: `admin` / `admin123`
