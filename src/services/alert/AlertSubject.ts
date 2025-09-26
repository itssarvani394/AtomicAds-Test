import { IAlertSubject, IAlertObserver, IAlert } from '../../types';

export class AlertSubject implements IAlertSubject {
  private observers: IAlertObserver[] = [];

  subscribe(observer: IAlertObserver): void {
    if (!this.observers.includes(observer)) {
      this.observers.push(observer);
      console.log(`Observer subscribed. Total observers: ${this.observers.length}`);
    }
  }

  unsubscribe(observer: IAlertObserver): void {
    const index = this.observers.indexOf(observer);
    if (index > -1) {
      this.observers.splice(index, 1);
      console.log(`Observer unsubscribed. Total observers: ${this.observers.length}`);
    }
  }

  notify(alert: IAlert): void {
    console.log(`Notifying ${this.observers.length} observers about alert: ${alert.title}`);
    
    this.observers.forEach(observer => {
      try {
        observer.update(alert);
      } catch (error) {
        console.error(`Error notifying observer:`, error);
      }
    });
  }

  getObserverCount(): number {
    return this.observers.length;
  }

  getObservers(): IAlertObserver[] {
    return [...this.observers]; // Return a copy to prevent external modification
  }
}

