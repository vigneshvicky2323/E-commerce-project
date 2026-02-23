const mongoose = require('mongoose');

// Review schema
const reviewSchema = new mongoose.Schema({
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
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  title: {
    type: String,
    trim: true,
    maxlength: 100,
    required: true
  },
  comment: {
    type: String,
    trim: true,
    maxlength: 1000,
    required: true
  },
  images: [{
    type: String,
    trim: true,
    validate: {
      validator: function(url) {
        return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(url);
      },
      message: 'Please provide valid image URLs'
    }
  }],
  helpfulVotes: {
    type: Number,
    default: 0,
    min: 0
  },
  notHelpfulVotes: {
    type: Number,
    default: 0,
    min: 0
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  response: {
    text: {
      type: String,
      trim: true,
      maxlength: 1000
    },
    respondedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    respondedAt: {
      type: Date
    }
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'flagged'],
    default: 'pending'
  },
  flaggedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  flagReason: {
    type: String,
    trim: true,
    maxlength: 300
  },
  moderationNotes: {
    type: String,
    trim: true,
    maxlength: 500
  },
  moderatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  moderatedAt: {
    type: Date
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
reviewSchema.index({ restaurant: 1, rating: -1 });
reviewSchema.index({ user: 1, createdAt: -1 });
reviewSchema.index({ order: 1 });
reviewSchema.index({ status: 1, createdAt: -1 });
reviewSchema.index({ rating: -1, createdAt: -1 });
reviewSchema.index({ helpfulVotes: -1, notHelpfulVotes: -1 });

// Virtual fields
reviewSchema.virtual('totalVotes').get(function() {
  return this.helpfulVotes + this.notHelpfulVotes;
});

reviewSchema.virtual('helpfulnessRatio').get(function() {
  if (this.totalVotes === 0) return 0;
  return this.helpfulVotes / this.totalVotes;
});

reviewSchema.virtual('isPositive').get(function() {
  return this.rating >= 4;
});

reviewSchema.virtual('isNegative').get(function() {
  return this.rating <= 2;
});

// Pre-save middleware
reviewSchema.pre('save', function(next) {
  // Ensure consistent data format
  if (this.title) {
    this.title = this.title.trim();
  }
  if (this.comment) {
    this.comment = this.comment.trim();
  }
  
  // Auto-approve verified reviews
  if (this.isVerified && this.status === 'pending') {
    this.status = 'approved';
  }
  
  next();
});

// Static methods
reviewSchema.statics.findByRestaurant = function(restaurantId, page = 1, limit = 10) {
  return this.find({ 
    restaurant: restaurantId,
    status: 'approved'
  })
    .sort({ rating: -1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('user', 'name profilePicture')
    .populate('response.respondedBy', 'name');
};

reviewSchema.statics.findByUser = function(userId, page = 1, limit = 10) {
  return this.find({ user: userId })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('restaurant', 'name image');
};

reviewSchema.statics.findPendingReviews = function(page = 1, limit = 10) {
  return this.find({ status: 'pending' })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('user', 'name email')
    .populate('restaurant', 'name');
};

reviewSchema.statics.getRestaurantRating = function(restaurantId) {
  return this.aggregate([
    { $match: { restaurant: restaurantId, status: 'approved' } },
    {
      $group: {
        _id: '$restaurant',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
        ratingDistribution: {
          $push: '$rating'
        }
      }
    },
    {
      $project: {
        _id: 0,
        averageRating: { $round: ['$averageRating', 2] },
        totalReviews: 1,
        ratingDistribution: 1
      }
    }
  ]);
};

reviewSchema.statics.getUserReviewStats = function(userId) {
  return this.aggregate([
    { $match: { user: userId, status: 'approved' } },
    {
      $group: {
        _id: '$user',
        totalReviews: { $sum: 1 },
        averageRating: { $avg: '$rating' },
        helpfulVotes: { $sum: '$helpfulVotes' },
        restaurantsReviewed: { $addToSet: '$restaurant' }
      }
    },
    {
      $project: {
        _id: 0,
        totalReviews: 1,
        averageRating: { $round: ['$averageRating', 2] },
        helpfulVotes: 1,
        restaurantsCount: { $size: '$restaurantsReviewed' }
      }
    }
  ]);
};

reviewSchema.statics.getTopReviews = function(limit = 10) {
  return this.find({ status: 'approved' })
    .sort({ helpfulVotes: -1, rating: -1 })
    .limit(limit)
    .populate('user', 'name profilePicture')
    .populate('restaurant', 'name image');
};

reviewSchema.statics.searchReviews = function(query, page = 1, limit = 10) {
  return this.find({
    status: 'approved',
    $or: [
      { title: new RegExp(query, 'i') },
      { comment: new RegExp(query, 'i') }
    ]
  })
    .sort({ rating: -1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate('user', 'name profilePicture')
    .populate('restaurant', 'name image');
};

// Instance methods
reviewSchema.methods.toJSON = function() {
  const review = this.toObject();
  delete review.__v;
  return review;
};

reviewSchema.methods.addHelpfulVote = function() {
  this.helpfulVotes += 1;
  return this.save();
};

reviewSchema.methods.addNotHelpfulVote = function() {
  this.notHelpfulVotes += 1;
  return this.save();
};

reviewSchema.methods.addResponse = function(responseText, respondedBy) {
  this.response = {
    text: responseText,
    respondedBy: respondedBy,
    respondedAt: new Date()
  };
  return this.save();
};

reviewSchema.methods.approveReview = function(moderatedBy, notes) {
  this.status = 'approved';
  this.moderatedBy = moderatedBy;
  this.moderationNotes = notes;
  this.moderatedAt = new Date();
  return this.save();
};

reviewSchema.methods.rejectReview = function(moderatedBy, notes) {
  this.status = 'rejected';
  this.moderatedBy = moderatedBy;
  this.moderationNotes = notes;
  this.moderatedAt = new Date();
  return this.save();
};

reviewSchema.methods.flagReview = function(flaggedBy, reason) {
  this.status = 'flagged';
  this.flaggedBy = flaggedBy;
  this.flagReason = reason;
  return this.save();
};

module.exports = mongoose.model('Review', reviewSchema);
