import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { Duplex } from 'node:stream';
import app from '../index.js';
import { resetDB } from './models/store.model.js';
import { UPLOADS_ROOT } from './controllers/admin.controller.js';

function invokeExpress(expressApp, { method = 'GET', url = '/', headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const socket = new Duplex({
      read() {},
      write(_chunk, _enc, cb) {
        cb();
      },
    });
    socket.remoteAddress = '127.0.0.1';

    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.headers = {
      host: 'localhost:3000',
      ...Object.fromEntries(
        Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
      ),
    };

    const bodyBuffer =
      body !== undefined
        ? Buffer.from(typeof body === 'string' ? body : JSON.stringify(body), 'utf-8')
        : null;

    if (bodyBuffer) {
      req.headers['content-type'] = req.headers['content-type'] || 'application/json';
      req.headers['content-length'] = String(bodyBuffer.length);
    }

    const res = new http.ServerResponse(req);
    const chunks = [];
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      return origWrite(chunk, encoding, cb);
    };

    res.end = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      origEnd(chunk, encoding, cb);
      const rawText = Buffer.concat(chunks).toString('utf-8');
      let json = null;
      try {
        json = JSON.parse(rawText);
      } catch {
        json = null;
      }
      resolve({ statusCode: res.statusCode, text: rawText, json });
    };

    expressApp(req, res);

    process.nextTick(() => {
      try {
        if (bodyBuffer) req.push(bodyBuffer);
        req.push(null);
      } catch (err) {
        reject(err);
      }
    });
  });
}

await resetDB();

// 1. Health & Home Content
const health = (await invokeExpress(app, { url: '/api/health' })).json;
assert.equal(health.ok, true);
assert.equal(health.products, 18);
assert.equal(health.categories, 5);

const home = (await invokeExpress(app, { url: '/api/content/home' })).json;
assert.equal(home.status, 200);
assert.equal(home.data.collections.length, 3);
assert.ok(home.data.featuredProducts.length > 0);

// 2. Product listing, filtering, accent-insensitive search, detail
const living = (
  await invokeExpress(app, { url: '/api/products?category=phong-khach&sort=price_desc' })
).json;
assert.equal(living.status, 200);
assert.equal(living.total, 5);
assert.ok(living.data[0].price >= living.data[1].price);

const search = (await invokeExpress(app, { url: '/api/products?q=oc%20cho' })).json;
assert.equal(search.status, 200);
assert.ok(search.total >= 3);

const detail = (await invokeExpress(app, { url: '/api/products/furn-001' })).json;
assert.equal(detail.status, 200);
assert.equal(detail.data.sku, 'HM-LV-001');
assert.equal(detail.relatedProducts.length, 4);

// 3. Login demo user & JWT auth
const loginRes = (
  await invokeExpress(app, {
    method: 'POST',
    url: '/api/auth/login',
    body: { username: 'khachhang', password: '123456' },
  })
).json;
assert.equal(loginRes.status, 200);
assert.ok(loginRes.token);

const meRes = (
  await invokeExpress(app, {
    url: '/api/auth/me',
    headers: { Authorization: `Bearer ${loginRes.token}` },
  })
).json;
assert.equal(meRes.status, 200);
assert.equal(meRes.data.username, 'khachhang');

// 4. Voucher validation, Checkout order + stock deduction, Cancel order + stock restore
const voucherRes = (
  await invokeExpress(app, {
    method: 'POST',
    url: '/api/orders/validate-voucher',
    body: { code: 'MAISON5M', subtotal: 60000000 },
  })
).json;
assert.equal(voucherRes.status, 200);
assert.equal(voucherRes.data.discountAmount, 5000000);

const orderRes = (
  await invokeExpress(app, {
    method: 'POST',
    url: '/api/orders',
    headers: { Authorization: `Bearer ${loginRes.token}` },
    body: {
      customerName: 'Nguyễn Hoàng Minh',
      customerPhone: '0909123456',
      address: 'Biệt thự Thảo Điền, TP. Thủ Đức',
      voucherCode: 'MAISON5M',
      paymentMethod: 'bank_transfer',
      items: [{ id: 'furn-003', variant: 'Đá Calacatta Viola Vân Tím (140x90 cm)', quantity: 1 }],
    },
  })
).json;
assert.equal(orderRes.status, 201);
assert.equal(orderRes.data.totalOrder, 49000000);

const afterOrderProd = (await invokeExpress(app, { url: '/api/products/furn-003' })).json;
assert.equal(afterOrderProd.data.warehouse, 5);

const cancelRes = (
  await invokeExpress(app, {
    method: 'PATCH',
    url: `/api/orders/${orderRes.data._id}/cancel`,
    headers: { Authorization: `Bearer ${loginRes.token}` },
  })
).json;
assert.equal(cancelRes.status, 200);

const afterCancelProd = (await invokeExpress(app, { url: '/api/products/furn-003' })).json;
assert.equal(afterCancelProd.data.warehouse, 6);

// 5. Product review & Consultation booking
const reviewRes = (
  await invokeExpress(app, {
    method: 'POST',
    url: '/api/products/furn-001/reviews',
    headers: { Authorization: `Bearer ${loginRes.token}` },
    body: { rating: 5, comment: 'Tuyệt phẩm sofa da Ý!' },
  })
).json;
assert.equal(reviewRes.status, 201);

