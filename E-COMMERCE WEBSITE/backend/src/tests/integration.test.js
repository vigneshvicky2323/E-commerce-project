const request = require('supertest');
const app = require('../../server');

// Health check tests
describe('Health Check', () => {
  test('should return health status successfully', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toContain('API is running');
    expect(response.body.timestamp).toBeDefined();
  });

  test('should return server information', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();
    expect(response.body.data.version).toBeDefined();
    expect(response.body.data.environment).toBeDefined();
  });
});

// API endpoint availability tests
describe('API Endpoints Availability', () => {
  test('should have authentication endpoints available', async () => {
    const endpoints = [
      '/api/auth/register',
      '/api/auth/login',
      '/api/auth/profile'
    ];

    for (const endpoint of endpoints) {
      const response = await request(app)
        .post(endpoint)
        .send({})
        .expect(400); // Should return validation error, not 404

      expect(response.body.success).toBe(false);
    }
  });

  test('should have restaurant endpoints available', async () => {
    const endpoints = [
      '/api/restaurants',
      '/api/restaurants/search'
    ];

    for (const endpoint of endpoints) {
      const response = await request(app)
        .get(endpoint)
        .expect(200);

      expect(response.body.success).toBe(true);
    }
  });

  test('should have order endpoints available', async () => {
    const endpoints = [
      '/api/orders'
    ];

    for (const endpoint of endpoints) {
      const response = await request(app)
        .get(endpoint)
        .expect(401); // Should require authentication

      expect(response.body.success).toBe(false);
    }
  });
});

// Error handling tests
describe('Error Handling', () => {
  test('should handle 404 for non-existent endpoints', async () => {
    const response = await request(app)
      .get('/api/non-existent-endpoint')
      .expect(404);

    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain('not found');
  });

  test('should handle invalid JSON in request body', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('invalid json')
      .expect(400);

    expect(response.body.success).toBe(false);
  });

  test('should handle missing content-type header', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({})
      .expect(400);

    expect(response.body.success).toBe(false);
  });
});

// CORS tests
describe('CORS Configuration', () => {
  test('should include CORS headers', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);

    expect(response.headers['access-control-allow-origin']).toBeDefined();
    expect(response.headers['access-control-allow-methods']).toBeDefined();
    expect(response.headers['access-control-allow-headers']).toBeDefined();
  });

  test('should handle preflight OPTIONS request', async () => {
    const response = await request(app)
      .options('/api/restaurants')
      .expect(200);

    expect(response.headers['access-control-allow-origin']).toBeDefined();
    expect(response.headers['access-control-allow-methods']).toBeDefined();
  });
});

// Rate limiting tests
describe('Rate Limiting', () => {
  test('should allow normal request rate', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);

    expect(response.headers['x-ratelimit-limit']).toBeDefined();
    expect(response.headers['x-ratelimit-remaining']).toBeDefined();
  });

  test('should handle rate limit exceeded', async () => {
    // Make many requests quickly to test rate limiting
    const requests = Array(101).fill().map(() =>
      request(app).get('/api/health')
    );

    const responses = await Promise.all(requests);
    const lastResponse = responses[responses.length - 1];

    // The last request should be rate limited
    expect(lastResponse.status).toBe(429);
    expect(lastResponse.body.success).toBe(false);
  });
});

// Security headers tests
describe('Security Headers', () => {
  test('should include security headers', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);

    // Check for common security headers
    expect(response.headers['x-content-type-options']).toBeDefined();
    expect(response.headers['x-frame-options']).toBeDefined();
    expect(response.headers['x-xss-protection']).toBeDefined();
  });
});

// Database connection tests
describe('Database Connection', () => {
  test('should be connected to database', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.database).toBeDefined();
    expect(response.body.data.database.status).toBe('connected');
  });
});

// Environment configuration tests
describe('Environment Configuration', () => {
  test('should have proper environment variables set', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data.environment).toBeDefined();
    expect(['development', 'test', 'production']).toContain(response.body.data.environment);
  });

  test('should not expose sensitive information', async () => {
    const response = await request(app)
      .get('/api/health')
      .expect(200);

    // Ensure no sensitive data is exposed
    expect(response.body.data).not.toHaveProperty('password');
    expect(response.body.data).not.toHaveProperty('jwt_secret');
    expect(response.body.data).not.toHaveProperty('database_url');
  });
});
