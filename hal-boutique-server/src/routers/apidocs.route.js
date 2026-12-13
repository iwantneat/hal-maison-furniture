import express from 'express';

const router = express.Router();

const API_ENDPOINTS = [
  {
    group: '1. Hệ thống & Trang chủ (Public)',
    items: [
      { method: 'GET', path: '/api/health', desc: 'Kiểm tra trạng thái máy chủ Express & số lượng dữ liệu' },
      { method: 'GET', path: '/api/content/home', desc: 'Toàn bộ dữ liệu Trang chủ (Hero, 5 Không gian, BST, Sản phẩm nổi bật)' },
      { method: 'GET', path: '/api/content/showrooms', desc: 'Danh sách 3 Flagship Showroom (TP.HCM, Hà Nội, Đà Nẵng)' },
      { method: 'GET', path: '/api/content/articles', desc: 'Danh sách bài viết Tạp chí Kiến trúc' },
      { method: 'GET', path: '/api/content/vouchers', desc: 'Danh sách mã ưu đãi VIP đang kích hoạt' },
    ],
  },
  {
    group: '2. Sản phẩm Nội thất & Bộ lọc (Public / Member)',
    items: [
      { method: 'GET', path: '/api/products', desc: 'Danh sách sản phẩm (Hỗ trợ ?category=phong-khach&collection=milano-heritage&minPrice=&maxPrice=&sort=price_desc&q=oc cho)' },
      { method: 'GET', path: '/api/products/categories', desc: 'Cây danh mục 5 Không gian sống & số lượng sản phẩm' },
      { method: 'GET', path: '/api/products/featured', desc: 'Danh sách tuyệt tác nổi bật & gợi ý theo từng phòng' },
      { method: 'GET', path: '/api/products/furn-001', desc: 'Chi tiết 1 sản phẩm theo ID hoặc SKU kèm 4 sản phẩm liên quan' },
      {
        method: 'POST',
        path: '/api/products/furn-001/reviews',
        auth: 'Bearer JWT',
        desc: 'Gửi đánh giá sản phẩm (Yêu cầu đăng nhập)',
        sampleBody: { rating: 5, role: 'Biệt thự Thảo Điền', comment: 'Chất liệu da Ý rất êm và sang trọng.' },
      },
    ],
  },
  {
    group: '3. Xác thực & Tài khoản Hội viên (Auth JWT)',
    items: [
      {
        method: 'POST',
        path: '/api/auth/login',
        desc: 'Đăng nhập nhận JWT Token (Tài khoản mẫu: khachhang/123456 hoặc admin/admin123)',
        sampleBody: { username: 'khachhang', password: '123456' },
      },
      {
        method: 'POST',
        path: '/api/auth/register',
        desc: 'Đăng ký hội viên mới',
        sampleBody: {
          username: 'khachvip01',
          password: '123456',
          name: 'Lê Hoàng Nam',
          email: 'nam.le@gmail.com',
          phoneNumber: '0909111222',
          address: 'Khu đô thị Sala, TP. Thủ Đức',
        },
      },
      { method: 'GET', path: '/api/auth/me', auth: 'Bearer JWT', desc: 'Lấy hồ sơ người dùng hiện tại từ JWT' },
      {
        method: 'PUT',
        path: '/api/auth/profile',
        auth: 'Bearer JWT',
        desc: 'Cập nhật hồ sơ cá nhân',
        sampleBody: { name: 'Nguyễn Hoàng Minh', phoneNumber: '0909123456' },
      },
    ],
  },
  {
    group: '4. Đơn hàng, Mã ưu đãi & Đặt lịch Tư vấn 1:1',
    items: [
      {
        method: 'POST',
        path: '/api/orders/validate-voucher',
        desc: 'Kiểm tra mã giảm giá (HALVIP10, MAISON5M)',
        sampleBody: { code: 'HALVIP10', subtotal: 148000000 },
      },
      {
        method: 'POST',
        path: '/api/orders',
        auth: 'Optional JWT',
        desc: 'Tạo đơn đặt hàng nội thất mới & tự động trừ tồn kho',
        sampleBody: {
          customerName: 'Nguyễn Hoàng Minh',
          customerPhone: '0909123456',
          customerEmail: 'hoangminh@gmail.com',
          address: 'Biệt thự B12 Thảo Điền, TP. Thủ Đức',
          voucherCode: 'MAISON5M',
          paymentMethod: 'cod_deposit',
          items: [{ id: 'furn-002', variant: 'Bouclé Trắng Ngà / Gỗ Óc Chó', quantity: 1 }],
        },
      },
      { method: 'GET', path: '/api/orders', auth: 'Bearer JWT', desc: 'Danh sách đơn hàng của hội viên (Admin thêm ?all=true để xem toàn hệ thống)' },
      {
        method: 'POST',
        path: '/api/consultations',
        desc: 'Đặt lịch hẹn tư vấn thiết kế 1:1 cùng Kiến trúc sư',
        sampleBody: {
          fullName: 'Trần Quốc Bảo',
          phone: '0918888999',
          email: 'bao.tran@gmail.com',
          showroomId: 'sr-hcm',
          spaceType: 'Penthouse / Duplex',
          budgetRange: '500 triệu – 1.5 tỷ ₫',
          message: 'Tư vấn nội thất phòng khách thông tầng.',
        },
      },
    ],
  },
  {
    group: '5. Quản trị Atelier — Admin APIs (Yêu cầu JWT role: admin)',
    items: [
      { method: 'GET', path: '/api/admin/analytics', auth: 'Admin JWT', desc: 'Thống kê tổng doanh thu, AOV, phân bổ theo phòng & cảnh báo sắp hết kho' },
      {
        method: 'POST',
        path: '/api/admin/upload',
        auth: 'Admin JWT',
        desc: 'Tải nhiều hình ảnh sản phẩm (Base64 DataURL) lưu file vật lý vào /uploads/products/',
        sampleBody: {
          files: [
            {
              name: 'demo-sofa.png',
              dataUrl:
                'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
            },
          ],
        },
      },
      {
        method: 'POST',
        path: '/api/products',
        auth: 'Admin JWT',
        desc: 'Thêm sản phẩm nội thất mới',
        sampleBody: {
          title: 'Bàn Trà Đá Travertine Bespoke',
          category: 'phong-khach',
          price: 52000000,
          warehouse: 5,
          img: ['/images/furniture/table-marble.jpg'],
        },
      },
      {
        method: 'PUT',
        path: '/api/products/furn-001',
        auth: 'Admin JWT',
        desc: 'Chỉnh sửa thông tin, hình ảnh hoặc tồn kho sản phẩm',
        sampleBody: { warehouse: 10, isFeatured: true },
      },
      { method: 'DELETE', path: '/api/products/:id', auth: 'Admin JWT', desc: 'Xóa sản phẩm khỏi danh mục' },
      {
        method: 'PATCH',
        path: '/api/orders/ORD-20261210-912/status',
        auth: 'Admin JWT',
        desc: 'Cập nhật trạng thái giao lắp, đặt cọc & ngày bàn giao',
        sampleBody: { orderStatus: 'confirmed', paymentStatus: 'deposit_30', deliveryDate: '20/12/2026' },
      },
      { method: 'GET', path: '/api/consultations', auth: 'Admin JWT', desc: 'Danh sách toàn bộ lịch hẹn tư vấn 1:1' },
      { method: 'GET', path: '/api/admin/vouchers', auth: 'Admin JWT', desc: 'Danh sách toàn bộ mã ưu đãi VIP' },
      { method: 'GET', path: '/api/admin/users', auth: 'Admin JWT', desc: 'Danh sách hội viên kèm tổng chi tiêu tích lũy' },
    ],
  },
];

