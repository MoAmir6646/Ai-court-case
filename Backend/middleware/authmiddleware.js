

const jwt = require('jsonwebtoken');
const { User } = require('../models');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

const protect = catchAsync(async (req, res, next) => {
  console.log('🔒 Inside protect middleware');
  
  let token;
  
  // 🔥 Check Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
    console.log('🔑 Token from header:', token ? '✅ Present' : '❌ Missing');
  } 
  // 🔥 Check cookies
  else if (req.cookies?.token) {
    token = req.cookies.token;
    console.log('🔑 Token from cookie:', token ? '✅ Present' : '❌ Missing');
  }

  if (!token) {
    console.log('❌ No token found!');
    return next(new AppError('Not authorized to access this route', 401));
  }

  try {
    console.log('🔐 Verifying token...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('📦 Decoded token:', { id: decoded.id, role: decoded.role });

    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      console.log('❌ User not found!');
      return next(new AppError('User not found', 401));
    }

    if (!user.isActive) {
      console.log('❌ User account deactivated!');
      return next(new AppError('User account is deactivated', 401));
    }

    req.user = user;
    console.log('✅ User authenticated:', { 
      id: user._id, 
      email: user.email, 
      role: user.role 
    });
    
    next();
  } catch (error) {
    console.error('❌ Token verification failed:', error.message);
    
    if (error.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid token. Please login again.', 401));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new AppError('Token expired. Please login again.', 401));
    }
    
    return next(new AppError('Authentication failed. Please login again.', 401));
  }
});
const restrictTo = (...roles) => {
  return (req, res, next) => {
    console.log('🔒 restrictTo middleware');
    console.log('Required roles:', roles);
    console.log('User role:', req.user?.role);

    if (!req.user) {
      return next(new AppError('Please login first', 401));
    }

    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }

    console.log('✅ Permission granted');
    next();
  };
};

module.exports = { protect, restrictTo };   