const express = require('express');
const AuthController = require('../controllers/authController');
const { validate, userRegistrationSchema, userLoginSchema } = require('../utils/validation');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// POST /auth/register
router.post('/register', validate(userRegistrationSchema), AuthController.register);

// POST /auth/login
router.post('/login', validate(userLoginSchema), AuthController.login);

// GET /auth/profile - Protected route
router.get('/profile', authenticateToken, AuthController.getProfile);

module.exports = router;
