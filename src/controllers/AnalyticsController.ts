import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { Alert } from '../models/Alert';
import { Notification } from '../models/Notification';
import { UserAlertPreference } from '../models/UserAlertPreference';
import { AlertAnalytics } from '../types';
import { ApiResponse } from '../types';

export class AnalyticsController {
  private alertModel: Alert;
  private notificationModel: Notification;
  private userAlertPreferenceModel: UserAlertPreference;

  constructor(prisma: PrismaClient) {
    this.alertModel = new Alert(prisma);
    this.notificationModel = new Notification(prisma);
    this.userAlertPreferenceModel = new UserAlertPreference(prisma);
  }

  // Get System Analytics
  async getSystemAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const analytics = await this.calculateSystemAnalytics();

      res.status(200).json({
        success: true,
        data: analytics,
        message: 'System analytics retrieved successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error getting system analytics:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  // Get Alert Analytics
  async getAlertAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const alertId = req.params.id;
      
      const alert = await this.alertModel.findById(alertId);
      if (!alert) {
        res.status(404).json({
          success: false,
          error: 'Alert not found',
        } as ApiResponse);
        return;
      }

      const analytics = await this.calculateAlertAnalytics(alertId);

      res.status(200).json({
        success: true,
        data: analytics,
        message: 'Alert analytics retrieved successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error getting alert analytics:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  // Get User Analytics
  async getUserAnalytics(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user.id;
      
      const analytics = await this.calculateUserAnalytics(userId);

      res.status(200).json({
        success: true,
        data: analytics,
        message: 'User analytics retrieved successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error getting user analytics:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  private async calculateSystemAnalytics(): Promise<AlertAnalytics> {
    // Get total alerts
    const allAlerts = await this.alertModel.findAll();
    const totalAlerts = allAlerts.length;

    // Get alerts by severity
    const alertsBySeverity: { [key: string]: number } = {
      INFO: 0,
      WARNING: 0,
      CRITICAL: 0,
    };

    allAlerts.forEach(alert => {
      alertsBySeverity[alert.severity]++;
    });

    // Get alerts by status
    const alertsByStatus: { [key: string]: number } = {
      ACTIVE: 0,
      EXPIRED: 0,
      ARCHIVED: 0,
    };

    allAlerts.forEach(alert => {
      alertsByStatus[alert.status]++;
    });

    // Get notification stats
    const notificationStats = await this.notificationModel.getNotificationStats();

    // Calculate read rate
    const readRate = notificationStats.total > 0 
      ? (notificationStats.read / notificationStats.total) * 100 
      : 0;

    // Calculate snooze rate
    const snoozeRate = notificationStats.total > 0 
      ? (notificationStats.snoozed / notificationStats.total) * 100 
      : 0;

    // Calculate average response time (simplified - time from creation to read)
    const readNotifications = await this.notificationModel.findByStatus('READ');

    let totalResponseTime = 0;
    let responseCount = 0;

    readNotifications.forEach((notification: any) => {
      if (notification.readAt) {
        const responseTime = notification.readAt.getTime() - notification.alert.createdAt.getTime();
        totalResponseTime += responseTime;
        responseCount++;
      }
    });

    const averageResponseTime = responseCount > 0 
      ? totalResponseTime / responseCount / (1000 * 60) // Convert to minutes
      : 0;

    return {
      totalAlerts,
      alertsBySeverity,
      alertsByStatus,
      totalNotifications: notificationStats.total,
      notificationsByStatus: {
        PENDING: notificationStats.pending,
        DELIVERED: notificationStats.delivered,
        READ: notificationStats.read,
        SNOOZED: notificationStats.snoozed,
      },
      readRate,
      snoozeRate,
      averageResponseTime,
    };
  }

  private async calculateAlertAnalytics(alertId: string): Promise<any> {
    const alert = await this.alertModel.findById(alertId);
    if (!alert) return null;

    const notifications = await this.notificationModel.findByAlert(alertId);
    const preferences = await this.userAlertPreferenceModel.findByAlert(alertId);

    const totalNotifications = notifications.length;
    const deliveredNotifications = notifications.filter(n => n.status === 'DELIVERED').length;
    const readNotifications = notifications.filter(n => n.status === 'READ').length;
    const snoozedNotifications = notifications.filter(n => n.status === 'SNOOZED').length;

    const readRate = totalNotifications > 0 ? (readNotifications / totalNotifications) * 100 : 0;
    const snoozeRate = totalNotifications > 0 ? (snoozedNotifications / totalNotifications) * 100 : 0;

    // Calculate average response time for this alert
    const readNotificationsWithTime = notifications.filter(n => n.status === 'READ' && n.readAt);
    let totalResponseTime = 0;
    let responseCount = 0;

    readNotificationsWithTime.forEach(notification => {
      if (notification.readAt) {
        const responseTime = notification.readAt.getTime() - alert.createdAt.getTime();
        totalResponseTime += responseTime;
        responseCount++;
      }
    });

    const averageResponseTime = responseCount > 0 
      ? totalResponseTime / responseCount / (1000 * 60) // Convert to minutes
      : 0;

    return {
      alert: {
        id: alert.id,
        title: alert.title,
        severity: alert.severity,
        status: alert.status,
        createdAt: alert.createdAt,
      },
      metrics: {
        totalNotifications,
        deliveredNotifications,
        readNotifications,
        snoozedNotifications,
        readRate,
        snoozeRate,
        averageResponseTime,
      },
      timeline: {
        created: alert.createdAt,
        startTime: alert.startTime,
        expiryTime: alert.expiryTime,
        lastUpdated: alert.updatedAt,
      },
    };
  }

  private async calculateUserAnalytics(userId: string): Promise<any> {
    const preferences = await this.userAlertPreferenceModel.getPreferenceStats(userId);
    const notifications = await this.notificationModel.findByUser(userId);

    const totalNotifications = notifications.length;
    const readNotifications = notifications.filter(n => n.status === 'READ').length;
    const snoozedNotifications = notifications.filter(n => n.status === 'SNOOZED').length;

    const readRate = totalNotifications > 0 ? (readNotifications / totalNotifications) * 100 : 0;
    const snoozeRate = totalNotifications > 0 ? (snoozedNotifications / totalNotifications) * 100 : 0;

    return {
      user: {
        id: userId,
      },
      preferences,
      notifications: {
        total: totalNotifications,
        read: readNotifications,
        snoozed: snoozedNotifications,
        readRate,
        snoozeRate,
      },
    };
  }
}
