const Post = require('../models/Post');
const logger = require('../config/logger');

class PostsController {
  static async createPost(req, res) {
    try {
      const { content, media_urls, visibility } = req.body;
      
      const post = await Post.create({
        user_id: req.user.id,
        content,
        media_urls,
        visibility: visibility || 'public'
      });

      res.status(201).json({
        success: true,
        message: 'Post created successfully',
        data: { post }
      });
    } catch (error) {
      logger.error('Create post error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async getPosts(req, res) {
    try {
      const { page = 1, limit = 10, user_id, visibility } = req.query;

      const filters = {};
      if (user_id) filters.user_id = user_id;
      if (visibility) filters.visibility = visibility;

      const result = await Post.findAll(filters, { page, limit });

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Get posts error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async getPost(req, res) {
    try {
      const { id } = req.params;
      
      const post = await Post.findById(id);
      if (!post) {
        return res.status(404).json({
          success: false,
          message: 'Post not found'
        });
      }

      res.json({
        success: true,
        data: { post }
      });
    } catch (error) {
      logger.error('Get post error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async updatePost(req, res) {
    try {
      const { id } = req.params;
      
      const existingPost = await Post.findById(id);
      if (!existingPost) {
        return res.status(404).json({
          success: false,
          message: 'Post not found'
        });
      }

      // Check if user owns the post
      if (existingPost.user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only update your own posts'
        });
      }

      const post = await Post.update(id, req.body);
      
      res.json({
        success: true,
        message: 'Post updated successfully',
        data: { post }
      });
    } catch (error) {
      logger.error('Update post error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async deletePost(req, res) {
    try {
      const { id } = req.params;
      
      const existingPost = await Post.findById(id);
      if (!existingPost) {
        return res.status(404).json({
          success: false,
          message: 'Post not found'
        });
      }

      // Check if user owns the post
      if (existingPost.user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'You can only delete your own posts'
        });
      }

      await Post.delete(id);
      
      res.json({
        success: true,
        message: 'Post deleted successfully'
      });
    } catch (error) {
      logger.error('Delete post error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  static async likePost(req, res) {
    try {
      const { id } = req.params;
      
      const post = await Post.findById(id);
      if (!post) {
        return res.status(404).json({
          success: false,
          message: 'Post not found'
        });
      }

      const updatedPost = await Post.incrementLikes(id);
      
      res.json({
        success: true,
        message: 'Post liked successfully',
        data: { post: updatedPost }
      });
    } catch (error) {
      logger.error('Like post error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = PostsController;
