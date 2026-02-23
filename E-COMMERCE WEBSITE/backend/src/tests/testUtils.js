const mongoose = require('mongoose');

// Test database setup
const setupTestDatabase = async () => {
  // Use test database
  const testDbUri = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/food-delivery-test';
  
  await mongoose.connect(testDbUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
};

// Clean up test database
const cleanupTestDatabase = async () => {
  const collections = mongoose.connection.collections;
  
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
};

// Disconnect from test database
const disconnectTestDatabase = async () => {
  await mongoose.connection.close();
};

// Test data factory
const createTestUser = (overrides = {}) => {
  return {
    name: 'Test User',
    email: 'test@example.com',
    phone: '+91 98765 43210',
    password: 'testpassword123',
    memberSince: new Date().toISOString(),
    memberLevel: 'Bronze',
    loyaltyPoints: 0,
    totalOrders: 0,
    totalSpent: 0,
    ...overrides
  };
};

const createTestRestaurant = (overrides = {}) => {
  return {
    name: 'Test Restaurant',
    cuisine: 'Indian, Chinese',
    rating: 4.5,
    deliveryTime: '30-35 min',
    deliveryFee: '₹40 Delivery',
    minOrder: 199,
    isVeg: false,
    isPromoted: true,
    discount: '20% OFF',
    priceRange: 'mid-range',
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400',
    ...overrides
  };
};

const createTestOrder = (overrides = {}) => {
  return {
    items: [
      {
        foodItem: '507f1f77bcf86cd799439011',
        quantity: 2,
        price: 280
      }
    ],
    deliveryAddress: {
      street: '123 Test Street',
      city: 'Test City',
      state: 'Test State',
      pincode: '560001',
      phone: '+91 98765 43210'
    },
    totalAmount: 560,
    status: 'pending',
    ...overrides
  };
};

const createTestFoodItem = (overrides = {}) => {
  return {
    name: 'Test Food Item',
    description: 'Test food item description',
    price: 280,
    category: 'Main Course',
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400',
    restaurant: '507f1f77bcf86cd799439011',
    isVeg: false,
    isAvailable: true,
    ingredients: ['Test Ingredient 1', 'Test Ingredient 2'],
    nutritionInfo: {
      calories: 450,
      protein: '25g',
      carbs: '45g',
      fat: '18g'
    },
    ...overrides
  };
};

// Test utilities
const generateAuthToken = (userId) => {
  const jwt = require('jsonwebtoken');
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'test-secret', {
    expiresIn: '7d'
  });
};

const createAuthenticatedRequest = (app, token) => {
  return request(app).set('Authorization', `Bearer ${token}`);
};

const expectSuccessResponse = (response, expectedData = null) => {
  expect(response.body.success).toBe(true);
  expect(response.body.message).toBeDefined();
  if (expectedData) {
    expect(response.body.data).toEqual(expectedData);
  }
};

const expectErrorResponse = (response, expectedStatus = 400) => {
  expect(response.body.success).toBe(false);
  expect(response.body.message).toBeDefined();
  expect(response.status).toBe(expectedStatus);
};

const expectValidationError = (response, field) => {
  expect(response.body.success).toBe(false);
  expect(response.body.message).toBeDefined();
  expect(response.body.errors).toBeDefined();
  expect(response.body.errors.some(error => error.field === field)).toBe(true);
};

// Performance test utilities
const measureResponseTime = async (requestFn) => {
  const startTime = Date.now();
  await requestFn();
  const endTime = Date.now();
  return endTime - startTime;
};

const expectFastResponse = async (requestFn, maxTime = 1000) => {
  const responseTime = await measureResponseTime(requestFn);
  expect(responseTime).toBeLessThan(maxTime);
};

// Database test utilities
const countDocuments = async (Model, query = {}) => {
  return await Model.countDocuments(query);
};

const findDocument = async (Model, query = {}) => {
  return await Model.findOne(query);
};

const createDocument = async (Model, data) => {
  return await Model.create(data);
};

const deleteDocuments = async (Model, query = {}) => {
  return await Model.deleteMany(query);
};

// Export test utilities
module.exports = {
  setupTestDatabase,
  cleanupTestDatabase,
  disconnectTestDatabase,
  createTestUser,
  createTestRestaurant,
  createTestOrder,
  createTestFoodItem,
  generateAuthToken,
  createAuthenticatedRequest,
  expectSuccessResponse,
  expectErrorResponse,
  expectValidationError,
  measureResponseTime,
  expectFastResponse,
  countDocuments,
  findDocument,
  createDocument,
  deleteDocuments
};
