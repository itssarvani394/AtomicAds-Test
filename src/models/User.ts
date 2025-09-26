import { IUser, UserRole } from '../types';
import { PrismaClient } from '@prisma/client';

export class User {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async create(data: {
    email: string;
    name: string;
    role?: UserRole;
    teamId?: string;
  }): Promise<IUser> {
    return await this.prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        role: data.role || 'USER',
        teamId: data.teamId,
      },
    });
  }

  async findById(id: string): Promise<IUser | null> {
    return await this.prisma.user.findUnique({
      where: { id },
      include: {
        team: true,
      },
    });
  }

  async findByEmail(email: string): Promise<IUser | null> {
    return await this.prisma.user.findUnique({
      where: { email },
      include: {
        team: true,
      },
    });
  }

  async findByTeam(teamId: string): Promise<IUser[]> {
    return await this.prisma.user.findMany({
      where: { teamId },
      include: {
        team: true,
      },
    });
  }

  async findAll(): Promise<IUser[]> {
    return await this.prisma.user.findMany({
      include: {
        team: true,
      },
    });
  }

  async update(id: string, data: Partial<IUser>): Promise<IUser> {
    return await this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({
      where: { id },
    });
  }

  async isAdmin(userId: string): Promise<boolean> {
    const user = await this.findById(userId);
    return user?.role === 'ADMIN';
  }
}

