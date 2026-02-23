# VK Food Hub - Backend Installation Guide

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd frontend/backend
npm install
```

### 2. Environment Setup
- Copy `.env.example` to `.env` (if not exists)
- Update MongoDB URI and JWT secret
- Add your Stripe keys for payment processing

### 3. Start Development Server
```bash
npm run dev
```

### 4. Start Production Server
```bash
npm start
```

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Restaurants
- `GET /api/restaurants` - Get all restaurants
- `GET /api/restaurants/:id` - Get restaurant by ID

### Food Items
- `GET /api/food-items` - Get all food items
- `GET /api/food-items/:restaurantId` - Get items by restaurant

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders/:userId` - Get user orders
- `PUT /api/orders/:id` - Update order status

### Payment
- `POST /api/payment/create-intent` - Create payment intent
- `POST /api/payment/confirm` - Confirm payment

### Admin
- `GET /api/admin/analytics` - Get analytics data
- `GET /api/admin/orders` - Get all orders

## 🔧 Features

- ✅ JWT Authentication
- ✅ MongoDB Database
- ✅ Real-time Socket.io Notifications
- ✅ Stripe Payment Integration
- ✅ Order Management
- ✅ Admin Analytics
- ✅ Email Notifications
- ✅ File Upload Support

## 🌐 Access URLs

- **Backend API**: http://localhost:3001/api
- **Health Check**: http://localhost:3001/api/health
- **Socket.io**: ws://localhost:3001

## 📝 Environment Variables

```env
PORT=3001
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/food-delivery
JWT_SECRET=your-super-secret-jwt-key
STRIPE_SECRET_KEY=sk_test_your_stripe_key
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```
