const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Database seeding script
const seedData = async () => {
  try {
    // Clear existing data
    await mongoose.connection.db.dropDatabase();
    console.log('Database cleared');

    // Seed restaurants
    const restaurants = [
      {
        name: 'VK Biryani House',
        cuisine: 'Biryani, North Indian, Mughlai',
        rating: 4.3,
        deliveryTime: '25-30 min',
        deliveryFee: 'Free Delivery',
        minOrder: 199,
        isVeg: false,
        isPromoted: true,
        discount: '20% OFF',
        priceRange: 'mid-range',
        image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400'
      },
      {
        name: 'Green Garden Pure Veg',
        cuisine: 'North Indian, Chinese, South Indian',
        rating: 4.5,
        deliveryTime: '30-35 min',
        deliveryFee: '₹40 Delivery',
        minOrder: 149,
        isVeg: true,
        isPromoted: false,
        discount: '15% OFF',
        priceRange: 'budget',
        image: 'https://images.unsplash.com/photo-1544025162-d56694294a6b?w=400'
      },
      {
        name: 'Chinese Wok Express',
        cuisine: 'Chinese, Thai, Asian',
        rating: 4.2,
        deliveryTime: '20-25 min',
        deliveryFee: '₹30 Delivery',
        minOrder: 199,
        isVeg: false,
        isPromoted: true,
        discount: '25% OFF',
        priceRange: 'mid-range',
        image: 'https://images.unsplash.com/photo-1565299572157-3b53f3728ab?w=400'
      },
      {
        name: 'Pizza Paradise',
        cuisine: 'Italian, Pizza, Fast Food',
        rating: 4.6,
        deliveryTime: '35-40 min',
        deliveryFee: 'Free Delivery',
        minOrder: 299,
        isVeg: false,
        isPromoted: true,
        discount: 'Buy 1 Get 1',
        priceRange: 'premium',
        image: 'https://images.unsplash.com/photo-1565299572157-3b53f3728ab?w=400'
      }
    ];

    const Restaurant = require('../models/Restaurant');
    await Restaurant.insertMany(restaurants);
    console.log('Restaurants seeded successfully');

    // Seed food items
    const foodItems = [
      {
        name: 'Chicken Biryani',
        description: 'Authentic Hyderabadi style chicken biryani with aromatic basmati rice',
        price: 280,
        category: 'Biryani',
        image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400',
        restaurant: restaurants[0]._id,
        isVeg: false,
        ingredients: ['Chicken', 'Basmati Rice', 'Onions', 'Tomatoes', 'Spices'],
        nutritionInfo: {
          calories: 450,
          protein: '25g',
          carbs: '45g',
          fat: '18g'
        }
      },
      {
        name: 'Veg Biryani',
        description: 'Delicious vegetarian biryani with fresh vegetables and aromatic rice',
        price: 220,
        category: 'Biryani',
        image: 'https://images.unsplash.com/photo-1544025162-d56694294a6b?w=400',
        restaurant: restaurants[1]._id,
        isVeg: true,
        ingredients: ['Basmati Rice', 'Vegetables', 'Onions', 'Tomatoes', 'Spices'],
        nutritionInfo: {
          calories: 350,
          protein: '8g',
          carbs: '55g',
          fat: '12g'
        }
      },
      {
        name: 'Noodles',
        description: 'Stir-fried noodles with vegetables and soy sauce',
        price: 180,
        category: 'Chinese',
        image: 'https://images.unsplash.com/photo-1565299572157-3b53f3728ab?w=400',
        restaurant: restaurants[2]._id,
        isVeg: true,
        ingredients: ['Noodles', 'Vegetables', 'Soy Sauce', 'Onions'],
        nutritionInfo: {
          calories: 280,
          protein: '6g',
          carbs: '48g',
          fat: '8g'
        }
      },
      {
        name: 'Pizza Margherita',
        description: 'Classic Italian pizza with tomato sauce, mozzarella, and fresh basil',
        price: 320,
        category: 'Pizza',
        image: 'https://images.unsplash.com/photo-1565299572157-3b53f3728ab?w=400',
        restaurant: restaurants[3]._id,
        isVeg: true,
        ingredients: ['Pizza Dough', 'Tomato Sauce', 'Mozzarella', 'Fresh Basil'],
        nutritionInfo: {
          calories: 420,
          protein: '15g',
          carbs: '52g',
          fat: '16g'
        }
      }
    ];

    const FoodItem = require('../models/FoodItem');
    await FoodItem.insertMany(foodItems);
    console.log('Food items seeded successfully');

    // Seed admin user
    const User = require('../models/User');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);
    
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@vkfoodhub.com',
      password: hashedPassword,
      phone: '+91 98765 43210',
      memberSince: new Date().toISOString(),
      memberLevel: 'Platinum',
      loyaltyPoints: 10000,
      totalOrders: 0,
      totalSpent: 0
    });

    await adminUser.save();
    console.log('Admin user seeded successfully');

    console.log('Database seeding completed successfully!');
    
  } catch (error) {
    console.error('Seeding error:', error);
  }
};

module.exports = { seedData };
