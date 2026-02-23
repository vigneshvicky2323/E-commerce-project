const mongoose = require('mongoose');

// Analytics schema
const analyticsSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['revenue', 'orders', 'users', 'restaurants', 'popular_items', 'user_behavior', 'performance'],
    required: true
  },
  period: {
    type: String,
    enum: ['hourly', 'daily', 'weekly', 'monthly', 'yearly'],
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  generatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for performance
analyticsSchema.index({ type: 1, period: 1, date: -1 });
analyticsSchema.index({ date: -1 });
analyticsSchema.index({ generatedAt: -1 });

// Static methods
analyticsSchema.statics.getRevenueAnalytics = function(startDate, endDate, period = 'daily') {
  const matchStage = {
    date: { $gte: startDate, $lte: endDate }
  };
  
  return this.aggregate([
    { $match: { ...matchStage, type: 'revenue', period } },
    { $sort: { date: -1 } }
  ]);
};

analyticsSchema.statics.getOrderAnalytics = function(startDate, endDate, period = 'daily') {
  const matchStage = {
    date: { $gte: startDate, $lte: endDate }
  };
  
  return this.aggregate([
    { $match: { ...matchStage, type: 'orders', period } },
    { $sort: { date: -1 } }
  ]);
};

analyticsSchema.statics.getUserAnalytics = function(startDate, endDate, period = 'daily') {
  const matchStage = {
    date: { $gte: startDate, $lte: endDate }
  };
  
  return this.aggregate([
    { $match: { ...matchStage, type: 'users', period } },
    { $sort: { date: -1 } }
  ]);
};

analyticsSchema.statics.getRestaurantAnalytics = function(startDate, endDate, period = 'daily') {
  const matchStage = {
    date: { $gte: startDate, $lte: endDate }
  };
  
  return this.aggregate([
    { $match: { ...matchStage, type: 'restaurants', period } },
    { $sort: { date: -1 } }
  ]);
};

analyticsSchema.statics.getPopularItemsAnalytics = function(startDate, endDate, period = 'daily') {
  const matchStage = {
    date: { $gte: startDate, $lte: endDate }
  };
  
  return this.aggregate([
    { $match: { ...matchStage, type: 'popular_items', period } },
    { $sort: { date: -1 } }
  ]);
};

analyticsSchema.statics.getUserBehaviorAnalytics = function(startDate, endDate, period = 'daily') {
  const matchStage = {
    date: { $gte: startDate, $lte: endDate }
  };
  
  return this.aggregate([
    { $match: { ...matchStage, type: 'user_behavior', period } },
    { $sort: { date: -1 } }
  ]);
};

analyticsSchema.statics.getPerformanceAnalytics = function(startDate, endDate, period = 'daily') {
  const matchStage = {
    date: { $gte: startDate, $lte: endDate }
  };
  
  return this.aggregate([
    { $match: { ...matchStage, type: 'performance', period } },
    { $sort: { date: -1 } }
  ]);
};

analyticsSchema.statics.generateRevenueAnalytics = function(startDate, endDate) {
  const Order = require('../models/Order');
  
  return Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate },
        status: 'delivered'
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        },
        totalRevenue: { $sum: '$finalAmount' },
        totalOrders: { $sum: 1 },
        averageOrderValue: { $avg: '$finalAmount' },
        uniqueCustomers: { $addToSet: '$user' }
      }
    },
    {
      $project: {
        _id: 0,
        date: {
          $dateFromParts: ['$_id.year', '$_id.month', '$_id.day', 0, 0, 0]
        },
        totalRevenue: 1,
        totalOrders: 1,
        averageOrderValue: { $round: ['$averageOrderValue', 2] },
        uniqueCustomers: { $size: '$uniqueCustomers' }
      }
    }
  ]);
};

analyticsSchema.statics.generateOrderAnalytics = function(startDate, endDate) {
  const Order = require('../models/Order');
  
  return Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' }
        },
        totalOrders: { $sum: 1 },
        pendingOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
        },
        confirmedOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
        },
        deliveredOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
        },
        cancelledOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        }
      }
    },
    {
      $project: {
        _id: 0,
        date: {
          $dateFromParts: ['$_id.year', '$_id.month', '$_id.day', 0, 0, 0]
        },
        totalOrders: 1,
        pendingOrders: 1,
        confirmedOrders: 1,
        deliveredOrders: 1,
        cancelledOrders: 1,
        completionRate: {
          $multiply: [
            { $divide: ['$deliveredOrders', '$totalOrders'] },
            100
          ]
        }
      }
    }
  ]);
};

analyticsSchema.statics.generateUserAnalytics = function(startDate, endDate) {
  const User = require('../models/User');
  const Order = require('../models/Order');
  
  return User.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $lookup: {
        from: 'orders',
        localField: '_id',
        foreignField: 'user',
        as: 'userOrders'
      }
    },
    {
      $project: {
        _id: 0,
        date: {
          $dateFromParts: [{ $year: '$createdAt' }, { $month: '$createdAt' }, { $dayOfMonth: '$createdAt' }, 0, 0, 0]
        },
        totalUsers: { $sum: 1 },
        activeUsers: {
          $sum: { $cond: [{ $gt: [{ $size: '$userOrders' }, 0] }, 1, 0] }
        },
        newUsers: { $sum: 1 }
      }
    }
  ]);
};

analyticsSchema.statics.generatePopularItemsAnalytics = function(startDate, endDate) {
  const Order = require('../models/Order');
  
  return Order.aggregate([
    {
      $match: {
        createdAt: { $gte: startDate, $lte: endDate },
        status: 'delivered'
      }
    },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.foodItem',
        totalSold: { $sum: '$items.quantity' },
        totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
        orderCount: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'fooditems',
        localField: '_id',
        foreignField: '_id',
        as: 'foodItemDetails'
      }
    },
    {
      $sort: { totalSold: -1 }
    },
    {
      $limit: 20
    },
    {
      $project: {
        _id: 0,
        foodItemId: '$_id',
        name: { $arrayElemAt: ['$foodItemDetails.name', 0] },
        category: { $arrayElemAt: ['$foodItemDetails.category', 0] },
        totalSold: 1,
        totalRevenue: 1,
        orderCount: 1,
        averagePrice: { $divide: ['$totalRevenue', '$totalSold'] }
      }
    }
  ]);
};

analyticsSchema.statics.saveAnalytics = function(type, period, date, data, metadata = {}) {
  return this.create({
    type,
    period,
    date,
    data,
    metadata,
    generatedAt: new Date()
  });
};

analyticsSchema.statics.cleanupOldAnalytics = function(daysToKeep = 365) {
  const cutoffDate = new Date(Date.now() - daysToKeep * 24 * 60 * 60 * 1000);
  
  return this.deleteMany({
    generatedAt: { $lt: cutoffDate }
  });
};

module.exports = mongoose.model('Analytics', analyticsSchema);
