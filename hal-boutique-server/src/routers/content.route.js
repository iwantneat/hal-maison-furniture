import express from 'express';
import {
  getHomeContent,
  getArticles,
  getArticleById,
  getShowrooms,
  getVouchers,
} from '../controllers/content.controller.js';

const router = express.Router();

router.get('/home', getHomeContent);
router.get('/articles', getArticles);
router.get('/articles/:id', getArticleById);
router.get('/showrooms', getShowrooms);
router.get('/vouchers', getVouchers);

export default router;
