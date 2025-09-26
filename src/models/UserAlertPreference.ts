import { IUserAlertPreference, MarkReadDto, SnoozeAlertDto } from '../types';
import { PrismaClient } from '@prisma/client';

export class UserAlertPreference {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async create(data: {
    userId: string;
    alertId: string;
    isRead?: boolean;
    isSnoozed?: boolean;
    snoozeUntil?: Date;
  }): Promise<IUserAlertPreference> {
    return await this.prisma.userAlertPreference.create({
      data: {
        userId: data.userId,
        alertId: data.alertId,
        isRead: data.isRead || false,
        isSnoozed: data.isSnoozed || false,
        snoozeUntil: data.snoozeUntil,
      },
    });
  }

  async findByUserAndAlert(userId: string, alertId: string): Promise<IUserAlertPreference | null> {
    return await this.prisma.userAlertPreference.findUnique({
      where: {
        userId_alertId: {
          userId,
          alertId,
        },
      },
    });
  }

  async findByUser(userId: string): Promise<IUserAlertPreference[]> {
    return await this.prisma.userAlertPreference.findMany({
      where: { userId },
      include: {
        alert: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findByAlert(alertId: string): Promise<IUserAlertPreference[]> {
    return await this.prisma.userAlertPreference.findMany({
      where: { alertId },
      include: {
        user: true,
      },
    });
  }

  async markAsRead(data: MarkReadDto & { userId: string }): Promise<IUserAlertPreference> {
    const { alertId, userId, isRead } = data;

    return await this.prisma.userAlertPreference.upsert({
      where: {
        userId_alertId: {
          userId,
          alertId,
        },
      },
      update: {
        isRead,
      },
      create: {
        userId,
        alertId,
        isRead,
        isSnoozed: false,
      },
    });
  }

  async snooze(data: SnoozeAlertDto & { userId: string }): Promise<IUserAlertPreference> {
    const { alertId, userId, snoozeUntil } = data;

    return await this.prisma.userAlertPreference.upsert({
      where: {
        userId_alertId: {
          userId,
          alertId,
        },
      },
      update: {
        isSnoozed: true,
        snoozeUntil,
      },
      create: {
        userId,
        alertId,
        isRead: false,
        isSnoozed: true,
        snoozeUntil,
      },
    });
  }

  async unsnooze(userId: string, alertId: string): Promise<IUserAlertPreference> {
    return await this.prisma.userAlertPreference.update({
      where: {
        userId_alertId: {
          userId,
          alertId,
        },
      },
      data: {
        isSnoozed: false,
        snoozeUntil: null,
      },
    });
  }

  async getSnoozedAlerts(userId: string): Promise<IUserAlertPreference[]> {
    return await this.prisma.userAlertPreference.findMany({
      where: {
        userId,
        isSnoozed: true,
        snoozeUntil: {
          gt: new Date(),
        },
      },
      include: {
        alert: true,
      },
    });
  }

  async getExpiredSnoozes(): Promise<IUserAlertPreference[]> {
    return await this.prisma.userAlertPreference.findMany({
      where: {
        isSnoozed: true,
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

  async getReadAlerts(userId: string): Promise<IUserAlertPreference[]> {
    return await this.prisma.userAlertPreference.findMany({
      where: {
        userId,
        isRead: true,
      },
      include: {
        alert: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  async getUnreadAlerts(userId: string): Promise<IUserAlertPreference[]> {
    return await this.prisma.userAlertPreference.findMany({
      where: {
        userId,
        isRead: false,
        isSnoozed: false,
      },
      include: {
        alert: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getPreferenceStats(userId: string): Promise<{
    total: number;
    read: number;
    unread: number;
    snoozed: number;
  }> {
    const stats = await this.prisma.userAlertPreference.aggregate({
      where: { userId },
      _count: {
        id: true,
      },
    });

    const readCount = await this.prisma.userAlertPreference.count({
      where: {
        userId,
        isRead: true,
      },
    });

    const snoozedCount = await this.prisma.userAlertPreference.count({
      where: {
        userId,
        isSnoozed: true,
      },
    });

    return {
      total: stats._count.id,
      read: readCount,
      unread: stats._count.id - readCount,
      snoozed: snoozedCount,
    };
  }

  async delete(userId: string, alertId: string): Promise<void> {
    await this.prisma.userAlertPreference.delete({
      where: {
        userId_alertId: {
          userId,
          alertId,
        },
      },
    });
  }

  async deleteByAlert(alertId: string): Promise<void> {
    await this.prisma.userAlertPreference.deleteMany({
      where: { alertId },
    });
  }

  async deleteByUser(userId: string): Promise<void> {
    await this.prisma.userAlertPreference.deleteMany({
      where: { userId },
    });
  }
}

