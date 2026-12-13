import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { getDB, updateDB } from '../models/store.model.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');
const PRODUCT_UPLOADS_DIR = path.join(UPLOADS_ROOT, 'products');

const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

function slugifyName(name = 'furniture') {
  return (
    String(name)
      .replace(/\.[^/.]+$/, '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'furniture'
  );
}

export async function uploadImages(req, res, next) {
  try {
    const { files } = req.body || {};
    if (!Array.isArray(files) || files.length === 0) {
      return res.status(400).json({
        status: 400,
        message: 'Vui lòng chọn ít nhất một tệp hình ảnh để tải lên.',
      });
    }

    if (files.length > 10) {
      return res.status(400).json({
        status: 400,
        message: 'Mỗi lần tải lên tối đa 10 hình ảnh.',
      });
    }

    await fs.mkdir(PRODUCT_UPLOADS_DIR, { recursive: true });
    const basePrefix = (process.env.PUBLIC_SERVER_URL || '').replace(/\/+$/, '');
    const uploadedUrls = [];

    for (const fileItem of files) {
      const dataUrl = String(fileItem?.dataUrl || '');
      const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (!match) {
        return res.status(400).json({
          status: 400,
          message: `Định dạng tệp "${fileItem?.name || 'ảnh'}" không hợp lệ. Chỉ chấp nhận JPG, PNG, WEBP, AVIF.`,
        });
      }

      const mimeType = match[1].toLowerCase();
      const base64Payload = match[2];
      const ext = MIME_TO_EXT[mimeType];

      if (!ext) {
        return res.status(400).json({
          status: 400,
          message: `Loại ảnh "${mimeType}" chưa được hỗ trợ.`,
        });
      }

      const buffer = Buffer.from(base64Payload, 'base64');
      const maxBytes = 8 * 1024 * 1024; // 8MB per image
      if (buffer.length > maxBytes) {
        return res.status(400).json({
          status: 400,
          message: `Ảnh "${fileItem?.name || ''}" vượt quá giới hạn 8MB.`,
        });
      }

      const safeBase = slugifyName(fileItem?.name);
      const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const filename = `${safeBase}-${uniqueSuffix}.${ext}`;
      const fullPath = path.join(PRODUCT_UPLOADS_DIR, filename);

      await fs.writeFile(fullPath, buffer);
      uploadedUrls.push(`${basePrefix}/uploads/products/${filename}`);
    }

    return res.status(201).json({
      status: 201,
      message: `Đã tải lên thành công ${uploadedUrls.length} hình ảnh sản phẩm.`,
      urls: uploadedUrls,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminAnalytics(_req, res, next) {
  try {
    const db = await getDB();
    const orders = db.orders || [];
    const products = db.products || [];
    const users = db.users || [];
    const consultations = db.consultations || [];

    const activeOrders = orders.filter(
      (o) => o.orderStatus !== 'cancelled' && o.orderStatus !== 'cancled'
    );
    const completedOrders = orders.filter((o) => o.orderStatus === 'completed');
    const pendingOrders = orders.filter((o) => o.orderStatus === 'pending');
    const deliveringOrders = orders.filter(
      (o) => o.orderStatus === 'confirmed' || o.orderStatus === 'delivering'
    );
    const cancelledOrders = orders.filter(
      (o) => o.orderStatus === 'cancelled' || o.orderStatus === 'cancled'
    );

    const grossRevenue = activeOrders.reduce(
      (sum, o) => sum + Number(o.totalOrder ?? o.totalOder ?? 0),
      0
    );
    const completedRevenue = completedOrders.reduce(
      (sum, o) => sum + Number(o.totalOrder ?? o.totalOder ?? 0),
      0
    );
    const avgOrderValue =
      activeOrders.length > 0 ? Math.round(grossRevenue / activeOrders.length) : 0;

    // Revenue & product count breakdown by room category
    const categoryStats = (db.categories || []).map((cat) => {
      const catProducts = products.filter((p) => p.category === cat.id);
      let soldCount = 0;
      let revenue = 0;

      for (const ord of activeOrders) {
        for (const item of ord.items || []) {
          if (item.category === cat.id) {
            soldCount += Number(item.quantity) || 1;
            revenue += Number(item.subtotal || item.price * (item.quantity || 1) || 0);
          }
        }
      }

      return {
        id: cat.id,
        name: cat.name,
        productCount: catProducts.length,
        totalStock: catProducts.reduce((s, p) => s + (Number(p.warehouse) || 0), 0),
        soldCount,
        revenue,
      };
    });

    const lowStockProducts = products
      .filter((p) => Number(p.warehouse) <= 5)
      .sort((a, b) => a.warehouse - b.warehouse);

    const newConsultationsCount = consultations.filter(
      (c) => !c.status || c.status === 'new'
    ).length;

    return res.json({
      status: 200,
      data: {
        kpis: {
          grossRevenue,
          completedRevenue,
          avgOrderValue,
          totalOrders: orders.length,
          pendingOrders: pendingOrders.length,
          deliveringOrders: deliveringOrders.length,
          completedOrders: completedOrders.length,
          cancelledOrders: cancelledOrders.length,
          totalProducts: products.length,
          totalStockUnits: products.reduce((s, p) => s + (Number(p.warehouse) || 0), 0),
          totalMembers: users.length,
          totalConsultations: consultations.length,
          newConsultationsCount,
        },
        categoryStats,
        lowStockProducts,
        recentOrders: orders.slice(0, 5),
        recentConsultations: consultations.slice(0, 5),
      },
    });
  } catch (err) {
    return next(err);
  }
}

// Vouchers CRUD
export async function listVouchersAdmin(_req, res, next) {
  try {
    const db = await getDB();
    return res.json({
      status: 200,
      data: db.vouchers || [],
    });
  } catch (err) {
    return next(err);
  }
}

export async function createVoucherAdmin(req, res, next) {
  try {
    const payload = req.body || {};
    const code = String(payload.code || '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '');

    if (!code || !payload.value) {
      return res.status(400).json({
        status: 400,
        message: 'Vui lòng nhập mã ưu đãi hợp lệ và giá trị giảm.',
      });
    }

    const result = await updateDB((db) => {
      db.vouchers = db.vouchers || [];
      if (db.vouchers.some((v) => v.code.toUpperCase() === code)) {
        return { duplicate: true };
      }
      const newVoucher = {
        code,
        description:
          String(payload.description || '').trim() ||
          `Ưu đãi đặc quyền ${code} từ HAL MAISON`,
        discountType: payload.discountType === 'fixed' ? 'fixed' : 'percent',
        value: Number(payload.value),
        maxDiscount: Number(payload.maxDiscount || payload.value || 15000000),
        minOrder: Number(payload.minOrder || 0),
        isActive: payload.isActive !== false,
      };
      db.vouchers.unshift(newVoucher);
      return { voucher: newVoucher };
    });

    if (result.duplicate) {
      return res.status(409).json({
        status: 409,
        message: `Mã ưu đãi ${code} đã tồn tại.`,
      });
    }

    return res.status(201).json({
      status: 201,
      message: `Đã tạo mã ưu đãi ${code}.`,
      data: result.voucher,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateVoucherAdmin(req, res, next) {
  try {
    const targetCode = String(req.params.code || '').toUpperCase();
    const payload = req.body || {};

    const updated = await updateDB((db) => {
      const idx = (db.vouchers || []).findIndex(
        (v) => v.code.toUpperCase() === targetCode
      );
      if (idx === -1) return null;
      const cur = db.vouchers[idx];
      db.vouchers[idx] = {
        ...cur,
        description:
          payload.description !== undefined ? String(payload.description) : cur.description,
        discountType:
          payload.discountType !== undefined ? payload.discountType : cur.discountType,
        value: payload.value !== undefined ? Number(payload.value) : cur.value,
        maxDiscount:
          payload.maxDiscount !== undefined ? Number(payload.maxDiscount) : cur.maxDiscount,
        minOrder: payload.minOrder !== undefined ? Number(payload.minOrder) : cur.minOrder,
        isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : cur.isActive,
      };
      return db.vouchers[idx];
    });

    if (!updated) {
      return res.status(404).json({ status: 404, message: 'Không tìm thấy mã ưu đãi.' });
    }

    return res.json({
      status: 200,
      message: `Đã cập nhật mã ưu đãi ${targetCode}.`,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteVoucherAdmin(req, res, next) {
  try {
    const targetCode = String(req.params.code || '').toUpperCase();
    const removed = await updateDB((db) => {
      const idx = (db.vouchers || []).findIndex(
        (v) => v.code.toUpperCase() === targetCode
      );
      if (idx === -1) return false;
      db.vouchers.splice(idx, 1);
      return true;
    });

    if (!removed) {
      return res.status(404).json({ status: 404, message: 'Không tìm thấy mã ưu đãi.' });
    }

    return res.json({
      status: 200,
      message: `Đã xóa mã ưu đãi ${targetCode}.`,
    });
  } catch (err) {
    return next(err);
  }
}

// VIP Members management
export async function listUsersAdmin(_req, res, next) {
  try {
    const db = await getDB();
    const orders = db.orders || [];
    const users = (db.users || []).map((u) => {
      const { password: _pw, ...safeUser } = u;
      const userOrders = orders.filter(
        (o) =>
          o.userId === u._id &&
          o.orderStatus !== 'cancelled' &&
          o.orderStatus !== 'cancled'
      );
      const totalSpent = userOrders.reduce(
        (s, o) => s + Number(o.totalOrder ?? o.totalOder ?? 0),
        0
      );
      return {
        ...safeUser,
        orderCount: userOrders.length,
        totalSpent,
      };
    });

    return res.json({
      status: 200,
      data: users,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateUserAdmin(req, res, next) {
  try {
    const { id } = req.params;
    const { membershipTier, role } = req.body || {};

    const updated = await updateDB((db) => {
      const user = (db.users || []).find((u) => u._id === id);
      if (!user) return null;
      if (membershipTier !== undefined) user.membershipTier = membershipTier;
      if (role !== undefined && ['user', 'admin'].includes(role)) {
        user.role = role;
      }
      const { password: _pw, ...safe } = user;
      return safe;
    });

    if (!updated) {
      return res.status(404).json({ status: 404, message: 'Không tìm thấy hội viên.' });
    }

    return res.json({
      status: 200,
      message: `Đã cập nhật hạng thẻ/quyền cho ${updated.name || updated.username}.`,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

// Editorial Journal Articles CRUD
export async function createArticleAdmin(req, res, next) {
  try {
    const payload = req.body || {};
    if (!payload.title || !payload.excerpt) {
      return res.status(400).json({
        status: 400,
        message: 'Vui lòng nhập tiêu đề và tóm tắt bài viết.',
      });
    }

    const created = await updateDB((db) => {
      const now = new Date();
      const dateStr = `${String(now.getDate()).padStart(2, '0')}/${String(
        now.getMonth() + 1
      ).padStart(2, '0')}/${now.getFullYear()}`;

      const paragraphs = Array.isArray(payload.content)
        ? payload.content
        : String(payload.content || payload.excerpt)
            .split(/\n+/)
            .map((s) => s.trim())
            .filter(Boolean);

      const newArt = {
        id: `art-${Date.now().toString(36)}`,
        category: payload.category || 'Xu Hướng Kiến Trúc',
        title: String(payload.title).trim(),
        date: dateStr,
        readTime: payload.readTime || '5 phút đọc',
        featured: Boolean(payload.featured),
        img: payload.img || '/images/furniture/hero-living.jpg',
        excerpt: String(payload.excerpt).trim(),
        content: paragraphs,
      };
      db.articles = [newArt, ...(db.articles || [])];
      return newArt;
    });

    return res.status(201).json({
      status: 201,
      message: 'Đã xuất bản bài viết mới lên Tạp chí Kiến trúc.',
      data: created,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateArticleAdmin(req, res, next) {
  try {
    const { id } = req.params;
    const payload = req.body || {};

    const updated = await updateDB((db) => {
      const idx = (db.articles || []).findIndex((a) => a.id === id);
      if (idx === -1) return null;
      const cur = db.articles[idx];
      const paragraphs =
        payload.content !== undefined
          ? Array.isArray(payload.content)
            ? payload.content
            : String(payload.content)
                .split(/\n+/)
                .map((s) => s.trim())
                .filter(Boolean)
          : cur.content;

      db.articles[idx] = {
        ...cur,
        ...payload,
        id: cur.id,
        content: paragraphs,
      };
      return db.articles[idx];
    });

    if (!updated) {
      return res.status(404).json({ status: 404, message: 'Không tìm thấy bài viết.' });
    }

    return res.json({
      status: 200,
      message: 'Đã cập nhật bài viết Tạp chí.',
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteArticleAdmin(req, res, next) {
  try {
    const { id } = req.params;
    const removed = await updateDB((db) => {
      const idx = (db.articles || []).findIndex((a) => a.id === id);
      if (idx === -1) return false;
      db.articles.splice(idx, 1);
      return true;
    });

    if (!removed) {
      return res.status(404).json({ status: 404, message: 'Không tìm thấy bài viết.' });
    }

    return res.json({
      status: 200,
      message: 'Đã xóa bài viết khỏi Tạp chí.',
    });
  } catch (err) {
    return next(err);
  }
}
