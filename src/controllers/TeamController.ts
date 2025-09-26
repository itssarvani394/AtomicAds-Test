import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { Team } from '../models/Team';
import { ApiResponse } from '../types';

export class TeamController {
  private teamModel: Team;

  constructor(prisma: PrismaClient) {
    this.teamModel = new Team(prisma);
  }

  async createTeam(req: Request, res: Response): Promise<void> {
    try {
      const teamData = req.body;
      const team = await this.teamModel.create(teamData);

      res.status(201).json({
        success: true,
        data: team,
        message: 'Team created successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error creating team:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  async listTeams(req: Request, res: Response): Promise<void> {
    try {
      const teams = await this.teamModel.findAll();

      res.status(200).json({
        success: true,
        data: teams,
        message: 'Teams retrieved successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error listing teams:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }

  async getTeamDetails(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const team = await this.teamModel.findById(id);

      if (!team) {
        res.status(404).json({
          success: false,
          error: 'Team not found',
        } as ApiResponse);
        return;
      }

      res.status(200).json({
        success: true,
        data: team,
        message: 'Team details retrieved successfully',
      } as ApiResponse);
    } catch (error) {
      console.error('Error getting team details:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
      } as ApiResponse);
    }
  }
}

