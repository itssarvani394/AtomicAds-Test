import { INotification, NotificationStatus, SnoozeAlertDto, MarkReadDto } from '../types';
import { PrismaClient } from '@prisma/client';

export class Notification {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async create(data: {
    alertId: string;
    userId: string;
    status?: NotificationStatus;
  }): Promise<INotification> {
    return await this.prisma.notification.create({
      data: {
        alertId: data.alertId,
        userId: data.userId,
        status: data.status || 'PENDING',
      },
    });
  }

  async findById(id: string): Promise<INotification | null> {
    return await this.prisma.notification.findUnique({
      where: { id },
      include: {
        alert: true,
        user: true,
      },
    });
  }

  async findByUserAndAlert(userId: string, alertId: string): Promise<INotification | null> {
    return await this.prisma.notification.findUnique({
      where: {
        alertId_userId: {
          alertId,
          userId,
        },
      },
      include: {
        alert: true,
        user: true,
      },
    });
  }

  async findByUser(userId: string): Promise<INotification[]> {
    return await this.prisma.notification.findMany({
      where: { userId },
      include: {
        alert: true,
        user: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findByAlert(alertId: string): Promise<INotification[]> {
    return await this.prisma.notification.findMany({
      where: { alertId },
      include: {
        alert: true,
        user: true,
      },
    });
  }

  async markAsDelivered(id: string): Promise<INotification> {
    return await this.prisma.notification.update({
      where: { id },
      data: {
        status: 'DELIVERED',
        deliveredAt: new Date(),
      },
    });
  }

  async markAsRead(id: string): Promise<INotification> {
    return await this.prisma.notification.update({
      where: { id },
      data: {
        status: 'READ',
        readAt: new Date(),
      },
    });
  }

  async snooze(data: SnoozeAlertDto & { userId: string }): Promise<INotification> {
    const { alertId, userId, snoozeUntil } = data;

    return await this.prisma.notification.update({
      where: {
        alertId_userId: {
          alertId,
          userId,
        },
      },
      data: {
        status: 'SNOOZED',
        snoozedAt: new Date(),
        snoozeUntil,
      },
    });
  }

  async markAsReadByUser(data: MarkReadDto & { userId: string }): Promise<INotification> {
    const { alertId, userId, isRead } = data;

    return await this.prisma.notification.update({
      where: {
        alertId_userId: {
          alertId,
          userId,
        },
      },
      data: {
        status: isRead ? 'READ' : 'DELIVERED',
        readAt: isRead ? new Date() : null,
      },
    });
  }

  async getPendingNotifications(): Promise<INotification[]> {
    return await this.prisma.notification.findMany({
      where: {
        status: 'PENDING',
      },
      include: {
        alert: true,
        user: true,
      },
    });
  }

  async getSnoozedNotifications(): Promise<INotification[]> {
    return await this.prisma.notification.findMany({
      where: {
        status: 'SNOOZED',
        snoozeUntil: {
          lte: new Date(),
        },
      },
      include: {
        alert: true,
        user: true,
      },
    });
  }

  async findByStatus(status: NotificationStatus): Promise<INotification[]> {
    return await this.prisma.notification.findMany({
      where: {
        status: status,
      },
      include: {
        alert: true,
        user: true,
      },
    });
  }

  async getNotificationStats(): Promise<{
    total: number;
    pending: number;
    delivered: number;
    read: number;
    snoozed: number;
  }> {
    const stats = await this.prisma.notification.groupBy({
      by: ['status'],
      _count: {
        status: true,
      },
    });

    const result = {
      total: 0,
      pending: 0,
      delivered: 0,
      read: 0,
      snoozed: 0,
    };

    stats.forEach(stat => {
      result.total += stat._count.status;
      switch (stat.status) {
        case 'PENDING':
          result.pending = stat._count.status;
          break;
        case 'DELIVERED':
          result.delivered = stat._count.status;
          break;
        case 'READ':
          result.read = stat._count.status;
          break;
        case 'SNOOZED':
          result.snoozed = stat._count.status;
          break;
      }
    });

    return result;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.notification.delete({
      where: { id },
    });
  }

  async deleteByAlert(alertId: string): Promise<void> {
    await this.prisma.notification.deleteMany({
      where: { alertId },
    });
  }

  async deleteByUser(userId: string): Promise<void> {
    await this.prisma.notification.deleteMany({
      where: { userId },
    });
  }
}
