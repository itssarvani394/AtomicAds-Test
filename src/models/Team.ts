import { ITeam } from '../types';
import { PrismaClient } from '@prisma/client';

export class Team {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async create(data: {
    name: string;
    description?: string;
  }): Promise<ITeam> {
    return await this.prisma.team.create({
      data,
    });
  }

  async findById(id: string): Promise<ITeam | null> {
    return await this.prisma.team.findUnique({
      where: { id },
      include: {
        users: true,
      },
    });
  }

  async findByName(name: string): Promise<ITeam | null> {
    return await this.prisma.team.findUnique({
      where: { name },
      include: {
        users: true,
      },
    });
  }

  async findAll(): Promise<ITeam[]> {
    return await this.prisma.team.findMany({
      include: {
        users: true,
      },
    });
  }

  async update(id: string, data: Partial<ITeam>): Promise<ITeam> {
    return await this.prisma.team.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.team.delete({
      where: { id },
    });
  }

  async getTeamMembers(teamId: string): Promise<any[]> {
    return await this.prisma.user.findMany({
      where: { teamId },
      include: {
        team: true,
      },
    });
  }
}

