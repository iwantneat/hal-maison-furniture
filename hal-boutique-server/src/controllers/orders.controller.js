import { getDB, updateDB } from '../models/store.model.js';

function computeVoucherDiscount(voucher, subtotal) {
  if (!voucher) return 0;
  if (subtotal < (voucher.minOrder || 0)) return 0;
  if (voucher.discountType === 'percent') {
    const raw = Math.round((subtotal * voucher.value) / 100);
    return voucher.maxDiscount ? Math.min(raw, voucher.maxDiscount) : raw;
  }
  return Math.min(voucher.value, subtotal);
}

export async function validateVoucher(req, res, next) {
  try {
    const { code = '', subtotal = 0 } = req.body || {};
    const cleanCode = String(code).trim().toUpperCase();
    const numSubtotal = Number(subtotal) || 0;

    if (!cleanCode) {
      return res.status(400).json({
        status: 400,
        message: 'Vui lòng nhập mã ưu đãi.',
      });
    }

    const db = await getDB();
    const voucher = db.vouchers.find(
      (v) => v.code.toUpperCase() === cleanCode && v.isActive !== false
    );
    if (!voucher) {
      return res.status(404).json({
        status: 404,
        message: 'Mã ưu đãi không tồn tại hoặc đã hết hạn.',
      });
    }

    if (numSubtotal < voucher.minOrder) {
      return res.status(400).json({
        status: 400,
        message: `Mã ${voucher.code} áp dụng cho đơn hàng từ ${voucher.minOrder.toLocaleString(
          'vi-VN'
        )} ₫.`,
      });
    }

    const discountAmount = computeVoucherDiscount(voucher, numSubtotal);
    return res.json({
      status: 200,
      message: `Áp dụng thành công: ${voucher.description}`,
      data: {
        voucher,
        discountAmount,
        finalTotal: Math.max(0, numSubtotal - discountAmount),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createOrder(req, res, next) {
  try {
    const payload = req.body || {};
    const rawItems = payload.items || payload.orderList || [];

    if (!Array.isArray(rawItems) || rawItems.length === 0) {
      return res.status(400).json({
        status: 400,
        message: 'Giỏ hàng của quý khách đang trống.',
      });
    }

    const customerName = String(payload.customerName || payload.name || '').trim();
    const customerPhone = String(payload.customerPhone || payload.phoneNumber || '').trim();
    const address = String(payload.address || '').trim();

    if (!address) {
      return res.status(400).json({
        status: 400,
        message: 'Vui lòng cung cấp địa chỉ giao & lắp đặt nội thất.',
      });
    }

    const result = await updateDB((db) => {
      const orderItems = [];
      let subtotal = 0;

      for (const reqItem of rawItems) {
        const prod = db.products.find((p) => p._id === reqItem.id);
        if (!prod) {
          return { error: `Sản phẩm mã ${reqItem.id} không còn tồn tại.` };
        }
        const qty = Math.max(1, Number(reqItem.quantity) || 1);
        if (prod.warehouse < qty) {
          return {
            error: `Sản phẩm "${prod.title}" hiện chỉ còn ${prod.warehouse} chiếc sẵn kho.`,
          };
        }

        const itemSubtotal = prod.price * qty;
        subtotal += itemSubtotal;

        orderItems.push({
          id: prod._id,
          sku: prod.sku,
          category: prod.category,
          title: prod.title,
          img: Array.isArray(prod.img) ? prod.img[0] : prod.img,
          variant: reqItem.variant || reqItem.size || prod.variants?.[0] || 'Tiêu chuẩn',
          price: prod.price,
          quantity: qty,
          subtotal: itemSubtotal,
        });
      }

      // Deduct stock after validation passes
      for (const oi of orderItems) {
        const prod = db.products.find((p) => p._id === oi.id);
        if (prod) prod.warehouse = Math.max(0, prod.warehouse - oi.quantity);
      }

      let discountAmount = 0;
      let appliedCode = null;
      if (payload.voucherCode) {
        const v = db.vouchers.find(
          (item) =>
            item.code.toUpperCase() === String(payload.voucherCode).trim().toUpperCase() &&
            item.isActive !== false
        );
        if (v && subtotal >= v.minOrder) {
          discountAmount = computeVoucherDiscount(v, subtotal);
          appliedCode = v.code;
        }
      }

      const now = new Date();
      const dd = String(now.getDate()).padStart(2, '0');
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const yyyy = now.getFullYear();
      const orderCode = `ORD-${yyyy}${mm}${dd}-${Math.floor(100 + Math.random() * 900)}`;

      const user = db.users.find((u) => u._id === req.user?.sub);

      const newOrder = {
        _id: orderCode,
        userId: req.user?.sub || 'guest',
        customerName: customerName || user?.name || 'Khách hàng VIP',
        customerPhone: customerPhone || user?.phoneNumber || '',
        customerEmail: String(payload.customerEmail || payload.email || user?.email || '').trim(),
        address,
        note: String(payload.note || '').trim(),
        orderDay: `${dd}/${mm}/${yyyy}`,
        createdAt: now.toISOString(),
        deliveryDate: payload.preferredDeliveryDate || null,
        orderStatus: 'pending',
        paymentMethod: payload.paymentMethod || payload.checkout || 'cod_deposit',
        deliveryService: payload.deliveryService || 'white_glove',
        voucherCode: appliedCode,
        subtotal,
        discountAmount,
        totalOrder: Math.max(0, subtotal - discountAmount),
        items: orderItems,
      };

      db.orders.unshift(newOrder);
      return { order: newOrder };
    });

    if (result.error) {
      return res.status(400).json({
        status: 400,
        message: result.error,
      });
    }

    return res.status(201).json({
      status: 201,
      message: `Đặt hàng thành công! Mã đơn hàng của quý khách là ${result.order._id}.`,
      data: result.order,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getOrders(req, res, next) {
  try {
    const db = await getDB();
    const targetUserId = req.params.id || req.user?.sub;
    const isAdminAll = req.user?.role === 'admin' && req.query.all === 'true';

    const orders = isAdminAll
      ? db.orders
      : db.orders.filter((o) => o.userId === targetUserId);

    return res.json({
      status: 200,
      total: orders.length,
      data: orders,
    });
  } catch (err) {
    return next(err);
  }
}

export async function cancelOrder(req, res, next) {
  try {
    const { id } = req.params;
    const userId = req.user?.sub;
    const isAdmin = req.user?.role === 'admin';

    const outcome = await updateDB((db) => {
      const order = db.orders.find((o) => o._id === id);
      if (!order) return { notFound: true };
      if (!isAdmin && order.userId !== userId) return { forbidden: true };
      if (order.orderStatus !== 'pending') {
        return { invalidState: true };
      }

      order.orderStatus = 'cancelled';
      for (const item of order.items || []) {
        const prod = db.products.find((p) => p._id === item.id);
        if (prod) prod.warehouse += Number(item.quantity) || 1;
      }
      return { order };
    });

    if (outcome.notFound) {
      return res.status(404).json({ status: 404, message: 'Không tìm thấy đơn hàng.' });
    }
    if (outcome.forbidden) {
      return res.status(403).json({ status: 403, message: 'Bạn không có quyền hủy đơn hàng này.' });
    }
    if (outcome.invalidState) {
      return res.status(400).json({
        status: 400,
        message: 'Chỉ có thể hủy đơn hàng đang ở trạng thái chờ xác nhận.',
      });
    }

    return res.json({
      status: 200,
      message: `Đã hủy đơn hàng ${id} và hoàn trả tồn kho.`,
      data: outcome.order,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { orderStatus, deliveryDate, paymentStatus, adminNote } = req.body || {};
    const validStatuses = ['pending', 'confirmed', 'delivering', 'completed', 'cancelled'];

    if (orderStatus !== undefined && !validStatuses.includes(orderStatus)) {
      return res.status(400).json({
        status: 400,
        message: 'Trạng thái đơn hàng không hợp lệ.',
      });
    }

    const updated = await updateDB((db) => {
      const order = db.orders.find((o) => o._id === id);
      if (!order) return null;

      if (orderStatus === 'cancelled' && order.orderStatus !== 'cancelled') {
        for (const item of order.items || []) {
          const prod = db.products.find((p) => p._id === item.id);
          if (prod) prod.warehouse += Number(item.quantity) || 1;
        }
      }

      if (orderStatus !== undefined) order.orderStatus = orderStatus;
      if (paymentStatus !== undefined) order.paymentStatus = paymentStatus;
      if (adminNote !== undefined) order.adminNote = String(adminNote);
      if (deliveryDate !== undefined) {
        order.deliveryDate = deliveryDate;
      } else if (orderStatus === 'completed' && !order.deliveryDate) {
        const now = new Date();
        order.deliveryDate = `${String(now.getDate()).padStart(2, '0')}/${String(
          now.getMonth() + 1
        ).padStart(2, '0')}/${now.getFullYear()}`;
      }
      return order;
    });

    if (!updated) {
      return res.status(404).json({ status: 404, message: 'Không tìm thấy đơn hàng.' });
    }

    return res.json({
      status: 200,
      message: `Đã cập nhật trạng thái đơn hàng ${id}.`,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}
