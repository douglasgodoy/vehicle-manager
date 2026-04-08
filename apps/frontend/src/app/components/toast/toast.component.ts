import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { NotificationService, Notification } from '../../services/notification.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      @for (toast of toasts; track toast.id) {
        <div class="toast" [class]="'toast--' + toast.type" [class.toast--leaving]="toast.leaving">
          <span class="toast__icon">{{ toast.type === 'success' ? '✓' : '✕' }}</span>
          <span class="toast__message">{{ toast.message }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 24px;
      right: 24px;
      z-index: 10000;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 20px;
      border-radius: 6px;
      font-family: 'Outfit', sans-serif;
      font-size: 0.875rem;
      animation: slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
      backdrop-filter: blur(12px);
    }
    .toast--success {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(16, 185, 129, 0.3);
      color: #6ee7b7;
    }
    .toast--error {
      background: rgba(239, 68, 68, 0.15);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: #fca5a5;
    }
    .toast--leaving {
      animation: slideOut 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    .toast__icon {
      font-weight: 700;
      font-size: 1rem;
    }
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(100%); opacity: 0; }
    }
  `]
})
export class ToastComponent implements OnInit, OnDestroy {
  toasts: { id: number; message: string; type: string; leaving: boolean }[] = [];
  private sub!: Subscription;
  private nextId = 0;

  constructor(private notificationService: NotificationService) {}

  ngOnInit() {
    this.sub = this.notificationService.notification$.subscribe((n: Notification) => {
      const id = this.nextId++;
      this.toasts.push({ id, message: n.message, type: n.type, leaving: false });
      setTimeout(() => {
        const toast = this.toasts.find(t => t.id === id);
        if (toast) toast.leaving = true;
        setTimeout(() => {
          this.toasts = this.toasts.filter(t => t.id !== id);
        }, 300);
      }, 3000);
    });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }
}
