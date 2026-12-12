import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthStateService } from '../../services/auth-state.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  template: `
    <section class="panel" aria-labelledby="login-heading">
      <h2 id="login-heading">UI Session Login (Guard Demo)</h2>
      <p>
        Current status:
        <strong>{{ authState.isSignedIn() ? 'Signed In' : 'Signed Out' }}</strong>
      </p>
      <p class="muted">
        Signing in updates <code>AuthStateService</code> so <code>authGuard</code> allows navigation to
        <code>/admin</code>.
      </p>

      <div class="actions">
        @if (!authState.isSignedIn()) {
          <button type="button" class="btn-primary" (click)="signIn()">
            Sign In to Continue
          </button>
        } @else {
          <button type="button" class="btn-secondary" (click)="authState.signOut()">
            Sign Out
          </button>
        }
      </div>
    </section>
  `,
  styles: `
    .panel {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 1.5rem;
      max-width: 540px;
    }
    h2 { margin: 0 0 0.5rem; }
    .muted { color: #475569; font-size: 0.9rem; }
    .actions { margin-top: 1rem; }
    .btn-primary {
      background: #2563eb;
      color: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 0.55rem 1rem;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-secondary {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 0.55rem 1rem;
      font-weight: 600;
      cursor: pointer;
    }
  `
})
export class LoginPageComponent {
  protected readonly authState = inject(AuthStateService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected signIn(): void {
    this.authState.signIn();
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/admin';
    this.router.navigateByUrl(returnUrl);
  }
}
