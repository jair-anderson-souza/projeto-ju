const express = require('express');
const PostsController = require('../controllers/postsController');
const { validate, postSchema } = require('../utils/validation');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All post routes require authentication
router.use(authenticateToken);

// GET /posts - Get all posts with filtering and pagination
router.get('/', PostsController.getPosts);

// POST /posts - Create new post
router.post('/', validate(postSchema), PostsController.createPost);

// GET /posts/:id - Get specific post
router.get('/:id', PostsController.getPost);

// PUT /posts/:id - Update post
router.put('/:id', validate(postSchema), PostsController.updatePost);

// DELETE /posts/:id - Delete post
router.delete('/:id', PostsController.deletePost);

// POST /posts/:id/like - Like a post
router.post('/:id/like', PostsController.likePost);

module.exports = router;
