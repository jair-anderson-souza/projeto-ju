const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/app');
const axios = require('axios');
const { coreServiceUrl } = require('../config/app');

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token required'
      });
    }

    const decoded = jwt.verify(token, jwtSecret);
    
    // Optionally validate with core service
    try {
      const response = await axios.get(`${coreServiceUrl}/api/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      req.user = response.data.data.user;
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token or user not found'
      });
    }

    next();
  } catch (error) {
    return res.status(403).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

module.exports = {
  authenticateToken
};
