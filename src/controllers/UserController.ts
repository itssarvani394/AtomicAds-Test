import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { User } from '../models/User';
import { ApiResponse } from '../types';

export class UserController {
  private userModel: User;

  constructor(prisma: PrismaClient) {
    this.userModel = new User(prisma);
  }

  async createUser(req: Request, res: Response): Promise<void> {
    try {
      const userData = req.body;
      const user = await this.userModel.create(userData);

      res.status(201).json({
        success: true,
        data: user,
        message: 'User created successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error creating user:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  async listUsers(req: Request, res: Response): Promise<void> {
    try {
      const users = await this.userModel.findAll();

      res.status(200).json({
        success: true,
        data: users,
        message: 'Users retrieved successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error listing users:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  async getUserDetails(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const user = await this.userModel.findById(id);

      if (!user) {
        res.status(404).json({
          success: false,
          error: 'User not found',
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        data: user,
        message: 'User details retrieved successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error getting user details:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }
}

