const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
require('dotenv').config();

// ===== Routes Import =====
const ipcRoutes = require('./routes/ipcRoute');  
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler.middleware');
const routes = require('./routes');
const { socketHandler } = require('./utils/socket.util');
const researchRoutes = require('./routes/researchRoutes');

const app = express();
const server = http.createServer(app);

// ===== Connect to Database =====
connectDB();

// ===== Security Middleware =====
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

// ===== Rate Limiting =====
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// ===== Body Parsing =====
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ===== Compression & Logging =====
app.use(compression());
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ===== 🔥 API Routes =====
app.use('/api/v1', routes);
app.use('/api/ipc', ipcRoutes); // 🔥 IPC Routes register karo
app.use('/api/research', researchRoutes);
// ===== Health Check =====
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// ===== 404 Handler =====
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// ===== Error Handling Middleware =====
app.use(errorHandler);

// ===== Socket.io Setup =====
const io = require('socket.io')(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
  }
});

socketHandler(io);

// ===== Start Server =====
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📌 IPC Routes: http://localhost:${PORT}/api/ipc/lookup`);
});

// ===== Handle Unhandled Errors =====
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err.message);
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
  process.exit(1);
});