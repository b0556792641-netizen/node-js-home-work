// utils/token.js
const jwt = require('jsonwebtoken');

const generateToken = (user) =>
  jwt.sign(
    { id: String(user._id), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '5m' }
  );

module.exports = generateToken;