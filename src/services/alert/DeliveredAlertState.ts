import { AlertState } from './AlertState';
import { NotificationStatus } from '../../types';

export class DeliveredAlertState extends AlertState {
  canSnooze(): boolean {
    return true; // Delivered alerts can be snoozed
  }

  canRead(): boolean {
    return true; // Delivered alerts can be marked as read
  }

  canExpire(): boolean {
    return true; // Delivered alerts can expire
  }

  getStatus(): NotificationStatus {
    return 'DELIVERED';
  }
}

