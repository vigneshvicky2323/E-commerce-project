# VK Food Hub - Troubleshooting Guide

## 🐛 Common Issues & Solutions

### 🚀 Server Issues

#### Issue: Port Already in Use
**Error:** `Error: listen EADDRINUSE :::3001`

**Solutions:**
```bash
# 1. Find process using port
sudo lsof -i :3001
netstat -ano | findstr :3001

# 2. Kill the process
sudo kill -9 <PID>

# 3. Use different port
PORT=3002 npm start

# 4. Kill all Node processes
pkill -f node
```

#### Issue: MongoDB Connection Failed
**Error:** `MongoNetworkError: failed to connect to server`

**Solutions:**
```bash
# 1. Check MongoDB status
sudo systemctl status mongodb
sudo service mongod status

# 2. Restart MongoDB
sudo systemctl restart mongodb
sudo service mongod restart

# 3. Check MongoDB configuration
sudo nano /etc/mongod.conf

# 4. Verify connection string
echo $MONGODB_URI

# 5. Test connection manually
mongo "mongodb://localhost:27017/food-delivery"
```

#### Issue: Module Not Found
**Error:** `Error: Cannot find module 'module-name'`

**Solutions:**
```bash
# 1. Install missing module
npm install module-name

# 2. Check package.json dependencies
cat package.json | grep module-name

# 3. Clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install

# 4. Check global npm modules
npm list -g | grep module-name
npm install -g module-name
```

#### Issue: Permission Denied
**Error:** `Error: EACCES: permission denied`

**Solutions:**
```bash
# 1. Fix file permissions
sudo chown -R $USER:$USER .
sudo chmod -R 755 .

# 2. Use sudo for installation
sudo npm install

# 3. Change npm prefix
npm config set prefix ~/.npm-global
```

### 🎨 Frontend Issues

#### Issue: React White Screen
**Error:** Blank white screen in browser

**Solutions:**
```javascript
// 1. Check browser console for errors
// Open Developer Tools (F12)

// 2. Check React component imports
import Component from './Component'; // Ensure correct path

// 3. Check for syntax errors
// Look for missing semicolons, brackets

// 4. Check for infinite loops
// Ensure useEffect dependencies are correct

// 5. Clear browser cache
// Hard refresh: Ctrl+Shift+R
```

#### Issue: API Calls Not Working
**Error:** Network requests failing

**Solutions:**
```javascript
// 1. Check API URL configuration
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

// 2. Check CORS configuration
// Backend: app.use(cors());

// 3. Check authentication headers
const token = localStorage.getItem('vkFoodHubToken');
axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

// 4. Check network tab in DevTools
// Look for failed requests, status codes
```

#### Issue: State Not Updating
**Error:** Component state not re-rendering

**Solutions:**
```javascript
// 1. Check useState usage
const [state, setState] = useState(initialValue);

// 2. Check useEffect dependencies
useEffect(() => {
  // Effect code
}, [dependency1, dependency2]); // Include all dependencies

// 3. Check for stale closures
// Use useCallback for event handlers
const handleClick = useCallback(() => {
  setState(newValue);
}, [dependency]);

// 4. Check for async state updates
setState(prevState => ({ ...prevState, updatedField: newValue }));
```

### 🗄️ Database Issues

#### Issue: Database Lock
**Error:** `MongoError: Unable to acquire lock`

**Solutions:**
```bash
# 1. Check MongoDB processes
ps aux | grep mongod

# 2. Kill zombie processes
sudo kill -9 <mongod-pid>

# 3. Restart MongoDB
sudo systemctl restart mongod

# 4. Check disk space
df -h

# 5. Repair database
mongod --dbpath /var/lib/mongodb --repair
```

#### Issue: Schema Validation Error
**Error:** `ValidationError: Path validation failed`

**Solutions:**
```javascript
// 1. Check required fields
const required = ['name', 'email', 'password'];
const missing = required.filter(field => !req.body[field]);

// 2. Check field types
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true }
});

// 3. Use proper validation middleware
const { validationResult } = require('express-validator');
const errors = validationResult(req);
if (!errors.isEmpty()) {
  return res.status(400).json({ errors: errors.array() });
}

// 4. Sanitize input data
const sanitizeInput = (input) => {
  return input.trim().replace(/[<>]/g, '');
};
```

### 🔐 Authentication Issues

#### Issue: JWT Token Not Working
**Error:** `JsonWebTokenError: invalid signature`

**Solutions:**
```javascript
// 1. Check JWT_SECRET environment variable
console.log('JWT_SECRET:', process.env.JWT_SECRET);

// 2. Ensure consistent secret across environments
// Development and production should use same secret format

// 3. Check token expiration
const jwt = require('jsonwebtoken');
const decoded = jwt.verify(token, process.env.JWT_SECRET);
// Check exp field in decoded token

// 4. Implement token refresh
const generateNewToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};
```

#### Issue: Password Hashing Failed
**Error:** `Error: data and hash arguments required`

