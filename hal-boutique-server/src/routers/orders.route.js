import express from 'express';
import {
  validateVoucher,
  createOrder,
  getOrders,
  cancelOrder,
  updateOrderStatus,
} from '../controllers/orders.controller.js';
import {
  verifyToken,
  optionalAuth,
  requireAdmin,
} from '../middlewares/JWTAction.middleware.js';

const router = express.Router();

router.post('/validate-voucher', validateVoucher);
router.post('/', optionalAuth, createOrder);
router.get('/', verifyToken, getOrders);
router.patch('/:id/cancel', verifyToken, cancelOrder);
router.patch('/:id/status', verifyToken, requireAdmin, updateOrderStatus);

export default router;
