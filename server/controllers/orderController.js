const Order = require('../models/Order');
const Product = require('../models/Product');
const generateInvoicePDF = require('../utils/invoiceGenerator');
const path = require('path');
const fs = require('fs');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res, next) => {
  try {
    const {
      orderItems,
      shippingAddress,
      billingAddress,
      paymentMethod,
      paymentResult,
      itemsPrice,
      taxPrice,
      shippingPrice,
      discountPrice,
      totalPrice,
    } = req.body;

    if (orderItems && orderItems.length === 0) {
      return res.status(400).json({ success: false, message: 'No order items' });
    }

    // Verify stock and update inventory
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ success: false, message: `Product ${item.name} not found` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product: ${product.name}. Available: ${product.stock}`,
        });
      }

      // Update main stock
      product.stock -= item.quantity;

      // Update variant stock if selected
      if (item.selectedVariant && (item.selectedVariant.size || item.selectedVariant.color)) {
        const variantIndex = product.variants.findIndex(
          (v) =>
            v.size === item.selectedVariant.size && v.color === item.selectedVariant.color
        );
        if (variantIndex > -1) {
          product.variants[variantIndex].stock = Math.max(
            0,
            product.variants[variantIndex].stock - item.quantity
          );
        }
      }

      await product.save();
    }

    const order = new Order({
      user: req.user._id,
      orderItems,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      paymentMethod,
      paymentResult,
      itemsPrice,
      taxPrice,
      shippingPrice,
      discountPrice,
      totalPrice,
      isPaid: paymentMethod === 'Stripe' ? true : false,
      paidAt: paymentMethod === 'Stripe' ? Date.now() : undefined,
    });

    const createdOrder = await order.save();

    res.status(201).json({ success: true, order: createdOrder });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check if order belongs to the user, or user is admin
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
    }

    res.json({ success: true, order });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort('-createdAt');
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({}).populate('user', 'id name email').sort('-createdAt');
    res.json({ success: true, orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order to status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const { status } = req.body;
    if (!['Processing', 'Shipped', 'Delivered', 'Cancelled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status type' });
    }

    // If transitioning to Cancelled and the order wasn't already Cancelled, restore stock
    if (status === 'Cancelled' && order.orderStatus !== 'Cancelled') {
      for (const item of order.orderItems) {
        const product = await Product.findById(item.product);
        if (product) {
          product.stock += item.quantity;
          
          if (item.selectedVariant && (item.selectedVariant.size || item.selectedVariant.color)) {
            const variantIndex = product.variants.findIndex(
              (v) =>
                v.size === item.selectedVariant.size && v.color === item.selectedVariant.color
            );
            if (variantIndex > -1) {
              product.variants[variantIndex].stock += item.quantity;
            }
          }
          await product.save();
        }
      }
    }

    order.orderStatus = status;
    if (status === 'Delivered') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
      order.isPaid = true; // For COD orders, payment happens on delivery
      if (!order.paidAt) {
        order.paidAt = Date.now();
      }
    }

    const updatedOrder = await order.save();
    res.json({ success: true, order: updatedOrder });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel order (User)
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check ownership
    if (order.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this order' });
    }

    // Can only cancel if Processing
    if (order.orderStatus !== 'Processing') {
      return res.status(400).json({ success: false, message: `Cannot cancel order in ${order.orderStatus} status` });
    }

    // Restore stock
    for (const item of order.orderItems) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock += item.quantity;
        
        if (item.selectedVariant && (item.selectedVariant.size || item.selectedVariant.color)) {
          const variantIndex = product.variants.findIndex(
            (v) =>
              v.size === item.selectedVariant.size && v.color === item.selectedVariant.color
          );
          if (variantIndex > -1) {
            product.variants[variantIndex].stock += item.quantity;
          }
        }
        await product.save();
      }
    }

    order.orderStatus = 'Cancelled';
    await order.save();

    res.json({ success: true, message: 'Order cancelled successfully', order });
  } catch (error) {
    next(error);
  }
};

// @desc    Download invoice PDF
// @route   GET /api/orders/:id/invoice
// @access  Private
exports.getOrderInvoice = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check authorization
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to download this invoice' });
    }

    const tempInvoicePath = path.join(__dirname, `../uploads/invoices/invoice-${order._id}.pdf`);
    
    // Generate the PDF
    generateInvoicePDF(order, tempInvoicePath);

    // Wait a brief tick to ensure file is written, then respond with attachment
    setTimeout(() => {
      if (fs.existsSync(tempInvoicePath)) {
        res.download(tempInvoicePath, `invoice-${order._id.toString().substring(0, 8)}.pdf`, (err) => {
          if (err) {
            console.error(err);
          }
          // Clean up the generated temp invoice file
          try {
            fs.unlinkSync(tempInvoicePath);
          } catch (e) {
            console.error('Error removing invoice file', e);
          }
        });
      } else {
        res.status(500).json({ success: false, message: 'Invoice generation failed' });
      }
    }, 500);

  } catch (error) {
    next(error);
  }
};

// @desc    Get Sales & Analytics Dashboard metrics (Admin only)
// @route   GET /api/orders/admin/dashboard
// @access  Private/Admin
exports.getDashboardAnalytics = async (req, res, next) => {
  try {
    const orders = await Order.find({ orderStatus: { $ne: 'Cancelled' } });
    
    // Calculations
    const totalSales = orders.reduce((acc, order) => acc + order.totalPrice, 0);
    const totalOrders = orders.length;

    // Monthly revenue groupings (last 6 months)
    const monthlySales = {};
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    orders.forEach((order) => {
      const date = new Date(order.createdAt);
      const key = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
      if (!monthlySales[key]) {
        monthlySales[key] = { revenue: 0, count: 0 };
      }
      monthlySales[key].revenue += order.totalPrice;
      monthlySales[key].count += 1;
    });

    const formattedSalesChart = Object.keys(monthlySales).map((key) => ({
      name: key,
      Revenue: Math.round(monthlySales[key].revenue),
      Orders: monthlySales[key].count,
    })).slice(-6); // last 6 months

    // Low stock warning list
    const lowStockProducts = await Product.find({ stock: { $lte: 10 } })
      .populate('category', 'name')
      .limit(10);

    const outOfStockCount = await Product.countDocuments({ stock: 0 });
    const totalProducts = await Product.countDocuments();
    
    res.json({
      success: true,
      analytics: {
        totalSales: Math.round(totalSales * 100) / 100,
        totalOrders,
        outOfStockCount,
        totalProducts,
        salesHistory: formattedSalesChart,
        lowStockProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};