**Solutions:**
```javascript
// 1. Check bcrypt version
npm list bcryptjs

// 2. Use correct bcrypt API
const bcrypt = require('bcryptjs');
const salt = await bcrypt.genSalt(10);
const hash = await bcrypt.hash(password, salt);

// 3. Ensure password is string
const password = String(req.body.password);

// 4. Check for undefined/null values
if (!password) {
  return res.status(400).json({ error: 'Password is required' });
}
```

### 📱 Performance Issues

#### Issue: Slow Loading
**Symptoms:** Long initial load times

**Solutions:**
```javascript
// 1. Implement code splitting
const LazyComponent = React.lazy(() => import('./LazyComponent'));

// 2. Use React.memo for expensive components
const ExpensiveComponent = React.memo(({ data }) => {
  return <div>{/* expensive rendering */}</div>;
});

// 3. Optimize images
// Use WebP format
// Implement lazy loading
// Add image dimensions

// 4. Use React Profiler
import { Profiler } from 'react';

const onRenderCallback = (id, phase, actualDuration) => {
  if (actualDuration > 100) {
    console.warn(`Slow component: ${id}`);
  }
};
```

#### Issue: Memory Leaks
**Symptoms:** Browser memory increasing over time

**Solutions:**
```javascript
// 1. Clean up event listeners
useEffect(() => {
  const handleResize = () => { /* ... */ };
  window.addEventListener('resize', handleResize);
  
  return () => {
    window.removeEventListener('resize', handleResize);
  };
}, []);

// 2. Clear intervals and timeouts
useEffect(() => {
  const interval = setInterval(() => { /* ... */ }, 1000);
  
  return () => {
    clearInterval(interval);
  };
}, []);

// 3. Avoid closures in loops
// Wrong
for (let i = 0; i < items.length; i++) {
  setTimeout(() => {
    console.log(items[i]); // Closure issue
  }, i * 1000);
}

// Correct
for (let i = 0; i < items.length; i++) {
  ((index) => {
    setTimeout(() => {
      console.log(items[index]);
    }, index * 1000);
  })(i);
}
```

### 🔄 Build Issues

#### Issue: Build Failed
**Error:** `Module not found: Can't resolve 'module-name'`

**Solutions:**
```bash
# 1. Check imports
import Component from './Component'; // Verify path

# 2. Check package.json dependencies
npm list --depth=0

# 3. Clear build cache
rm -rf build
npm run build

# 4. Check for circular dependencies
# Review import statements for cycles

# 5. Use absolute imports
import Component from '@/components/Component';
```

#### Issue: Production Build Errors
**Error:** `ReferenceError: window is not defined`

**Solutions:**
```javascript
// 1. Check for browser-only code
if (typeof window !== 'undefined') {
  // Browser-specific code
}

// 2. Use proper imports
import React from 'react';
import ReactDOM from 'react-dom';

// 3. Check environment variables
const isBrowser = typeof window !== 'undefined';
const API_URL = isBrowser ? process.env.REACT_APP_API_URL : 'http://localhost:3001/api';
```

## 🔧 Development Tools Issues

### VS Code Issues

#### Issue: ESLint Errors
**Solutions:**
```bash
# 1. Install ESLint extension
# 2. Configure .eslintrc.js
# 3. Run ESLint manually
npx eslint src/

# 4. Auto-fix issues
npx eslint src/ --fix
```

#### Issue: Prettier Formatting
**Solutions:**
```bash
# 1. Install Prettier extension
# 2. Configure .prettierrc
# 3. Format on save
# 4. Format manually
npx prettier --write src/
```

### Git Issues

#### Issue: Merge Conflicts
**Solutions:**
```bash
# 1. Stash current changes
git stash

# 2. Pull latest changes
git pull origin main

# 3. Apply stashed changes
git stash pop

# 4. Resolve conflicts manually
# Edit conflicted files
git add .
git commit -m "Resolve merge conflicts"
```

#### Issue: Large File Size
**Solutions:**
```bash
# 1. Check large files
git ls-files | sort -n | tail -10

# 2. Use Git LFS
git lfs track "*.jpg"
git lfs track "*.png"

# 3. Remove unnecessary files
git rm --cached large-file.jpg
echo "large-file.jpg" >> .gitignore
```

## 📞 Getting Help

### Debug Information Collection
When reporting issues, include:

1. **Environment Details:**
   - OS: Windows/Mac/Linux
   - Node.js version: `node -v`
   - npm version: `npm -v`
   - Browser: Chrome/Firefox/Safari

2. **Error Details:**
   - Full error message
   - Stack trace
   - Steps to reproduce
   - Expected vs actual behavior

3. **System Status:**
   - Server logs: `pm2 logs`
   - Database status: `systemctl status mongodb`
   - Network requests: Browser DevTools

### Common Commands
```bash
# Check Node.js version
node -v

# Check npm version
npm -v

# Check available ports
netstat -ano | findstr :300

# Check disk space
df -h

# Check memory usage
free -h

# Check running processes
ps aux | grep node

# Check system logs
journalctl -u nodejs -f
```

---

**For more troubleshooting help, visit: https://docs.vkfoodhub.com/troubleshooting**
