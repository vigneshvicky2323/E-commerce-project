const mongoose = require('mongoose');

// Loyalty Points schema
const loyaltyPointsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['earned', 'redeemed', 'expired', 'adjusted'],
    required: true
  },
  points: {
    type: Number,
    required: true
  },
  description: {
    type: String,
    trim: true,
    required: true,
    maxlength: 200
  },
  source: {
    type: String,
    trim: true,
    maxlength: 100
  },
  referenceId: {
    type: mongoose.Schema.Types.ObjectId,
    trim: true
  },
  referenceType: {
    type: String,
    enum: ['order', 'review', 'referral', 'promotion', 'manual_adjustment'],
    trim: true
  },
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  restaurantId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant'
  },
  promotionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Coupon'
  },
  expiresAt: {
    type: Date
  },
  isUsed: {
    type: Boolean,
    default: false
  },
  usedAt: {
    type: Date
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  adjustedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  adjustmentReason: {
    type: String,
    trim: true,
    maxlength: 300
  }
}, {
  timestamps: true
});

// Indexes for performance
loyaltyPointsSchema.index({ user: 1, createdAt: -1 });
loyaltyPointsSchema.index({ type: 1, createdAt: -1 });
loyaltyPointsSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
loyaltyPointsSchema.index({ orderId: 1 });
loyaltyPointsSchema.index({ promotionId: 1 });
loyaltyPointsSchema.index({ isUsed: 1, expiresAt: 1 });

// Virtual fields
loyaltyPointsSchema.virtual('isExpired').get(function() {
  return this.expiresAt && this.expiresAt < Date.now();
});

loyaltyPointsSchema.virtual('isRedeemable').get(function() {
  return this.type === 'earned' && !this.isUsed && !this.isExpired;
});

loyaltyPointsSchema.virtual('daysUntilExpiry').get(function() {
  if (!this.expiresAt) return null;
  const now = new Date();
  const diffTime = this.expiresAt - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Pre-save middleware
loyaltyPointsSchema.pre('save', function(next) {
  // Ensure consistent data format
  if (this.description) {
    this.description = this.description.trim();
  }
  if (this.source) {
    this.source = this.source.trim();
  }
  
  // Auto-set used at when marking as used
  if (this.isModified('isUsed') && this.isUsed && !this.usedAt) {
    this.usedAt = new Date();
  }
  
  next();
});

// Static methods
loyaltyPointsSchema.statics.getUserPoints = function(userId, includeExpired = false) {
  const matchStage = { user: userId };
  
  if (!includeExpired) {
    matchStage.$or = [
      { expiresAt: { $exists: false } },
      { expiresAt: { $gt: new Date() } }
    ];
  }
  
  return this.find(matchStage)
    .sort({ createdAt: -1 })
    .populate('orderId', 'orderNumber')
    .populate('restaurantId', 'name')
    .populate('promotionId', 'code name');
};

loyaltyPointsSchema.statics.getUserPointsBalance = function(userId) {
  const matchStage = {
    user: userId,
    type: 'earned',
    $or: [
      { expiresAt: { $exists: false } },
      { expiresAt: { $gt: new Date() } }
    ]
  };
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$user',
        totalEarned: { $sum: '$points' },
        totalRedeemed: {
          $sum: { $cond: [{ $eq: ['$type', 'redeemed'] }, '$points', 0] }
        },
        expiredPoints: {
          $sum: { $cond: [{ $eq: ['$type', 'expired'] }, '$points', 0] }
        }
      }
    },
    {
      $project: {
        _id: 0,
        totalEarned: 1,
        totalRedeemed: 1,
        expiredPoints: 1,
        availableBalance: { $subtract: ['$totalEarned', { $add: ['$totalRedeemed', '$expiredPoints'] }] }
      }
    }
  ]);
};

loyaltyPointsSchema.statics.addPoints = function(userId, points, description, source, referenceId = null, referenceType = null, expiresAt = null) {
  return this.create({
    user: userId,
    type: 'earned',
    points,
    description,
    source,
    referenceId,
    referenceType,
    expiresAt
  });
};

