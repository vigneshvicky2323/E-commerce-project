# VK Food Hub - Development Guide

## 🛠️ Development Setup

### Prerequisites
- Node.js 16.0+ 
- MongoDB 5.0+
- npm 8.0+ or yarn 1.22+
- Git 2.30+

### Quick Start
```bash
# Clone the repository
git clone <repository-url>
cd VK-Food-Hub

# Install dependencies
npm run install:all

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Start development servers
npm run dev
```

## 📁 Project Structure Deep Dive

### Frontend Structure
```
frontend/
├── public/                 # Static assets
│   ├── images/            # Food and restaurant images
│   ├── index.html          # HTML template
│   └── manifest.json       # PWA manifest
├── src/                   # Source code
│   ├── components/         # Reusable React components
│   │   ├── common/        # Shared components
│   │   ├── forms/         # Form components
│   │   ├── layout/        # Layout components
│   │   └── ui/           # UI elements
│   ├── pages/             # Page components
│   │   ├── auth/          # Authentication pages
│   │   ├── dashboard/     # Dashboard pages
│   │   └── user/          # User-facing pages
│   ├── hooks/             # Custom React hooks
│   ├── services/           # API services
│   ├── utils/             # Utility functions
│   ├── contexts/           # React contexts
│   ├── constants/         # App constants
│   └── styles/            # Global styles
├── package.json            # Dependencies and scripts
└── package-lock.json       # Locked dependencies
```

### Backend Structure
```
backend/
├── src/
│   ├── controllers/        # Route controllers
│   │   ├── auth.js        # Authentication logic
│   │   ├── user.js        # User management
│   │   ├── restaurant.js  # Restaurant logic
│   │   ├── order.js       # Order logic
│   │   └── payment.js      # Payment logic
│   ├── models/            # Database models
│   │   ├── User.js         # User schema
│   │   ├── Restaurant.js  # Restaurant schema
│   │   ├── FoodItem.js     # Food item schema
│   │   └── Order.js        # Order schema
│   ├── routes/            # API routes
│   │   ├── auth.js        # Auth routes
│   │   ├── users.js       # User routes
│   │   ├── restaurants.js  # Restaurant routes
│   │   ├── orders.js       # Order routes
│   │   └── payment.js      # Payment routes
│   ├── middleware/        # Express middleware
│   │   ├── auth.js        # Authentication middleware
│   │   ├── validation.js   # Input validation
│   │   └── errorHandler.js # Error handling
│   ├── services/          # Business logic services
│   │   ├── email.js       # Email service
│   │   ├── payment.js      # Payment service
│   │   └── notification.js # Notification service
│   ├── utils/             # Utility functions
│   │   ├── database.js    # Database utils
│   │   ├── jwt.js         # JWT utils
│   │   └── validation.js   # Validation utils
│   └── config/            # Configuration files
│       ├── database.js    # Database config
│       ├── stripe.js      # Stripe config
│       └── socket.js      # Socket.io config
├── tests/                # Test files
├── scripts/              # Utility scripts
└── server.js             # Server entry point
```

## 🚀 Development Scripts

### Package.json Scripts
```json
{
  "scripts": {
    "install:all": "npm install && cd frontend && npm install",
    "dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\"",
    "dev:frontend": "cd frontend && npm start",
    "dev:backend": "cd backend && npm run dev",
    "build": "cd frontend && npm run build",
    "test": "npm run test:frontend && npm run test:backend",
    "test:frontend": "cd frontend && npm test",
    "test:backend": "cd backend && npm test",
    "lint": "npm run lint:frontend && npm run lint:backend",
    "lint:frontend": "cd frontend && npm run lint",
    "lint:backend": "cd backend && npm run lint",
    "seed": "cd database && npm run seed",
    "migrate": "cd database && npm run migrate",
    "backup": "cd database && npm run backup"
  }
}
```

## 🔧 Development Workflow

### 1. Feature Development
```bash
# Create feature branch
git checkout -b feature/new-feature

# Make changes
# Add tests
# Run linting
npm run lint

# Run tests
npm test

# Commit changes
git add .
git commit -m "feat: add new feature"

# Push to remote
git push origin feature/new-feature

# Create pull request
# Code review and merge
```

### 2. Code Standards

#### Frontend (React):
```javascript
// Component structure
import React, { useState, useEffect } from 'react';
import './Component.css';

const Component = ({ prop1, prop2 }) => {
  const [state, setState] = useState(initialValue);

  useEffect(() => {
    // Side effects
  }, [dependencies]);

  return (
    <div className="component">
      {/* JSX content */}
    </div>
  );
};

export default Component;
```

#### Backend (Node.js):
```javascript
// Controller structure
const Model = require('../models/Model');

exports.controllerMethod = async (req, res) => {
  try {
    const data = await Model.find(/* query */);
    res.json({
      success: true,
      data,
      message: 'Operation successful'
    });
  } catch (error) {
    console.error('Controller error:', error);
    res.status(500).json({
      success: false,
      message: 'Operation failed',
      error: error.message
    });
  }
};
```

### 3. Git Conventions
```bash
# Commit message format
<type>(<scope>): <subject>

<body>

<footer>

# Types
feat:     New feature
fix:       Bug fix
docs:      Documentation
style:     Code formatting
refactor:  Code refactoring
test:      Adding tests
chore:     Maintenance tasks

# Examples
feat(auth): add JWT token refresh
fix(orders): resolve order status update issue
docs(api): update payment endpoint documentation
```

## 🧪 Testing Strategy

