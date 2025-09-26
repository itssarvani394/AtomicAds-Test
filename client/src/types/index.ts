export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER'
}

export enum AlertSeverity {
  INFO = 'INFO',
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL'
}

export enum DeliveryType {
  IN_APP = 'IN_APP',
  EMAIL = 'EMAIL',
  SMS = 'SMS'
}

export enum AlertStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  ARCHIVED = 'ARCHIVED'
}

export enum NotificationStatus {
  PENDING = 'PENDING',
  DELIVERED = 'DELIVERED',
  READ = 'READ',
  SNOOZED = 'SNOOZED'
}

export enum TargetType {
  ORGANIZATION = 'ORGANIZATION',
  TEAM = 'TEAM',
  USER = 'USER'
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  teamId?: string;
  team?: Team;
  createdAt: string;
  updatedAt: string;
}

export interface Team {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  users?: User[];
}

export interface Alert {
  id: string;
  title: string;
  message: string;
  severity: AlertSeverity;
  deliveryType: DeliveryType;
  status: AlertStatus;
  reminderFrequency: number;
  startTime: string;
  expiryTime?: string;
  createdAt: string;
  updatedAt: string;
  createdById: string;
  createdBy?: User;
  alertTargets?: AlertTarget[];
  notifications?: Notification[];
  alertPreferences?: UserAlertPreference[];
}

export interface AlertTarget {
  id: string;
  alertId: string;
  targetType: TargetType;
  targetId: string;
}

export interface Notification {
  id: string;
  alertId: string;
  userId: string;
  status: NotificationStatus;
  deliveredAt?: string;
  readAt?: string;
  snoozedAt?: string;
  snoozeUntil?: string;
  createdAt: string;
  updatedAt: string;
  alert?: Alert;
  user?: User;
}

export interface UserAlertPreference {
  id: string;
  userId: string;
  alertId: string;
  isRead: boolean;
  isSnoozed: boolean;
  snoozeUntil?: string;
  createdAt: string;
  updatedAt: string;
  alert?: Alert;
  user?: User;
}

export interface CreateAlertDto {
  title: string;
  message: string;
  severity: AlertSeverity;
  deliveryType?: DeliveryType;
  reminderFrequency?: number;
  startTime: string;
  expiryTime?: string;
  targets: {
    type: TargetType;
    id?: string;
  }[];
}

export interface UpdateAlertDto {
  title?: string;
  message?: string;
  severity?: AlertSeverity;
  deliveryType?: DeliveryType;
  status?: AlertStatus;
  reminderFrequency?: number;
  startTime?: string;
  expiryTime?: string;
  targets?: {
    type: TargetType;
    id?: string;
  }[];
}

export interface SnoozeAlertDto {
  alertId: string;
  snoozeUntil: string;
}

export interface MarkReadDto {
  alertId: string;
  isRead: boolean;
}

export interface AlertAnalytics {
  totalAlerts: number;
  alertsBySeverity: Record<AlertSeverity, number>;
  alertsByStatus: Record<AlertStatus, number>;
  totalNotifications: number;
  notificationsByStatus: Record<NotificationStatus, number>;
  readRate: number;
  snoozeRate: number;
  averageResponseTime: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

