const mongoose = require('mongoose');

// Food Item schema
const foodItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  category: {
    type: String,
    required: true,
    trim: true,
    maxlength: 50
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
  restaurant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Restaurant',
    required: true
  },
  isVeg: {
    type: Boolean,
    default: false
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  ingredients: [{
    type: String,
    trim: true
  }],
  nutritionInfo: {
    calories: {
      type: Number,
      min: 0
    },
    protein: {
      type: String,
      trim: true
    },
    carbs: {
      type: String,
      trim: true
    },
    fat: {
      type: String,
      trim: true
    },
    fiber: {
      type: String,
      trim: true
    },
    sodium: {
      type: String,
      trim: true
    },
    allergens: [{
      type: String,
      trim: true
    }]
  },
  dietaryTags: [{
    type: String,
    trim: true,
    enum: ['gluten-free', 'dairy-free', 'vegan', 'keto', 'low-carb', 'sugar-free']
  }],
  preparationTime: {
    type: Number,
    min: 0,
    default: 15
  },
  spiceLevel: {
    type: String,
    enum: ['mild', 'medium', 'hot', 'extra-hot'],
    default: 'medium'
  },
  servingSize: {
    type: String,
    trim: true,
    maxlength: 50
  },
  customizations: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    options: [{
      type: String,
      required: true,
      trim: true
    }],
    additionalPrice: {
      type: Number,
      default: 0,
      min: 0
    }
  }],
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  reviewCount: {
    type: Number,
    default: 0,
    min: 0
  },
  orderCount: {
    type: Number,
    default: 0,
    min: 0
  },
  tags: [{
    type: String,
    trim: true
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for performance
foodItemSchema.index({ name: 1, restaurant: 1 });
foodItemSchema.index({ category: 1, restaurant: 1 });
foodItemSchema.index({ isVeg: 1, restaurant: 1 });
foodItemSchema.index({ price: 1, restaurant: 1 });
foodItemSchema.index({ isActive: 1, restaurant: 1 });
foodItemSchema.index({ rating: -1, restaurant: 1 });
foodItemSchema.index({ orderCount: -1, restaurant: 1 });
foodItemSchema.index({ dietaryTags: 1 });

// Virtual fields
foodItemSchema.virtual('averageRating').get(function() {
  return this.rating;
});

foodItemSchema.virtual('isPopular').get(function() {
  return this.orderCount > 10;
});

foodItemSchema.virtual('hasCustomizations').get(function() {
  return this.customizations && this.customizations.length > 0;
});

// Pre-save middleware
foodItemSchema.pre('save', function(next) {
  // Ensure consistent data format
  if (this.name) {
    this.name = this.name.trim();
  }
  if (this.category) {
    this.category = this.category.trim();
  }
  
  // Update search tags
  this.tags = [
    this.name.toLowerCase(),
    this.category.toLowerCase(),
    ...(this.dietaryTags || [])
  ];
  
  next();
});

// Static methods
foodItemSchema.statics.findByRestaurant = function(restaurantId) {
  return this.find({ 
    restaurant: restaurantId,
    isActive: true 
  }).sort({ category: 1, name: 1 });
};

foodItemSchema.statics.findByCategory = function(restaurantId, category) {
  return this.find({ 
    restaurant: restaurantId,
    category: category,
    isActive: true 
  }).sort({ name: 1 });
};

foodItemSchema.statics.findVegetarian = function(restaurantId) {
  return this.find({ 
    restaurant: restaurantId,
    isVeg: true,
    isActive: true 
  }).sort({ name: 1 });
};

foodItemSchema.statics.findByPriceRange = function(restaurantId, minPrice, maxPrice) {
  return this.find({ 
    restaurant: restaurantId,
    price: { $gte: minPrice, $lte: maxPrice },
    isActive: true 
  }).sort({ price: 1 });
};

foodItemSchema.statics.searchFoodItems = function(restaurantId, query) {
  return this.find({
    restaurant: restaurantId,
    isActive: true,
    $or: [
      { name: new RegExp(query, 'i') },
      { category: new RegExp(query, 'i') },
      { tags: new RegExp(query, 'i') },
      { ingredients: new RegExp(query, 'i') }
    ]
  }).sort({ rating: -1, orderCount: -1 });
};

foodItemSchema.statics.findPopular = function(restaurantId, limit = 10) {
  return this.find({ 
    restaurant: restaurantId,
    isActive: true 
  }).sort({ orderCount: -1, rating: -1 })
    .limit(limit);
};

foodItemSchema.statics.findByDietaryTag = function(restaurantId, tag) {
  return this.find({ 
    restaurant: restaurantId,
    dietaryTags: tag,
    isActive: true 
  }).sort({ name: 1 });
};

// Instance methods
foodItemSchema.methods.toJSON = function() {
  const foodItem = this.toObject();
  delete foodItem.__v;
  return foodItem;
};

foodItemSchema.methods.updateRating = function(newRating) {
  this.rating = newRating;
  return this.save();
};

foodItemSchema.methods.incrementOrderCount = function() {
  this.orderCount += 1;
  return this.save();
};

foodItemSchema.methods.addReview = function(rating) {
  this.reviewCount += 1;
  // Calculate new average rating
  this.rating = ((this.rating * (this.reviewCount - 1)) + rating) / this.reviewCount;
  return this.save();
};

foodItemSchema.methods.toggleAvailability = function() {
  this.isAvailable = !this.isAvailable;
  return this.save();
};

foodItemSchema.methods.addDietaryTag = function(tag) {
  if (!this.dietaryTags.includes(tag)) {
    this.dietaryTags.push(tag);
    return this.save();
  }
  return this;
};

foodItemSchema.methods.removeDietaryTag = function(tag) {
  this.dietaryTags = this.dietaryTags.filter(t => t !== tag);
  return this.save();
};

module.exports = mongoose.model('FoodItem', foodItemSchema);
