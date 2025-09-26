import { IReminderScheduler, IAlert } from '../../types';
import { PrismaClient } from '@prisma/client';
import { NotificationService } from '../notification/NotificationService';
import { Notification } from '../../models/Notification';
import { User } from '../../models/User';
import { Alert } from '../../models/Alert';
import * as cron from 'node-cron';

export class ReminderScheduler implements IReminderScheduler {
  private prisma: PrismaClient;
  private notificationService: NotificationService;
  private notificationModel: Notification;
  private userModel: User;
  private alertModel: Alert;
  private scheduledJobs: Map<string, cron.ScheduledTask> = new Map();

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
    this.notificationService = new NotificationService();
    this.notificationModel = new Notification(prisma);
    this.userModel = new User(prisma);
    this.alertModel = new Alert(prisma);
  }

  async scheduleReminder(alert: IAlert, userId: string): Promise<void> {
    const jobId = `${alert.id}-${userId}`;
    
    // Cancel existing job if any
    await this.cancelReminder(alert.id, userId);

    // Create a cron job that runs every 2 hours
    const cronExpression = `0 */${Math.floor(alert.reminderFrequency / 60)} * * *`; // Convert minutes to hours
    
    const job = cron.schedule(cronExpression, async () => {
      await this.processReminderForUser(alert, userId);
    }, {
      scheduled: false,
    });

    this.scheduledJobs.set(jobId, job);
    job.start();

    console.log(`Scheduled reminder for alert ${alert.id} and user ${userId} with frequency ${alert.reminderFrequency} minutes`);
  }

  async cancelReminder(alertId: string, userId: string): Promise<void> {
    const jobId = `${alertId}-${userId}`;
    const job = this.scheduledJobs.get(jobId);
    
    if (job) {
      job.stop();
      job.stop();
      this.scheduledJobs.delete(jobId);
      console.log(`Cancelled reminder for alert ${alertId} and user ${userId}`);
    }
  }

  async processReminders(): Promise<void> {
    console.log('Processing reminders...');
    
    // Get all active alerts
    const activeAlerts = await this.alertModel.findActiveAlerts();
    
    for (const alert of activeAlerts) {
      await this.processReminderForAlert(alert);
    }
  }

  private async processReminderForAlert(alert: IAlert): Promise<void> {
    // Get all users who should receive this alert
    const targetUsers = await this.getTargetUsersForAlert(alert);
    
    for (const user of targetUsers) {
      await this.processReminderForUser(alert, user.id);
    }
  }

  private async processReminderForUser(alert: IAlert, userId: string): Promise<void> {
    try {
      // Check if alert is still active and not expired
      if (await this.alertModel.isExpired(alert)) {
        await this.cancelReminder(alert.id, userId);
        return;
      }

      // Check if user has snoozed this alert
      const preference = await this.prisma.userAlertPreference.findUnique({
        where: {
          userId_alertId: {
            userId,
            alertId: alert.id,
          },
        },
      });

      if (preference?.isSnoozed && preference.snoozeUntil && new Date() < preference.snoozeUntil) {
        console.log(`Alert ${alert.id} is snoozed for user ${userId} until ${preference.snoozeUntil}`);
        return;
      }

      // Check if user has already read this alert
      if (preference?.isRead) {
        console.log(`Alert ${alert.id} has been read by user ${userId}, skipping reminder`);
        return;
      }

      // Create or update notification
      let notification = await this.notificationModel.findByUserAndAlert(userId, alert.id);
      
      if (!notification) {
        notification = await this.notificationModel.create({
          alertId: alert.id,
          userId,
          status: 'PENDING' as any,
        });
      }

      // Get user details
      const user = await this.userModel.findById(userId);
      if (!user) {
        console.error(`User ${userId} not found`);
        return;
      }

      // Deliver notification
      const success = await this.notificationService.deliverNotification(notification, alert, user);
      
      if (success) {
        await this.notificationModel.markAsDelivered(notification.id);
        console.log(`Reminder delivered for alert ${alert.id} to user ${userId}`);
      } else {
        console.error(`Failed to deliver reminder for alert ${alert.id} to user ${userId}`);
      }

    } catch (error) {
      console.error(`Error processing reminder for alert ${alert.id} and user ${userId}:`, error);
    }
  }

  private async getTargetUsersForAlert(alert: IAlert): Promise<any[]> {
    const alertWithTargets = await this.alertModel.findById(alert.id);
    if (!alertWithTargets) return [];

    const targetUsers = new Set();

    // Get organization-wide users
    const orgTarget = alertWithTargets.alertTargets?.find(t => t.targetType === 'ORGANIZATION');
    if (orgTarget) {
      const allUsers = await this.userModel.findAll();
      allUsers.forEach(user => targetUsers.add(user));
    }

    // Get team-specific users
    const teamTargets = alertWithTargets.alertTargets?.filter(t => t.targetType === 'TEAM');
    for (const target of teamTargets || []) {
      const teamUsers = await this.userModel.findByTeam(target.targetId);
      teamUsers.forEach(user => targetUsers.add(user));
    }

    // Get user-specific targets
    const userTargets = alertWithTargets.alertTargets?.filter(t => t.targetType === 'USER');
    for (const target of userTargets || []) {
      const user = await this.userModel.findById(target.targetId);
      if (user) targetUsers.add(user);
    }

    return Array.from(targetUsers);
  }

  // Method to start the reminder scheduler
  startScheduler(): void {
    // Process reminders every 5 minutes
    cron.schedule('*/5 * * * *', async () => {
      await this.processReminders();
    });

    console.log('Reminder scheduler started');
  }

  // Method to stop all scheduled jobs
  stopAllJobs(): void {
    this.scheduledJobs.forEach((job, jobId) => {
      job.stop();
      job.stop();
    });
    this.scheduledJobs.clear();
    console.log('All reminder jobs stopped');
  }

  // Get status of scheduled jobs
  getJobStatus(): { totalJobs: number; jobIds: string[] } {
    return {
      totalJobs: this.scheduledJobs.size,
      jobIds: Array.from(this.scheduledJobs.keys()),
    };
  }
}
