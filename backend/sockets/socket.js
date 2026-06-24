const { Server } = require('socket.io');
const logger = require('../utils/logger');

const onlineRiders = new Map(); // riderId -> socketId
const riderLocations = new Map(); // riderId -> { lat, lng }
const customerSockets = new Map(); // customerId -> socketId

function initSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: process.env.CORS_ORIGIN?.split(',') || '*',
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    logger.info('Socket connected: %s', socket.id);

    socket.on('register', ({ userId, role }) => {
      if (!userId || !role) return;

      socket.data.userId = userId;
      socket.data.role = role;

      if (role === 'rider') {
        onlineRiders.set(Number(userId), socket.id);
        logger.info('Rider %s online', userId);
      } else if (role === 'customer') {
        customerSockets.set(Number(userId), socket.id);
        logger.info('Customer %s online', userId);
      }
    });

    socket.on('driverLocation', ({ riderId, lat, lng }) => {
      if (!riderId || typeof lat !== 'number' || typeof lng !== 'number') {
        return;
      }
      riderLocations.set(Number(riderId), { lat, lng, updatedAt: Date.now() });
      socket.broadcast.emit('driverLocationUpdate', { riderId, lat, lng });
    });

    socket.on('rideRequest', ({ customerId, riderId, ride }) => {
      if (!customerId || !ride) return;

      if (riderId && onlineRiders.has(Number(riderId))) {
        const targetSocketId = onlineRiders.get(Number(riderId));
        io.to(targetSocketId).emit('rideRequest', ride);
      } else {
        // Broadcast to all available riders
        for (const targetSocketId of onlineRiders.values()) {
          io.to(targetSocketId).emit('rideRequest', ride);
        }
      }
    });

    socket.on('rideResponse', ({ customerId, rideId, status, riderId }) => {
      if (!customerId || !rideId) return;
      const customerSocketId = customerSockets.get(Number(customerId));
      if (customerSocketId) {
        io.to(customerSocketId).emit('rideResponse', { rideId, status, riderId });
      }
    });

    socket.on('rideStatusUpdate', ({ rideId, status, customerId }) => {
      if (!rideId || !status) return;
      socket.broadcast.emit('rideStatusUpdate', { rideId, status, customerId });
    });

    socket.on('disconnect', () => {
      const { userId, role } = socket.data;
      if (role === 'rider') {
        onlineRiders.delete(Number(userId));
        riderLocations.delete(Number(userId));
        logger.info('Rider %s offline', userId);
      } else if (role === 'customer') {
        customerSockets.delete(Number(userId));
        logger.info('Customer %s offline', userId);
      }
    });
  });

  return io;
}

function getOnlineRiders() {
  return { onlineRiders, riderLocations };
}

module.exports = {
  initSocket,
  getOnlineRiders,
};

