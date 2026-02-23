const mongoose = require('mongoose');

// Notification schema
const notificationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['order_status', 'promotion', 'restaurant', 'loyalty_points', 'system', 'payment'],
    required: true
  },
  title: {
    type: String,
    trim: true,
    maxlength: 100
  },
  message: {
    type: String,
    trim: true,
    required: true,
    maxlength: 500
  },
  data: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  read: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  actionUrl: {
    type: String,
    trim: true
  },
  actionText: {
    type: String,
    trim: true,
    maxlength: 50
  },
  imageUrl: {
    type: String,
    trim: true
  },
  expiresAt: {
    type: Date
  },
  isSilent: {
    type: Boolean,
    default: false
  },
  category: {
    type: String,
    enum: ['order', 'promotion', 'account', 'system', 'social'],
    default: 'system'
  },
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
  }
}, {
  timestamps: true
});

// Indexes for performance
notificationSchema.index({ user: 1, read: 1, createdAt: -1 });
notificationSchema.index({ user: 1, type: 1, createdAt: -1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
notificationSchema.index({ priority: -1, createdAt: -1 });
notificationSchema.index({ category: 1, createdAt: -1 });

// Virtual fields
notificationSchema.virtual('isExpired').get(function() {
  return this.expiresAt && this.expiresAt < Date.now();
});

notificationSchema.virtual('isUnread').get(function() {
  return !this.read;
});

notificationSchema.virtual('isActionable').get(function() {
  return this.actionUrl && this.actionText;
});

// Pre-save middleware
notificationSchema.pre('save', function(next) {
  // Ensure consistent data format
  if (this.message) {
    this.message = this.message.trim();
  }
  if (this.title) {
    this.title = this.title.trim();
  }
  
  // Auto-expire notifications after 30 days if not set
  if (!this.expiresAt) {
    this.expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }
  
  next();
});

// Static methods
notificationSchema.statics.findByUser = function(userId, page = 1, limit = 10) {
  return this.find({ 
    user: userId,
    expiresAt: { $gt: Date.now() }
  })
    .sort({ priority: -1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
};

notificationSchema.statics.findUnreadByUser = function(userId, limit = 10) {
  return this.find({ 
    user: userId,
    read: false,
    expiresAt: { $gt: Date.now() }
  })
    .sort({ priority: -1, createdAt: -1 })
    .limit(limit);
};

notificationSchema.statics.findByType = function(userId, type, page = 1, limit = 10) {
  return this.find({ 
    user: userId,
    type: type,
    expiresAt: { $gt: Date.now() }
  })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
};

notificationSchema.statics.findByCategory = function(userId, category, page = 1, limit = 10) {
  return this.find({ 
    user: userId,
    category: category,
    expiresAt: { $gt: Date.now() }
  })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
};

notificationSchema.statics.getUnreadCount = function(userId) {
  return this.countDocuments({ 
    user: userId,
    read: false,
    expiresAt: { $gt: Date.now() }
  });
};

notificationSchema.statics.markAllAsRead = function(userId) {
  return this.updateMany(
    { user: userId, read: false },
    { read: true, readAt: new Date() }
  );
};

notificationSchema.statics.deleteExpired = function() {
  return this.deleteMany({
    expiresAt: { $lt: Date.now() }
  });
};

notificationSchema.statics.getNotificationStats = function(userId, startDate, endDate) {
  const matchStage = {
    user: userId,
    createdAt: { $gte: startDate, $lte: endDate }
  };
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalNotifications: { $sum: 1 },
        unreadNotifications: {
          $sum: { $cond: [{ $eq: ['$read', false] }, 1, 0] }
        },
        notificationsByType: {
          $push: {
            type: '$type',
            count: 1
          }
        },
        notificationsByPriority: {
          $push: {
            priority: '$priority',
            count: 1
          }
        }
      }
    },
    {
      $project: {
        _id: 0,
        totalNotifications: 1,
        unreadNotifications: 1,
        typeBreakdown: {
          $arrayToObject: {
            input: '$notificationsByType',
            k: '$type',
            v: '$count'
          }
        },
        priorityBreakdown: {
          $arrayToObject: {
            input: '$notificationsByPriority',
            k: '$priority',
            v: '$count'
          }
        }
      }
    }
  ]);
};

// Instance methods
notificationSchema.methods.toJSON = function() {
  const notification = this.toObject();
  delete notification.__v;
  return notification;
};

notificationSchema.methods.markAsRead = function() {
  this.read = true;
  this.readAt = new Date();
  return this.save();
};

notificationSchema.methods.markAsUnread = function() {
  this.read = false;
  this.readAt = undefined;
  return this.save();
};

notificationSchema.methods.extendExpiry = function(days = 7) {
  this.expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return this.save();
};

notificationSchema.methods.isExpired = function() {
  return this.expiresAt && this.expiresAt < Date.now();
};

notificationSchema.methods.canBeDeleted = function(userId) {
  return this.user.toString() === userId.toString();
};

module.exports = mongoose.model('Notification', notificationSchema);
