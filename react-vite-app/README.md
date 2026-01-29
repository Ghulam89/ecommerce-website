# E-Commerce Store - Complete Project

A full-stack e-commerce application built with React + Vite (Frontend) and Node.js + Express + MongoDB (Backend).

## Features

### User Features
- ✅ User Registration & Login with JWT Authentication
- ✅ Product Browsing with Categories & Sub-categories
- ✅ Shopping Cart Functionality
- ✅ Wallet System with Unique Card Numbers
- ✅ Wallet Top-up via Easypaisa, JazzCash, Bank Transfer, Bitcoin
- ✅ Order Placement using Wallet Balance
- ✅ Order History
- ✅ Transaction History

### Admin Features
- ✅ Admin Dashboard with Statistics
- ✅ Product Management (CRUD)
- ✅ Category & Sub-category Management (CRUD)
- ✅ Order Management & Status Updates
- ✅ Wallet Payment Approval System
- ✅ User Management
- ✅ File Upload for Products, Banners, etc.

## Project Structure

```
react-vite-app/
├── backend/              # Node.js + Express Backend
│   ├── models/          # MongoDB Models
│   ├── routes/          # API Routes
│   ├── middleware/      # Auth Middleware
│   ├── uploads/         # Uploaded Files
│   └── server.js        # Express Server
├── src/                 # React Frontend
│   ├── components/      # React Components
│   ├── pages/           # Page Components
│   ├── store/           # Redux Store
│   ├── utils/           # API Utilities
│   └── App.jsx          # Main App Component
└── package.json
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   - Create a `.env` file in the `backend` directory
   - Copy from `.env.example` and update:
     ```
     PORT=5000
     MONGODB_URI=mongodb://localhost:27017/ecommerce-store
     JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
     NODE_ENV=development
     ```

4. **Start MongoDB**
   - Make sure MongoDB is running locally, or
   - Use MongoDB Atlas and update `MONGODB_URI`

5. **Run the backend server**
   ```bash
   # Development mode (with auto-reload)
   npm run dev
   
   # Production mode
   npm start
   ```

6. **Create First Admin User**
   - Register a user via API or frontend
   - Update user role in MongoDB:
     ```javascript
     db.users.updateOne(
       {email: "admin@example.com"}, 
       {$set: {role: "admin"}}
     )
     ```

### Frontend Setup

1. **Navigate to project root**
   ```bash
   cd react-vite-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   - Create a `.env` file in the root directory
   - Add:
     ```
     VITE_API_URL=http://localhost:5000/api
     ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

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

## Wallet System

- Each user gets a unique 16-digit card number and 3-digit CVC
- Users can top-up wallet via:
  - Easypaisa
  - JazzCash
  - Bank Transfer
  - Bitcoin
- All top-ups require payment proof upload
- Admin manually approves/rejects each top-up request
- Users can pay for orders using wallet balance

## Technology Stack

### Frontend
- React 19
- Vite
- Redux Toolkit
- React Router
- Tailwind CSS
- React Icons

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT Authentication
- bcryptjs (Password Encryption)
- Multer (File Uploads)

## Development

### Running Both Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

## Production Build

### Frontend
```bash
npm run build
```

### Backend
```bash
cd backend
npm start
```

## Notes

- Make sure MongoDB is running before starting the backend
- Update JWT_SECRET in production
- Configure CORS if frontend and backend are on different domains
- File uploads are stored in `backend/uploads/`
- Admin routes require `role: 'admin'` in user document

## Support

For issues or questions, please check the backend README in `backend/README.md`
