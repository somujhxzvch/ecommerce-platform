const express = require('express');
const router = express.Router();
const { processPayment, sendStripeApi } = require('../controllers/paymentController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/process', protect, processPayment);
router.get('/stripeapi', protect, sendStripeApi);

module.exports = router;
