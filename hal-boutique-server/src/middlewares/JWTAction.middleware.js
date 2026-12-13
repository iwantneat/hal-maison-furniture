import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';

export function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user._id,
      username: user.username,
      role: user.role || 'user',
    },
    ENV.JWT_SECRET,
    { expiresIn: ENV.JWT_EXPIRES_IN }
  );
}

export function extractToken(req) {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies.hal_token) {
    return req.cookies.hal_token;
  }
  return null;
}

export function verifyToken(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    // Legacy header fallback for compatibility if client sends user-id header
    const legacyUserId = req.headers['user-id'];
    if (legacyUserId) {
      req.user = { sub: legacyUserId, role: 'user' };
      return next();
    }
    return res.status(401).json({
      status: 401,
      message: 'Vui lòng đăng nhập để tiếp tục.',
    });
  }

  try {
    const decoded = jwt.verify(token, ENV.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({
      status: 401,
      message: 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ.',
    });
  }
}

export function optionalAuth(req, _res, next) {
  const token = extractToken(req);
  if (token) {
    try {
      req.user = jwt.verify(token, ENV.JWT_SECRET);
    } catch {
      req.user = null;
    }
  } else if (req.headers['user-id']) {
    req.user = { sub: req.headers['user-id'], role: 'user' };
  }
  return next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      status: 403,
      message: 'Chỉ quản trị viên HAL MAISON mới có quyền thực hiện thao tác này.',
    });
  }
  return next();
}
