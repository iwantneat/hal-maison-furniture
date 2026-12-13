import express from 'express';
import {
  createConsultation,
  listConsultations,
  updateConsultationAdmin,
  deleteConsultationAdmin,
} from '../controllers/consultations.controller.js';
import {
  optionalAuth,
  verifyToken,
  requireAdmin,
} from '../middlewares/JWTAction.middleware.js';

const router = express.Router();

router.post('/', optionalAuth, createConsultation);
router.get('/', verifyToken, requireAdmin, listConsultations);
router.patch('/:id', verifyToken, requireAdmin, updateConsultationAdmin);
router.delete('/:id', verifyToken, requireAdmin, deleteConsultationAdmin);

export default router;
