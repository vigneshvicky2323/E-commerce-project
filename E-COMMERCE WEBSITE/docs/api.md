# VK Food Hub - API Documentation

## 📡 API Endpoints

### Base URL
```
Development: http://localhost:3001/api
Production: https://your-domain.com/api
```

### Authentication Headers
```javascript
{
  "Authorization": "Bearer <jwt_token>",
  "Content-Type": "application/json"
}
```

## 🔐 Authentication

### Register User
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+91 98765 43210",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+91 98765 43210",
      "memberLevel": "Bronze",
      "loyaltyPoints": 0
    },
    "token": "jwt_token_here"
  },
  "message": "User registered successfully"
}
```

### Login User
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "memberLevel": "Gold",
      "loyaltyPoints": 850
    },
    "token": "jwt_token_here"
  },
  "message": "Login successful"
}
```

### Get User Profile
```http
GET /api/auth/profile
```

**Headers:**
```javascript
{
  "Authorization": "Bearer <jwt_token>"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+91 98765 43210",
    "memberLevel": "Gold",
    "loyaltyPoints": 850,
    "totalOrders": 15,
    "totalSpent": 4500
  }
}
```

## 🍽 Restaurants

### Get All Restaurants
```http
GET /api/restaurants
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "restaurant_id",
      "name": "VK Biryani House",
      "cuisine": "Biryani, North Indian, Mughlai",
      "rating": 4.3,
      "deliveryTime": "25-30 min",
      "deliveryFee": "Free Delivery",
      "minOrder": 199,
      "isVeg": false,
      "isPromoted": true,
      "discount": "20% OFF",
      "priceRange": "mid-range",
      "image": "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400"
    }
  ],
  "count": 25
}
```

### Get Restaurant by ID
```http
GET /api/restaurants/:id
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "restaurant_id",
    "name": "VK Biryani House",
    "cuisine": "Biryani, North Indian, Mughlai",
    "rating": 4.3,
    "deliveryTime": "25-30 min",
    "deliveryFee": "Free Delivery",
    "minOrder": 199,
      "isVeg": false,
      "isPromoted": true,
      "discount": "20% OFF",
      "priceRange": "mid-range",
      "image": "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400"
  }
}
```

### Search Restaurants
```http
GET /api/restaurants/search?query=biryani&cuisine=Indian&isVeg=false&rating=4.0
```

