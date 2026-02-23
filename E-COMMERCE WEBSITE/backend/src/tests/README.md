# VK Food Hub - Backend Test Suite

## 🧪 Test Coverage

This test suite provides comprehensive testing for the VK Food Hub backend API.

## 📋 Test Structure

```
tests/
├── setup.js              # Global test setup and teardown
├── testUtils.js          # Test utilities and helpers
├── auth.test.js          # Authentication tests
├── restaurants.test.js    # Restaurant management tests
├── orders.test.js        # Order management tests
└── integration.test.js   # Integration and system tests
```

## 🚀 Running Tests

### Install Dependencies
```bash
cd backend
npm install --save-dev jest supertest
```

### Run All Tests
```bash
npm test
```

### Run Specific Test File
```bash
npm test auth.test.js
npm test restaurants.test.js
npm test orders.test.js
npm test integration.test.js
```

### Run Tests with Coverage
```bash
npm run test:coverage
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

## 📊 Test Categories

### 1. Authentication Tests (`auth.test.js`)
- User registration
- User login
- Profile management
- Token validation
- Error handling

### 2. Restaurant Tests (`restaurants.test.js`)
- Create restaurant
- Get all restaurants
- Get restaurant by ID
- Update restaurant
- Delete restaurant
- Search restaurants
- Validation and error handling

### 3. Order Tests (`orders.test.js`)
- Create order
- Get user orders
- Get order by ID
- Update order status
- Order validation
- Permission checks

### 4. Integration Tests (`integration.test.js`)
- Health check endpoints
- API endpoint availability
- Error handling
- CORS configuration
- Rate limiting
- Security headers
- Database connection
- Environment configuration

## 🛠️ Test Utilities

### Database Setup
- `setupTestDatabase()` - Connect to test database
- `cleanupTestDatabase()` - Clean test data
- `disconnectTestDatabase()` - Disconnect from database

### Data Factories
- `createTestUser()` - Generate test user data
- `createTestRestaurant()` - Generate test restaurant data
- `createTestOrder()` - Generate test order data
- `createTestFoodItem()` - Generate test food item data

### Request Helpers
- `generateAuthToken()` - Create JWT token for testing
- `createAuthenticatedRequest()` - Create authenticated request
- `expectSuccessResponse()` - Assert successful response
- `expectErrorResponse()` - Assert error response

### Performance Utilities
- `measureResponseTime()` - Measure API response time
- `expectFastResponse()` - Assert response time limits

## 🔧 Configuration

### Environment Variables
```env
NODE_ENV=test
MONGODB_TEST_URI=mongodb://localhost:27017/food-delivery-test
JWT_SECRET=test-jwt-secret
```

### Jest Configuration
```json
{
  "testEnvironment": "node",
  "testMatch": [
    "**/tests/**/*.test.js"
  ],
  "setupFilesAfterEnv": [
    "<rootDir>/tests/setup.js"
  ],
  "collectCoverageFrom": [
    "src/**/*.js",
    "!src/tests/**"
  ],
  "coverageDirectory": "coverage",
  "coverageReporters": [
    "text",
    "lcov",
    "html"
  ]
}
```

## 📈 Test Coverage

### Target Coverage Areas
- **Controllers**: All API endpoints
- **Models**: Database operations
- **Middleware**: Authentication and validation
- **Services**: Business logic
- **Routes**: Route definitions

### Coverage Goals
- **Statements**: 90%+
- **Branches**: 85%+
- **Functions**: 90%+
- **Lines**: 90%+

## 🐛 Debugging Tests

### Debug Mode
```bash
DEBUG=* npm test
```

### Individual Test Debugging
```bash
node --inspect-brk node_modules/.bin/jest --runInBand auth.test.js
```

### Console Output
Tests suppress console output by default. To enable:
```javascript
// Remove from setup.js
console.log = jest.fn();
```

## 📝 Writing New Tests

### Test Structure
```javascript
describe('Feature Name', () => {
  describe('Specific Functionality', () => {
    test('should do something correctly', async () => {
      // Arrange
      const testData = createTestData();
      
      // Act
      const response = await request(app)
        .post('/api/endpoint')
        .send(testData)
        .expect(200);
      
      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
    });
  });
});
```

### Best Practices
1. **Arrange, Act, Assert** pattern
2. **Descriptive test names**
3. **Test both success and failure cases**
4. **Use test utilities for common operations**
5. **Clean up test data after each test**
6. **Mock external dependencies**
7. **Test edge cases and error conditions**

## 🚨 CI/CD Integration

### GitHub Actions
```yaml
name: Backend Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '16'
      - run: npm install
      - run: npm test
      - run: npm run test:coverage
```

### Test Reports
- **Coverage reports** generated in `coverage/` directory
- **Test results** in JUnit format for CI integration
- **Performance metrics** for API response times

## 🔍 Test Data Management

### Test Database
- Separate test database from production
- Automatic cleanup between tests
- Seed data for consistent testing
- Isolated test environments

### Mock Data
- Realistic test data
- Edge cases covered
- Performance test data
- Security test scenarios

## 📊 Test Metrics

### Performance Benchmarks
- API response time < 1000ms
- Database query time < 500ms
- Memory usage within limits
- Concurrent request handling

### Quality Metrics
- Test coverage > 90%
- All endpoints tested
- Error scenarios covered
- Security tests implemented

---

**For more testing information, visit: https://docs.vkfoodhub.com/testing**
