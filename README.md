# Premium E-Commerce Platform

A production-ready, full-stack E-Commerce platform built from scratch utilizing **Next.js 14**, **Express.js**, **MongoDB (Mongoose)**, and **Stripe Payment Gateway**. Features a premium, glassmorphism UI/UX design matching design principles from Apple, Nike, and Amazon.

---

## Folder Structure

```
/ (root)
├── package.json (Concurrently orchestrator)
├── README.md
├── zip.js (Packaging script)
├── client/
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── src/
│       ├── app/ (Next.js App Router layout, pages, providers)
│       ├── components/ (Common UI, Navbar, Footer, Toast, Skeletons, ProductCard)
│       ├── redux/ (Redux Toolkit store, auth, cart, wishlist, products, orders slices)
│       └── services/ (Axios configurations and backend requests)
└── server/
    ├── package.json
    ├── server.js (Express bootstrapper)
    ├── .env (Config parameters)
    ├── .env.example
    ├── config/ (MongoDB connections, Stripe/Cloudinary initializers)
    ├── models/ (User, Product, Category, Order, Review, Coupon schemas)
    ├── controllers/ (Auth, product, category, order, coupon, payment handlers)
    ├── routes/ (Express REST router definitions)
    ├── middlewares/ (JWT protectors, role guards, file uploads, error handlers)
    └── utils/ (Invoice PDFkit generators, SMTP dispatches, seeders)
```

---

## Technology Stack

### Frontend Client
*   **React.js (Latest) & Next.js 14 (App Router)** - Highly responsive Single Page Application rendering.
*   **Tailwind CSS** - Modern aesthetics, glassmorphism details, and responsive layouts.
*   **Redux Toolkit (RTK)** - Synchronized user profile states, shopping cart calculations, and wishlist indexes.
*   **Axios** - Base client connecting automatically injected JWT tokens to outgoing endpoints.
*   **Framer Motion** - Smooth page transactions, drawer slides, and button hover micro-animations.
*   **Recharts** - Admin sales metrics analytics dashboards.

### Backend Server
*   **Node.js & Express.js** - MVC backend routing pipelines.
*   **MongoDB & Mongoose** - Document collections, unique indices, and relational object referencing.
*   **Stripe SDK** - Encrypted Credit Card payment processing checks.
*   **JSON Web Tokens (JWT) & bcryptjs** - Hashed password authorization and login credential verification.
*   **Multer & Cloudinary** - File attachment uploads with local-storage-serving fallbacks.
*   **PDFKit** - Dynamic invoice PDF compiler.
*   **Nodemailer** - Account verification recovery links, supporting Ethereal SMTP test Accounts.
*   **Helmet & Express Rate Limit** - Security headers and brute-force protection.

---

## REST API Documentation

### Authentication & Users (`/api/auth`)
*   `POST /register` - Register a new client profile (Public).
*   `POST /login` - Auth credentials and receive JWT (Public).
*   `POST /forgot-password` - Generate reset token and email dispatch (Public).
*   `PUT /reset-password/:resettoken` - Submit new password credentials (Public).
*   `GET /profile` - Retrieve logged-in profile data (Protected).
*   `PUT /profile` - Edit name, email, shipping/billing locations (Protected).
*   `PUT /change-password` - Edit account password (Protected).
*   `POST /avatar` - Upload avatar photo using form-data file (Protected).
*   `GET /users` - List all system registrations (Admin-only).
*   `PUT /users/:id/role` - Toggle authorization role user &lt;-&gt; admin (Admin-only).
*   `DELETE /users/:id` - Delete user account registration (Admin-only).

### Products & Reviews (`/api/products`)
*   `GET /` - List products. Supports search `?keyword=...`, category filters, brand filters, rating filters, price ranges, sort ordering, and pagination (Public).
*   `GET /:id` - Retrieve full product specifications and related catalog item recommendations (Public).
*   `GET /:id/reviews` - Fetch product reviews (Public).
*   `POST /:id/reviews` - Create or edit rating reviews. Auto-recalculates ratings (Protected).
*   `DELETE /:id/reviews/:reviewId` - Delete review comments (Protected/Admin).
*   `GET /reviews/all` - List all reviews in database (Admin-only).
*   `POST /` - Add a new product catalog listing. Accepts multiple images (Admin-only).
*   `PUT /:id` - Modify product listing specs (Admin-only).
*   `DELETE /:id` - Delete product listing and reviews (Admin-only).

