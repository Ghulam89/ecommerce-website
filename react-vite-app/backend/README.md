# E-Commerce Backend API

Complete Node.js + Express + MongoDB backend for the E-Commerce Store.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Configure Environment Variables**
   - Copy `.env.example` to `.env`
   - Update the following:
     ```
     PORT=5000
     MONGODB_URI=mongodb://localhost:27017/ecommerce-store
     JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
     NODE_ENV=development
     ```

3. **Start MongoDB**
   - Make sure MongoDB is running on your system
   - Or use MongoDB Atlas (cloud) and update `MONGODB_URI`

4. **Run the Server**
   ```bash
   # Development mode (with nodemon)
   npm run dev
   
   # Production mode
   npm start
   ```

5. **Create First Admin User**
   - Register a user via `/api/auth/register`
   - Manually update the user's role to 'admin' in MongoDB:
     ```javascript
     db.users.updateOne({email: "admin@example.com"}, {$set: {role: "admin"}})
     ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)
- `PUT /api/auth/profile` - Update profile (Protected)

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin)
- `PUT /api/products/:id` - Update product (Admin)
- `DELETE /api/products/:id` - Delete product (Admin)

### Categories
- `GET /api/categories` - Get all categories
- `POST /api/categories` - Create category (Admin)
- `PUT /api/categories/:id` - Update category (Admin)
- `DELETE /api/categories/:id` - Delete category (Admin)
- `POST /api/categories/:id/subcategories` - Add subcategory (Admin)

### Orders
- `POST /api/orders` - Create order (Protected)
- `GET /api/orders/myorders` - Get user orders (Protected)
- `GET /api/orders/:id` - Get single order (Protected)
- `GET /api/orders` - Get all orders (Admin)
- `PUT /api/orders/:id/status` - Update order status (Admin)

### Wallet
- `GET /api/wallet/balance` - Get wallet balance (Protected)
- `GET /api/wallet/transactions` - Get transactions (Protected)
- `POST /api/wallet/topup` - Request top-up (Protected)
- `GET /api/wallet/pending` - Get pending requests (Admin)
- `PUT /api/wallet/approve/:id` - Approve top-up (Admin)
- `PUT /api/wallet/reject/:id` - Reject top-up (Admin)

### Admin
- `GET /api/admin/dashboard` - Dashboard stats (Admin)
- `GET /api/admin/users` - Get all users (Admin)
- `PUT /api/admin/users/:id/wallet` - Update user wallet (Admin)

### Upload
- `POST /api/upload` - Upload file (Admin)

## Authentication

All protected routes require a JWT token in the header:
```
Authorization: Bearer <token>
```

## File Uploads

- Product images: `/uploads/products/`
- Banners: `/uploads/banners/`
- Payment proofs: `/uploads/payment-proofs/`
- General: `/uploads/general/`
