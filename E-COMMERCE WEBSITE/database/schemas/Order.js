const mongoose = require('mongoose');

// Order schema
const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  items: [{
    foodItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'FoodItem',
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    customizations: [{
      type: String,
      trim: true
    }],
    specialInstructions: {
      type: String,
      trim: true,
      maxlength: 200
    }
  }],
  deliveryAddress: {
    street: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    state: {
      type: String,
      required: true,
      trim: true
    },
    pincode: {
      type: String,
      required: true,
      trim: true
    },
    coordinates: {
      latitude: {
        type: Number,
        min: -90,
        max: 90
      },
      longitude: {
        type: Number,
        min: -180,
        max: 180
      }
    },
    landmark: {
      type: String,
      trim: true
    },
    deliveryInstructions: {
      type: String,
      trim: true,
      maxlength: 300
    }
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  deliveryFee: {
    type: Number,
    default: 0,
    min: 0
  },
  taxes: {
    type: Number,
    default: 0,
    min: 0
  },
  discountAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  finalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  paymentMethod: {
    type: {
      type: String,
      enum: ['cod', 'card', 'upi', 'wallet'],
      required: true
    },
    details: {
      cardLast4: String,
      transactionId: String,
      paymentIntentId: String,
      walletId: String
    }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'pending'
  },
  estimatedDeliveryTime: {
    type: Date
  },
  actualDeliveryTime: {
    type: Date
  },
  deliveryPerson: {
    name: {
      type: String,
      trim: true
    },
    phone: {
      type: String,
      trim: true
    },
    coordinates: {
      latitude: {
        type: Number,
        min: -90,
        max: 90
      },
      longitude: {
        type: Number,
        min: -180,
        max: 180
      }
    },
    vehicleNumber: {
      type: String,
      trim: true
    }
  },
  trackingLink: {
    type: String,
    trim: true
  },
  specialInstructions: {
    type: String,
    trim: true,
    maxlength: 500
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  review: {
    title: {
      type: String,
      trim: true,
      maxlength: 100
    },
    comment: {
      type: String,
      trim: true,
      maxlength: 1000
    },
    images: [String]
  },
  cancellationReason: {
    type: String,
    trim: true,
    maxlength: 300
  },
  cancelledAt: {
    type: Date
  },
  cancelledBy: {
    type: String,
    enum: ['user', 'restaurant', 'system']
  },
  refundAmount: {
    type: Number,
    min: 0
  },
  refundStatus: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  loyaltyPointsEarned: {
    type: Number,
    default: 0,
    min: 0
  },
  promoCode: {
    type: String,
    trim: true
  },
  promoDiscount: {
    type: Number,
    default: 0,
    min: 0
  }
}, {
  timestamps: true
});

// Indexes for performance
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ restaurant: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ 'deliveryAddress.coordinates': '2dsphere' });
orderSchema.index({ createdAt: -1 });

// Virtual fields
orderSchema.virtual('isDelivered').get(function() {
  return this.status === 'delivered';
});

orderSchema.virtual('isCancelled').get(function() {
  return this.status === 'cancelled';
});

orderSchema.virtual('isInProgress').get(function() {
  return ['confirmed', 'preparing', 'ready', 'out_for_delivery'].includes(this.status);
});

orderSchema.virtual('deliveryDuration').get(function() {
  if (this.estimatedDeliveryTime && this.actualDeliveryTime) {
    return Math.floor((this.actualDeliveryTime - this.estimatedDeliveryTime) / (1000 * 60));
  }
  return null;
});

// Pre-save middleware
orderSchema.pre('save', function(next) {
  // Generate order number if not present
  if (!this.orderNumber) {
    this.orderNumber = 'ORD' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
  }
  
  // Calculate final amount
  this.finalAmount = this.totalAmount + this.deliveryFee + this.taxes - this.discountAmount - this.promoDiscount;
  
  next();
});

// Static methods
orderSchema.statics.findByUser = function(userId, page = 1, limit = 10) {
  return this.find({ user: userId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('restaurant', 'name image')
    .populate('items.foodItem', 'name price image');
};

orderSchema.statics.findByRestaurant = function(restaurantId, page = 1, limit = 10) {
  return this.find({ restaurant: restaurantId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('user', 'name email');
};

orderSchema.statics.findByStatus = function(status, page = 1, limit = 10) {
  return this.find({ status: status })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
};

orderSchema.statics.findActiveOrders = function(userId) {
  return this.find({ 
    user: userId,
    status: { $in: ['confirmed', 'preparing', 'ready', 'out_for_delivery'] }
  }).sort({ createdAt: -1 });
};

orderSchema.statics.findCompletedOrders = function(userId, startDate, endDate) {
  const query = { 
    user: userId,
    status: 'delivered'
  };
  
  if (startDate && endDate) {
    query.createdAt = { $gte: startDate, $lte: endDate };
  }
  
  return this.find(query).sort({ createdAt: -1 });
};

orderSchema.statics.getOrderStats = function(restaurantId, startDate, endDate) {
  const matchStage = {
    restaurant: restaurantId,
    createdAt: { $gte: startDate, $lte: endDate }
  };
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$finalAmount' },
        averageOrderValue: { $avg: '$finalAmount' },
        deliveredOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
        },
        cancelledOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        }
      }
    }
  ]);
};

// Instance methods
orderSchema.methods.toJSON = function() {
  const order = this.toObject();
  delete order.__v;
  return order;
};

orderSchema.methods.updateStatus = function(newStatus, updatedBy = 'system') {
  this.status = newStatus;
  
  if (newStatus === 'delivered') {
    this.actualDeliveryTime = new Date();
  } else if (newStatus === 'cancelled') {
    this.cancelledAt = new Date();
    this.cancelledBy = updatedBy;
  }
  
  return this.save();
};

orderSchema.methods.canBeCancelled = function() {
  const cancelableStatuses = ['pending', 'confirmed'];
  return cancelableStatuses.includes(this.status);
};

orderSchema.methods.calculateRefundAmount = function() {
  if (!this.canBeCancelled()) {
    return 0;
  }
  
  // Refund policy: 100% for pending, 50% for confirmed
  if (this.status === 'pending') {
    return this.finalAmount;
  } else if (this.status === 'confirmed') {
    return this.finalAmount * 0.5;
  }
  
  return 0;
};

orderSchema.methods.addReview = function(rating, title, comment) {
  this.rating = rating;
  this.review = { title, comment };
  return this.save();
};

module.exports = mongoose.model('Order', orderSchema);