loyaltyPointsSchema.statics.redeemPoints = function(userId, points, description, referenceId = null, referenceType = null) {
  return this.create({
    user: userId,
    type: 'redeemed',
    points: -Math.abs(points),
    description,
    referenceId,
    referenceType
  });
};

loyaltyPointsSchema.statics.addOrderPoints = function(userId, orderId, orderAmount) {
  // Calculate points based on order amount (1 point per ₹10 spent)
  const pointsEarned = Math.floor(orderAmount / 10);
  
  return this.addPoints(
    userId,
    pointsEarned,
    `Points earned from order #${orderId}`,
    'order',
    orderId,
    'order'
  );
};

loyaltyPointsSchema.statics.addReviewPoints = function(userId, reviewId) {
  // Award 5 points for each review
  return this.addPoints(
    userId,
    5,
    `Points earned for review #${reviewId}`,
    'review',
    reviewId,
    'review'
  );
};

loyaltyPointsSchema.statics.addReferralPoints = function(userId, referredUserId) {
  // Award 50 points for successful referral
  return this.addPoints(
    userId,
    50,
    `Points earned for referring user #${referredUserId}`,
    'referral',
    referredUserId,
    'referral'
  );
};

loyaltyPointsSchema.statics.addPromotionPoints = function(userId, promotionId, points) {
  return this.addPoints(
    userId,
    points,
    `Points earned from promotion #${promotionId}`,
    'promotion',
    promotionId,
    'promotion'
  );
};

loyaltyPointsSchema.statics.adjustPoints = function(userId, points, description, adjustedBy, reason) {
  return this.create({
    user: userId,
    type: points >= 0 ? 'earned' : 'redeemed',
    points: Math.abs(points),
    description,
    source: 'manual_adjustment',
    adjustedBy,
    adjustmentReason: reason
  });
};

loyaltyPointsSchema.statics.expireUserPoints = function(userId, reason = 'Points expired') {
  return this.aggregate([
    { $match: { user: userId, type: 'earned', isUsed: false } },
    { $group: { _id: '$user', totalPoints: { $sum: '$points' } } }
  },
    {
      $project: {
        _id: 0,
        user: { $literal: userId },
        totalPoints: 1
      }
    }
  ]).then(results => {
    if (results.length > 0) {
      return this.create({
        user: userId,
        type: 'expired',
        points: results[0].totalPoints,
        description: reason,
        source: 'system_expiry'
      });
    }
    return Promise.resolve(null);
  });
};

loyaltyPointsSchema.statics.getPointsHistory = function(userId, page = 1, limit = 20) {
  return this.find({ user: userId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('orderId', 'orderNumber')
    .populate('restaurantId', 'name')
    .populate('promotionId', 'code name')
    .populate('createdBy', 'name')
    .populate('adjustedBy', 'name');
};

loyaltyPointsSchema.statics.getPointsStats = function(userId, startDate, endDate) {
  const matchStage = {
    user: userId,
    createdAt: { $gte: startDate, $lte: endDate }
  };
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalEarned: {
          $sum: { $cond: [{ $eq: ['$type', 'earned'] }, '$points', 0] }
        },
        totalRedeemed: {
          $sum: { $cond: [{ $eq: ['$type', 'redeemed'] }, '$points', 0] }
        },
        totalExpired: {
          $sum: { $cond: [{ $eq: ['$type', 'expired'] }, '$points', 0] }
        },
        pointsBySource: {
          $push: {
            source: '$source',
            points: '$points',
            type: '$type'
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        totalEarned: 1,
        totalRedeemed: 1,
        totalExpired: 1,
        netPoints: { $subtract: ['$totalEarned', { $add: ['$totalRedeemed', '$totalExpired'] }] },
        pointsBySource: 1
      }
    }
  ]);
};

// Instance methods
loyaltyPointsSchema.methods.toJSON = function() {
  const points = this.toObject();
  delete points.__v;
  return points;
};

loyaltyPointsSchema.methods.markAsUsed = function() {
  this.isUsed = true;
  this.usedAt = new Date();
  return this.save();
};

loyaltyPointsSchema.methods.extendExpiry = function(days = 30) {
  this.expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return this.save();
};

module.exports = mongoose.model('LoyaltyPoints', loyaltyPointsSchema);
