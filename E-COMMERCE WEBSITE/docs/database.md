# VK Food Hub - Database Schema Documentation

## 📊 Database Overview

VK Food Hub uses MongoDB as the primary database with Mongoose ODM for object modeling and validation.

## 🗄️ Collections

### 1. Users Collection

**Collection Name:** `users`

**Schema:**
```javascript
{
  _id: ObjectId,
  name: String (required, trim, minlength: 2),
  email: String (required, unique, lowercase),
  password: String (required, minlength: 6),
  phone: String (required, unique),
  address: String,
  bio: String,
  profilePicture: String,
  memberSince: Date (default: Date.now),
  memberLevel: String (enum: ['Bronze', 'Silver', 'Gold', 'Platinum'], default: 'Bronze'),
  loyaltyPoints: Number (default: 0, min: 0),
  totalOrders: Number (default: 0, min: 0),
  totalSpent: Number (default: 0, min: 0),
  favoriteCuisines: [String],
  dietaryPreferences: [String],
  preferences: {
    notifications: Boolean (default: true),
    emailUpdates: Boolean (default: true),
    smsAlerts: Boolean (default: false),
    pureVeg: Boolean (default: false)
  },
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now)
}
```

**Indexes:**
```javascript
{ email: 1 } // Unique index for email lookup
{ phone: 1 } // Unique index for phone lookup
{ memberLevel: 1 } // For filtering by membership level
{ createdAt: -1 } // For sorting by creation date
```

### 2. Restaurants Collection

**Collection Name:** `restaurants`

**Schema:**
```javascript
{
  _id: ObjectId,
  name: String (required, trim, minlength: 2),
  description: String,
  cuisine: String (required),
  rating: Number (min: 0, max: 5, default: 0),
  deliveryTime: String (required),
  deliveryFee: String (required),
  minOrder: Number (required, min: 0),
  image: String (required),
  images: [String], // Multiple restaurant images
  isVeg: Boolean (default: false),
  isPromoted: Boolean (default: false),
  discount: String,
  priceRange: String (enum: ['budget', 'mid-range', 'premium']),
  address: {
    street: String (required),
    city: String (required),
    state: String (required),
    pincode: String (required),
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  contact: {
    phone: String (required),
    email: String (required),
    website: String
  },
  operatingHours: {
    monday: { open: String, close: String },
    tuesday: { open: String, close: String },
    wednesday: { open: String, close: String },
    thursday: { open: String, close: String },
    friday: { open: String, close: String },
    saturday: { open: String, close: String },
    sunday: { open: String, close: String }
  },
  isActive: Boolean (default: true),
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now)
}
```

**Indexes:**
```javascript
{ name: 1 } // For name search
{ cuisine: 1 } // For cuisine filtering
{ rating: -1 } // For sorting by rating
{ isPromoted: -1, rating: -1 } // For promoted restaurants
{ "address.coordinates": "2dsphere" } // For geospatial queries
{ isActive: 1 } // For filtering active restaurants
```

### 3. Food Items Collection

**Collection Name:** `fooditems`

**Schema:**
```javascript
{
  _id: ObjectId,
  name: String (required, trim, minlength: 2),
  description: String (required),
  price: Number (required, min: 0),
  category: String (required),
  image: String (required),
  images: [String], // Multiple food images
  restaurant: { type: ObjectId, ref: 'Restaurant', required },
  isVeg: Boolean (default: false),
  isAvailable: Boolean (default: true),
  ingredients: [String],
  nutritionInfo: {
    calories: Number,
    protein: String,
    carbs: String,
    fat: String,
    fiber: String,
    sodium: String,
    allergens: [String]
  },
  dietaryTags: [String], // e.g., ['gluten-free', 'dairy-free', 'vegan']
  preparationTime: Number (in minutes),
  spiceLevel: String (enum: ['mild', 'medium', 'hot', 'extra-hot']),
  servingSize: String,
  customizations: [{
    name: String,
    options: [String],
    additionalPrice: Number
  }],
  isActive: Boolean (default: true),
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now)
}
```

**Indexes:**
```javascript
{ name: 1, restaurant: 1 } // For food search within restaurant
{ category: 1, restaurant: 1 } // For category filtering
{ isVeg: 1, restaurant: 1 } // For vegetarian filtering
{ price: 1, restaurant: 1 } // For price sorting
{ isActive: 1, restaurant: 1 } // For available items
```

### 4. Orders Collection

**Collection Name:** `orders`

**Schema:**
```javascript
{
  _id: ObjectId,
  orderNumber: String (unique, required),
  user: { type: ObjectId, ref: 'User', required },
  restaurant: { type: ObjectId, ref: 'Restaurant', required },
  items: [{
    foodItem: { type: ObjectId, ref: 'FoodItem', required },
    quantity: Number (required, min: 1),
    price: Number (required, min: 0),
    customizations: [String],
    specialInstructions: String
  }],
  deliveryAddress: {
    street: String (required),
    city: String (required),
    state: String (required),
    pincode: String (required),
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    landmark: String,
    deliveryInstructions: String
  },
  totalAmount: Number (required, min: 0),
  deliveryFee: Number (default: 0),
  taxes: Number (default: 0),
  discountAmount: Number (default: 0),
  finalAmount: Number (required),
  paymentMethod: {
    type: String (enum: ['cod', 'card', 'upi', 'wallet']),
    details: {
      cardLast4: String, // Last 4 digits for security
      transactionId: String, // For UPI/wallet transactions
      paymentIntentId: String // For Stripe payments
    }
  },
  status: String (enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'], default: 'pending'),
  estimatedDeliveryTime: Date,
  actualDeliveryTime: Date,
  deliveryPerson: {
    name: String,
    phone: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  trackingLink: String,
  specialInstructions: String,
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now)
}
```

