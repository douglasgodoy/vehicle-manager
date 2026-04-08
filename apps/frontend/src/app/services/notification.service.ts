import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface Notification {
  message: string;
  type: 'success' | 'error';
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private notificationSubject = new Subject<Notification>();
  notification$ = this.notificationSubject.asObservable();

  success(message: string) {
    this.notificationSubject.next({ message, type: 'success' });
  }

  error(message: string) {
    this.notificationSubject.next({ message, type: 'error' });
  }
}
