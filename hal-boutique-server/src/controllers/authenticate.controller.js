import bcrypt from 'bcrypt';
import { getDB, updateDB } from '../models/store.model.js';
import { createUserDocument } from '../models/mongoSchema.model.js';
import { signAccessToken } from '../middlewares/JWTAction.middleware.js';

function sanitizeUser(user) {
  if (!user) return null;
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

export async function registerUser(req, res, next) {
  try {
    const payload = req.body || {};
    const username = String(payload.username || '').trim();
    const password = String(payload.password || '');
    const email = String(payload.email || '').trim();

    if (!username || username.length < 3) {
      return res.status(400).json({
        status: 400,
        message: 'Tên đăng nhập phải có ít nhất 3 ký tự.',
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        status: 400,
        message: 'Mật khẩu phải có ít nhất 6 ký tự.',
      });
    }

    const db = await getDB();
    const exists = db.users.find(
      (u) =>
        u.username.toLowerCase() === username.toLowerCase() ||
        (email && u.email && u.email.toLowerCase() === email.toLowerCase())
    );

    if (exists) {
      return res.status(409).json({
        status: 409,
        message: 'Tên đăng nhập hoặc email này đã được đăng ký.',
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const createdUser = await updateDB((state) => {
      const userDoc = createUserDocument(payload, hashedPassword);
      state.users.push(userDoc);
      return userDoc;
    });

    const token = signAccessToken(createdUser);
    return res.status(201).json({
      status: 201,
      message: 'Đăng ký tài khoản hội viên HAL MAISON thành công.',
      token,
      user: sanitizeUser(createdUser),
    });
  } catch (err) {
    return next(err);
  }
}

export async function loginUser(req, res, next) {
  try {
    const { username = '', password = '' } = req.body || {};
    const identifier = String(username).trim().toLowerCase();

    if (!identifier || !password) {
      return res.status(400).json({
        status: 400,
        message: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.',
      });
    }

    const db = await getDB();
    const user = db.users.find(
      (u) =>
        u.username.toLowerCase() === identifier ||
        (u.email && u.email.toLowerCase() === identifier)
    );

    if (!user) {
      return res.status(401).json({
        status: 401,
        message: 'Tài khoản không tồn tại trong hệ thống.',
      });
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return res.status(401).json({
        status: 401,
        message: 'Mật khẩu không chính xác.',
      });
    }

    const token = signAccessToken(user);
    return res.json({
      status: 200,
      message: `Chào mừng ${user.name || user.username} quay trở lại HAL MAISON.`,
      token,
      ObjectId: user._id,
      user: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getCurrentUser(req, res, next) {
  try {
    const userId = req.params.id || req.user?.sub;
    const db = await getDB();
    const user = db.users.find((u) => u._id === userId);

    if (!user) {
      return res.status(404).json({
        status: 404,
        message: 'Không tìm thấy thông tin tài khoản.',
      });
    }

    return res.json({
      status: 200,
      data: sanitizeUser(user),
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const userId = req.user?.sub;
    const payload = req.body || {};

    const updatedUser = await updateDB((db) => {
      const user = db.users.find(
        (u) => u._id === userId || (payload.username && u.username === payload.username)
      );
      if (!user) return null;

      const allowedFields = [
        'name',
        'email',
        'phoneNumber',
        'address',
        'birthday',
        'sex',
        'avatar',
      ];
      for (const field of allowedFields) {
        if (payload[field] !== undefined) {
          user[field] = payload[field];
        }
      }
      return user;
    });

    if (!updatedUser) {
      return res.status(404).json({
        status: 404,
        message: 'Không tìm thấy hồ sơ người dùng để cập nhật.',
      });
    }

    return res.json({
      status: 200,
      message: 'Cập nhật hồ sơ hội viên thành công.',
      data: sanitizeUser(updatedUser),
    });
  } catch (err) {
    return next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const userId = req.user?.sub;
    const { currentPassword = '', newPassword = '' } = req.body || {};

    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({
        status: 400,
        message: 'Mật khẩu mới phải có ít nhất 6 ký tự.',
      });
    }

    const db = await getDB();
    const existing = db.users.find((u) => u._id === userId);
    if (!existing) {
      return res.status(404).json({
        status: 404,
        message: 'Không tìm thấy tài khoản.',
      });
    }

    const valid = await bcrypt.compare(String(currentPassword), existing.password);
    if (!valid) {
      return res.status(400).json({
        status: 400,
        message: 'Mật khẩu hiện tại không chính xác.',
      });
    }

    const hashed = await bcrypt.hash(String(newPassword), 10);
    await updateDB((state) => {
      const target = state.users.find((u) => u._id === userId);
      if (target) target.password = hashed;
    });

    return res.json({
      status: 200,
      message: 'Đổi mật khẩu thành công.',
    });
  } catch (err) {
    return next(err);
  }
}
