import express from 'express';
import {
  registerUser,
  loginUser,
  getCurrentUser,
  updateProfile,
  changePassword,
} from '../controllers/authenticate.controller.js';
import { createOrder, getOrders } from '../controllers/orders.controller.js';
import { verifyToken, optionalAuth } from '../middlewares/JWTAction.middleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.put('/login', loginUser);

router.get('/me', verifyToken, getCurrentUser);
router.get('/user/:id', optionalAuth, getCurrentUser);

router.put('/profile', verifyToken, updateProfile);
router.put('/update', verifyToken, updateProfile);
router.put('/password', verifyToken, changePassword);

// Compatibility aliases for checkout & user order list
router.post('/checkout', optionalAuth, createOrder);
router.get('/order/list/:id', verifyToken, getOrders);

export default router;
