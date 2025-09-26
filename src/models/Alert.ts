import { IAlert, CreateAlertDto, UpdateAlertDto, AlertListFilters, AlertStatus, TargetType } from '../types';
import { PrismaClient } from '@prisma/client';

export class Alert {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async create(data: CreateAlertDto & { createdById: string }): Promise<IAlert> {
    const { targets, ...alertData } = data;
    
    return await this.prisma.$transaction(async (tx) => {
      // Create the alert
      const alert = await tx.alert.create({
        data: alertData,
      });

      // Create alert targets
      if (targets && targets.length > 0) {
        await tx.alertTarget.createMany({
          data: targets.map(target => ({
            alertId: alert.id,
            targetType: target.type,
            targetId: target.id || '',
          })),
        });
      }

      // Return alert with targets
      const alertWithTargets = await tx.alert.findUnique({
        where: { id: alert.id },
        include: {
          alertTargets: true,
          createdBy: true,
        },
      });

      if (!alertWithTargets) {
        throw new Error('Failed to create alert');
      }

      return alertWithTargets;
    });
  }

  async findById(id: string): Promise<IAlert | null> {
    return await this.prisma.alert.findUnique({
      where: { id },
      include: {
        alertTargets: true,
        createdBy: true,
      },
    });
  }

  async findAll(filters: AlertListFilters = {}): Promise<IAlert[]> {
    const where: any = {};

    if (filters.severity) {
      where.severity = filters.severity;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.createdById) {
      where.createdById = filters.createdById;
    }

    return await this.prisma.alert.findMany({
      where,
      include: {
        alertTargets: true,
        createdBy: true,
        _count: {
          select: {
            notifications: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findActiveAlerts(): Promise<IAlert[]> {
    return await this.prisma.alert.findMany({
      where: {
        status: 'ACTIVE',
        startTime: {
          lte: new Date(),
        },
        OR: [
          { expiryTime: null },
          { expiryTime: { gt: new Date() } },
        ],
      },
      include: {
        alertTargets: true,
        createdBy: true,
      },
    });
  }

  async findAlertsForUser(userId: string, teamId?: string): Promise<IAlert[]> {
    const userAlerts = await this.prisma.alert.findMany({
      where: {
        status: 'ACTIVE',
        startTime: { lte: new Date() },
        OR: [
          { expiryTime: null },
          { expiryTime: { gt: new Date() } },
        ],
        AND: [
          {
            OR: [
              // Organization-wide alerts
              {
                alertTargets: {
                  some: {
                    targetType: TargetType.ORGANIZATION,
                  },
                },
              },
              // Team-specific alerts
              ...(teamId ? [{
                alertTargets: {
                  some: {
                    targetType: TargetType.TEAM,
                    targetId: teamId,
                  },
                },
              }] : []),
              // User-specific alerts
              {
                alertTargets: {
                  some: {
                    targetType: TargetType.USER,
                    targetId: userId,
                  },
                },
              },
            ],
          },
        ],
      },
      include: {
        alertTargets: true,
        createdBy: true,
        notifications: {
          where: { userId },
        },
        alertPreferences: {
          where: { userId },
        },
      },
    });

    return userAlerts;
  }

  async update(id: string, data: UpdateAlertDto): Promise<IAlert> {
    const { targets, ...alertData } = data;

    return await this.prisma.$transaction(async (tx) => {
      // Update the alert
      const alert = await tx.alert.update({
        where: { id },
        data: alertData,
      });

      // Update targets if provided
      if (targets) {
        // Delete existing targets
        await tx.alertTarget.deleteMany({
          where: { alertId: id },
        });

        // Create new targets
        if (targets.length > 0) {
          await tx.alertTarget.createMany({
            data: targets.map(target => ({
              alertId: id,
              targetType: target.type,
              targetId: target.id || '',
            })),
          });
        }
      }

      return alert;
    });
  }

  async archive(id: string): Promise<IAlert> {
    return await this.prisma.alert.update({
      where: { id },
      data: { status: 'ARCHIVED' },
    });
  }

  async expire(id: string): Promise<IAlert> {
    return await this.prisma.alert.update({
      where: { id },
      data: { status: 'EXPIRED' },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.alert.delete({
      where: { id },
    });
  }

  async getAlertTargets(alertId: string): Promise<any[]> {
    return await this.prisma.alertTarget.findMany({
      where: { alertId },
    });
  }

  async isExpired(alert: IAlert): Promise<boolean> {
    if (!alert.expiryTime) return false;
    return new Date() > alert.expiryTime;
  }

  async shouldRemind(alert: IAlert, lastReminderTime?: Date): Promise<boolean> {
    if (alert.status !== 'ACTIVE') return false;
    if (await this.isExpired(alert)) return false;
    if (new Date() < alert.startTime) return false;

    if (!lastReminderTime) return true;

    const timeSinceLastReminder = Date.now() - lastReminderTime.getTime();
    const reminderIntervalMs = alert.reminderFrequency * 60 * 1000; // Convert minutes to milliseconds

    return timeSinceLastReminder >= reminderIntervalMs;
  }
}
