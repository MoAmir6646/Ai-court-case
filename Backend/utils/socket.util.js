const jwt = require('jsonwebtoken');
const { User, Case, Message } = require('../models');

const socketHandler = (io) => {
  // Authentication middleware — existing wahi rahega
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

    // ===== CASE ROOM (Chat + Video Call ke liye) =====
    socket.on('join_consultation', async (consultationId) => {
      socket.join(`consultation_${consultationId}`);
      console.log(`User ${socket.userId} joined consultation ${consultationId}`);
    });

    socket.on('leave_consultation', (consultationId) => {
      socket.leave(`consultation_${consultationId}`);
    });

    // Case-based chat room (naya) — case ID se directly join karo
   socket.on('join_case', async ({ caseId }) => {
  try {
    const caseDoc = await Case.findById(caseId).populate('lawyerId');
    if (!caseDoc) return socket.emit('error_message', 'Case not found');

    const isOwner = caseDoc.userId.toString() === socket.userId;
    const isAssignedLawyer = caseDoc.lawyerId?.userId?.toString() === socket.userId;

    if (!isOwner && !isAssignedLawyer) {
      return socket.emit('error_message', 'You are not a participant of this case');
    }

   if (!['lawyer_assigned', 'in_progress', 'hearing_scheduled', 'resolved'].includes(caseDoc.status)) {
  return socket.emit('error_message', 'Case is not yet active — chat locked');
}

    // 🔥 FIX: Join se PEHLE check karo room me koi already hai ya nahi
    const room = io.sockets.adapter.rooms.get(`case_${caseId}`);
    const peerAlreadyPresent = room && room.size > 0;

    socket.caseId = caseId;
    socket.join(`case_${caseId}`);

    // Chat history bhejo
    const history = await Message.find({ caseId }).sort({ createdAt: 1 }).limit(200);
    socket.emit('chat_history', history);

    // 🔥 FIX: Agar peer already room me hai, toh naye joiner ko bhi turant batao
    if (peerAlreadyPresent) {
      socket.emit('peer_joined', { userId: 'existing' });
    }

    socket.to(`case_${caseId}`).emit('peer_joined', { userId: socket.userId });
  } catch (error) {
    socket.emit('error_message', 'Failed to join case room');
  }
});

    // Chat message bhejna
  socket.on('send_case_message', async ({ caseId, receiverId, text }) => {
  if (!socket.caseId || socket.caseId !== caseId) return;
  if (!text?.trim()) return;

  try {
    const message = await Message.create({
      caseId,
      senderId: socket.userId,
      receiverId,
      content: text.trim(),
      contentType: 'text'
    });

    const populatedMessage = await Message.findById(message._id).populate('senderId', 'name avatar');

    // Room me jo online hain (case page khula hai), unhe real-time message
    io.to(`case_${caseId}`).emit('new_case_message', populatedMessage);

    // 🔥 NEW: Receiver ko personal notification bhi bhejo — chahe woh case page pe na ho,
    // sirf app khula ho (dashboard pe bhi ho toh chalega)
    if (receiverId) {
      io.to(`user_${receiverId}`).emit('new_message_notification', {
        caseId,
        from: populatedMessage.senderId?.name || 'Someone',
        preview: text.trim().slice(0, 60)
      });
    }
  } catch (error) {
    socket.emit('error_message', 'Failed to send message');
  }
});

    // Typing indicator
    socket.on('typing', (data) => {
      socket.to(`case_${data.caseId}`).emit('user_typing', {
        userId: socket.userId,
        isTyping: data.isTyping
      });
    });

    // ===== CASE VIEWING PRESENCE (naya) =====
    // Jab assigned lawyer case page khole, client ko real-time batao
    socket.on('view_case', async ({ caseId }) => {
      try {
        const caseDoc = await Case.findById(caseId).populate('lawyerId');
        if (!caseDoc) return;

        const isAssignedLawyer = caseDoc.lawyerId?.userId?.toString() === socket.userId;
        if (!isAssignedLawyer) return; // sirf assigned lawyer ka viewing track karna hai

        socket.viewingCaseId = caseId;

        const lawyerUser = await User.findById(socket.userId).select('name');

        io.to(`user_${caseDoc.userId.toString()}`).emit('lawyer_viewing_case', {
          caseId,
          lawyerId: socket.userId,
          lawyerName: lawyerUser?.name || 'Aapka lawyer'
        });
      } catch (error) {
        console.error('view_case error:', error.message);
      }
    });

    socket.on('leave_case_view', async ({ caseId }) => {
      try {
        const caseDoc = await Case.findById(caseId);
        if (caseDoc) {
          io.to(`user_${caseDoc.userId.toString()}`).emit('lawyer_stopped_viewing_case', { caseId });
        }
        socket.viewingCaseId = null;
      } catch (error) {
        console.error('leave_case_view error:', error.message);
      }
    });

    // ===== VIDEO CALL (WebRTC signaling) =====
    socket.on('call_user', ({ caseId, signalData }) => {
      if (!socket.caseId || socket.caseId !== caseId) return;
      socket.to(`case_${caseId}`).emit('incoming_call', {
        signal: signalData,
        from: socket.userId
      });
    });

    socket.on('answer_call', ({ caseId, signalData }) => {
      if (!socket.caseId || socket.caseId !== caseId) return;
      socket.to(`case_${caseId}`).emit('call_accepted', { signal: signalData });
    });

    socket.on('end_call', ({ caseId }) => {
      if (!socket.caseId || socket.caseId !== caseId) return;
      socket.to(`case_${caseId}`).emit('call_ended');
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.userId}, Socket: ${socket.id}`);
      if (socket.caseId) {
        socket.to(`case_${socket.caseId}`).emit('peer_left', { userId: socket.userId });
      }
      // 🔥 NEW: agar lawyer disconnect hote waqt case view kar raha tha, client ko batao
      if (socket.viewingCaseId) {
        Case.findById(socket.viewingCaseId).then(caseDoc => {
          if (caseDoc) {
            io.to(`user_${caseDoc.userId.toString()}`).emit('lawyer_stopped_viewing_case', {
              caseId: socket.viewingCaseId
            });
          }
        }).catch(() => {});
      }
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