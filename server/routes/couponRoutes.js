const express = require('express');
const router = express.Router();
const {
  createCoupon,
  getCoupons,
  deleteCoupon,
  validateCoupon,
} = require('../controllers/couponController');
const { protect, authorizeRoles } = require('../middlewares/authMiddleware');

// User routes
router.post('/validate', protect, validateCoupon);

// Admin routes
router.get('/', protect, authorizeRoles('admin'), getCoupons);
router.post('/', protect, authorizeRoles('admin'), createCoupon);
router.delete('/:id', protect, authorizeRoles('admin'), deleteCoupon);

module.exports = router;
