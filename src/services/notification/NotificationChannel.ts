import { INotificationChannel, INotification, IAlert, IUser, DeliveryType } from '../../types';

// Strategy Pattern: Base interface for notification channels
export abstract class NotificationChannel implements INotificationChannel {
  abstract deliver(notification: INotification, alert: IAlert, user: IUser): Promise<boolean>;
  abstract canDeliver(deliveryType: string): boolean;
  
  protected formatMessage(alert: IAlert, user: IUser): string {
    return `
      Alert: ${alert.title}
      Severity: ${alert.severity}
      Message: ${alert.message}
      For: ${user.name} (${user.email})
    `.trim();
  }
}

