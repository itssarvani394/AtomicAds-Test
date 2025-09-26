import axios, { AxiosInstance } from 'axios';
import { 
  Alert, 
  User, 
  Team, 
  CreateAlertDto, 
  UpdateAlertDto, 
  SnoozeAlertDto, 
  MarkReadDto, 
  AlertAnalytics,
  ApiResponse 
} from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3002/api',
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('authToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('authToken');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth methods
  async login(email: string, password: string): Promise<ApiResponse<{ token: string; user: User }>> {
    const response = await this.api.post('/auth/login', { email, password });
    return response.data;
  }

  async logout(): Promise<void> {
    localStorage.removeItem('authToken');
  }

  // Alert methods
  async createAlert(alertData: CreateAlertDto): Promise<ApiResponse<Alert>> {
    console.log('API: Creating alert with data:', alertData);
    try {
      const response = await this.api.post('/alerts', alertData);
      console.log('API: Alert creation response:', response.data);
      return response.data;
    } catch (error) {
      console.error('API: Alert creation error:', error);
      throw error;
    }
  }

  async getAlerts(filters?: {
    severity?: string;
    status?: string;
    createdById?: string;
    teamId?: string;
    userId?: string;
  }): Promise<ApiResponse<Alert[]>> {
    const response = await this.api.get('/alerts', { params: filters });
    return response.data;
  }

  async getAlertById(id: string): Promise<ApiResponse<Alert>> {
    const response = await this.api.get(`/alerts/${id}`);
    return response.data;
  }

  async updateAlert(id: string, alertData: UpdateAlertDto): Promise<ApiResponse<Alert>> {
    const response = await this.api.put(`/alerts/${id}`, alertData);
    return response.data;
  }

  async archiveAlert(id: string): Promise<ApiResponse<Alert>> {
    const response = await this.api.patch(`/alerts/${id}/archive`);
    return response.data;
  }

  // User alert methods
  async getUserAlerts(): Promise<ApiResponse<Alert[]>> {
    const response = await this.api.get('/user/alerts');
    return response.data;
  }

  async snoozeAlert(snoozeData: SnoozeAlertDto): Promise<ApiResponse<void>> {
    const response = await this.api.post('/user/alerts/snooze', snoozeData);
    return response.data;
  }

  async markAlertRead(readData: MarkReadDto): Promise<ApiResponse<void>> {
    const response = await this.api.post('/user/alerts/mark-read', readData);
    return response.data;
  }

  // User methods
  async getUsers(): Promise<ApiResponse<User[]>> {
    const response = await this.api.get('/users');
    return response.data;
  }

  async getUserById(id: string): Promise<ApiResponse<User>> {
    const response = await this.api.get(`/users/${id}`);
    return response.data;
  }

  async createUser(userData: {
    email: string;
    name: string;
    role?: string;
    teamId?: string;
  }): Promise<ApiResponse<User>> {
    const response = await this.api.post('/users', userData);
    return response.data;
  }

  // Team methods
  async getTeams(): Promise<ApiResponse<Team[]>> {
    const response = await this.api.get('/teams');
    return response.data;
  }

  async getTeamById(id: string): Promise<ApiResponse<Team>> {
    const response = await this.api.get(`/teams/${id}`);
    return response.data;
  }

  async createTeam(teamData: {
    name: string;
    description?: string;
  }): Promise<ApiResponse<Team>> {
    const response = await this.api.post('/teams', teamData);
    return response.data;
  }

  // Analytics methods
  async getSystemAnalytics(): Promise<ApiResponse<AlertAnalytics>> {
    const response = await this.api.get('/analytics');
    return response.data;
  }

  async getAlertAnalytics(alertId: string): Promise<ApiResponse<any>> {
    const response = await this.api.get(`/analytics/alerts/${alertId}`);
    return response.data;
  }

  async getUserAnalytics(): Promise<ApiResponse<any>> {
    const response = await this.api.get('/analytics/user');
    return response.data;
  }

  // Health check
  async healthCheck(): Promise<ApiResponse<{ message: string; timestamp: string }>> {
    const response = await this.api.get('/health');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;

