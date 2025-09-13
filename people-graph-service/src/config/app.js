require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3002,
  coreServiceUrl: process.env.CORE_SERVICE_URL || 'http://localhost:3001',
  jwtSecret: process.env.JWT_SECRET || 'your_jwt_secret_key'
};
