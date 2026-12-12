import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthStateService } from '../../services/auth-state.service';

@Component({
  selector: 'app-admin-page',
  standalone: true,
  template: `
    <section class="panel" aria-labelledby="admin-heading">
      <h2 id="admin-heading">Admin Routing Area</h2>
      <p>
        You passed <code>authGuard</code> because your UI session state is signed in.
      </p>
      <div class="notice" role="note">
        <strong>Security Reminder:</strong> Client-side Angular route guards only aid navigation UX.
        Every sensitive API call must still be verified on the backend with JWT + RBAC checks.
      </div>
      <button type="button" class="btn-secondary" (click)="signOut()">
        Sign Out &amp; Lock /admin
      </button>
    </section>
  `,
  styles: `
    .panel {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 1.5rem;
    }
    h2 { margin: 0 0 0.5rem; }
    .notice {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      color: #1e3a8a;
      border-radius: 10px;
      padding: 0.85rem 1rem;
      margin: 1rem 0;
      font-size: 0.9rem;
    }
    .btn-secondary {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 0.5rem 0.9rem;
      font-weight: 600;
      cursor: pointer;
    }
  `
})
export class AdminPageComponent {
  private readonly authState = inject(AuthStateService);
  private readonly router = inject(Router);

  protected signOut(): void {
    this.authState.signOut();
    this.router.navigateByUrl('/login');
  }
}
