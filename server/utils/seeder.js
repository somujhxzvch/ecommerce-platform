const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

// Load environment variables
dotenv.config();

const User = require('../models/User');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const Coupon = require('../models/Coupon');
const Order = require('../models/Order');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce');
    console.log('Database connected for seeding.');
  } catch (error) {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await connectDB();

    // 1. Clear existing database collections
    console.log('Clearing database...');
    await User.deleteMany();
    await Product.deleteMany();
    await Category.deleteMany();
    await Review.deleteMany();
    await Coupon.deleteMany();
    await Order.deleteMany();
    console.log('Database cleared.');

    // 2. Create Default Users
    console.log('Creating users...');
    const salt = await bcrypt.genSalt(10);
    const hashedAdminPassword = await bcrypt.hash('admin123', salt);
    const hashedUserPassword = await bcrypt.hash('user123', salt);

    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@ecommerce.com',
      password: 'admin123', // Mongoose pre-save hook handles hashing, but we can write plain text since User model will hash it
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      isVerified: true,
      shippingAddress: {
        street: '100 Admin HQ Blvd',
        city: 'Silicon Valley',
        state: 'CA',
        postalCode: '94025',
        country: 'United States',
      },
    });

    const standardUser = await User.create({
      name: 'John Doe',
      email: 'user@ecommerce.com',
      password: 'user123',
      role: 'user',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      isVerified: true,
      shippingAddress: {
        street: '456 Elm Street',
        city: 'Seattle',
        state: 'WA',
        postalCode: '98101',
        country: 'United States',
      },
    });

    console.log('Users created successfully.');

    // 3. Create Categories & Subcategories
    console.log('Creating categories...');
    const electronics = await Category.create({
      name: 'Electronics',
      slug: 'electronics',
      image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400',
    });

    const fashion = await Category.create({
      name: 'Fashion',
      slug: 'fashion',
      image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400',
    });

    const accessories = await Category.create({
      name: 'Accessories',
      slug: 'accessories',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
    });

    // Subcategories
    const laptops = await Category.create({
      name: 'Laptops',
      slug: 'laptops',
      parent: electronics._id,
      image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400',
    });

    const smartphones = await Category.create({
      name: 'Smartphones',
      slug: 'smartphones',
      parent: electronics._id,
      image: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=400',
    });

    const footwear = await Category.create({
      name: 'Footwear',
      slug: 'footwear',
      parent: fashion._id,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    });

    console.log('Categories created successfully.');

    // 4. Create Products
    console.log('Creating products...');
    const productsData = [
      {
        name: 'MacBook Pro 16" M3 Max',
        description: 'Supercharged by M3 Max, the MacBook Pro 16-inch delivers next-level performance for creators, developers, and power users. Feautures a gorgeous Liquid Retina XDR display, up to 128GB unified memory, and 22 hours of battery life.',
        price: 3499.0,
        compareAtPrice: 3799.0,
        images: [
          'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800',
          'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800',
        ],
        category: laptops._id,
        brand: 'Apple',
        stock: 15,
        isFeatured: true,
        variants: [
          { size: '512GB SSD', color: 'Space Black', sku: 'MBP-16-BLK-512', stock: 5 },
          { size: '1TB SSD', color: 'Space Black', sku: 'MBP-16-BLK-1TB', stock: 5 },
          { size: '1TB SSD', color: 'Silver', sku: 'MBP-16-SLV-1TB', stock: 5 },
        ],
      },
      {
        name: 'iPhone 15 Pro Max',
        description: 'Forged in titanium and featuring the groundbreaking A17 Pro chip, a customizable Action button, and the most powerful iPhone camera system ever.',
        price: 1199.0,
        compareAtPrice: 1299.0,
        images: [
          'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800',
          'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800',
        ],
        category: smartphones._id,
        brand: 'Apple',
        stock: 30,
        isFeatured: true,
        variants: [
          { size: '256GB', color: 'Natural Titanium', sku: 'IPH15-NAT-256', stock: 15 },
          { size: '512GB', color: 'Blue Titanium', sku: 'IPH15-BLU-512', stock: 15 },
        ],
      },
      {
        name: 'Air Pro Running Shoes',
        description: 'Engineered for high-mileage runs, the Air Pro features breathable Flyknit mesh uppers and reactive Zoom cushioning technology for maximum shock-absorption and speed returns.',
        price: 150.0,
        compareAtPrice: 180.0,
        images: [
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
          'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800',
        ],
        category: footwear._id,
        brand: 'Nike',
        stock: 50,
        isFeatured: true,
        variants: [
          { size: '9', color: 'Electric Red', sku: 'NK-AP-R-9', stock: 20 },
          { size: '10', color: 'Electric Red', sku: 'NK-AP-R-10', stock: 15 },
          { size: '11', color: 'Electric Red', sku: 'NK-AP-R-11', stock: 15 },
        ],
      },
      {
        name: 'Classic Leather Smartwatch',
        description: 'Merging vintage luxury horology with cutting-edge health-tracking sensors. Moniters heart-rate, SPO2, sleep quality, and active stress with a beautiful AMOLED display and 10 days of battery life.',
        price: 299.0,
        compareAtPrice: 349.0,
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
        ],
        category: accessories._id,
        brand: 'FitBand',
        stock: 25,
        isFeatured: true,
        variants: [
          { size: 'Standard', color: 'Tan Leather', sku: 'FB-CSW-TAN', stock: 15 },
          { size: 'Standard', color: 'Midnight Black', sku: 'FB-CSW-BLK', stock: 10 },
        ],
      },
      {
        name: 'Active Noise Cancelling Headphones',
        description: 'Escape the noise and immerse yourself in studio-grade audio. Advanced hybrid Active Noise Cancelling (ANC) cancels out engine roar, traffic, and voices, providing pure acoustic response.',
        price: 249.0,
        compareAtPrice: 299.0,
        images: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
        ],
        category: electronics._id,
        brand: 'Bose',
        stock: 40,
        isFeatured: false,
        variants: [],
      },
      {
        name: 'Waterproof Action Camera 4K',
        description: 'Capture your extreme adventures in crystal clear 4K resolution. Waterproof up to 10 meters without a case, complete with HyperSmooth digital gimbal stabilization.',
        price: 399.0,
        compareAtPrice: 449.0,
        images: [
          'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800',
        ],
        category: electronics._id,
        brand: 'GoPro',
        stock: 8, // Set low stock to verify Admin Low Stock Warning
        isFeatured: false,
        variants: [],
      },
    ];

    const seededProducts = await Product.create(productsData);
    console.log('Products created successfully.');

    // 5. Create Reviews
    console.log('Creating reviews...');
    // Add review for MacBook Pro
    const rev1 = await Review.create({
      product: seededProducts[0]._id,
      user: standardUser._id,
      name: standardUser.name,
      rating: 5,
      comment: 'An absolute beast! Compilation speeds are instantaneous and the battery life is out of this world. Highly recommend!',
    });

    const rev2 = await Review.create({
      product: seededProducts[0]._id,
      user: adminUser._id,
      name: adminUser.name,
      rating: 4,
      comment: 'Superb performance, though it is quite heavy to carry around and very expensive. Still, best developer laptop available.',
    });

    // Update MacBook rating stats
    seededProducts[0].numOfReviews = 2;
    seededProducts[0].ratings = 4.5;
    await seededProducts[0].save();

    // Add review for Nike Shoes
    const rev3 = await Review.create({
      product: seededProducts[2]._id,
      user: standardUser._id,
      name: standardUser.name,
      rating: 5,
      comment: 'The cushion feels like walking on air. Fixed my shin splints instantly. Will purchase another pair!',
    });

    seededProducts[2].numOfReviews = 1;
    seededProducts[2].ratings = 5;
    await seededProducts[2].save();

    console.log('Reviews created successfully.');

    // 6. Create Coupons
    console.log('Creating coupons...');
    await Coupon.create({
      code: 'WELCOME10',
      discountType: 'Percentage',
      discountValue: 10,
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      isActive: true,
    });

    await Coupon.create({
      code: 'SUPER50',
      discountType: 'Fixed',
      discountValue: 50,
      expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      isActive: true,
    });

    console.log('Coupons created successfully.');
    console.log('Data Seeding Finished.');
    process.exit();
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedData();
