const mongoose = require('mongoose');

// Coupon schema
const couponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    minlength: 3,
    maxlength: 20,
    validate: {
      validator: function(code) {
        return /^[A-Z0-9]{3,20}$/.test(code);
      },
      message: 'Coupon code must be 3-20 characters (letters and numbers only)'
    }
  },
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  type: {
    type: String,
    enum: ['percentage', 'fixed', 'free_delivery', 'buy_one_get_one'],
    required: true
  },
  value: {
    type: Number,
    required: true,
    min: 0
  },
  minOrderAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  maxDiscountAmount: {
    type: Number,
    min: 0
  },
  applicableRestaurants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant'
  }],
  applicableUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  applicableCuisines: [{
    type: String,
    trim: true
  }],
  applicableCategories: [{
    type: String,
    trim: true
  }],
  userRestrictions: {
    memberLevels: [{
      type: String,
      enum: ['Bronze', 'Silver', 'Gold', 'Platinum']
    }],
    minOrders: {
      type: Number,
      min: 0
    },
    minSpent: {
      type: Number,
      min: 0
    },
    newUsersOnly: {
      type: Boolean,
      default: false
    },
    existingUsersOnly: {
      type: Boolean,
      default: false
    }
  },
  usage: {
    totalUsage: {
      type: Number,
      default: 0,
      min: 0
    },
    maxUsage: {
      type: Number,
      min: 1
    },
    usagePerUser: {
      type: Number,
      min: 1
    },
    usedByUsers: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  validity: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  terms: {
    canBeCombined: {
      type: Boolean,
      default: false
    },
    applicableOnFirstOrder: {
      type: Boolean,
      default: false
    },
    applicableOnDeliveryFee: {
      type: Boolean,
      default: false
    },
    applicableOnTaxes: {
      type: Boolean,
      default: false
    }
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  imageUrl: {
    type: String,
    trim: true
  },
  priority: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  }
}, {
  timestamps: true
});

// Indexes for performance
couponSchema.index({ code: 1 });
couponSchema.index({ isActive: 1, 'validity.startDate': 1, 'validity.endDate': 1 });
couponSchema.index({ createdBy: 1, createdAt: -1 });
couponSchema.index({ 'validity.endDate': 1 }, { expireAfterSeconds: 0 });

// Virtual fields
couponSchema.virtual('isValid').get(function() {
  const now = new Date();
  return this.isActive && 
         this.validity.startDate <= now && 
         this.validity.endDate >= now;
});

couponSchema.virtual('isExpired').get(function() {
  return this.validity.endDate < new Date();
});

couponSchema.virtual('isUpcoming').get(function() {
  return this.validity.startDate > new Date();
});

couponSchema.virtual('usagePercentage').get(function() {
  if (this.usage.maxUsage === 0) return 0;
  return (this.usage.totalUsage / this.usage.maxUsage) * 100;
});

// Pre-save middleware
couponSchema.pre('save', function(next) {
  // Ensure consistent data format
  if (this.code) {
    this.code = this.code.toUpperCase().trim();
  }
  if (this.name) {
    this.name = this.name.trim();
  }
  
  // Validate dates
  if (this.validity.startDate >= this.validity.endDate) {
    return next(new Error('End date must be after start date'));
  }
  
  next();
});

// Static methods
couponSchema.statics.findByCode = function(code) {
  return this.findOne({ 
    code: code.toUpperCase(),
    isActive: true,
    'validity.startDate': { $lte: new Date() },
    'validity.endDate': { $gte: new Date() }
  });
};

