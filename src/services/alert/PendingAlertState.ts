import { AlertState } from './AlertState';
import { NotificationStatus } from '../../types';

export class PendingAlertState extends AlertState {
  canSnooze(): boolean {
    return true; // Pending alerts can be snoozed
  }

  canRead(): boolean {
    return true; // Pending alerts can be marked as read
  }

  canExpire(): boolean {
    return true; // Pending alerts can expire
  }

  getStatus(): NotificationStatus {
    return 'PENDING';
  }
}

