import { getDB, updateDB } from '../models/store.model.js';

export async function createConsultation(req, res, next) {
  try {
    const payload = req.body || {};
    const fullName = String(payload.fullName || '').trim();
    const phone = String(payload.phone || '').trim();

    if (!fullName || !phone) {
      return res.status(400).json({
        status: 400,
        message: 'Vui lòng nhập họ tên và số điện thoại để Kiến trúc sư liên hệ.',
      });
    }

    const booking = await updateDB((db) => {
      const entry = {
        _id: `CNS-${Date.now().toString(36).toUpperCase()}`,
        userId: req.user?.sub || null,
        fullName,
        phone,
        email: String(payload.email || '').trim(),
        showroomId: payload.showroomId || 'sr-hcm',
        spaceType: payload.spaceType || 'Biệt thự / Villa',
        budgetRange: payload.budgetRange || '200 – 500 triệu ₫',
        preferredDate: payload.preferredDate || '',
        message: String(payload.message || '').trim(),
        status: 'new',
        assignedArchitect: '',
        adminNotes: '',
        createdAt: new Date().toISOString(),
      };
      db.consultations.unshift(entry);
      return entry;
    });

    return res.status(201).json({
      status: 201,
      message:
        'Đã ghi nhận lịch hẹn tư vấn riêng 1:1. Kiến trúc sư trưởng HAL MAISON sẽ liên hệ xác nhận trong vòng 30 phút.',
      data: booking,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listConsultations(_req, res, next) {
  try {
    const db = await getDB();
    return res.json({
      status: 200,
      total: db.consultations.length,
      data: db.consultations,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateConsultationAdmin(req, res, next) {
  try {
    const { id } = req.params;
    const { status, assignedArchitect, adminNotes, preferredDate } = req.body || {};
    const validStatuses = ['new', 'contacted', 'designing', 'converted', 'closed'];

    if (status !== undefined && !validStatuses.includes(status)) {
      return res.status(400).json({
        status: 400,
        message: 'Trạng thái xử lý lịch hẹn không hợp lệ.',
      });
    }

    const updated = await updateDB((db) => {
      const entry = (db.consultations || []).find((c) => c._id === id);
      if (!entry) return null;
      if (status !== undefined) entry.status = status;
      if (assignedArchitect !== undefined) entry.assignedArchitect = String(assignedArchitect);
      if (adminNotes !== undefined) entry.adminNotes = String(adminNotes);
      if (preferredDate !== undefined) entry.preferredDate = String(preferredDate);
      return entry;
    });

    if (!updated) {
      return res.status(404).json({
        status: 404,
        message: 'Không tìm thấy lịch hẹn tư vấn.',
      });
    }

    return res.json({
      status: 200,
      message: `Đã cập nhật lịch hẹn tư vấn ${id}.`,
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteConsultationAdmin(req, res, next) {
  try {
    const { id } = req.params;
    const removed = await updateDB((db) => {
      const idx = (db.consultations || []).findIndex((c) => c._id === id);
      if (idx === -1) return false;
      db.consultations.splice(idx, 1);
      return true;
    });

    if (!removed) {
      return res.status(404).json({ status: 404, message: 'Không tìm thấy lịch hẹn.' });
    }

    return res.json({
      status: 200,
      message: `Đã xóa lịch hẹn ${id}.`,
    });
  } catch (err) {
    return next(err);
  }
}