couponSchema.statics.findActiveCoupons = function(page = 1, limit = 10) {
  const now = new Date();
  return this.find({
    isActive: true,
    isPublic: true,
    'validity.startDate': { $lte: now },
    'validity.endDate': { $gte: now }
  })
    .sort({ priority: -1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('createdBy', 'name');
};

couponSchema.statics.findUserApplicableCoupons = function(userId, page = 1, limit = 10) {
  const now = new Date();
  return this.find({
    isActive: true,
    isPublic: true,
    'validity.startDate': { $lte: now },
    'validity.endDate': { $gte: now },
    $or: [
      { applicableUsers: { $size: 0 } }, // No user restrictions
      { applicableUsers: userId }, // Specific user
      { applicableUsers: { $size: 0 } } // Public coupons
    ]
  })
    .sort({ priority: -1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
};

couponSchema.statics.validateCouponForUser = function(code, userId, orderAmount = 0) {
  return this.findOne({
    code: code.toUpperCase(),
    isActive: true,
    'validity.startDate': { $lte: new Date() },
    'validity.endDate': { $gte: new Date() }
  })
  .populate('applicableRestaurants', 'name')
  .populate('applicableUsers', 'name email');
};

// Instance methods
couponSchema.methods.toJSON = function() {
  const coupon = this.toObject();
  delete coupon.__v;
  return coupon;
};

couponSchema.methods.isApplicableToUser = function(userId, userLevel, userOrders, userSpent) {
  // Check if user is in applicable users list
  if (this.applicableUsers.length > 0 && !this.applicableUsers.includes(userId)) {
    return { applicable: false, reason: 'User not eligible for this coupon' };
  }
  
  // Check member level restrictions
  if (this.userRestrictions.memberLevels.length > 0 && 
      !this.userRestrictions.memberLevels.includes(userLevel)) {
    return { applicable: false, reason: 'Member level not eligible' };
  }
  
  // Check minimum orders
  if (this.userRestrictions.minOrders > 0 && userOrders < this.userRestrictions.minOrders) {
    return { applicable: false, reason: 'Minimum orders not met' };
  }
  
  // Check minimum spent
  if (this.userRestrictions.minSpent > 0 && userSpent < this.userRestrictions.minSpent) {
    return { applicable: false, reason: 'Minimum spent not met' };
  }
  
  // Check new user restriction
  if (this.userRestrictions.newUsersOnly && userOrders > 0) {
    return { applicable: false, reason: 'Coupon only for new users' };
  }
  
  // Check existing user restriction
  if (this.userRestrictions.existingUsersOnly && userOrders === 0) {
    return { applicable: false, reason: 'Coupon only for existing users' };
  }
  
  return { applicable: true };
};

couponSchema.methods.calculateDiscount = function(orderAmount) {
  if (this.type === 'percentage') {
    const discount = orderAmount * (this.value / 100);
    return Math.min(discount, this.maxDiscountAmount || Infinity);
  } else if (this.type === 'fixed') {
    return Math.min(this.value, this.maxDiscountAmount || Infinity);
  } else if (this.type === 'free_delivery') {
    return 0; // Handled separately
  } else if (this.type === 'buy_one_get_one') {
    return orderAmount / 2; // 50% discount on second item
  }
  
  return 0;
};

couponSchema.methods.canBeUsed = function(userId, orderAmount = 0) {
  // Check if coupon is valid
  if (!this.isValid) {
    return { usable: false, reason: 'Coupon is not valid or expired' };
  }
  
  // Check usage limits
  if (this.usage.maxUsage > 0 && this.usage.totalUsage >= this.usage.maxUsage) {
    return { usable: false, reason: 'Coupon usage limit reached' };
  }
  
  // Check per-user usage
  if (this.usage.usagePerUser > 0 && this.usage.usedByUsers.includes(userId)) {
    return { usable: false, reason: 'Coupon already used by this user' };
  }
  
  // Check minimum order amount
  if (orderAmount < this.minOrderAmount) {
    return { usable: false, reason: `Minimum order amount of ₹${this.minOrderAmount} required` };
  }
  
  return { usable: true };
};

couponSchema.markAsUsed = function(userId, orderId) {
  this.usage.totalUsage += 1;
  if (!this.usage.usedByUsers.includes(userId)) {
    this.usage.usedByUsers.push(userId);
  }
  
  // Add usage metadata
  this.metadata.lastUsedBy = userId;
  this.metadata.lastUsedAt = new Date();
  this.metadata.lastUsedForOrder = orderId;
  
  return this.save();
};

module.exports = mongoose.model('Coupon', couponSchema);
