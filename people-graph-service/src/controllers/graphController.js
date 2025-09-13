const GraphService = require('../services/graphService');
const logger = require('../config/logger');

class GraphController {
  static async connectUsers(req, res) {
    try {
      const { userId, targetId } = req.params;
      const currentUserId = req.user.id;
      
      // Ensure user can only create connections for themselves
      if (parseInt(userId) !== currentUserId) {
        return res.status(403).json({
          success: false,
          message: 'You can only create connections for yourself'
        });
      }

      const connection = await GraphService.connectUsers(parseInt(userId), parseInt(targetId));
      
      logger.info(`User ${userId} connected to user ${targetId}`);
      
      res.status(201).json({
        success: true,
        message: 'Connection created successfully',
        data: { connection }
      });
    } catch (error) {
      logger.error('Connect users error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async getConnectionSuggestions(req, res) {
    try {
      const { userId } = req.params;
      const { limit = 10 } = req.query;
      
      const suggestions = await GraphService.getConnectionSuggestions(parseInt(userId), parseInt(limit));
      
      res.json({
        success: true,
        data: { suggestions }
      });
    } catch (error) {
      logger.error('Get connection suggestions error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async findShortestPath(req, res) {
    try {
      const { from, to } = req.query;
      
      if (!from || !to) {
        return res.status(400).json({
          success: false,
          message: 'Both "from" and "to" user IDs are required'
        });
      }

      const path = await GraphService.findShortestPath(parseInt(from), parseInt(to));
      
      if (!path) {
        return res.status(404).json({
          success: false,
          message: 'No connection path found between users'
        });
      }

      res.json({
        success: true,
        data: { path }
      });
    } catch (error) {
      logger.error('Find shortest path error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async getPeopleYouMayKnow(req, res) {
    try {
      const currentUserId = req.user.id;
      const { limit = 10 } = req.query;
      
      const suggestions = await GraphService.getPeopleYouMayKnow(currentUserId, parseInt(limit));
      
      res.json({
        success: true,
        data: { suggestions }
      });
    } catch (error) {
      logger.error('Get people you may know error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async endorseSkill(req, res) {
    try {
      const { userId, skillId } = req.params;
      const currentUserId = req.user.id;
      const { skillName } = req.body;
      
      if (!skillName) {
        return res.status(400).json({
          success: false,
          message: 'Skill name is required'
        });
      }

      const endorsement = await GraphService.endorseSkill(currentUserId, skillName, parseInt(userId));
      
      logger.info(`User ${currentUserId} endorsed ${skillName} for user ${userId}`);
      
      res.status(201).json({
        success: true,
        message: 'Skill endorsed successfully',
        data: { endorsement }
      });
    } catch (error) {
      logger.error('Endorse skill error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async getConnectionCount(req, res) {
    try {
      const { userId } = req.params;
      
      const count = await GraphService.getConnectionCount(parseInt(userId));
      
      res.json({
        success: true,
        data: { connectionCount: count }
      });
    } catch (error) {
      logger.error('Get connection count error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async getMutualConnections(req, res) {
    try {
      const currentUserId = req.user.id;
      const { userId } = req.params;
      
      const mutualConnections = await GraphService.getMutualConnections(currentUserId, parseInt(userId));
      
      res.json({
        success: true,
        data: { mutualConnections }
      });
    } catch (error) {
      logger.error('Get mutual connections error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async getAffinityRanking(req, res) {
    try {
      const currentUserId = req.user.id;
      const { limit = 20 } = req.query;
      
      const ranking = await GraphService.getAffinityRanking(currentUserId, parseInt(limit));
      
      res.json({
        success: true,
        data: { affinityRanking: ranking }
      });
    } catch (error) {
      logger.error('Get affinity ranking error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async followCompany(req, res) {
    try {
      const { companyId } = req.params;
      const currentUserId = req.user.id;
      
      const follow = await GraphService.followCompany(currentUserId, parseInt(companyId));
      
      logger.info(`User ${currentUserId} followed company ${companyId}`);
      
      res.status(201).json({
        success: true,
        message: 'Company followed successfully',
        data: { follow }
      });
    } catch (error) {
      logger.error('Follow company error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async addWorkExperience(req, res) {
    try {
      const currentUserId = req.user.id;
      const { companyId, position, startDate, endDate } = req.body;
      
      if (!companyId || !position || !startDate) {
        return res.status(400).json({
          success: false,
          message: 'Company ID, position, and start date are required'
        });
      }

      const workExperience = await GraphService.addWorkExperience(
        currentUserId, 
        parseInt(companyId), 
        position, 
        startDate, 
        endDate
      );
      
      logger.info(`User ${currentUserId} added work experience at company ${companyId}`);
      
      res.status(201).json({
        success: true,
        message: 'Work experience added successfully',
        data: { workExperience }
      });
    } catch (error) {
      logger.error('Add work experience error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // User and Company creation endpoints for graph sync
  static async syncUser(req, res) {
    try {
      const userData = req.body;
      
      const user = await GraphService.createUser({
        id: userData.id,
        email: userData.email,
        firstName: userData.first_name,
        lastName: userData.last_name,
        headline: userData.headline,
        location: userData.location,
        industry: userData.industry
      });
      
      res.status(201).json({
        success: true,
        message: 'User synced to graph successfully',
        data: { user }
      });
    } catch (error) {
      logger.error('Sync user error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async syncCompany(req, res) {
    try {
      const companyData = req.body;
      
      const company = await GraphService.createCompany({
        id: companyData.id,
        name: companyData.name,
        description: companyData.description,
        industry: companyData.industry,
        location: companyData.location
      });
      
      res.status(201).json({
        success: true,
        message: 'Company synced to graph successfully',
        data: { company }
      });
    } catch (error) {
      logger.error('Sync company error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = GraphController;