### Frontend Testing
```javascript
// Component testing
import { render, screen, fireEvent } from '@testing-library/react';
import Component from './Component';

describe('Component', () => {
  test('renders correctly', () => {
    render(<Component />);
    expect(screen.getByText('Expected Text')).toBeInTheDocument();
  });

  test('handles user interaction', () => {
    const handleClick = jest.fn();
    render(<Component onClick={handleClick} />);
    
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
```

### Backend Testing
```javascript
// API endpoint testing
const request = require('supertest');
const app = require('../server');

describe('API Endpoints', () => {
  test('GET /api/restaurants', async () => {
    const response = await request(app)
      .get('/api/restaurants')
      .expect(200);
    
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  test('POST /api/orders', async () => {
    const orderData = {
      restaurant: 'restaurant_id',
      items: [{ foodItem: 'item_id', quantity: 2 }],
      totalAmount: 500
    };

    const response = await request(app)
      .post('/api/orders')
      .send(orderData)
      .expect(201);
    
    expect(response.body.success).toBe(true);
    expect(response.body.data.status).toBe('pending');
  });
});
```

## 🐛 Debugging Guide

### Frontend Debugging
```javascript
// React DevTools
// 1. Install React Developer Tools
// 2. Use debugger statements
// 3. Check component state and props

// Common issues and solutions
// Issue: Component not re-rendering
// Solution: Check dependency array in useEffect

// Issue: Infinite re-renders
// Solution: Use useMemo and useCallback

// Issue: State not updating
// Solution: Check async state updates
```

### Backend Debugging
```javascript
// Node.js debugging
// 1. Use console.log for debugging
// 2. Use Node.js inspector
// 3. Check MongoDB queries

// Common issues and solutions
// Issue: Database connection failed
// Solution: Check MongoDB connection string and server status

// Issue: Async/await issues
// Solution: Ensure proper async/await usage

// Issue: Mongoose validation errors
// Solution: Check schema validation rules
```

## 📊 Performance Monitoring

### Frontend Performance
```javascript
// React Profiler
import { Profiler } from 'react';

const onRenderCallback = (id, phase, actualDuration) => {
  if (actualDuration > 100) {
    console.warn(`Slow render: ${id} took ${actualDuration}ms`);
  }
};

<Profiler id="Component" onRender={onRenderCallback}>
  <Component />
</Profiler>

// Bundle analysis
// Analyze with webpack-bundle-analyzer
npm run build:analyze
```

### Backend Performance
```javascript
// Request logging
app.use((req, res, next) => {
  const start = Date.now();
  next();
  const end = Date.now();
  console.log(`${req.method} ${req.path} took ${end - start}ms`);
});

// Database query optimization
// Use .lean() for read-only operations
// Use .select() to limit returned fields
// Create proper indexes
```

## 🔒 Security Best Practices

### Frontend Security
```javascript
// XSS Prevention
// 1. Use React's built-in XSS protection
// 2. Sanitize user inputs
// 3. Use dangerouslySetInnerHTML sparingly

// Authentication Security
// 1. Store tokens securely (httpOnly cookies)
// 2. Implement token refresh
// 3. Clear sensitive data on logout

// Data Validation
// 1. Validate all user inputs
// 2. Use proper error handling
// 3. Implement rate limiting
```

### Backend Security
```javascript
// Input Validation
const { body, validationResult } = require('express-validator');

// Rate Limiting
const rateLimit = require('express-rate-limit');

// CORS Configuration
const cors = require('cors');

// Helmet for Security Headers
const helmet = require('helmet');
```

## 🚀 Deployment Guide

### Environment Setup
```bash
# Development
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb://localhost:27017/food-delivery

# Production
NODE_ENV=production
PORT=3001
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/food-delivery
JWT_SECRET=your-production-secret
```

### Build Process
```bash
# Frontend build
cd frontend
npm run build

# Optimize build
# - Code splitting
# - Image optimization
# - Bundle analysis
```

### Production Deployment
```bash
# Frontend deployment
# 1. Vercel (recommended)
vercel --prod

# 2. Netlify
npm run build && netlify deploy --prod --dir=build

# Backend deployment
# 1. Heroku
git subtree push --prefix backend heroku main

# 2. AWS EC2
# - Setup EC2 instance
# - Install dependencies
# - Configure PM2
# - Setup reverse proxy
```

## 📚 Learning Resources

### React Resources
- [React Documentation](https://reactjs.org/docs/)
- [React Router](https://reactrouter.com/docs/)
- [Material-UI](https://mui.com/)
- [React Testing Library](https://testing-library.com/docs/)

### Node.js Resources
- [Node.js Documentation](https://nodejs.org/docs/)
- [Express.js](https://expressjs.com/en/guide/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Mongoose Documentation](https://mongoosejs.com/docs/)

### Tools & Libraries
- [Git Documentation](https://git-scm.com/docs)
- [VS Code Extensions](https://marketplace.visualstudio.com/)
- [Postman](https://www.postman.com/downloads/)
- [MongoDB Compass](https://www.mongodb.com/compass)

## 🤝 Contributing Guidelines

### Code Review Checklist
- [ ] Code follows project conventions
- [ ] Tests are included and passing
- [ ] Documentation is updated
- [ ] No console errors or warnings
- [ ] Performance is considered
- [ ] Security is implemented

### Pull Request Template
```markdown
## Description
Brief description of the changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] Tests added/updated
```

---

**For complete development documentation, visit: https://docs.vkfoodhub.com/development**
