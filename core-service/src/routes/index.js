const express = require('express');
const authRoutes = require('./auth');
const usersRoutes = require('./users');
const postsRoutes = require('./posts');

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Core service is healthy',
    timestamp: new Date().toISOString()
  });
});

// API Routes
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/posts', postsRoutes);

module.exports = router;
