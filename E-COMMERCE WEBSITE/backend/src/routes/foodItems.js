const express = require('express');
const FoodItem = require('../models/FoodItem');
const Restaurant = require('../models/Restaurant');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/food-items
// @desc    Get all food items (with filters)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { restaurant, category, isAvailable, search } = req.query;
    let query = {};

    if (restaurant) {
      query.restaurant = restaurant;
    }

    if (category) {
      query.category = category;
    }

    if (isAvailable !== undefined) {
      query.isAvailable = isAvailable === 'true';
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const foodItems = await FoodItem.find(query)
      .populate('restaurant', 'name')
      .sort({ name: 1 });

    res.json({
      success: true,
      count: foodItems.length,
      data: foodItems
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   POST /api/food-items
// @desc    Create food item
// @access  Private (Restaurant owner)
router.post('/', protect, authorize('restaurant', 'admin'), async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user.id });
    
    if (!restaurant && req.user.role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'You must create a restaurant first'
      });
    }

    const foodItem = await FoodItem.create({
      ...req.body,
      restaurant: restaurant ? restaurant._id : req.body.restaurant
    });

    res.status(201).json({
      success: true,
      data: foodItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   PUT /api/food-items/:id
// @desc    Update food item
// @access  Private (Restaurant owner or Admin)
router.put('/:id', protect, async (req, res) => {
  try {
    const foodItem = await FoodItem.findById(req.params.id)
      .populate('restaurant');

    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }

    // Check ownership
    if (foodItem.restaurant.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    const updatedItem = await FoodItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      data: updatedItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
