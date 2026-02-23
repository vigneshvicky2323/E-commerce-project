const Order = require('../models/Order');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');

// Real-time notification service
const sendNotification = async (userId, type, message, data = {}) => {
  try {
    const notification = {
      user: userId,
      type,
      message,
      data,
      read: false,
      createdAt: new Date()
    };

    // Save notification to database (if you have notifications collection)
    // await Notification.create(notification);

    // Send via Socket.io (handled in socket.js)
    return {
      success: true,
      notification,
      message: 'Notification sent successfully'
    };
  } catch (error) {
    console.error('Notification sending error:', error);
    return {
      success: false,
      error: error.message,
      message: 'Notification sending failed'
    };
  }
};

// Order status notification
const sendOrderStatusNotification = async (userId, orderId, status, orderData = {}) => {
  const messages = {
    'pending': 'Your order has been received and is being processed',
    'confirmed': 'Your order has been confirmed by the restaurant',
    'preparing': 'Your order is being prepared',
    'ready': 'Your order is ready for pickup',
    'out_for_delivery': 'Your order is out for delivery',
    'delivered': 'Your order has been delivered successfully',
    'cancelled': 'Your order has been cancelled'
  };

  const message = messages[status] || `Your order status has been updated to: ${status}`;

  return await sendNotification(userId, 'order_status', message, {
    orderId,
    status,
    orderData
  });
};

// Promotion notification
const sendPromotionNotification = async (userId, promotion) => {
  const message = `🎉 Special Offer: ${promotion.title} - ${promotion.description}`;

  return await sendNotification(userId, 'promotion', message, {
    promotionId: promotion.id,
    discount: promotion.discount,
    validUntil: promotion.validUntil
  });
};

// Restaurant notification
const sendRestaurantNotification = async (userId, restaurantId, type, message) => {
  return await sendNotification(userId, 'restaurant', message, {
    restaurantId,
    notificationType: type
  });
};

// Loyalty points notification
const sendLoyaltyPointsNotification = async (userId, pointsEarned, totalPoints) => {
  const message = `🏆 You've earned ${pointsEarned} loyalty points! Total points: ${totalPoints}`;

  return await sendNotification(userId, 'loyalty_points', message, {
    pointsEarned,
    totalPoints
  });
};

// System notification
const sendSystemNotification = async (type, message, targetUsers = 'all') => {
  try {
    const notification = {
      type: 'system',
      message,
      targetUsers,
      createdAt: new Date()
    };

    // Send to all users or specific users
    // This would be handled by Socket.io broadcast
    return {
      success: true,
      notification,
      message: 'System notification sent successfully'
    };
  } catch (error) {
    console.error('System notification error:', error);
    return {
      success: false,
      error: error.message,
      message: 'System notification failed'
    };
  }
};

// Get user notifications
const getUserNotifications = async (userId, page = 1, limit = 10) => {
  try {
    // If you have a notifications collection:
    // const notifications = await Notification.find({ user: userId })
    //   .sort({ createdAt: -1 })
    //   .limit(limit)
    //   .skip((page - 1) * limit);

    // For now, return empty array
    const notifications = [];

    return {
      success: true,
      notifications,
      count: notifications.length,
      page,
      limit
    };
  } catch (error) {
    console.error('Get notifications error:', error);
    return {
      success: false,
      error: error.message,
      message: 'Failed to retrieve notifications'
    };
  }
};

// Mark notification as read
const markNotificationAsRead = async (notificationId, userId) => {
  try {
    // If you have a notifications collection:
    // await Notification.findByIdAndUpdate(
    //   { _id: notificationId, user: userId },
    //   { read: true }
    // );

    return {
      success: true,
      message: 'Notification marked as read'
    };
  } catch (error) {
    console.error('Mark notification read error:', error);
    return {
      success: false,
      error: error.message,
      message: 'Failed to mark notification as read'
    };
  }
};

// Delete notification
const deleteNotification = async (notificationId, userId) => {
  try {
    // If you have a notifications collection:
    // await Notification.findOneAndDelete({
    //   _id: notificationId,
    //   user: userId
    // });

    return {
      success: true,
      message: 'Notification deleted successfully'
    };
  } catch (error) {
    console.error('Delete notification error:', error);
    return {
      success: false,
      error: error.message,
      message: 'Failed to delete notification'
    };
  }
};

// Bulk notification for promotions
const sendBulkPromotionNotification = async (promotion, targetUsers = []) => {
  try {
    const message = `🎉 Limited Time Offer: ${promotion.title} - ${promotion.description}`;
    const results = [];

    if (targetUsers.length === 0) {
      // Send to all users
      const allUsers = await User.find({}, '_id');
      for (const user of allUsers) {
        const result = await sendNotification(user._id, 'promotion', message, {
          promotionId: promotion.id,
          discount: promotion.discount,
          validUntil: promotion.validUntil
        });
        results.push(result);
      }
    } else {
      // Send to specific users
      for (const userId of targetUsers) {
        const result = await sendNotification(userId, 'promotion', message, {
          promotionId: promotion.id,
          discount: promotion.discount,
          validUntil: promotion.validUntil
        });
        results.push(result);
      }
    }

    return {
      success: true,
      results,
      message: 'Bulk promotion notification sent successfully'
    };
  } catch (error) {
    console.error('Bulk notification error:', error);
    return {
      success: false,
      error: error.message,
      message: 'Bulk notification failed'
    };
  }
};

module.exports = {
  sendNotification,
  sendOrderStatusNotification,
  sendPromotionNotification,
  sendRestaurantNotification,
  sendLoyaltyPointsNotification,
  sendSystemNotification,
  getUserNotifications,
  markNotificationAsRead,
  deleteNotification,
  sendBulkPromotionNotification
};
