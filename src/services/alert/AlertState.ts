import { IAlertState, NotificationStatus } from '../../types';

// State Pattern: Base interface for alert states
export abstract class AlertState implements IAlertState {
  abstract canSnooze(): boolean;
  abstract canRead(): boolean;
  abstract canExpire(): boolean;
  abstract getStatus(): NotificationStatus;
  
  // Common state behavior
  protected isExpired(expiryTime?: Date): boolean {
    if (!expiryTime) return false;
    return new Date() > expiryTime;
  }
  
  protected isBeforeStartTime(startTime: Date): boolean {
    return new Date() < startTime;
  }
}

