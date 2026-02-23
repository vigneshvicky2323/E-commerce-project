const FoodItem = require('../models/FoodItem');

// Get all food items
exports.getAllFoodItems = async (req, res) => {
  try {
    const foodItems = await FoodItem.find().sort({ name: 1 });
    
    res.json({
      success: true,
      data: foodItems,
      count: foodItems.length
    });
  } catch (error) {
    console.error('Get all food items error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching food items',
      error: error.message
    });
  }
};

// Get food items by restaurant
exports.getFoodItemsByRestaurant = async (req, res) => {
  try {
    const foodItems = await FoodItem.find({ 
      restaurant: req.params.restaurantId 
    }).sort({ category: 1, name: 1 });
    
    res.json({
      success: true,
      data: foodItems,
      count: foodItems.length
    });
  } catch (error) {
    console.error('Get food items by restaurant error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching food items',
      error: error.message
    });
  }
};

// Get food item by ID
exports.getFoodItemById = async (req, res) => {
  try {
    const foodItem = await FoodItem.findById(req.params.id);
    
    if (!foodItem) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }
    
    res.json({
      success: true,
      data: foodItem
    });
  } catch (error) {
    console.error('Get food item by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching food item',
      error: error.message
    });
  }
};

// Create new food item
exports.createFoodItem = async (req, res) => {
  try {
    const { name, description, price, category, image, restaurant, isVeg, ingredients, nutritionInfo } = req.body;
    
    const newFoodItem = new FoodItem({
      name,
      description,
      price,
      category,
      image,
      restaurant,
      isVeg,
      ingredients,
      nutritionInfo
    });
    
    const savedFoodItem = await newFoodItem.save();
    
    res.status(201).json({
      success: true,
      data: savedFoodItem,
      message: 'Food item created successfully'
    });
  } catch (error) {
    console.error('Create food item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating food item',
      error: error.message
    });
  }
};

// Update food item
exports.updateFoodItem = async (req, res) => {
  try {
    const updatedFoodItem = await FoodItem.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!updatedFoodItem) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }
    
    res.json({
      success: true,
      data: updatedFoodItem,
      message: 'Food item updated successfully'
    });
  } catch (error) {
    console.error('Update food item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating food item',
      error: error.message
    });
  }
};

// Delete food item
exports.deleteFoodItem = async (req, res) => {
  try {
    const deletedFoodItem = await FoodItem.findByIdAndDelete(req.params.id);
    
    if (!deletedFoodItem) {
      return res.status(404).json({
        success: false,
        message: 'Food item not found'
      });
    }
    
    res.json({
      success: true,
      data: deletedFoodItem,
      message: 'Food item deleted successfully'
    });
  } catch (error) {
    console.error('Delete food item error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting food item',
      error: error.message
    });
  }
};

// Search food items
exports.searchFoodItems = async (req, res) => {
  try {
    const { query, category, isVeg, restaurant } = req.query;
    
    let searchQuery = {};
    
    if (query) {
      searchQuery.name = { $regex: query, $options: 'i' };
    }
    
    if (category) {
      searchQuery.category = category;
    }
    
    if (isVeg !== undefined) {
      searchQuery.isVeg = isVeg === 'true';
    }
    
    if (restaurant) {
      searchQuery.restaurant = restaurant;
    }
    
    const foodItems = await FoodItem.find(searchQuery).sort({ name: 1 });
    
    res.json({
      success: true,
      data: foodItems,
      count: foodItems.length
    });
  } catch (error) {
    console.error('Search food items error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching food items',
      error: error.message
    });
  }
};