**Indexes:**
```javascript
{ user: 1, createdAt: -1 } // For user's order history
{ restaurant: 1, createdAt: -1 } // For restaurant's orders
{ status: 1, createdAt: -1 } // For order status filtering
{ orderNumber: 1 } // Unique index for order number
{ "deliveryAddress.coordinates": "2dsphere" } // For location-based queries
```

### 5. Payments Collection

**Collection Name:** `payments`

**Schema:**
```javascript
{
  _id: ObjectId,
  order: { type: ObjectId, ref: 'Order', required, unique },
  user: { type: ObjectId, ref: 'User', required },
  amount: Number (required, min: 0),
  currency: String (default: 'inr'),
  paymentMethod: String (enum: ['card', 'upi', 'wallet', 'netbanking'], required),
  paymentGateway: {
    provider: String (enum: ['stripe', 'razorpay', 'paypal'], required),
    transactionId: String (required),
    paymentIntentId: String,
    status: String (enum: ['pending', 'processing', 'succeeded', 'failed', 'refunded'])
  },
  gatewayResponse: Object, // Raw response from payment gateway
  status: String (enum: ['pending', 'processing', 'succeeded', 'failed', 'refunded'], default: 'pending'),
  failureReason: String,
  refundedAmount: Number (default: 0),
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now)
}
```

**Indexes:**
```javascript
{ order: 1 } // Unique index for order
{ user: 1, createdAt: -1 } // For user's payment history
{ status: 1, createdAt: -1 } // For payment status filtering
{ "paymentGateway.transactionId": 1 } // For gateway transaction lookup
```

### 6. Reviews Collection

**Collection Name:** `reviews`

**Schema:**
```javascript
{
  _id: ObjectId,
  user: { type: ObjectId, ref: 'User', required },
  restaurant: { type: ObjectId, ref: 'Restaurant', required },
  order: { type: ObjectId, ref: 'Order', required },
  rating: Number (min: 1, max: 5, required),
  title: String (trim, maxlength: 100),
  comment: String (trim, maxlength: 1000),
  images: [String], // Review photos
  helpfulVotes: Number (default: 0),
  isVerified: Boolean (default: false), // Verified purchase
  response: {
    text: String,
    respondedBy: { type: ObjectId, ref: 'User' },
    respondedAt: Date
  },
  status: String (enum: ['pending', 'approved', 'rejected'], default: 'pending'),
  createdAt: Date (default: Date.now),
  updatedAt: Date (default: Date.now)
}
```

**Indexes:**
```javascript
{ restaurant: 1, rating: -1 } // For restaurant rating calculation
{ user: 1, createdAt: -1 } // For user's review history
{ order: 1 } // Unique index for order
{ status: 1, createdAt: -1 } // For moderation queue
```

## 🔍 Relationships & Data Flow

### User Flow:
1. **Registration** → User created with Bronze membership
2. **Login** → JWT token generated and returned
3. **Browse Restaurants** → Filter and search restaurants
4. **Place Order** → Order created with 'pending' status
5. **Payment** → Payment processed, order status updated
6. **Order Tracking** → Real-time status updates via Socket.io
7. **Delivery** → Order marked as 'delivered'
8. **Review** → User can review restaurant and food items

### Restaurant Flow:
1. **Registration** → Restaurant profile created
2. **Menu Management** → Add/update food items
3. **Order Management** → View and process incoming orders
4. **Analytics** → Track revenue and performance
5. **Promotions** → Create and manage discounts

## 📈 Performance Optimization

### Indexing Strategy:
```javascript
// Compound indexes for common queries
db.orders.createIndex({ "user": 1, "createdAt": -1 })
db.fooditems.createIndex({ "restaurant": 1, "category": 1, "isActive": 1 })
db.restaurants.createIndex({ "cuisine": 1, "rating": -1, "isPromoted": -1 })

// Geospatial indexes for location queries
db.restaurants.createIndex({ "address.coordinates": "2dsphere" })
db.orders.createIndex({ "deliveryAddress.coordinates": "2dsphere" })
```

### Query Optimization:
```javascript
// Use lean() for read-only operations
const users = await User.find().lean();

// Use select() to limit returned fields
const user = await User.findById(id).select('name email memberLevel');

// Use pagination for large datasets
const orders = await Order.find({ user: userId })
  .sort({ createdAt: -1 })
  .limit(20)
  .skip(page * 20);
```

## 🔒 Security Considerations

### Data Validation:
- Input sanitization for all user inputs
- Schema validation with Mongoose
- XSS prevention with proper escaping
- SQL injection prevention with Mongoose ODM

### Access Control:
- JWT-based authentication
- Role-based access control
- Protected routes and middleware
- Rate limiting per user/IP

### Data Privacy:
- Password hashing with bcryptjs
- Sensitive data encryption
- GDPR compliance considerations
- Regular security audits

## 📊 Analytics & Reporting

### Aggregation Pipelines:
```javascript
// Revenue analytics
db.orders.aggregate([
  { $match: { createdAt: { $gte: startDate, $lte: endDate } } },
  { $group: {
    _id: null,
    totalRevenue: { $sum: "$finalAmount" },
    totalOrders: { $sum: 1 },
    averageOrderValue: { $avg: "$finalAmount" }
  }}
]);

// Top selling items
db.orders.aggregate([
  { $unwind: "$items" },
  { $group: {
    _id: "$items.foodItem",
    totalSold: { $sum: "$items.quantity" },
    revenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } }
  }},
  { $sort: { totalSold: -1 } },
  { $limit: 10 }
]);
```

---

**For complete database documentation and ERD diagrams, visit: https://docs.vkfoodhub.com/database**