router.get('/openapi.json', (_req, res) => {
  res.json({
    openapi: '3.0.0',
    info: {
      title: 'HAL MAISON Luxury Furniture REST API',
      version: '2.1.0',
      description: 'Tài liệu REST API Backend Node.js + Express cho dự án Nội thất cao cấp HAL MAISON.',
    },
    servers: [{ url: 'http://localhost:3000' }],
    groups: API_ENDPOINTS,
  });
});

router.get('/', (_req, res) => {
  const html = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>HAL MAISON — Interactive REST API Explorer</title>
  <style>
    :root { --bg:#161412; --card:#211e1b; --border:#35302a; --gold:#d3b27f; --text:#f3efe9; --muted:#a79e93; }
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; }
    body { background: var(--bg); color: var(--text); padding: 28px; line-height: 1.5; }
    .wrap { max-width: 1180px; margin: 0 auto; }
    header { display:flex; justify-content:space-between; align-items:flex-end; flex-wrap:wrap; gap:16px; padding-bottom:20px; border-bottom:1px solid var(--border); margin-bottom:24px; }
    h1 { font-size: 26px; color: #fff; }
    .sub { color: var(--gold); font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; }
    .auth-bar { background: var(--card); border: 1px solid var(--border); padding: 14px 18px; border-radius: 8px; margin-bottom: 24px; display:flex; flex-wrap:wrap; gap:10px; align-items:center; }
    .auth-bar input { flex:1; min-width:240px; padding:8px 12px; border-radius:4px; border:1px solid var(--border); background:#12100e; color:var(--gold); font-size:12.5px; }
    button { cursor:pointer; padding:8px 14px; border-radius:4px; border:1px solid var(--gold); background:var(--gold); color:#161412; font-weight:700; font-size:12.5px; }
    button.sec { background:transparent; color:var(--gold); }
    .group { margin-bottom: 28px; }
    .group h2 { font-size: 17px; color: var(--gold); margin-bottom: 12px; }
    .ep { background: var(--card); border: 1px solid var(--border); border-radius: 8px; margin-bottom: 10px; overflow: hidden; }
    .ep-head { display:flex; align-items:center; gap:12px; padding:12px 16px; flex-wrap:wrap; }
    .m { font-size:11px; font-weight:800; padding:4px 9px; border-radius:4px; min-width:58px; text-align:center; }
    .m-GET { background:#1e3a5f; color:#93c5fd; }
    .m-POST { background:#14532d; color:#86efac; }
    .m-PUT, .m-PATCH { background:#78350f; color:#fcd34d; }
    .m-DELETE { background:#7f1d1d; color:#fca5a5; }
    .path { font-family: monospace; font-size: 14px; color: #fff; font-weight: 600; }
    .desc { color: var(--muted); font-size: 13px; flex: 1; }
    .badge { font-size:11px; padding:2px 8px; border-radius:99px; border:1px solid var(--gold); color:var(--gold); }
    .ep-body { display:none; padding:14px 16px; border-top:1px solid var(--border); background:#12100e; }
    .ep.open .ep-body { display:block; }
    textarea, .url-in { width:100%; background:#1b1815; color:#e7e0d6; border:1px solid var(--border); border-radius:4px; padding:8px 10px; font-family:monospace; font-size:12.5px; margin-bottom:10px; }
    pre { background:#0c0b0a; border:1px solid #2a2621; padding:12px; border-radius:6px; overflow:auto; max-height:320px; font-size:12px; color:#a7f3d0; margin-top:10px; }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <div class="sub">HAL MAISON • NODE.JS EXPRESS BACKEND</div>
        <h1>Tài Liệu & Trình Chạy Thử REST API Trực Tiếp</h1>
      </div>
      <a href="/api/openapi.json" target="_blank" style="color:var(--gold);font-size:13px;">Xem JSON đặc tả (/api/openapi.json) ↗</a>
    </header>

    <div class="auth-bar">
      <strong style="font-size:13px;">JWT Token:</strong>
      <input id="jwt" type="text" placeholder="Bấm nút bên cạnh để tự động đăng nhập lấy JWT Token..." />
      <button type="button" onclick="quickLogin('admin','admin123')">Lấy Token Admin (admin)</button>
      <button type="button" class="sec" onclick="quickLogin('khachhang','123456')">Lấy Token Khách (khachhang)</button>
    </div>

    <div id="list"></div>
  </div>

  <script>
    const GROUPS = ${JSON.stringify(API_ENDPOINTS)};
    const container = document.getElementById('list');

    GROUPS.forEach((g, gi) => {
      const sec = document.createElement('section');
      sec.className = 'group';
      sec.innerHTML = '<h2>' + g.group + '</h2>';
      g.items.forEach((ep, ei) => {
        const id = gi + '_' + ei;
        const div = document.createElement('div');
        div.className = 'ep';
        div.innerHTML = \`
          <div class="ep-head">
            <span class="m m-\${ep.method}">\${ep.method}</span>
            <span class="path">\${ep.path}</span>
            \${ep.auth ? '<span class="badge">' + ep.auth + '</span>' : ''}
            <span class="desc">\${ep.desc}</span>
            <button type="button" class="sec" onclick="this.closest('.ep').classList.toggle('open')">Thử API</button>
          </div>
          <div class="ep-body">
            <label style="font-size:12px;color:#a79e93;">Đường dẫn gọi thực tế:</label>
            <input class="url-in" id="url_\${id}" value="\${ep.path}" />
            \${ep.sampleBody ? '<label style="font-size:12px;color:#a79e93;">Request Body (JSON):</label><textarea rows="5" id="body_' + id + '">' + JSON.stringify(ep.sampleBody, null, 2) + '</textarea>' : ''}
            <button type="button" onclick="runEp('\${ep.method}', '\${id}')">▶ Gửi Request</button>
            <pre id="out_\${id}">Kết quả JSON sẽ hiển thị tại đây...</pre>
          </div>
        \`;
        sec.appendChild(div);
      });
      container.appendChild(sec);
    });

    async function quickLogin(username, password) {
      const r = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const d = await r.json();
      if (d.token) {
        document.getElementById('jwt').value = d.token;
        alert('Đã lấy JWT Token cho tài khoản: ' + username);
      }
    }

    async function runEp(method, id) {
      const url = document.getElementById('url_' + id).value;
      const bodyEl = document.getElementById('body_' + id);
      const out = document.getElementById('out_' + id);
      const token = document.getElementById('jwt').value.trim();
      out.textContent = 'Đang gửi request...';
      try {
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['Authorization'] = 'Bearer ' + token;
        const opts = { method, headers };
        if (bodyEl && method !== 'GET') opts.body = bodyEl.value;
        const res = await fetch(url, opts);
        const data = await res.json();
        out.textContent = 'HTTP ' + res.status + '\\n' + JSON.stringify(data, null, 2);
      } catch (e) {
        out.textContent = 'Lỗi: ' + e.message;
      }
    }
  </script>
</body>
</html>`;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(html);
});

export default router;