### Categories (`/api/categories`)
*   `GET /` - List categories and subcategories (Public).
*   `GET /:id` - Fetch category details (Public).
*   `POST /` - Create a new category slug (Admin-only).
*   `PUT /:id` - Update category names/banners (Admin-only).
*   `DELETE /:id` - Delete category (Admin-only).

### Orders (`/api/orders`)
*   `POST /` - Checkout cart. Validates stock, decrements inventory, and records order (Protected).
*   `GET /myorders` - Fetch log list of customer's orders (Protected).
*   `GET /:id` - Retrieve specific invoice details and delivery progress logs (Protected/Admin).
*   `PUT /:id/cancel` - Cancel pending Processing orders, restoring stock items (Protected).
*   `GET /:id/invoice` - Compile and download a dynamically generated PDF invoice (Protected/Admin).
*   `GET /` - List all customer checkouts in system (Admin-only).
*   `GET /admin/dashboard` - Retrieve sales histories, monthly totals, and out-of-stock listings (Admin-only).
*   `PUT /:id/status` - Advance delivery status Processing -&gt; Shipped -&gt; Delivered (Admin-only).

### Promotion Coupons (`/api/coupons`)
*   `POST /validate` - Submit a promotional code to receive discount value calculations (Protected).
*   `GET /` - List all active coupons (Admin-only).
*   `POST /` - Add promo coupons (Admin-only).
*   `DELETE /:id` - Delete promo coupons (Admin-only).

### Payments (`/api/payment`)
*   `GET /stripeapi` - Retrieve Stripe Publishable Key configurations (Protected).
*   `POST /process` - Establish Stripe PaymentIntents clientSecret (Protected).

---

## Installation & Setup

### Prerequisites
*   **Node.js** (v18.0.0 or higher)
*   **npm** (v9.0.0 or higher)
*   **MongoDB** (Local instance running on `mongodb://127.0.0.1:27017` or a MongoDB Atlas URI string)

### 1. Root Installation
Run the following script to install node packages across the root, client, and server workspaces:
```bash
npm run install-all
```

### 2. Configure Environment Variables
Inside `server/`, create a file named `.env` and copy variables from `.env.example`.
```ini
PORT=5000
MONGO_URI=mongodb://127.0.5.1:27017/ecommerce
JWT_SECRET=your_super_secret_jwt_key_should_be_long_and_secure
JWT_EXPIRES_IN=7d
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
SMTP_HOST=smtp.ethereal.email
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
EMAIL_FROM=noreply@modern-ecommerce.com
FRONTEND_URL=http://localhost:3000
```
> [!NOTE]
> The app is built with developer-friendly fallbacks:
> *   **Stripe**: If key is left blank, checkout automatically bypasses payment element errors and runs a sandbox simulator allowing checkout validations.
> *   **Cloudinary**: If variables are missing, product image/avatar uploads fall back to local serving (`/uploads/...`).
> *   **SMTP**: If Ethereal/Mailtrap keys are blank, Nodemailer automatically provisions a temporary test mailbox and prints the email preview links in your terminal.

### 3. Seed Demo Data
Populate the database with default categories, subcategories, products, and user accounts by running:
```bash
npm run seed --prefix server
```
This creates:
*   **Administrator**: `admin@ecommerce.com` (Password: `admin123`)
*   **Customer**: `user@ecommerce.com` (Password: `user123`)

### 4. Running Locally
Boot both the Express API and Next.js development server concurrently:
```bash
npm run dev
```
*   Frontend: `http://localhost:3000`
*   Backend: `http://localhost:5000`

---

## Deployment Ready Guide

### Backend (Render / Railway)
1. Commit the source code files to your Github repository.
2. Link your repository to Render or Railway Web Services.
3. Configure build configurations:
    *   Build Command: `npm install`
    *   Start Command: `npm start` (with working directory set to `/server` or root configuration path).
4. Configure all environment variables in settings panels. Expose the `MONGO_URI` using your MongoDB Atlas Cluster endpoint.

### Frontend (Vercel)
1. Import the project in Vercel.
2. Select `/client` as the root directory of your app.
3. Vercel automatically detects Next.js configurations.
4. Add the Environment Variable:
    *   `NEXT_PUBLIC_API_URL` = (Set to your deployed backend URL, e.g. `https://api.yourdomain.com`)
5. Click **Deploy**.
