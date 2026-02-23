# VK Food Hub - Deployment Guide

## 🚀 Production Deployment

### Frontend Deployment

#### 1. Build for Production
```bash
cd frontend
npm run build
```

#### 2. Deploy to Vercel (Recommended)
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy to Vercel
cd frontend
vercel --prod
```

#### 3. Deploy to Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy to Netlify
cd frontend/build
netlify deploy --prod --dir .
```

#### 4. Deploy to AWS S3 + CloudFront
```bash
# Install AWS CLI
npm install -g aws-cli

# Configure AWS
aws configure

# Upload to S3
aws s3 sync frontend/build/ s3://your-bucket-name --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
```

### Backend Deployment

#### 1. Deploy to Heroku
```bash
# Install Heroku CLI
npm install -g heroku

# Login to Heroku
heroku login

# Create Heroku app
heroku create vk-food-hub-api

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/food-delivery
heroku config:set JWT_SECRET=your-production-jwt-secret
heroku config:set STRIPE_SECRET_KEY=sk_live_your-stripe-key
heroku config:set EMAIL_USER=your-production-email
heroku config:set EMAIL_PASS=your-production-email-password

# Deploy to Heroku
cd backend
git subtree push --prefix backend heroku main
```

#### 2. Deploy to AWS EC2
```bash
# Connect to EC2 instance
ssh -i your-key.pem ec2-user@your-ec2-ip

# Install dependencies
sudo apt update
sudo apt install -y nodejs npm mongodb

# Clone repository
git clone <your-repo-url>
cd VK-Food-Hub/backend

# Install dependencies
npm install

# Install PM2 for process management
npm install -g pm2

# Start application with PM2
pm2 start server.js --name "vk-food-hub-api"
```

#### 3. Deploy to DigitalOcean
```bash
# Create Droplet with Ubuntu 20.04
# Connect to Droplet
ssh root@your-droplet-ip

# Install Node.js and MongoDB
curl -sL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo apt install -y mongodb

# Clone and setup
git clone <your-repo-url>
cd VK-Food-Hub/backend
npm install

# Start with PM2
npm install -g pm2
pm2 start server.js --name "vk-food-hub-api"
```

### Database Setup

#### MongoDB Atlas (Recommended)
```bash
# Create cluster at https://cloud.mongodb.com/
# Get connection string
# Add to environment variables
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

### Environment Variables

#### Production Environment
```env
# Server Configuration
NODE_ENV=production
PORT=3001

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/food-delivery

# Authentication
JWT_SECRET=your-super-secure-jwt-secret-key-change-this-in-production

# Payment Processing
STRIPE_SECRET_KEY=sk_live_your-production-stripe-key
STRIPE_WEBHOOK_SECRET=whsec_your-webhook-secret

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-production-email@gmail.com
EMAIL_PASS=your-production-app-password

# Frontend URL
FRONTEND_URL=https://your-domain.com
```

### SSL/HTTPS Setup

#### 1. Let's Encrypt (Free)
```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Generate SSL certificate
sudo certbot --nginx -d yourdomain.com

# Configure Nginx with SSL
sudo nano /etc/nginx/sites-available/yourdomain.com
```

#### 2. Cloudflare SSL
```bash
# Sign up for Cloudflare
# Add your domain
# Enable SSL/TLS encryption
# Configure DNS settings
```

### Monitoring & Logging

#### 1. Application Monitoring
```bash
# Install PM2 monitoring
pm2 monit

# Check logs
pm2 logs vk-food-hub-api

# Monitor performance
pm2 monit
```

#### 2. Server Monitoring
```bash
# Install monitoring tools
sudo apt install -y htop iotop nethogs

# Monitor system resources
htop
iotop
nethogs
```

### Performance Optimization

#### 1. Frontend Optimization
```bash
# Enable Gzip compression
# Implement lazy loading
# Optimize images
# Minify CSS/JS
# Enable browser caching
```

#### 2. Backend Optimization
```bash
# Enable database indexing
# Implement response caching
# Use CDN for static assets
# Optimize database queries
```

### Security Hardening

#### 1. Firewall Setup
```bash
# Configure UFW firewall
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw allow 3001
```

#### 2. Security Headers
```bash
# Install helmet
npm install helmet

# Configure security headers
app.use(helmet());
```

#### 3. Rate Limiting
```bash
# Install rate limiting
npm install express-rate-limit

# Configure rate limiting
const rateLimit = require('express-rate-limit');
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
}));
```

### Backup Strategy

#### 1. Database Backup
```bash
# Create backup script
#!/bin/bash
DATE=$(date +%Y-%m-%d-%H-%M-%S)
mongodump --db food-delivery --out /backup/food-delivery-$DATE

# Schedule daily backups
crontab -e
0 2 * * * /path/to/backup-script.sh
```

#### 2. Code Backup
```bash
# Git backup
git push origin main

# Automated backup
git remote add backup backup-url
git push backup main
```

### Troubleshooting

#### Common Issues:
1. **Port already in use**
   ```bash
   # Find process using port
   sudo lsof -i :3001
   # Kill process
   sudo kill -9 PID
   ```

2. **MongoDB connection failed**
   ```bash
   # Check MongoDB status
   sudo systemctl status mongodb
   # Restart MongoDB
   sudo systemctl restart mongodb
   ```

3. **Build failed**
   ```bash
   # Clear node_modules
   rm -rf node_modules package-lock.json
   npm install
   npm run build
   ```

### Support

For deployment issues, contact:
- **Email:** deploy@vkfoodhub.com
- **Documentation:** https://docs.vkfoodhub.com
- **Support:** +91 98765 43210

---

**Happy Deploying! 🚀✨**
