const mongoose = require('mongoose');

// Restaurant schema
const restaurantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500
  },
  cuisine: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  deliveryTime: {
    type: String,
    required: true,
    trim: true
  },
  deliveryFee: {
    type: String,
    required: true,
    trim: true
  },
  minOrder: {
    type: Number,
    required: true,
    min: 0
  },
  image: {
    type: String,
    required: true,
    trim: true
  },
  images: [{
    type: String,
    trim: true
  }],
  isVeg: {
    type: Boolean,
    default: false
  },
  isPromoted: {
    type: Boolean,
    default: false
  },
  discount: {
    type: String,
    trim: true,
    maxlength: 50
  },
  priceRange: {
    type: String,
    enum: ['budget', 'mid-range', 'premium'],
    default: 'mid-range'
  },
  address: {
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
    }
  },
  contact: {
    phone: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },
    website: {
      type: String,
      trim: true
    }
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
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for performance
restaurantSchema.index({ name: 1 });
restaurantSchema.index({ cuisine: 1 });
restaurantSchema.index({ rating: -1 });
restaurantSchema.index({ isPromoted: -1, rating: -1 });
restaurantSchema.index({ 'address.coordinates': '2dsphere' });
restaurantSchema.index({ isActive: 1 });

// Virtual fields
restaurantSchema.virtual('averageRating').get(function() {
  return this.rating;
});

restaurantSchema.virtual('isAvailable').get(function() {
  return this.isActive;
});

// Pre-save middleware
restaurantSchema.pre('save', function(next) {
  // Ensure consistent data format
  if (this.name) {
    this.name = this.name.trim();
  }
  if (this.cuisine) {
    this.cuisine = this.cuisine.trim();
  }
  next();
});

// Static methods
restaurantSchema.statics.findByCuisine = function(cuisine) {
  return this.find({ cuisine: new RegExp(cuisine, 'i') });
};

restaurantSchema.statics.findByRating = function(minRating) {
  return this.find({ rating: { $gte: minRating } });
};

restaurantSchema.statics.findPromoted = function() {
  return this.find({ isPromoted: true, isActive: true });
};

restaurantSchema.statics.searchRestaurants = function(query) {
  return this.find({
    $or: [
      { name: new RegExp(query, 'i') },
      { cuisine: new RegExp(query, 'i') }
    ]
  });
};

// Instance methods
restaurantSchema.methods.toJSON = function() {
  const restaurant = this.toObject();
  delete restaurant.__v;
  return restaurant;
};

restaurantSchema.methods.updateRating = function(newRating) {
  this.rating = newRating;
  return this.save();
};

restaurantSchema.methods.togglePromotion = function() {
  this.isPromoted = !this.isPromoted;
  return this.save();
};

module.exports = mongoose.model('Restaurant', restaurantSchema);
