const express = require('express');
const Order = require('../models/Order');
const Restaurant = require('../models/Restaurant');
const FoodItem = require('../models/FoodItem');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/orders
// @desc    Create new order
// @access  Private (User)
router.post('/', protect, authorize('user'), async (req, res) => {
  try {
    const { restaurantId, items, deliveryAddress, paymentMethod, specialInstructions } = req.body;

    // Validate restaurant
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant || !restaurant.isOpen) {
      return res.status(400).json({
        success: false,
        message: 'Restaurant not available'
      });
    }

    // Calculate totals
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const foodItem = await FoodItem.findById(item.foodItemId);
      if (!foodItem || !foodItem.isAvailable) {
        return res.status(400).json({
          success: false,
          message: `Item ${item.foodItemId} is not available`
        });
      }

      const itemTotal = foodItem.price * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        foodItem: foodItem._id,
        name: foodItem.name,
        price: foodItem.price,
        quantity: item.quantity,
        specialInstructions: item.specialInstructions
      });
    }

    // Check minimum order
    if (subtotal < restaurant.minimumOrder) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount is $${restaurant.minimumOrder}`
      });
    }

    const deliveryFee = restaurant.deliveryFee || 0;
    const tax = subtotal * 0.1; // 10% tax
    const total = subtotal + deliveryFee + tax;

    // Create order
    const order = await Order.create({
      customer: req.user.id,
      restaurant: restaurantId,
      items: orderItems,
      subtotal,
      deliveryFee,
      tax,
      total,
      deliveryAddress,
      restaurantLocation: restaurant.address.coordinates,
      paymentMethod: paymentMethod || 'online',
      specialInstructions
    });

    // Populate order details
    await order.populate('restaurant', 'name address phone');
    await order.populate('customer', 'name phone email');

    res.status(201).json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/orders
// @desc    Get orders (filtered by role)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    let query = {};

    // Filter based on user role
    if (req.user.role === 'user') {
      query.customer = req.user.id;
    } else if (req.user.role === 'restaurant') {
      const restaurant = await Restaurant.findOne({ owner: req.user.id });
      if (restaurant) {
        query.restaurant = restaurant._id;
      } else {
        return res.json({ success: true, count: 0, data: [] });
      }
    } else if (req.user.role === 'delivery') {
      query.deliveryPartner = req.user.id;
    }
    // Admin can see all orders

    const { status, limit = 50, page = 1 } = req.query;
    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('customer', 'name phone email')
      .populate('restaurant', 'name address phone')
      .populate('deliveryPartner', 'name phone')
      .populate('items.foodItem', 'name image')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    res.json({
      success: true,
      count: orders.length,
      data: orders
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   GET /api/orders/:id
// @desc    Get single order
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name phone email address')
      .populate('restaurant', 'name address phone coordinates')
      .populate('deliveryPartner', 'name phone')
      .populate('items.foodItem', 'name image price');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check authorization
    const isAuthorized = 
      order.customer._id.toString() === req.user.id ||
      order.restaurant.owner.toString() === req.user.id ||
      (order.deliveryPartner && order.deliveryPartner._id.toString() === req.user.id) ||
      req.user.role === 'admin';

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status
// @access  Private
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Authorization checks
    if (req.user.role === 'restaurant') {
      const restaurant = await Restaurant.findOne({ owner: req.user.id });
      if (restaurant._id.toString() !== order.restaurant.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized'
        });
      }
      // Restaurant can only update to: confirmed, preparing, ready
      if (!['confirmed', 'preparing', 'ready'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status update for restaurant'
        });
      }
    } else if (req.user.role === 'delivery') {
      // Delivery partner can only update to: picked_up, on_the_way, delivered
      if (!['picked_up', 'on_the_way', 'delivered'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid status update for delivery partner'
        });
      }
      if (status === 'delivered') {
        order.deliveredAt = new Date();
      }
    } else if (req.user.role === 'user') {
      // User can only cancel pending orders
      if (status !== 'cancelled' || order.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: 'Can only cancel pending orders'
        });
      }
    }

    order.status = status;
    await order.save();

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// @route   PUT /api/orders/:id/assign-delivery
// @desc    Assign delivery partner
// @access  Private (Admin or Restaurant)
router.put('/:id/assign-delivery', protect, authorize('admin', 'restaurant'), async (req, res) => {
  try {
    const { deliveryPartnerId } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    if (order.status !== 'ready') {
      return res.status(400).json({
        success: false,
        message: 'Order must be ready before assigning delivery partner'
      });
    }

    order.deliveryPartner = deliveryPartnerId;
    order.status = 'picked_up';
    await order.save();

    await order.populate('deliveryPartner', 'name phone');

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;
