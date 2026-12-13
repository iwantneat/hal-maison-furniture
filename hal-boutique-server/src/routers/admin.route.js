import express from 'express';
import { verifyToken, requireAdmin } from '../middlewares/JWTAction.middleware.js';
import {
  uploadImages,
  getAdminAnalytics,
  listVouchersAdmin,
  createVoucherAdmin,
  updateVoucherAdmin,
  deleteVoucherAdmin,
  listUsersAdmin,
  updateUserAdmin,
  createArticleAdmin,
  updateArticleAdmin,
  deleteArticleAdmin,
} from '../controllers/admin.controller.js';

const router = express.Router();

router.use(verifyToken, requireAdmin);

router.post('/upload', uploadImages);
router.get('/analytics', getAdminAnalytics);

router.get('/vouchers', listVouchersAdmin);
router.post('/vouchers', createVoucherAdmin);
router.put('/vouchers/:code', updateVoucherAdmin);
router.delete('/vouchers/:code', deleteVoucherAdmin);

router.get('/users', listUsersAdmin);
router.patch('/users/:id', updateUserAdmin);

router.post('/articles', createArticleAdmin);
router.put('/articles/:id', updateArticleAdmin);
router.delete('/articles/:id', deleteArticleAdmin);

export default router;