**Query Parameters:**
- `query` - Search term (optional)
- `cuisine` - Filter by cuisine (optional)
- `isVeg` - Filter vegetarian (true/false) (optional)
- `rating` - Minimum rating (optional)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "restaurant_id",
      "name": "VK Biryani House",
      "cuisine": "Biryani, North Indian, Mughlai",
      "rating": 4.3,
      "deliveryTime": "25-30 min",
      "deliveryFee": "Free Delivery",
      "minOrder": 199,
      "isVeg": false,
      "isPromoted": true,
      "discount": "20% OFF",
      "priceRange": "mid-range",
      "image": "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400"
    }
  ],
  "count": 5
}
```

## 🍔 Food Items

### Get All Food Items
```http
GET /api/fooditems
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "food_item_id",
      "name": "Chicken Biryani",
      "description": "Authentic Hyderabadi style chicken biryani",
      "price": 280,
      "category": "Biryani",
      "image": "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400",
      "restaurant": "restaurant_id",
      "isVeg": false,
      "ingredients": ["Chicken", "Basmati Rice", "Onions", "Tomatoes"],
      "nutritionInfo": {
        "calories": 450,
        "protein": "25g",
        "carbs": "45g",
        "fat": "18g"
      }
    }
  ],
  "count": 150
}
```

### Get Food Items by Restaurant
```http
GET /api/fooditems/restaurant/:restaurantId
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "food_item_id",
      "name": "Chicken Biryani",
      "description": "Authentic Hyderabadi style chicken biryani",
      "price": 280,
      "category": "Biryani",
      "image": "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400",
      "restaurant": "restaurant_id",
      "isVeg": false,
      "ingredients": ["Chicken", "Basmati Rice", "Onions", "Tomatoes"],
      "nutritionInfo": {
        "calories": 450,
        "protein": "25g",
        "carbs": "45g",
        "fat": "18g"
      }
    }
  ],
  "count": 25
}
```

### Search Food Items
```http
GET /api/fooditems/search?query=biryani&category=Biryani&isVeg=false
```

**Query Parameters:**
- `query` - Search term (optional)
- `category` - Filter by category (optional)
- `isVeg` - Filter vegetarian (true/false) (optional)

## 📦 Orders

### Create Order
```http
POST /api/orders
```

**Headers:**
```javascript
{
  "Authorization": "Bearer <jwt_token>"
}
```

**Request Body:**
```json
{
  "restaurant": "restaurant_id",
  "items": [
    {
      "foodItem": "food_item_id",
      "quantity": 2,
      "price": 280
    }
  ],
  "deliveryAddress": {
    "street": "123 Food Street",
    "city": "Bangalore",
    "state": "Karnataka",
    "pincode": "560001",
    "phone": "+91 98765 43210"
  },
  "totalAmount": 560
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "order_id",
    "restaurant": "restaurant_id",
    "items": [...],
    "deliveryAddress": {...},
    "totalAmount": 560,
    "status": "pending",
    "user": "user_id",
    "createdAt": "2024-01-30T10:30:00.000Z"
  },
  "message": "Order created successfully"
}
```

### Get User Orders
```http
GET /api/orders/user
```

**Headers:**
```javascript
{
  "Authorization": "Bearer <jwt_token>"
}
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "order_id",
      "restaurant": "restaurant_id",
      "items": [...],
      "totalAmount": 560,
      "status": "delivered",
      "createdAt": "2024-01-30T10:30:00.000Z"
    }
  ],
  "count": 15
}
```

### Get Order by ID
```http
GET /api/orders/:id
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "order_id",
    "restaurant": "restaurant_id",
    "items": [...],
    "deliveryAddress": {...},
    "totalAmount": 560,
    "status": "delivered",
    "createdAt": "2024-01-30T10:30:00.000Z"
  }
}
```

### Update Order Status
```http
PUT /api/orders/:id/status
```

**Request Body:**
```json
{
  "status": "preparing"
}
```

**Status Values:**
- `pending` - Order received
- `confirmed` - Order confirmed
- `preparing` - Restaurant preparing food
- `ready` - Food ready for pickup
- `out_for_delivery` - Order with delivery person
- `delivered` - Order delivered

## 💳 Payment

### Process Payment
```http
POST /api/payment/process
```

**Request Body:**
```json
{
  "orderId": "order_id",
  "paymentMethodId": "pm_stripe_token",
  "amount": 56000, // in cents
  "currency": "inr"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "paymentIntent": {
      "id": "pi_stripe_payment_id",
      "status": "succeeded",
      "amount": 56000,
      "currency": "inr"
    },
    "order": {
      "id": "order_id",
      "status": "paid"
    }
  },
  "message": "Payment processed successfully"
}
```

## 📊 Analytics

### Get Revenue Analytics
```http
GET /api/analytics/revenue?startDate=2024-01-01&endDate=2024-01-31
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalRevenue": 150000,
    "totalOrders": 500,
    "averageOrderValue": 300,
    "topSellingItems": [...],
    "revenueByDay": [...],
    "revenueByWeek": [...]
  }
}
```

## 🔔 Real-time Events

### Socket.io Events

#### Client Events:
```javascript
// Connect to server
const socket = io('http://localhost:3001');

// Listen for order updates
socket.on('orderUpdate', (data) => {
  console.log('Order updated:', data);
  // data: { orderId, status, timestamp }
});

// Listen for new notifications
socket.on('notification', (data) => {
  console.log('New notification:', data);
  // data: { type, message, timestamp }
});
```

#### Server Events:
```javascript
// Send order update to specific user
io.to(userId).emit('orderUpdate', {
  orderId: 'order_id',
  status: 'preparing',
  timestamp: new Date()
});

// Send global notification
io.emit('notification', {
  type: 'promotion',
  message: '20% OFF on all orders today!',
  timestamp: new Date()
});
```

## 🚨 Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

### Common Error Codes:
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (invalid/missing token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found (resource doesn't exist)
- `500` - Internal Server Error

## 🔄 Rate Limiting

API endpoints are rate-limited to prevent abuse:
- **100 requests per 15 minutes** per IP
- **1000 requests per hour** per IP

Rate limit headers are included in responses:
```javascript
{
  "X-RateLimit-Limit": "100",
  "X-RateLimit-Remaining": "95",
  "X-RateLimit-Reset": "1640995200"
}
```

## 📱 SDK Examples

### JavaScript/Node.js
```javascript
const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001/api';

// Get restaurants
const getRestaurants = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/restaurants`);
    return response.data;
  } catch (error) {
    console.error('Error fetching restaurants:', error);
    throw error;
  }
};

// Create order
const createOrder = async (orderData, token) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/orders`, orderData, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};
```

### React Example
```javascript
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vkFoodHubToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// API calls
export const restaurantAPI = {
  getRestaurants: () => api.get('/restaurants'),
  getRestaurant: (id) => api.get(`/restaurants/${id}`),
  searchRestaurants: (params) => api.get('/restaurants/search', { params })
};

export const orderAPI = {
  createOrder: (orderData) => api.post('/orders', orderData),
  getUserOrders: () => api.get('/orders/user'),
  updateOrderStatus: (id, status) => api.put(`/orders/${id}/status`, { status })
};
```

---

**For more detailed information, visit our complete documentation: https://docs.vkfoodhub.com**
