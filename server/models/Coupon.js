const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, 'Please enter coupon code'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    discountType: {
      type: String,
      required: true,
      enum: ['Percentage', 'Fixed'],
      default: 'Percentage',
    },
    discountValue: {
      type: Number,
      required: [true, 'Please enter discount value'],
    },
    expiryDate: {
      type: Date,
      required: [true, 'Please enter expiry date'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Coupon', couponSchema);
