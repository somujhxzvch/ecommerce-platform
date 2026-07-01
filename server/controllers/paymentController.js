const dotenv = require('dotenv');
dotenv.config();

let stripe = null;
if (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_SECRET_KEY.startsWith('sk_')) {
  stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
  console.log('Stripe initialized successfully.');
} else {
  console.warn('Stripe SECRET KEY missing or invalid. Running in Mock Payment Mode.');
}

// @desc    Create Stripe Payment Intent
// @route   POST /api/payment/process
// @access  Private
exports.processPayment = async (req, res, next) => {
  try {
    const { amount } = req.body; // amount in dollars, e.g. 50.00
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid payment amount' });
    }

    const amountInCents = Math.round(amount * 100);

    // If Stripe is not initialized, run in Mock Mode
    if (!stripe) {
      return res.json({
        success: true,
        clientSecret: `mock_secret_intent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        isMock: true,
      });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'usd',
      metadata: { integration_check: 'accept_a_payment', userId: req.user._id.toString() },
    });

    res.json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      isMock: false,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Stripe Publishable Key
// @route   GET /api/payment/stripeapi
// @access  Private
exports.sendStripeApi = async (req, res, next) => {
  try {
    const publishableKey = process.env.STRIPE_PUBLISHABLE_KEY || 'pk_test_mock_stripe_key';
    res.json({
      success: true,
      stripePublishableKey: publishableKey,
      isMock: !stripe,
    });
  } catch (error) {
    next(error);
  }
};
