import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { AlertSeverity, DeliveryType, TargetType } from '../types';

export class ValidationMiddleware {
  // Alert validation schemas
  static createAlertSchema = Joi.object({
    title: Joi.string().min(1).max(200).required(),
    message: Joi.string().min(1).max(1000).required(),
    severity: Joi.string().valid('INFO', 'WARNING', 'CRITICAL').required(),
    deliveryType: Joi.string().valid('IN_APP', 'EMAIL', 'SMS').optional(),
    reminderFrequency: Joi.number().min(1).max(1440).optional(), // 1 minute to 24 hours
    startTime: Joi.date().iso().required(),
    expiryTime: Joi.date().iso().optional(),
    targets: Joi.array().items(
      Joi.object({
        type: Joi.string().valid(...Object.values(TargetType)).required(),
        id: Joi.string().optional(),
      })
    ).min(1).required(),
  });

  static updateAlertSchema = Joi.object({
    title: Joi.string().min(1).max(200).optional(),
    message: Joi.string().min(1).max(1000).optional(),
    severity: Joi.string().valid('INFO', 'WARNING', 'CRITICAL').optional(),
    deliveryType: Joi.string().valid('IN_APP', 'EMAIL', 'SMS').optional(),
    status: Joi.string().valid('ACTIVE', 'EXPIRED', 'ARCHIVED').optional(),
    reminderFrequency: Joi.number().min(1).max(1440).optional(),
    startTime: Joi.date().iso().optional(),
    expiryTime: Joi.date().iso().optional(),
    targets: Joi.array().items(
      Joi.object({
        type: Joi.string().valid(...Object.values(TargetType)).required(),
        id: Joi.string().optional(),
      })
    ).optional(),
  });

  static snoozeAlertSchema = Joi.object({
    alertId: Joi.string().uuid().required(),
    snoozeUntil: Joi.date().iso().required(),
  });

  static markReadSchema = Joi.object({
    alertId: Joi.string().uuid().required(),
    isRead: Joi.boolean().required(),
  });

  // User validation schemas
  static createUserSchema = Joi.object({
    email: Joi.string().email().required(),
    name: Joi.string().min(1).max(100).required(),
    role: Joi.string().valid('ADMIN', 'USER').optional(),
    teamId: Joi.string().uuid().optional(),
  });

  static createTeamSchema = Joi.object({
    name: Joi.string().min(1).max(100).required(),
    description: Joi.string().max(500).optional(),
  });

  // Generic validation middleware
  static validate(schema: Joi.ObjectSchema) {
    return (req: Request, res: Response, next: NextFunction): void => {
      const { error } = schema.validate(req.body);
      
      if (error) {
        res.status(400).json({
          success: false,
          error: error.details[0].message,
        });
        return;
      }
      
      next();
    };
  }

  // Specific validation middlewares
  static validateCreateAlert = ValidationMiddleware.validate(ValidationMiddleware.createAlertSchema);
  static validateUpdateAlert = ValidationMiddleware.validate(ValidationMiddleware.updateAlertSchema);
  static validateSnoozeAlert = ValidationMiddleware.validate(ValidationMiddleware.snoozeAlertSchema);
  static validateMarkRead = ValidationMiddleware.validate(ValidationMiddleware.markReadSchema);
  static validateCreateUser = ValidationMiddleware.validate(ValidationMiddleware.createUserSchema);
  static validateCreateTeam = ValidationMiddleware.validate(ValidationMiddleware.createTeamSchema);
}

