
require('dotenv').config(); 

const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const paymentRoutes = require('./routes/payment.routes');
const legalGuideRoutes = require('./routes/legalGuide.routes');
// ===== Database & Cron =====
const connectDB = require('./config/db');
const { startAllCronJobs } = require('./utils/cron.service');

// ===== Routes =====
const routes = require('./routes');
const ipcRoutes = require('./routes/ipcRoute');
const researchRoutes = require('./routes/researchRoutes');

// ===== Middleware =====
const errorHandler = require('./middleware/errorHandler.middleware');

// ===== Socket =====
const { socketHandler } = require('./utils/socket.util');

// ===== Express App =====
const app = express();
const server = http.createServer(app);

// ===== Connect DB + Start Cron =====
connectDB();
startAllCronJobs();

// ===== Security Middleware =====
app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));

app.use('/api/v1/legal-guide', legalGuideRoutes);


// ===== Rate Limiter =====
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

// ===== Body Parser =====
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());


// ===== Compression & Logger =====
app.use(compression());

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ===== API Routes =====
app.use('/api/v1', routes);
app.use('/api/ipc', ipcRoutes);
app.use('/api/research', researchRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/legal-guide', require('./routes/legalGuide.routes'));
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

// ===== Error Handler =====
app.use(errorHandler);

// ===== Socket.io Setup (io yahan create hota hai, use karne se PEHLE) =====
const io = require('socket.io')(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
  }
});

socketHandler(io);
global.io = io; // taaki emitToUser/emitToConsultation isko access kar sake

// ===== Start Server =====
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📌 Health: http://localhost:${PORT}/health`);
  console.log(`📌 IPC API: http://localhost:${PORT}/api/ipc/lookup`);
});

// ===== Handle Errors =====
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});