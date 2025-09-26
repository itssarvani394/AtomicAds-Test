import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { Alert } from '../models/Alert';
import { Notification } from '../models/Notification';
import { UserAlertPreference } from '../models/UserAlertPreference';
import { User } from '../models/User';
import { Team } from '../models/Team';
import { ReminderScheduler } from '../services/reminder/ReminderScheduler';
import { CreateAlertDto, UpdateAlertDto, AlertListFilters, SnoozeAlertDto, MarkReadDto } from '../types';
import { ApiResponse, PaginatedResponse } from '../types';

export class AlertController {
  private alertModel: Alert;
  private notificationModel: Notification;
  private userAlertPreferenceModel: UserAlertPreference;
  private userModel: User;
  private teamModel: Team;
  private reminderScheduler: ReminderScheduler;

  constructor(prisma: PrismaClient) {
    this.alertModel = new Alert(prisma);
    this.notificationModel = new Notification(prisma);
    this.userAlertPreferenceModel = new UserAlertPreference(prisma);
    this.userModel = new User(prisma);
    this.teamModel = new Team(prisma);
    this.reminderScheduler = new ReminderScheduler(prisma);
  }

  // Admin: Create Alert
  async createAlert(req: Request, res: Response): Promise<void> {
    try {
      const alertData: CreateAlertDto = req.body;
      const createdById = (req as any).user.id;

      // Validate targets
      for (const target of alertData.targets) {
        if (target.type === 'TEAM' && target.id) {
          const team = await this.teamModel.findById(target.id);
          if (!team) {
            res.status(400).json({
              success: false,
              error: `Team with ID ${target.id} not found`,
            } as ApiResponse);
            return;
          }
        } else if (target.type === 'USER' && target.id) {
          const user = await this.userModel.findById(target.id);
          if (!user) {
            res.status(400).json({
              success: false,
              error: `User with ID ${target.id} not found`,
            } as ApiResponse);
            return;
          }
        }
      }

      const alert = await this.alertModel.create({
        ...alertData,
        createdById,
      });

      // Schedule reminders for all target users
      const targetUsers = await this.getTargetUsersForAlert(alert);
      for (const user of targetUsers) {
        await this.reminderScheduler.scheduleReminder(alert, user.id);
      }

      res.status(201).json({
        success: true,
        data: alert,
        message: 'Alert created successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error creating alert:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  // Admin: Update Alert
  async updateAlert(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updateData: UpdateAlertDto = req.body;

      const existingAlert = await this.alertModel.findById(id);
      if (!existingAlert) {
        res.status(404).json({
          success: false,
          error: 'Alert not found',
        } as ApiResponse);
        return;
      }

      const updatedAlert = await this.alertModel.update(id, updateData);

      res.status(200).json({
        success: true,
        data: updatedAlert,
        message: 'Alert updated successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error updating alert:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  // Admin: List Alerts with filters
  async listAlerts(req: Request, res: Response): Promise<void> {
    try {
      const filters: AlertListFilters = {
        severity: req.query.severity as any,
        status: req.query.status as any,
        createdById: req.query.createdById as string,
        teamId: req.query.teamId as string,
        userId: req.query.userId as string,
      };

      console.log('Admin fetching alerts with filters:', filters);
      const alerts = await this.alertModel.findAll(filters);
      console.log('Found alerts:', alerts.length);
      console.log('Admin alert data:', JSON.stringify(alerts, null, 2));

      res.status(200).json({
        success: true,
        data: alerts,
        message: 'Alerts retrieved successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error listing alerts:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  // Admin: Archive Alert
  async archiveAlert(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const alert = await this.alertModel.findById(id);
      if (!alert) {
        res.status(404).json({
          success: false,
          error: 'Alert not found',
        } as ApiResponse);
        return;
      }

      const archivedAlert = await this.alertModel.archive(id);

      res.status(200).json({
        success: true,
        data: archivedAlert,
        message: 'Alert archived successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error archiving alert:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  // User: Get Alerts for User
  async getUserAlerts(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.id;
      const user = await this.userModel.findById(userId);
      
      if (!user) {
        res.status(404).json({
          success: false,
          error: 'User not found',
        } as ApiResponse);
        return;
      }

      console.log('User fetching alerts for:', { userId, teamId: user.teamId });
      const alerts = await this.alertModel.findAlertsForUser(userId, user.teamId || undefined);
      console.log('Found user alerts:', alerts.length);
      console.log('Alert data:', JSON.stringify(alerts, null, 2));

      res.status(200).json({
        success: true,
        data: alerts,
        message: 'User alerts retrieved successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error getting user alerts:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  // User: Snooze Alert
  async snoozeAlert(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.id;
      const snoozeData: SnoozeAlertDto = req.body;

      // Check if alert exists and is active
      const alert = await this.alertModel.findById(snoozeData.alertId);
      if (!alert) {
        res.status(404).json({
          success: false,
          error: 'Alert not found',
        } as ApiResponse);
        return;
      }

      // Update notification status
      await this.notificationModel.snooze({
        ...snoozeData,
        userId,
      });

      // Update user preference
      await this.userAlertPreferenceModel.snooze({
        ...snoozeData,
        userId,
      });

      res.status(200).json({
        success: true,
        message: 'Alert snoozed successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error snoozing alert:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  // User: Mark Alert as Read/Unread
  async markAlertRead(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.id;
      const readData: MarkReadDto = req.body;

      // Update notification status
      await this.notificationModel.markAsReadByUser({
        ...readData,
        userId,
      });

      // Update user preference
      await this.userAlertPreferenceModel.markAsRead({
        ...readData,
        userId,
      });

      res.status(200).json({
        success: true,
        message: `Alert marked as ${readData.isRead ? 'read' : 'unread'} successfully`,
      } as ApiResponse);
    } catch (error) {
      console.error('Error marking alert as read:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  // Get Alert Details
  async getAlertDetails(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const alert = await this.alertModel.findById(id);
      if (!alert) {
        res.status(404).json({
          success: false,
          error: 'Alert not found',
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        data: alert,
        message: 'Alert details retrieved successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error getting alert details:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  private async getTargetUsersForAlert(alert: any): Promise<any[]> {
    const targetUsers = new Set();

    // Get organization-wide users
    const orgTarget = alert.alertTargets?.find((t: any) => t.targetType === 'ORGANIZATION');
    if (orgTarget) {
      const allUsers = await this.userModel.findAll();
      allUsers.forEach((user: any) => targetUsers.add(user));
    }

    // Get team-specific users
    const teamTargets = alert.alertTargets?.filter((t: any) => t.targetType === 'TEAM');
    for (const target of teamTargets || []) {
      const teamUsers = await this.userModel.findByTeam(target.targetId);
      teamUsers.forEach((user: any) => targetUsers.add(user));
    }

    // Get user-specific targets
    const userTargets = alert.alertTargets?.filter((t: any) => t.targetType === 'USER');
    for (const target of userTargets || []) {
      const user = await this.userModel.findById(target.targetId);
      if (user) targetUsers.add(user);
    }

    return Array.from(targetUsers);
  }
}
