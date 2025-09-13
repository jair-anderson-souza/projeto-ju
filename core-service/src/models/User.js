const db = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static tableName = 'users';

  static async create(userData) {
    const hashedPassword = await bcrypt.hash(userData.password, 12);
    
    const [userId] = await db(this.tableName)
      .insert({
        ...userData,
        password: hashedPassword
      });

    return this.findById(userId);
  }

  static async findById(id) {
    const user = await db(this.tableName)
      .where({ id })
      .first();
    
    if (user) {
      delete user.password;
    }
    
    return user;
  }

  static async findByEmail(email) {
    return db(this.tableName)
      .where({ email })
      .first();
  }

  static async update(id, userData) {
    if (userData.password) {
      userData.password = await bcrypt.hash(userData.password, 12);
    }

    await db(this.tableName)
      .where({ id })
      .update({
        ...userData,
        updated_at: new Date()
      });

    return this.findById(id);
  }

  static async delete(id) {
    return db(this.tableName)
      .where({ id })
      .update({ 
        status: 'inactive',
        updated_at: new Date()
      });
  }

  static async findAll(filters = {}, pagination = {}) {
    let query = db(this.tableName)
      .select('id', 'email', 'first_name', 'last_name', 'headline', 'profile_image_url', 'location', 'industry', 'status', 'created_at')
      .where('status', 'active');

    // Apply filters
    if (filters.industry) {
      query = query.where('industry', filters.industry);
    }

    if (filters.location) {
      query = query.where('location', 'like', `%${filters.location}%`);
    }

    if (filters.search) {
      query = query.where(function() {
        this.where('first_name', 'like', `%${filters.search}%`)
            .orWhere('last_name', 'like', `%${filters.search}%`)
            .orWhere('headline', 'like', `%${filters.search}%`);
      });
    }

    // Apply pagination
    const { page = 1, limit = 10 } = pagination;
    const offset = (page - 1) * limit;

    const [users, totalCount] = await Promise.all([
      query.limit(limit).offset(offset),
      db(this.tableName).where('status', 'active').count('id as count').first()
    ]);

    return {
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount.count,
        totalPages: Math.ceil(totalCount.count / limit)
      }
    };
  }

  static async validatePassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = User;
