// RuralMed Connect Backend Server - Port 5000
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = require('./config/db');
const errorHandler = require('./middleware/error');

// Connect to Database
connectDB();

const app = express();
const server = http.createServer(app);

// Setup Socket.IO
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Attach socket.io to req for controllers to emit events
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet({
  crossOriginResourcePolicy: false, // allow images/PDFs to load in browser
}));
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Static files for uploaded prescriptions and documents
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/medicines', require('./routes/medicineRoutes'));
app.use('/api/inventory', require('./routes/inventoryRoutes'));
app.use('/api/pharmacies', require('./routes/pharmacyRoutes'));
app.use('/api/prescriptions', require('./routes/prescriptionRoutes'));
app.use('/api/medicine-requests', require('./routes/requestRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/suppliers', require('./routes/supplierRoutes'));
app.use('/api/shortages', require('./routes/shortageRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/pos', require('./routes/posRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/supply-chain', require('./routes/supplyChainRoutes'));
app.use('/api/availability-searches', require('./routes/availabilitySearchRoutes'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    system: 'RuralMed Connect Server',
    tagline: 'Connecting Healthcare. Delivering Medicines. Empowering Rural Communities.',
    timestamp: new Date(),
  });
});

// Centralized error handling
app.use(errorHandler);

// Socket.IO real-time event handlers
io.on('connection', (socket) => {
  console.log(`[Socket Connected]: ${socket.id}`);

  // User joins their personal room for direct notifications
  socket.on('join_user_room', (userId) => {
    if (userId) {
      socket.join(`user_${userId}`);
      console.log(`Socket ${socket.id} joined user_${userId}`);
    }
  });

  // Join active conversation room
  socket.on('join_conversation', (conversationId) => {
    if (conversationId) {
      socket.join(`conversation_${conversationId}`);
      console.log(`Socket ${socket.id} joined conversation_${conversationId}`);
    }
  });

  // Relay chat message
  socket.on('send_chat_message', (data) => {
    if (data && data.conversationId) {
      io.to(`conversation_${data.conversationId}`).emit('new_chat_message', data);
      if (data.recipientId) {
        io.to(`user_${data.recipientId}`).emit('notification_alert', {
          title: 'New Message',
          message: data.content,
          type: 'chat',
        });
      }
    }
  });

  // Relay order status change
  socket.on('order_status_update', (data) => {
    if (data && data.patientId) {
      io.to(`user_${data.patientId}`).emit('order_update', data);
    }
  });

  socket.on('disconnect', () => {
    console.log(`[Socket Disconnected]: ${socket.id}`);
  });
});

process.on('unhandledRejection', (err) => {
  console.error('[Unhandled Rejection]:', err);
});

process.on('uncaughtException', (err) => {
  console.error('[Uncaught Exception]:', err);
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`[RuralMed Server]: Running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});
