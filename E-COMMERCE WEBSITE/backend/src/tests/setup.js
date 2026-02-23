const { setupTestDatabase, cleanupTestDatabase, disconnectTestDatabase } = require('./testUtils');

// Global test setup
beforeAll(async () => {
  // Setup test database
  await setupTestDatabase();
});

// Global test cleanup
afterAll(async () => {
  // Clean up test database
  await cleanupTestDatabase();
  // Disconnect from test database
  await disconnectTestDatabase();
});

// Individual test cleanup
afterEach(async () => {
  // Clean up data between tests
  await cleanupTestDatabase();
});

// Test timeout configuration
jest.setTimeout(30000); // 30 seconds timeout

// Suppress console logs during tests
if (process.env.NODE_ENV === 'test') {
  console.log = jest.fn();
  console.error = jest.fn();
  console.warn = jest.fn();
}
