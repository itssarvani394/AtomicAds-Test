// Define enums as string literal types for SQLite compatibility
export type UserRole = 'ADMIN' | 'USER';
export type AlertSeverity = 'INFO' | 'WARNING' | 'CRITICAL';
export type DeliveryType = 'IN_APP' | 'EMAIL' | 'SMS';
export type AlertStatus = 'ACTIVE' | 'EXPIRED' | 'ARCHIVED';
export type NotificationStatus = 'PENDING' | 'DELIVERED' | 'READ' | 'SNOOZED';

export enum TargetType {
  ORGANIZATION = 'ORGANIZATION',
  TEAM = 'TEAM',
  USER = 'USER'
}

// Core Entity Interfaces
export interface IUser {
  id: string;
  email: string;
  name: string;
  role: string; // Changed to string for SQLite compatibility
  teamId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITeam {
  id: string;
  name: string;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAlert {
  id: string;
  title: string;
  message: string;
  severity: string; // Changed to string for SQLite compatibility
  deliveryType: string; // Changed to string for SQLite compatibility
  status: string; // Changed to string for SQLite compatibility
  reminderFrequency: number; // minutes
  startTime: Date;
  expiryTime?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  createdById: string;
  alertTargets?: any[];
}

export interface IAlertTarget {
  id: string;
  alertId: string;
  targetType: TargetType;
  targetId: string;
}

export interface INotification {
  id: string;
  alertId: string;
  userId: string;
  status: string; // Changed to string for SQLite compatibility
  deliveredAt?: Date | null;
  readAt?: Date | null;
  snoozedAt?: Date | null;
  snoozeUntil?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserAlertPreference {
  id: string;
  userId: string;
  alertId: string;
  isRead: boolean;
  isSnoozed: boolean;
  snoozeUntil?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// DTOs for API requests/responses
export interface CreateAlertDto {
  title: string;
  message: string;
  severity: AlertSeverity;
  deliveryType?: DeliveryType;
  reminderFrequency?: number;
  startTime: Date;
  expiryTime?: Date | null;
  targets: {
    type: TargetType;
    id?: string; // team ID or user ID, empty for organization
  }[];
}

export interface UpdateAlertDto {
  title?: string;
  message?: string;
  severity?: AlertSeverity;
  deliveryType?: DeliveryType;
  status?: AlertStatus;
  reminderFrequency?: number;
  startTime?: Date;
  expiryTime?: Date | null;
  targets?: {
    type: TargetType;
    id?: string;
  }[];
}

export interface AlertListFilters {
  severity?: AlertSeverity;
  status?: AlertStatus;
  createdById?: string;
  teamId?: string;
  userId?: string;
}

export interface SnoozeAlertDto {
  alertId: string;
  snoozeUntil: Date;
}

export interface MarkReadDto {
  alertId: string;
  isRead: boolean;
}

// Analytics interfaces
export interface AlertAnalytics {
  totalAlerts: number;
  alertsBySeverity: Record<string, number>;
  alertsByStatus: Record<string, number>;
  totalNotifications: number;
  notificationsByStatus: Record<string, number>;
  readRate: number;
  snoozeRate: number;
  averageResponseTime: number; // in minutes
}

// Strategy Pattern Interfaces
export interface INotificationChannel {
  deliver(notification: INotification, alert: IAlert, user: IUser): Promise<boolean>;
  canDeliver(deliveryType: string): boolean;
}

// Observer Pattern Interfaces
export interface IAlertObserver {
  update(alert: IAlert): void;
}

export interface IAlertSubject {
  subscribe(observer: IAlertObserver): void;
  unsubscribe(observer: IAlertObserver): void;
  notify(alert: IAlert): void;
}

// State Pattern Interfaces
export interface IAlertState {
  canSnooze(): boolean;
  canRead(): boolean;
  canExpire(): boolean;
  getStatus(): NotificationStatus;
}

// Reminder System Interfaces
export interface IReminderScheduler {
  scheduleReminder(alert: IAlert, userId: string): Promise<void>;
  cancelReminder(alertId: string, userId: string): Promise<void>;
  processReminders(): Promise<void>;
}

// API Response Types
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
