import { NotificationChannel } from './NotificationChannel';
import { INotification, IAlert, IUser, DeliveryType } from '../../types';

export class EmailNotificationChannel extends NotificationChannel {
  canDeliver(deliveryType: string): boolean {
    return deliveryType === 'EMAIL';
  }

  async deliver(notification: INotification, alert: IAlert, user: IUser): Promise<boolean> {
    try {
      // Simulate email delivery
      console.log(`Email notification sent to ${user.email}: ${alert.title}`);
      
      // In a real implementation, you would:
      // 1. Use an email service like SendGrid, AWS SES, or Nodemailer
      // 2. Format the email with proper HTML template
      // 3. Handle email delivery failures and retries
      
      const emailContent = this.formatEmailContent(alert, user);
      console.log('Email content:', emailContent);
      
      return true;
    } catch (error) {
      console.error('Failed to deliver email notification:', error);
      return false;
    }
  }

  private formatEmailContent(alert: IAlert, user: IUser): string {
    return `
      <html>
        <body>
          <h2>${alert.title}</h2>
          <p><strong>Severity:</strong> ${alert.severity}</p>
          <p><strong>Message:</strong> ${alert.message}</p>
          <p>This alert was sent to ${user.name} (${user.email})</p>
          <p>Please log in to the system to view more details.</p>
        </body>
      </html>
    `;
  }
}

