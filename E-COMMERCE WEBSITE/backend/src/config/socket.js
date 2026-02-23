const socketIo = require('socket.io');

let io;

const initializeSocket = (server) => {
  io = socketIo(server, {
    cors: {
      origin: "http://localhost:3000",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('🔌 Client connected:', socket.id);

    // Join room for order updates
    socket.on('joinOrderRoom', (orderId) => {
      socket.join(`order_${orderId}`);
      console.log(`📱 Client ${socket.id} joined order room: ${orderId}`);
    });

    // Join room for restaurant updates
    socket.on('joinRestaurantRoom', (restaurantId) => {
      socket.join(`restaurant_${restaurantId}`);
      console.log(`🍽️ Client ${socket.id} joined restaurant room: ${restaurantId}`);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log('🔌 Client disconnected:', socket.id);
    });
  });

  return io;
};

const getIo = () => {
  if (!io) {
    throw new Error('Socket.io not initialized!');
  }
  return io;
};

// Order status update notification
const sendOrderUpdate = (orderId, status, additionalData = {}) => {
  const io = getIo();
  io.to(`order_${orderId}`).emit('orderUpdate', {
    orderId,
    status,
    timestamp: new Date().toISOString(),
    ...additionalData
  });
  console.log(`📤 Order update sent for ${orderId}: ${status}`);
};

// Restaurant update notification
const sendRestaurantUpdate = (restaurantId, update) => {
  const io = getIo();
  io.to(`restaurant_${restaurantId}`).emit('restaurantUpdate', {
    restaurantId,
    update,
    timestamp: new Date().toISOString()
  });
  console.log(`📤 Restaurant update sent for ${restaurantId}`);
};

// Global notification
const sendGlobalNotification = (notification) => {
  const io = getIo();
  io.emit('globalNotification', {
    ...notification,
    timestamp: new Date().toISOString()
  });
  console.log(`📤 Global notification sent:`, notification.title);
};

module.exports = {
  initializeSocket,
  getIo,
  sendOrderUpdate,
  sendRestaurantUpdate,
  sendGlobalNotification
};
