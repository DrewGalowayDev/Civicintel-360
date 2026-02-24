const { Server } = require('socket.io');
const logger = require('../utils/logger');

let io;

function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    pingTimeout: 60000,
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    // Join county room
    socket.on('subscribe_county', (countyId) => {
      socket.join(`county_${countyId}`);
      logger.info(`Socket ${socket.id} joined county_${countyId}`);
    });

    // Join department room
    socket.on('subscribe_department', (deptId) => {
      socket.join(`department_${deptId}`);
    });

    // Join user-specific room
    socket.on('subscribe_user', (userId) => {
      socket.join(`user_${userId}`);
    });

    // Mark notification read
    socket.on('mark_notification_read', (notificationId) => {
      // Handled via REST, but emit confirmation
      socket.emit('notification_marked', notificationId);
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

function getIO() {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}

module.exports = { initSocket, getIO };
