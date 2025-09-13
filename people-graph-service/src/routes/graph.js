const express = require('express');
const GraphController = require('../controllers/graphController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All graph routes require authentication
router.use(authenticateToken);

// Connection operations
router.post('/connect/:userId/:targetId', GraphController.connectUsers);
router.get('/suggestions/:userId', GraphController.getConnectionSuggestions);
router.get('/shortest-path', GraphController.findShortestPath);
router.get('/people-you-may-know', GraphController.getPeopleYouMayKnow);
router.get('/connections/count/:userId', GraphController.getConnectionCount);
router.get('/connections/mutual/:userId', GraphController.getMutualConnections);
router.get('/affinity-ranking', GraphController.getAffinityRanking);

// Skill operations
router.post('/endorse/:userId/:skillId', GraphController.endorseSkill);

// Company operations
router.post('/follow/company/:companyId', GraphController.followCompany);

// Work experience
router.post('/work-experience', GraphController.addWorkExperience);

// Sync operations (for internal service communication)
router.post('/sync/user', GraphController.syncUser);
router.post('/sync/company', GraphController.syncCompany);

module.exports = router;
