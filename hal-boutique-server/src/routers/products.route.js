import express from 'express';
import {
  listProducts,
  getCategories,
  getFeaturedCatalog,
  getProductById,
  searchProductsQuick,
  addProductReview,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/products.controller.js';
import { verifyToken, requireAdmin } from '../middlewares/JWTAction.middleware.js';

const router = express.Router();

router.get('/', listProducts);
router.get('/categories', getCategories);
router.get('/featured', getFeaturedCatalog);
router.get('/hot-products', getFeaturedCatalog);
router.get('/search/:keyword', searchProductsQuick);
router.get('/category/:category', (req, res, next) => {
  req.query.category = req.params.category;
  return listProducts(req, res, next);
});
router.get('/product/:id', getProductById);
router.get('/:id', getProductById);

router.post('/:id/reviews', verifyToken, addProductReview);

// Admin catalog management
router.post('/', verifyToken, requireAdmin, createProduct);
router.put('/:id', verifyToken, requireAdmin, updateProduct);
router.delete('/:id', verifyToken, requireAdmin, deleteProduct);

export default router;
