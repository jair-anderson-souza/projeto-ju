const User = require('../models/User');
const logger = require('../config/logger');

class UsersController {
  static async getUser(req, res) {
    try {
      const { id } = req.params;
      
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      res.json({
        success: true,
        data: { user }
      });
    } catch (error) {
      logger.error('Get user error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async getUsers(req, res) {
    try {
      const { page = 1, limit = 10, industry, location, search } = req.query;

      const filters = {};
      if (industry) filters.industry = industry;
      if (location) filters.location = location;
      if (search) filters.search = search;

      const result = await User.findAll(filters, { page, limit });

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Get users error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async updateUser(req, res) {
    try {
      const { id } = req.params;
      
      // Check if user is updating their own profile
      if (parseInt(id) !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only update your own profile'
        });
      }

      const user = await User.update(id, req.body);
      
      res.json({
        success: true,
        message: 'User updated successfully',
        data: { user }
      });
    } catch (error) {
      logger.error('Update user error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async deleteUser(req, res) {
    try {
      const { id } = req.params;
      
      // Check if user is deleting their own profile
      if (parseInt(id) !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only delete your own profile'
        });
      }

      await User.delete(id);
      
      res.json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      logger.error('Delete user error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = UsersController;
