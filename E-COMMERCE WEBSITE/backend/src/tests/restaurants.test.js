const request = require('supertest');
const app = require('../../server');
const Restaurant = require('../../models/Restaurant');

// Test restaurant data
const testRestaurant = {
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
  image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400'
};

// Restaurant tests
describe('Restaurant Management', () => {
  // Test create restaurant
  describe('POST /api/restaurants', () => {
    test('should create a new restaurant successfully', async () => {
      const response = await request(app)
        .post('/api/restaurants')
        .send(testRestaurant)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(testRestaurant.name);
      expect(response.body.data.cuisine).toBe(testRestaurant.cuisine);
      expect(response.body.data.rating).toBe(testRestaurant.rating);
    });

    test('should not create restaurant with missing required fields', async () => {
      const incompleteRestaurant = { ...testRestaurant, name: '' };
      const response = await request(app)
        .post('/api/restaurants')
        .send(incompleteRestaurant)
        .expect(400);

      expect(response.body.success).toBe(false);
    });

    test('should not create restaurant with invalid rating', async () => {
      const invalidRestaurant = { ...testRestaurant, rating: 6 };
      const response = await request(app)
        .post('/api/restaurants')
        .send(invalidRestaurant)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  // Test get all restaurants
  describe('GET /api/restaurants', () => {
    test('should get all restaurants successfully', async () => {
      const response = await request(app)
        .get('/api/restaurants')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.count).toBeDefined();
    });

    test('should return empty array when no restaurants exist', async () => {
      await Restaurant.deleteMany({});
      
      const response = await request(app)
        .get('/api/restaurants')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual([]);
      expect(response.body.count).toBe(0);
    });
  });

  // Test get restaurant by ID
  describe('GET /api/restaurants/:id', () => {
    let restaurantId;

    beforeAll(async () => {
      const restaurant = new Restaurant(testRestaurant);
      const savedRestaurant = await restaurant.save();
      restaurantId = savedRestaurant._id;
    });

    test('should get restaurant by ID successfully', async () => {
      const response = await request(app)
        .get(`/api/restaurants/${restaurantId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(String(restaurantId));
      expect(response.body.data.name).toBe(testRestaurant.name);
    });

    test('should return 404 for non-existent restaurant', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .get(`/api/restaurants/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain('not found');
    });

    test('should return 400 for invalid restaurant ID', async () => {
      const response = await request(app)
        .get('/api/restaurants/invalid-id')
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });

  // Test update restaurant
  describe('PUT /api/restaurants/:id', () => {
    let restaurantId;

    beforeAll(async () => {
      const restaurant = new Restaurant(testRestaurant);
      const savedRestaurant = await restaurant.save();
      restaurantId = savedRestaurant._id;
    });

    test('should update restaurant successfully', async () => {
      const updateData = {
        name: 'Updated Restaurant Name',
        rating: 4.8
      };

      const response = await request(app)
        .put(`/api/restaurants/${restaurantId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.name).toBe(updateData.name);
      expect(response.body.data.rating).toBe(updateData.rating);
    });

    test('should return 404 when updating non-existent restaurant', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .put(`/api/restaurants/${fakeId}`)
        .send({ name: 'Updated Name' })
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  // Test delete restaurant
  describe('DELETE /api/restaurants/:id', () => {
    let restaurantId;

    beforeAll(async () => {
      const restaurant = new Restaurant(testRestaurant);
      const savedRestaurant = await restaurant.save();
      restaurantId = savedRestaurant._id;
    });

    test('should delete restaurant successfully', async () => {
      const response = await request(app)
        .delete(`/api/restaurants/${restaurantId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data._id).toBe(String(restaurantId));
    });

    test('should return 404 when deleting non-existent restaurant', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .delete(`/api/restaurants/${fakeId}`)
        .expect(404);

      expect(response.body.success).toBe(false);
    });
  });

  // Test search restaurants
  describe('GET /api/restaurants/search', () => {
    beforeAll(async () => {
      // Create test restaurants for search
      await Restaurant.create([
        { ...testRestaurant, name: 'Pizza Palace', cuisine: 'Italian' },
        { ...testRestaurant, name: 'Biryani House', cuisine: 'Indian' },
        { ...testRestaurant, name: 'Chinese Wok', cuisine: 'Chinese' }
      ]);
    });

    test('should search restaurants by name', async () => {
      const response = await request(app)
        .get('/api/restaurants/search?query=Pizza')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
      expect(response.body.data[0].name).toContain('Pizza');
    });

    test('should search restaurants by cuisine', async () => {
      const response = await request(app)
        .get('/api/restaurants/search?cuisine=Indian')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    test('should filter restaurants by vegetarian', async () => {
      const response = await request(app)
        .get('/api/restaurants/search?isVeg=true')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.every(restaurant => restaurant.isVeg === true)).toBe(true);
    });

    test('should filter restaurants by minimum rating', async () => {
      const response = await request(app)
        .get('/api/restaurants/search?rating=4.0')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.every(restaurant => restaurant.rating >= 4.0)).toBe(true);
    });
  });
});

// Cleanup test data
afterAll(async () => {
  await Restaurant.deleteMany({});
});
