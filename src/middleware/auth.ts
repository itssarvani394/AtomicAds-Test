import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { User } from '../models/User';
// Removed UserRole import since we're using string now

interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export class AuthMiddleware {
  private userModel: User;

  constructor(prisma: PrismaClient) {
    this.userModel = new User(prisma);
  }

  authenticate = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const token = req.header('Authorization')?.replace('Bearer ', '');

      if (!token) {
        res.status(401).json({
          success: false,
          error: 'Access denied. No token provided.',
        });
        return;
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      const user = await this.userModel.findById(decoded.userId);

      if (!user) {
        res.status(401).json({
          success: false,
          error: 'Invalid token. User not found.',
        });
        return;
      }

      req.user = {
        id: user.id,
        email: user.email,
        role: user.role,
      };

      next();
    } catch (error) {
      res.status(401).json({
        success: false,
        error: 'Invalid token.',
      });
    }
  };

  requireAdmin = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required.',
      });
      return;
    }

    if (req.user.role !== 'ADMIN') {
      res.status(403).json({
        success: false,
        error: 'Admin access required.',
      });
      return;
    }

    next();
  };

  requireUser = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'Authentication required.',
      });
      return;
    }

    next();
  };
}

