const request = require('supertest');
const app = require('../../server');
const Order = require('../../models/Order');
const User = require('../../models/User');
const Restaurant = require('../../models/Restaurant');

// Test data
let testUser, testRestaurant, authToken;

const testOrderData = {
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
  totalAmount: 560
};

// Setup test data
beforeAll(async () => {
  // Create test user
  testUser = new User({
    name: 'Test User',
    email: 'test@example.com',
    password: 'hashedpassword',
    phone: '+91 98765 43210'
  });
  await testUser.save();

  // Create test restaurant
  testRestaurant = new Restaurant({
    name: 'Test Restaurant',
    cuisine: 'Indian',
    rating: 4.5,
    deliveryTime: '30-35 min',
    deliveryFee: '₹40 Delivery',
    minOrder: 199,
    isVeg: false,
    isPromoted: true,
    discount: '20% OFF',
    priceRange: 'mid-range',
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400'
  });
  await testRestaurant.save();

  // Get auth token
  const loginResponse = await request(app)
    .post('/api/auth/login')
    .send({
      email: testUser.email,
      password: 'testpassword123'
    });
  authToken = loginResponse.body.data.token;
});

// Order tests
describe('Order Management', () => {
  // Test create order
  describe('POST /api/orders', () => {
    test('should create a new order successfully', async () => {
      const orderData = {
        ...testOrderData,
        restaurant: testRestaurant._id
      };

      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(orderData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('pending');
      expect(response.body.data.totalAmount).toBe(orderData.totalAmount);
    });

    test('should not create order without authentication', async () => {
      const response = await request(app)
        .post('/api/orders')
        .send(testOrderData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    test('should not create order with missing required fields', async () => {
      const incompleteOrder = { ...testOrderData, restaurant: '' };
      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(incompleteOrder)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('should not create order with invalid total amount', async () => {
      const invalidOrder = { ...testOrderData, totalAmount: -100 };
      const response = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidOrder)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  // Test get user orders
  describe('GET /api/orders/user', () => {
    test('should get user orders successfully', async () => {
      const response = await request(app)
        .get('/api/orders/user')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.count).toBeDefined();
    });

    test('should not get orders without authentication', async () => {
      const response = await request(app)
        .get('/api/orders/user')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  // Test get order by ID
  describe('GET /api/orders/:id', () => {
    let orderId;

    beforeAll(async () => {
      const order = new Order({
        ...testOrderData,
        restaurant: testRestaurant._id,
        user: testUser._id,
        status: 'pending'
      });
      const savedOrder = await order.save();
      orderId = savedOrder._id;
    });

    test('should get order by ID successfully', async () => {
      const response = await request(app)
        .get(`/api/orders/${orderId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(String(orderId));
      expect(response.body.data.status).toBe('pending');
    });

    test('should return 404 for non-existent order', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .get(`/api/orders/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });

    test('should not get order without authentication', async () => {
      const response = await request(app)
        .get(`/api/orders/${orderId}`)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  // Test update order status
  describe('PUT /api/orders/:id/status', () => {
    let orderId;

    beforeAll(async () => {
      const order = new Order({
        ...testOrderData,
        restaurant: testRestaurant._id,
        user: testUser._id,
        status: 'pending'
      });
      const savedOrder = await order.save();
      orderId = savedOrder._id;
    });

    test('should update order status successfully', async () => {
      const response = await request(app)
        .put(`/api/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'confirmed' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toBe('confirmed');
    });

    test('should return 404 when updating non-existent order', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .put(`/api/orders/${fakeId}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'confirmed' })
        .expect(404);

      expect(response.body.success).toBe(false);
    });

    test('should not update order status without authentication', async () => {
      const response = await request(app)
        .put(`/api/orders/${orderId}/status`)
        .send({ status: 'confirmed' })
        .expect(401);

      expect(response.body.success).toBe(false);
    });

    test('should not update order status with invalid status', async () => {
      const response = await request(app)
        .put(`/api/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: 'invalid_status' })
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  // Test get all orders (admin)
  describe('GET /api/orders', () => {
    test('should get all orders successfully', async () => {
      const response = await request(app)
        .get('/api/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.count).toBeDefined();
    });

    test('should not get all orders without authentication', async () => {
      const response = await request(app)
        .get('/api/orders')
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });
});

// Cleanup test data
afterAll(async () => {
  await Order.deleteMany({});
  await User.deleteMany({});
  await Restaurant.deleteMany({});
});