const consultRes = (
  await invokeExpress(app, {
    method: 'POST',
    url: '/api/consultations',
    body: {
      fullName: 'Lê Minh Tuấn',
      phone: '0912345678',
      email: 'tuan.le@gmail.com',
      spaceType: 'Penthouse',
      showroomId: 'sr-hcm',
      message: 'Tư vấn trọn gói phòng khách & phòng ăn.',
    },
  })
).json;
assert.equal(consultRes.status, 201);

// 6. Admin Login, Multi-Image Upload, Product Create & Edit, Analytics, CRM, Vouchers, Users, Journal
const adminLogin = (
  await invokeExpress(app, {
    method: 'POST',
    url: '/api/auth/login',
    body: { username: 'admin', password: 'admin123' },
  })
).json;
assert.equal(adminLogin.status, 200);
assert.equal(adminLogin.user.role, 'admin');
const adminHeaders = { Authorization: `Bearer ${adminLogin.token}` };

// 6a. Real Image Upload to Express disk
const tinyPngBase64 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const uploadRes = (
  await invokeExpress(app, {
    method: 'POST',
    url: '/api/admin/upload',
    headers: adminHeaders,
    body: {
      files: [{ name: 'Sofa Bespoke Roma.png', dataUrl: tinyPngBase64 }],
    },
  })
).json;
assert.equal(uploadRes.status, 201);
assert.equal(uploadRes.urls.length, 1);
const uploadedFilename = path.basename(
  new URL(uploadRes.urls[0], 'http://localhost:3000').pathname
);
const savedFilePath = path.join(UPLOADS_ROOT, 'products', uploadedFilename);
const fileStat = await fs.stat(savedFilePath);
assert.ok(fileStat.size > 0);
await fs.unlink(savedFilePath);

// 6b. Analytics endpoint
const analyticsRes = (
  await invokeExpress(app, { url: '/api/admin/analytics', headers: adminHeaders })
).json;
assert.equal(analyticsRes.status, 200);
assert.ok(analyticsRes.data.kpis.grossRevenue > 0);
assert.equal(analyticsRes.data.categoryStats.length, 5);

// 6c. Create & Edit product with uploaded image URL
const adminCreate = (
  await invokeExpress(app, {
    method: 'POST',
    url: '/api/products',
    headers: adminHeaders,
    body: {
      title: 'Bàn Console Đá Travertine Roma',
      category: 'phong-khach',
      price: 45000000,
      img: uploadRes.urls,
    },
  })
).json;
assert.equal(adminCreate.status, 201);
assert.equal(adminCreate.data.img[0], uploadRes.urls[0]);

const adminEdit = (
  await invokeExpress(app, {
    method: 'PUT',
    url: `/api/products/${adminCreate.data._id}`,
    headers: adminHeaders,
    body: {
      price: 42000000,
      originalPrice: 48000000,
      isFeatured: true,
    },
  })
).json;
assert.equal(adminEdit.status, 200);
assert.equal(adminEdit.data.price, 42000000);
assert.equal(adminEdit.data.isFeatured, true);

// 6d. CRM Consultation update
const crmUpdate = (
  await invokeExpress(app, {
    method: 'PATCH',
    url: `/api/consultations/${consultRes.data._id}`,
    headers: adminHeaders,
    body: {
      status: 'designing',
      assignedArchitect: 'KTS. Lorenzo Bellini',
      adminNotes: 'Đã gửi mặt bằng 3D tầng 1.',
    },
  })
).json;
assert.equal(crmUpdate.status, 200);
assert.equal(crmUpdate.data.status, 'designing');

// 6e. Voucher CRUD & active toggle
const vouCreate = (
  await invokeExpress(app, {
    method: 'POST',
    url: '/api/admin/vouchers',
    headers: adminHeaders,
    body: {
      code: 'VILLA15',
      discountType: 'percent',
      value: 15,
      maxDiscount: 25000000,
      minOrder: 80000000,
    },
  })
).json;
assert.equal(vouCreate.status, 201);

const vouDisable = (
  await invokeExpress(app, {
    method: 'PUT',
    url: '/api/admin/vouchers/VILLA15',
    headers: adminHeaders,
    body: { isActive: false },
  })
).json;
assert.equal(vouDisable.status, 200);
assert.equal(vouDisable.data.isActive, false);

// Disabled voucher should be rejected at checkout validation
const disabledCheck = (
  await invokeExpress(app, {
    method: 'POST',
    url: '/api/orders/validate-voucher',
    body: { code: 'VILLA15', subtotal: 100000000 },
  })
).json;
assert.equal(disabledCheck.status, 404);

// 6f. VIP Member tier upgrade & Journal Article publish
const tierRes = (
  await invokeExpress(app, {
    method: 'PATCH',
    url: '/api/admin/users/user-demo-01',
    headers: adminHeaders,
    body: { membershipTier: 'Atelier Director' },
  })
).json;
assert.equal(tierRes.status, 200);
assert.equal(tierRes.data.membershipTier, 'Atelier Director');

const artCreate = (
  await invokeExpress(app, {
    method: 'POST',
    url: '/api/admin/articles',
    headers: adminHeaders,
    body: {
      title: ' Xu Hướng Đá Tự Nhiên Travertine 2027',
      excerpt: 'Cảm hứng La Mã đương đại trong phòng ăn biệt thự.',
      content: 'Đoạn 1.\nĐoạn 2.',
    },
  })
).json;
assert.equal(artCreate.status, 201);

await resetDB();
console.log('[PASS] All 24 HAL MAISON Express & Admin Suite API checks succeeded!');
