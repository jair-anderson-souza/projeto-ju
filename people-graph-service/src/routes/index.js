const express = require('express');
const graphRoutes = require('./graph');

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'People graph service is healthy',
    timestamp: new Date().toISOString()
  });
});

// API Routes
router.use('/graph', graphRoutes);

module.exports = router;
