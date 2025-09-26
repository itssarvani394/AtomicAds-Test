import { INotificationChannel, INotification, IAlert, IUser, DeliveryType } from '../../types';
import { InAppNotificationChannel } from './InAppNotificationChannel';
import { EmailNotificationChannel } from './EmailNotificationChannel';
import { SmsNotificationChannel } from './SmsNotificationChannel';

export class NotificationService {
  private channels: INotificationChannel[];

  constructor() {
    this.channels = [
      new InAppNotificationChannel(),
      new EmailNotificationChannel(),
      new SmsNotificationChannel(),
    ];
  }

  async deliverNotification(notification: INotification, alert: IAlert, user: IUser): Promise<boolean> {
    const channel = this.getChannelForDeliveryType(alert.deliveryType);
    
    if (!channel) {
      console.error(`No notification channel found for delivery type: ${alert.deliveryType}`);
      return false;
    }

    try {
      const success = await channel.deliver(notification, alert, user);
      
      if (success) {
        console.log(`Notification ${notification.id} delivered successfully via ${alert.deliveryType}`);
      } else {
        console.error(`Failed to deliver notification ${notification.id} via ${alert.deliveryType}`);
      }
      
      return success;
    } catch (error) {
      console.error(`Error delivering notification ${notification.id}:`, error);
      return false;
    }
  }

  private getChannelForDeliveryType(deliveryType: string): INotificationChannel | null {
    return this.channels.find(channel => channel.canDeliver(deliveryType)) || null;
  }

  // Method to add new notification channels (extensibility)
  addChannel(channel: INotificationChannel): void {
    this.channels.push(channel);
  }

  // Method to get all available delivery types
  getAvailableDeliveryTypes(): DeliveryType[] {
    return this.channels
      .map(channel => {
        // This is a simplified approach - in practice, you'd need a way to get the delivery type from the channel
        if (channel instanceof InAppNotificationChannel) return 'IN_APP';
        if (channel instanceof EmailNotificationChannel) return 'EMAIL';
        if (channel instanceof SmsNotificationChannel) return 'SMS';
        return null;
      })
      .filter((type): type is DeliveryType => type !== null);
  }
}

