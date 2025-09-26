import { NotificationChannel } from './NotificationChannel';
import { INotification, IAlert, IUser, DeliveryType } from '../../types';

export class SmsNotificationChannel extends NotificationChannel {
  canDeliver(deliveryType: string): boolean {
    return deliveryType === 'SMS';
  }

  async deliver(notification: INotification, alert: IAlert, user: IUser): Promise<boolean> {
    try {
      // Simulate SMS delivery
      console.log(`SMS notification sent to ${user.name}: ${alert.title}`);
      
      // In a real implementation, you would:
      // 1. Use an SMS service like Twilio, AWS SNS, or similar
      // 2. Format the SMS message (usually limited to 160 characters)
      // 3. Handle SMS delivery failures and retries
      
      const smsContent = this.formatSmsContent(alert, user);
      console.log('SMS content:', smsContent);
      
      return true;
    } catch (error) {
      console.error('Failed to deliver SMS notification:', error);
      return false;
    }
  }

  private formatSmsContent(alert: IAlert, user: IUser): string {
    // SMS messages should be concise due to character limits
    const severity = alert.severity === 'CRITICAL' ? '🚨' : 
                    alert.severity === 'WARNING' ? '⚠️' : 'ℹ️';
    
    return `${severity} ${alert.title}: ${alert.message.substring(0, 100)}${alert.message.length > 100 ? '...' : ''}`;
  }
}

