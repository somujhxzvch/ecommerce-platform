const express = require('express');
const router = express.Router();
const {
  createOrder,
  getOrderById,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
  getOrderInvoice,
  getDashboardAnalytics,
} = require('../controllers/orderController');
const { protect, authorizeRoles } = require('../middlewares/authMiddleware');

// User Order Actions
router.post('/', protect, createOrder);
router.get('/myorders', protect, getMyOrders);
router.get('/:id/invoice', protect, getOrderInvoice);
router.put('/:id/cancel', protect, cancelOrder);
router.get('/:id', protect, getOrderById);

// Admin Order & Dashboard Actions
router.get('/', protect, authorizeRoles('admin'), getAllOrders);
router.get('/admin/dashboard', protect, authorizeRoles('admin'), getDashboardAnalytics);
router.put('/:id/status', protect, authorizeRoles('admin'), updateOrderStatus);

module.exports = router;
