import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from './components/toast/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastComponent],
  template: `
    <div class="app-shell">
      <nav class="nav">
        <div class="nav__brand">
          <span class="nav__logo">◆</span>
          <span class="nav__name">Vehicle<span class="nav__name--accent">Manager</span></span>
        </div>
        <span class="nav__version">v1.0</span>
      </nav>
      <main class="main">
        <router-outlet></router-outlet>
      </main>
    </div>
    <app-toast></app-toast>
  `,
  styles: [`
    .app-shell {
      min-height: 100vh;
      background: #0a0c10;
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 32px;
      border-bottom: 1px solid #13161e;
      background: #0d0f14;
    }
    .nav__brand {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .nav__logo {
      color: #f59e0b;
      font-size: 1.2rem;
    }
    .nav__name {
      font-family: 'Space Mono', monospace;
      font-size: 0.9rem;
      color: #e8ecf1;
      letter-spacing: 0.02em;
    }
    .nav__name--accent { color: #f59e0b; }
    .nav__version {
      font-family: 'Space Mono', monospace;
      font-size: 0.7rem;
      color: #2a3040;
    }
    .main {
      min-height: calc(100vh - 57px);
    }
  `]
})
export class AppComponent {}
