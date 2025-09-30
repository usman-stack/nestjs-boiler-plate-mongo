import * as Joi from 'joi';

export interface EnvironmentVariables {
  NODE_ENV: 'development' | 'production' | 'test';
  PORT: number;
  FRONTEND_URL: string;
  MONGODB_URI: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_SECURE: boolean;
  SMTP_USER: string;
  SMTP_PASS: string;
  SMTP_FROM: string;
}

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().port().default(3000),
  FRONTEND_URL: Joi.string().uri().default('http://localhost:3000'),
  MONGODB_URI: Joi.string().required().messages({
    'any.required': 'MONGODB_URI is required. Please set your MongoDB connection string.',
    'string.empty': 'MONGODB_URI cannot be empty.',
  }),
  JWT_SECRET: Joi.string().min(32).required().messages({
    'any.required': 'JWT_SECRET is required. Please set a secure JWT secret key.',
    'string.empty': 'JWT_SECRET cannot be empty.',
    'string.min': 'JWT_SECRET must be at least 32 characters long for security.',
  }),
  JWT_EXPIRES_IN: Joi.string().default('24h'),
  SMTP_HOST: Joi.string().required().messages({
    'any.required': 'SMTP_HOST is required. Please set your SMTP server host.',
    'string.empty': 'SMTP_HOST cannot be empty.',
  }),
  SMTP_PORT: Joi.number().port().default(587),
  SMTP_SECURE: Joi.boolean().default(false),
  SMTP_USER: Joi.string().email().required().messages({
    'any.required': 'SMTP_USER is required. Please set your SMTP username/email.',
    'string.empty': 'SMTP_USER cannot be empty.',
    'string.email': 'SMTP_USER must be a valid email address.',
  }),
  SMTP_PASS: Joi.string().required().messages({
    'any.required': 'SMTP_PASS is required. Please set your SMTP password.',
    'string.empty': 'SMTP_PASS cannot be empty.',
  }),
  SMTP_FROM: Joi.string().email().required().messages({
    'any.required': 'SMTP_FROM is required. Please set the sender email address.',
    'string.empty': 'SMTP_FROM cannot be empty.',
    'string.email': 'SMTP_FROM must be a valid email address.',
  }),
});
