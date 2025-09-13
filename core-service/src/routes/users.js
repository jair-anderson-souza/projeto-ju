const express = require('express');
const UsersController = require('../controllers/usersController');
const { validate, userUpdateSchema } = require('../utils/validation');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All user routes require authentication
router.use(authenticateToken);

// GET /users - Get all users with filtering and pagination
router.get('/', UsersController.getUsers);

// GET /users/:id - Get specific user
router.get('/:id', UsersController.getUser);

// PUT /users/:id - Update user profile
router.put('/:id', validate(userUpdateSchema), UsersController.updateUser);

// DELETE /users/:id - Delete user account
router.delete('/:id', UsersController.deleteUser);

module.exports = router;
