const db = require('../config/database');

class Post {
  static tableName = 'posts';

  static async create(postData) {
    const [postId] = await db(this.tableName)
      .insert({
        ...postData,
        media_urls: JSON.stringify(postData.media_urls || [])
      });

    return this.findById(postId);
  }

  static async findById(id) {
    const post = await db(this.tableName)
      .select(
        'posts.*',
        'users.first_name',
        'users.last_name',
        'users.headline',
        'users.profile_image_url'
      )
      .leftJoin('users', 'posts.user_id', 'users.id')
      .where('posts.id', id)
      .where('posts.status', 'active')
      .first();

    if (post && post.media_urls) {
      post.media_urls = JSON.parse(post.media_urls);
    }

    return post;
  }

  static async findAll(filters = {}, pagination = {}) {
    let query = db(this.tableName)
      .select(
        'posts.*',
        'users.first_name',
        'users.last_name',
        'users.headline',
        'users.profile_image_url'
      )
      .leftJoin('users', 'posts.user_id', 'users.id')
      .where('posts.status', 'active')
      .orderBy('posts.created_at', 'desc');

    // Apply filters
    if (filters.user_id) {
      query = query.where('posts.user_id', filters.user_id);
    }

    if (filters.visibility) {
      query = query.where('posts.visibility', filters.visibility);
    }

    // Apply pagination
    const { page = 1, limit = 10 } = pagination;
    const offset = (page - 1) * limit;

    const [posts, totalCount] = await Promise.all([
      query.limit(limit).offset(offset),
      db(this.tableName).where('status', 'active').count('id as count').first()
    ]);

    // Parse media_urls JSON
    posts.forEach(post => {
      if (post.media_urls) {
        post.media_urls = JSON.parse(post.media_urls);
      }
    });

    return {
      posts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount.count,
        totalPages: Math.ceil(totalCount.count / limit)
      }
    };
  }

  static async update(id, postData) {
    if (postData.media_urls) {
      postData.media_urls = JSON.stringify(postData.media_urls);
    }

    await db(this.tableName)
      .where({ id })
      .update({
        ...postData,
        updated_at: new Date()
      });

    return this.findById(id);
  }

  static async delete(id) {
    return db(this.tableName)
      .where({ id })
      .update({ 
        status: 'deleted',
        updated_at: new Date()
      });
  }

  static async incrementLikes(id) {
    await db(this.tableName)
      .where({ id })
      .increment('likes_count', 1)
      .update('updated_at', new Date());

    return this.findById(id);
  }

  static async incrementComments(id) {
    await db(this.tableName)
      .where({ id })
      .increment('comments_count', 1)
      .update('updated_at', new Date());

    return this.findById(id);
  }

  static async incrementShares(id) {
    await db(this.tableName)
      .where({ id })
      .increment('shares_count', 1)
      .update('updated_at', new Date());

    return this.findById(id);
  }
}

module.exports = Post;
