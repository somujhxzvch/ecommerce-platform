const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

// File Filter
const fileFilter = (req, file, cb) => {
  const allowedFileTypes = /jpeg|jpg|png|webp|gif/;
  const extname = allowedFileTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedFileTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Only images (jpg, jpeg, png, webp, gif) are allowed!'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter,
});

// Helper function to handle Cloudinary upload and cleanup local file
const uploadToCloudinary = async (filePath) => {
  if (!isCloudinaryConfigured) {
    // Return relative URL for local fallback
    const fileName = path.basename(filePath);
    return `/uploads/${fileName}`;
  }

  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: 'ecommerce',
    });
    // Delete file from local uploads folder after successful upload
    fs.unlinkSync(filePath);
    return result.secure_url;
  } catch (error) {
    console.error('Cloudinary Upload Error: ', error);
    // Fall back to serving locally if Cloudinary fails
    const fileName = path.basename(filePath);
    return `/uploads/${fileName}`;
  }
};

module.exports = {
  upload,
  uploadToCloudinary,
};
