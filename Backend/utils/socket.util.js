const jwt = require('jsonwebtoken');
const { User } = require('../models');

const socketHandler = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);

      if (!user || !user.isActive) {
        return next(new Error('User not found or inactive'));
      }

      socket.userId = user._id.toString();
      socket.userRole = user.role;
      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.userId}, Socket: ${socket.id}`);

    socket.join(`user_${socket.userId}`);

    socket.on('join_consultation', (consultationId) => {
      socket.join(`consultation_${consultationId}`);
      console.log(`User ${socket.userId} joined consultation ${consultationId}`);
    });

    socket.on('leave_consultation', (consultationId) => {
      socket.leave(`consultation_${consultationId}`);
    });

    socket.on('typing', (data) => {
      socket.to(`consultation_${data.consultationId}`).emit('user_typing', {
        userId: socket.userId,
        isTyping: data.isTyping
      });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}, Socket: ${socket.id}`);
    });
  });
};

const emitToUser = (userId, event, data) => {
  if (global.io) {
    global.io.to(`user_${userId}`).emit(event, data);
  }
};

const emitToConsultation = (consultationId, event, data) => {
  if (global.io) {
    global.io.to(`consultation_${consultationId}`).emit(event, data);
  }
};

module.exports = { socketHandler, emitToUser, emitToConsultation };
