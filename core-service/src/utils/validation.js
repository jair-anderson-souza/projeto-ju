const Joi = require('joi');

const userRegistrationSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(100).required(),
  first_name: Joi.string().min(1).max(50).required(),
  last_name: Joi.string().min(1).max(50).required(),
  headline: Joi.string().max(255).optional(),
  summary: Joi.string().max(2000).optional(),
  location: Joi.string().max(100).optional(),
  industry: Joi.string().max(100).optional(),
  date_of_birth: Joi.date().optional()
});

const userLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

const userUpdateSchema = Joi.object({
  first_name: Joi.string().min(1).max(50).optional(),
  last_name: Joi.string().min(1).max(50).optional(),
  headline: Joi.string().max(255).optional(),
  summary: Joi.string().max(2000).optional(),
  location: Joi.string().max(100).optional(),
  industry: Joi.string().max(100).optional(),
  date_of_birth: Joi.date().optional()
});

const postSchema = Joi.object({
  content: Joi.string().min(1).max(3000).required(),
  media_urls: Joi.array().items(Joi.string().uri()).optional(),
  visibility: Joi.string().valid('public', 'connections', 'private').optional()
});

const commentSchema = Joi.object({
  content: Joi.string().min(1).max(1000).required(),
  parent_id: Joi.number().integer().positive().optional()
});

const messageSchema = Joi.object({
  content: Joi.string().min(1).max(2000).required(),
  attachments: Joi.array().items(Joi.string().uri()).optional()
});

const companySchema = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  description: Joi.string().max(2000).optional(),
  industry: Joi.string().max(100).optional(),
  website: Joi.string().uri().optional(),
  location: Joi.string().max(100).optional(),
  size: Joi.string().valid('1-10', '11-50', '51-200', '201-500', '501-1000', '1000+').optional(),
  founded_date: Joi.date().optional()
});

const jobSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  description: Joi.string().min(10).max(5000).required(),
  location: Joi.string().max(100).optional(),
  employment_type: Joi.string().valid('full-time', 'part-time', 'contract', 'internship', 'temporary').optional(),
  experience_level: Joi.string().valid('entry', 'mid', 'senior', 'executive').optional(),
  salary_min: Joi.number().positive().optional(),
  salary_max: Joi.number().positive().optional(),
  application_deadline: Joi.date().min('now').optional()
});

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    
    next();
  };
};

module.exports = {
  userRegistrationSchema,
  userLoginSchema,
  userUpdateSchema,
  postSchema,
  commentSchema,
  messageSchema,
  companySchema,
  jobSchema,
  validate
};
