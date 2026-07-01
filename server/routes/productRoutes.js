const express = require('express');
const router = express.Router();
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
  getProductReviews,
  deleteReview,
  getAllReviewsAdmin,
} = require('../controllers/productController');
const { protect, authorizeRoles } = require('../middlewares/authMiddleware');
const { upload } = require('../middlewares/uploadMiddleware');

// Public routes
router.get('/', getProducts);
router.get('/reviews/all', protect, authorizeRoles('admin'), getAllReviewsAdmin); // Placed above /:id to prevent overlap
router.get('/:id', getProductById);
router.get('/:id/reviews', getProductReviews);

// Private review routes
router.post('/:id/reviews', protect, createProductReview);
router.delete('/:id/reviews/:reviewId', protect, deleteReview);

// Admin product CRUD routes
router.post('/', protect, authorizeRoles('admin'), upload.array('images', 5), createProduct);
router.put('/:id', protect, authorizeRoles('admin'), upload.array('images', 5), updateProduct);
router.delete('/:id', protect, authorizeRoles('admin'), deleteProduct);

module.exports = router;
