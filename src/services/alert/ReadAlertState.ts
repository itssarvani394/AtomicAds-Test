import { AlertState } from './AlertState';
import { NotificationStatus } from '../../types';

export class ReadAlertState extends AlertState {
  canSnooze(): boolean {
    return false; // Read alerts cannot be snoozed
  }

  canRead(): boolean {
    return false; // Already read
  }

  canExpire(): boolean {
    return true; // Read alerts can still expire
  }

  getStatus(): NotificationStatus {
    return 'READ';
  }
}

