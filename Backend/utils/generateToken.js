const jwt = require('jsonwebtoken');

const generateToken = (id, role) => {
  console.log('🔑 Generating token for:', { id, role });
  console.log('🔑 JWT_SECRET exists:', !!process.env.JWT_SECRET);
  
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );
};

module.exports = generateToken;