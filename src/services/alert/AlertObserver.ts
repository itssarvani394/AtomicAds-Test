import { IAlertObserver, IAlert } from '../../types';

// Observer Pattern: Interface for alert observers
export abstract class AlertObserver implements IAlertObserver {
  abstract update(alert: IAlert): void;
  
  // Optional: Add observer identification
  protected observerId: string;
  
  constructor(observerId: string) {
    this.observerId = observerId;
  }
  
  getId(): string {
    return this.observerId;
  }
}

