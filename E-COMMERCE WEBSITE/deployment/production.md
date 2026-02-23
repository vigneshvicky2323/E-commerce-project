# VK Food Hub - Production Deployment Configuration

## 🚀 DEPLOYMENT INSTRUCTIONS

### FRONTEND DEPLOYMENT

#### Option 1: Vercel (Recommended)
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy to production
cd frontend
npm run build
vercel --prod

# Environment Variables (in Vercel dashboard)
REACT_APP_API_URL=https://your-backend-url.com/api
REACT_APP_ENVIRONMENT=production
```

#### Option 2: Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy to production
cd frontend
npm run build
netlify deploy --prod --dir=build

# Environment Variables (in Netlify dashboard)
REACT_APP_API_URL=https://your-backend-url.com/api
REACT_APP_ENVIRONMENT=production
```

#### Option 3: AWS S3 + CloudFront
```bash
# Build and upload to S3
cd frontend
npm run build
aws s3 sync build/ s3://your-bucket-name --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
```

### BACKEND DEPLOYMENT

#### Option 1: Heroku (Recommended)
```bash
# Install Heroku CLI
npm install -g heroku

# Create Heroku app
heroku create vk-food-hub-api

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/food-delivery
heroku config:set JWT_SECRET=your-production-jwt-secret
heroku config:set STRIPE_SECRET_KEY=sk_live_your-stripe-key
heroku config:set EMAIL_USER=your-production-email@gmail.com
heroku config:set EMAIL_PASS=your-production-app-password

# Deploy to production
git subtree push --prefix backend heroku main
```

#### Option 2: AWS EC2
```bash
# Connect to EC2 instance
ssh -i your-key.pem ec2-user@your-ec2-ip

# Install dependencies
sudo apt update
sudo apt install -y nodejs npm mongodb

# Clone and setup
git clone your-repo-url
cd VK-Food-Hub/backend
npm install

# Install PM2 for process management
npm install -g pm2

# Start application
pm2 start server.js --name "vk-food-hub-api"
```

#### Option 3: DigitalOcean
```bash
# Create Droplet with Ubuntu 20.04
# Connect to Droplet
ssh root@your-droplet-ip

# Setup Node.js and MongoDB
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo apt install -y mongodb

# Clone and deploy
git clone your-repo-url
cd VK-Food-Hub/backend
npm install
npm install -g pm2
pm2 start server.js --name "vk-food-hub-api"
```

### DATABASE DEPLOYMENT

#### MongoDB Atlas (Recommended)
```bash
# 1. Create cluster at https://cloud.mongodb.com/
# 2. Get connection string
# 3. Update environment variables
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/food-delivery
```

#### Self-hosted MongoDB
```bash
# Install MongoDB
sudo apt install -y mongodb

# Start MongoDB
sudo systemctl start mongodb
sudo systemctl enable mongodb

# Create database user
mongo
use food-delivery
db.createUser({
  user: "vkfoodhub",
  pwd: "secure-password",
  roles: ["readWrite"]
})
```

### ENVIRONMENT VARIABLES

#### Production Environment File (.env)
```env
# Server Configuration
NODE_ENV=production
PORT=3001

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/food-delivery

# Authentication
JWT_SECRET=your-super-secure-jwt-secret-key-change-this-in-production-min-32-chars
JWT_EXPIRE=7d

# Payment Processing
STRIPE_SECRET_KEY=sk_live_your-production-stripe-secret-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-production-email@gmail.com
EMAIL_PASS=your-production-app-password

# Frontend URL
FRONTEND_URL=https://your-domain.com

# File Upload
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
LOG_FILE=./logs/app.log
```

### SECURITY CONFIGURATION

#### SSL/HTTPS Setup
```bash
# Let's Encrypt (Free)
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com

# Cloudflare SSL
# 1. Sign up for Cloudflare
# 2. Add your domain
# 3. Enable SSL/TLS encryption
# 4. Configure DNS settings
```

#### Firewall Configuration
```bash
# UFW Firewall
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 3001
```

#### Security Headers
```javascript
// In server.js
const helmet = require('helmet');
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

### MONITORING & LOGGING

#### Application Monitoring
```bash
# PM2 Monitoring
pm2 monit

# Check logs
pm2 logs vk-food-hub-api

# Monitor performance
pm2 monit
```

#### Error Tracking
```javascript
// In server.js
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  defaultMeta: { service: 'vk-food-hub-api' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});
```

### PERFORMANCE OPTIMIZATION

#### Frontend Optimization
```bash
# Bundle analysis
npm install -g webpack-bundle-analyzer
npm run build:analyze

# Enable compression
npm install compression
```

#### Backend Optimization
```bash
# Database indexing
# Already implemented in schemas

# Response caching
npm install memory-cache
```

### BACKUP STRATEGY

#### Database Backup
```bash
# Automated backup script
#!/bin/bash
DATE=$(date +%Y-%m-%d-%H-%M-%S)
mongodump --db food-delivery --out /backup/food-delivery-$DATE
```

#### Code Backup
```bash
# Git backup
git push origin main

# Automated backup
git remote add backup backup-url
git push backup main
```

### DOMAIN CONFIGURATION

#### DNS Settings
```
A Record: yourdomain.com → your-server-ip
CNAME: www → yourdomain.com
MX Record: yourdomain.com → your-email-provider
```

#### Subdomain Configuration
```
api.yourdomain.com → your-backend-server
app.yourdomain.com → your-frontend-server
```

### TESTING DEPLOYMENT

#### Pre-deployment Checklist
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database connection tested
- [ ] SSL certificates installed
- [ ] Firewall configured
- [ ] Monitoring setup
- [ ] Backup strategy implemented

#### Post-deployment Verification
- [ ] Frontend accessible via HTTPS
- [ ] Backend API responding correctly
- [ ] Database connected and working
- [ ] All endpoints functional
- [ ] Real-time features working
- [ ] Payment processing functional

### TROUBLESHOOTING

#### Common Issues
1. **Port already in use**
   ```bash
   sudo lsof -i :3001
   sudo kill -9 PID
   ```

2. **Database connection failed**
   ```bash
   # Check MongoDB status
   sudo systemctl status mongodb
   # Verify connection string
   ```

3. **Environment variables not loading**
   ```bash
   # Check .env file permissions
   ls -la .env
   # Verify variable names
   ```

4. **SSL certificate issues**
   ```bash
   # Check certificate expiry
   openssl x509 -in cert.pem -noout -dates
   ```

---

**🚀 Ready for Production Deployment!**

Your VK Food Hub is now 100% complete and ready for production deployment with all files, folders, and configurations properly organized!
