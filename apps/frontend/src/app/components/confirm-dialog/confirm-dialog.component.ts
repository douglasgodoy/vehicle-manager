import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (visible) {
      <div class="overlay" (click)="onCancel()">
        <div class="dialog" (click)="$event.stopPropagation()">
          <div class="dialog__header">
            <span class="dialog__icon">⚠</span>
            <h3 class="dialog__title">{{ title }}</h3>
          </div>
          <p class="dialog__message">{{ message }}</p>
          <div class="dialog__actions">
            <button class="btn btn--ghost" (click)="onCancel()">Cancelar</button>
            <button class="btn btn--danger" (click)="onConfirm()">Confirmar</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(4px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9000;
      animation: fadeIn 0.2s ease;
    }
    .dialog {
      background: #1a1f2e;
      border: 1px solid rgba(245, 158, 11, 0.15);
      border-radius: 12px;
      padding: 32px;
      max-width: 420px;
      width: 90%;
      animation: scaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .dialog__header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }
    .dialog__icon {
      font-size: 1.5rem;
      color: #f59e0b;
    }
    .dialog__title {
      font-family: 'Space Mono', monospace;
      font-size: 1.1rem;
      color: #e8ecf1;
      margin: 0;
    }
    .dialog__message {
      font-family: 'Outfit', sans-serif;
      color: #8b95a5;
      font-size: 0.9rem;
      line-height: 1.5;
      margin: 0 0 28px 0;
    }
    .dialog__actions {
      display: flex;
      justify-content: flex-end;
      gap: 12px;
    }
    .btn {
      font-family: 'Space Mono', monospace;
      font-size: 0.8rem;
      padding: 10px 20px;
      border-radius: 6px;
      border: none;
      cursor: pointer;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      transition: all 0.2s ease;
    }
    .btn--ghost {
      background: transparent;
      border: 1px solid #2a3040;
      color: #8b95a5;
    }
    .btn--ghost:hover {
      border-color: #3a4050;
      color: #e8ecf1;
    }
    .btn--danger {
      background: rgba(239, 68, 68, 0.15);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: #fca5a5;
    }
    .btn--danger:hover {
      background: rgba(239, 68, 68, 0.25);
      color: #fff;
    }
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes scaleIn {
      from { transform: scale(0.95); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
  `]
})
export class ConfirmDialogComponent {
  @Input() visible = false;
  @Input() title = 'Confirmar ação';
  @Input() message = 'Tem certeza?';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  onConfirm() {
    this.confirmed.emit();
  }

  onCancel() {
    this.cancelled.emit();
  }
}
