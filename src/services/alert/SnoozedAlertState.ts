import { AlertState } from './AlertState';
import { NotificationStatus } from '../../types';

export class SnoozedAlertState extends AlertState {
  private snoozeUntil: Date;

  constructor(snoozeUntil: Date) {
    super();
    this.snoozeUntil = snoozeUntil;
  }

  canSnooze(): boolean {
    return false; // Already snoozed
  }

  canRead(): boolean {
    return true; // Snoozed alerts can be marked as read
  }

  canExpire(): boolean {
    return true; // Snoozed alerts can expire
  }

  getStatus(): NotificationStatus {
    return 'SNOOZED';
  }

  isSnoozeExpired(): boolean {
    return new Date() > this.snoozeUntil;
  }

  getSnoozeUntil(): Date {
    return this.snoozeUntil;
  }
}

