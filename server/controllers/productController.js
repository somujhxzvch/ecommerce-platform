const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const { uploadToCloudinary } = require('../middlewares/uploadMiddleware');

// @desc    Get all products with filters, search, sort, pagination
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res, next) => {
  try {
    const resPerPage = parseInt(req.query.limit || '8');
    const page = parseInt(req.query.page || '1');
    const skip = resPerPage * (page - 1);

    // Search Query
    let query = {};

    if (req.query.keyword) {
      query.name = {
        $regex: req.query.keyword,
        $options: 'i',
      };
    }

    // Category Filter
    if (req.query.category) {
      // Find category (and children subcategories if applicable)
      const categories = [req.query.category];
      const childCategories = await Category.find({ parent: req.query.category });
      childCategories.forEach((child) => {
        categories.push(child._id.toString());
      });
      query.category = { $in: categories };
    }

    // Brand Filter
    if (req.query.brand) {
      query.brand = req.query.brand;
    }

    // Rating Filter
    if (req.query.ratings) {
      query.ratings = { $gte: Number(req.query.ratings) };
    }

    // Price Filter
    let priceQuery = {};
    if (req.query.minPrice) {
      priceQuery.$gte = Number(req.query.minPrice);
    }
    if (req.query.maxPrice) {
      priceQuery.$lte = Number(req.query.maxPrice);
    }
    if (Object.keys(priceQuery).length > 0) {
      query.price = priceQuery;
    }

    // Featured / New Arrivals / Best Sellers flag
    if (req.query.isFeatured) {
      query.isFeatured = req.query.isFeatured === 'true';
    }

    // Sorting
    let sortQuery = { createdAt: -1 }; // default newest
    if (req.query.sort) {
      const sortFields = {
        price_asc: { price: 1 },
        price_desc: { price: -1 },
        ratings: { ratings: -1 },
        newest: { createdAt: -1 },
      };
      sortQuery = sortFields[req.query.sort] || sortQuery;
    }

    const totalProductsCount = await Product.countDocuments(query);

    const products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(sortQuery)
      .skip(skip)
      .limit(resPerPage);

    // Get unique list of brands for filtering choices
    const allBrands = await Product.distinct('brand');

    res.json({
      success: true,
      count: products.length,
      totalProductsCount,
      resPerPage,
      pages: Math.ceil(totalProductsCount / resPerPage),
      brands: allBrands,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category', 'name slug');
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Get related products (same category)
    const relatedProducts = await Product.find({
      category: product.category._id,
      _id: { $ne: product._id },
    }).limit(4);

    res.json({ success: true, product, relatedProducts });
  } catch (error) {
    next(error);
  }
};

// @desc    Create product (Admin only)
// @route   POST /api/products
// @access  Private/Admin
exports.createProduct = async (req, res, next) => {
  try {
    const { name, description, price, compareAtPrice, category, brand, stock, variants, isFeatured } = req.body;
    let imageUrls = [];

    // Handle files upload
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const url = await uploadToCloudinary(file.path);
        imageUrls.push(url);
      }
    } else if (req.body.images) {
      imageUrls = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }

    if (imageUrls.length === 0) {
      return res.status(400).json({ success: false, message: 'Please upload at least one product image' });
    }

    // Check if category exists
    const categoryDoc = await Category.findById(category);
    if (!categoryDoc) {
      return res.status(400).json({ success: false, message: 'Invalid category selection' });
    }

    // Parse variants if they come as string
    let parsedVariants = [];
    if (variants) {
      parsedVariants = typeof variants === 'string' ? JSON.parse(variants) : variants;
    }

    const product = await Product.create({
      name,
      description,
      price: Number(price),
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : 0,
      images: imageUrls,
      category,
      brand,
      stock: Number(stock),
      variants: parsedVariants,
      isFeatured: isFeatured === 'true' || isFeatured === true,
    });

    res.status(201).json({ success: true, product });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product (Admin only)
// @route   PUT /api/products/:id
// @access  Private/Admin
exports.updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const { name, description, price, compareAtPrice, category, brand, stock, variants, isFeatured } = req.body;

    if (category) {
      const categoryDoc = await Category.findById(category);
      if (!categoryDoc) {
        return res.status(400).json({ success: false, message: 'Invalid category selection' });
      }
      product.category = category;
    }

    // Handle files upload
    let imageUrls = [...product.images];
    if (req.files && req.files.length > 0) {
      imageUrls = []; // replace if upload is done, or append. Let's replace for simplicity
      for (const file of req.files) {
        const url = await uploadToCloudinary(file.path);
        imageUrls.push(url);
      }
      product.images = imageUrls;
    } else if (req.body.images) {
      product.images = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }

    product.name = name || product.name;
    product.description = description || product.description;
    product.price = price !== undefined ? Number(price) : product.price;
    product.compareAtPrice = compareAtPrice !== undefined ? Number(compareAtPrice) : product.compareAtPrice;
    product.brand = brand || product.brand;
    product.stock = stock !== undefined ? Number(stock) : product.stock;
    product.isFeatured = isFeatured !== undefined ? (isFeatured === 'true' || isFeatured === true) : product.isFeatured;

    if (variants) {
      product.variants = typeof variants === 'string' ? JSON.parse(variants) : variants;
    }

    const updatedProduct = await product.save();
    res.json({ success: true, product: updatedProduct });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product (Admin only)
// @route   DELETE /api/products/:id
// @access  Private/Admin
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Delete associated reviews
    await Review.deleteMany({ product: req.params.id });

    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Product and associated reviews deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Create/Update review for product
// @route   POST /api/products/:id/reviews
// @access  Private
exports.createProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const productId = req.params.id;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check if user already reviewed this product
    let review = await Review.findOne({ product: productId, user: req.user._id });

    if (review) {
      // Update existing review
      review.rating = Number(rating);
      review.comment = comment;
      await review.save();
    } else {
      // Create new review
      review = await Review.create({
        product: productId,
        user: req.user._id,
        name: req.user.name,
        rating: Number(rating),
        comment,
      });
    }

    // Recalculate average rating & numReviews
    const productReviews = await Review.find({ product: productId });
    product.numOfReviews = productReviews.length;
    product.ratings =
      productReviews.reduce((acc, item) => item.rating + acc, 0) / productReviews.length;

    await product.save();

    res.status(200).json({ success: true, message: 'Review added successfully', review });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews of a product
// @route   GET /api/products/:id/reviews
// @access  Public
exports.getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ product: req.params.id }).populate('user', 'name avatar').sort('-createdAt');
    res.json({ success: true, reviews });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete review
// @route   DELETE /api/products/:id/reviews/:reviewId
// @access  Private
exports.deleteReview = async (req, res, next) => {
  try {
    const productId = req.params.id;
    const review = await Review.findById(req.params.reviewId);

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    // Verify authorized user (either review owner or Admin)
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You are not allowed to delete this review' });
    }

    await Review.findByIdAndDelete(req.params.reviewId);

    // Recalculate ratings for product
    const product = await Product.findById(productId);
    const productReviews = await Review.find({ product: productId });
    product.numOfReviews = productReviews.length;
    product.ratings =
      productReviews.length > 0
        ? productReviews.reduce((acc, item) => item.rating + acc, 0) / productReviews.length
        : 0;

    await product.save();

    res.json({ success: true, message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews (Admin only)
// @route   GET /api/products/reviews/all
// @access  Private/Admin
exports.getAllReviewsAdmin = async (req, res, next) => {
  try {
    const reviews = await Review.find({})
      .populate('product', 'name')
      .populate('user', 'name email')
      .sort('-createdAt');
    res.json({ success: true, reviews });
  } catch (error) {
    next(error);
  }
};
