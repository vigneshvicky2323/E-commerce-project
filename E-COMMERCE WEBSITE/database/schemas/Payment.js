const mongoose = require('mongoose');

// Payment schema
const paymentSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
    unique: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'inr',
    enum: ['inr', 'usd', 'eur', 'gbp']
  },
  paymentMethod: {
    type: {
      type: String,
      enum: ['card', 'upi', 'wallet', 'netbanking', 'cod'],
      required: true
    },
    details: {
      cardLast4: String,
      cardType: String,
      cardBrand: String,
      walletId: String,
      upiId: String,
      bankName: String,
      accountLast4: String
    }
  },
  paymentGateway: {
    provider: {
      type: String,
      enum: ['stripe', 'razorpay', 'paypal', 'phonepe', 'gpay'],
      required: true
    },
    transactionId: {
      type: String,
      required: true,
      trim: true
    },
    paymentIntentId: {
      type: String,
      trim: true
    },
    chargeId: {
      type: String,
      trim: true
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'succeeded', 'failed', 'cancelled', 'refunded'],
      required: true
    },
    failureCode: String,
    failureReason: String
  },
  gatewayResponse: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'succeeded', 'failed', 'refunded', 'partially_refunded'],
    default: 'pending'
  },
  processedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  },
  failureReason: {
    type: String,
    trim: true,
    maxlength: 500
  },
  refundedAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  refundTransactions: [{
    refundId: {
      type: String,
      required: true,
      trim: true
    },
    amount: {
      type: Number,
      required: true,
      min: 0
    },
    reason: {
      type: String,
      trim: true,
      maxlength: 300
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending'
    },
    processedAt: {
      type: Date
    },
    gatewayResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  }],
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  ipAddress: {
    type: String,
    trim: true
  },
  userAgent: {
    type: String,
    trim: true
  },
  sessionId: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Indexes for performance
paymentSchema.index({ order: 1 });
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ status: 1, createdAt: -1 });
paymentSchema.index({ 'paymentGateway.transactionId': 1 });
paymentSchema.index({ createdAt: -1 });
paymentSchema.index({ processedAt: -1 });

// Virtual fields
paymentSchema.virtual('isSuccessful').get(function() {
  return this.status === 'succeeded';
});

paymentSchema.virtual('isFailed').get(function() {
  return this.status === 'failed';
});

paymentSchema.virtual('isRefunded').get(function() {
  return this.status === 'refunded' || this.status === 'partially_refunded';
});

paymentSchema.virtual('isPending').get(function() {
  return this.status === 'pending' || this.status === 'processing';
});

paymentSchema.virtual('refundableAmount').get(function() {
  return this.amount - this.refundedAmount;
});

// Pre-save middleware
paymentSchema.pre('save', function(next) {
  // Set processed time when status changes to processing
  if (this.isModified('status') && this.status === 'processing' && !this.processedAt) {
    this.processedAt = new Date();
  }
  
  // Set completed time when status changes to succeeded
  if (this.isModified('status') && this.status === 'succeeded' && !this.completedAt) {
    this.completedAt = new Date();
  }
  
  next();
});

// Static methods
paymentSchema.statics.findByOrder = function(orderId) {
  return this.findOne({ order: orderId })
    .populate('user', 'name email')
    .populate('order', 'orderNumber totalAmount');
};

paymentSchema.statics.findByUser = function(userId, page = 1, limit = 10) {
  return this.find({ user: userId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('order', 'orderNumber totalAmount status');
};

paymentSchema.statics.findByStatus = function(status, page = 1, limit = 10) {
  return this.find({ status: status })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
};

paymentSchema.statics.findSuccessfulPayments = function(startDate, endDate) {
  const query = { 
    status: 'succeeded'
  };
  
  if (startDate && endDate) {
    query.createdAt = { $gte: startDate, $lte: endDate };
  }
  
  return this.find(query).sort({ createdAt: -1 });
};

paymentSchema.statics.getPaymentStats = function(startDate, endDate) {
  const matchStage = {
    createdAt: { $gte: startDate, $lte: endDate }
  };
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalPayments: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
        successfulPayments: {
          $sum: { $cond: [{ $eq: ['$status', 'succeeded'] }, 1, 0] }
        },
        failedPayments: {
          $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] }
        },
        refundedAmount: { $sum: '$refundedAmount' },
        averageOrderValue: { $avg: '$amount' }
      }
    },
    {
      $project: {
        _id: 0,
        totalPayments: 1,
        totalAmount: 1,
        successfulPayments: 1,
        failedPayments: 1,
        successRate: {
          $multiply: [
            { $divide: ['$successfulPayments', '$totalPayments'] },
            100
          ]
        },
        refundedAmount: 1,
        averageOrderValue: 1
      }
    }
  ]);
};

paymentSchema.statics.getPaymentMethodStats = function(startDate, endDate) {
  const matchStage = {
    status: 'succeeded',
    createdAt: { $gte: startDate, $lte: endDate }
  };
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$paymentMethod.type',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
        averageAmount: { $avg: '$amount' }
      }
    },
    { $sort: { count: -1 } }
  ]);
};

// Instance methods
paymentSchema.methods.toJSON = function() {
  const payment = this.toObject();
  delete payment.__v;
  
  // Hide sensitive information
  if (payment.paymentGateway && payment.paymentGateway.chargeId) {
    delete payment.paymentGateway.chargeId;
  }
  
  return payment;
};

paymentSchema.methods.processPayment = function(gatewayResponse) {
  this.paymentGateway.status = gatewayResponse.status;
  this.paymentGateway.transactionId = gatewayResponse.transactionId;
  this.paymentGateway.gatewayResponse = gatewayResponse;
  this.status = gatewayResponse.status === 'succeeded' ? 'succeeded' : 'failed';
  
  if (gatewayResponse.status === 'failed') {
    this.failureReason = gatewayResponse.failureReason;
    this.paymentGateway.failureCode = gatewayResponse.failureCode;
  }
  
  return this.save();
};

paymentSchema.methods.addRefund = function(refundAmount, reason) {
  this.refundedAmount += refundAmount;
  
  if (this.refundedAmount >= this.amount) {
    this.status = 'refunded';
  } else {
    this.status = 'partially_refunded';
  }
  
  this.refundTransactions.push({
    refundId: 'REF' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase(),
    amount: refundAmount,
    reason: reason,
    status: 'pending'
  });
  
  return this.save();
};

paymentSchema.methods.updateRefundStatus = function(refundId, status, gatewayResponse) {
  const refundTransaction = this.refundTransactions.id(refundId);
  if (refundTransaction) {
    refundTransaction.status = status;
    refundTransaction.processedAt = new Date();
    refundTransaction.gatewayResponse = gatewayResponse;
  }
  
  return this.save();
};

module.exports = mongoose.model('Payment', paymentSchema);
