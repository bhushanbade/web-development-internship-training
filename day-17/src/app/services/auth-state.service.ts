import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthStateService {
  private readonly signedInSignal = signal(false);
  readonly isSignedIn = this.signedInSignal.asReadonly();

  signIn(): void {
    this.signedInSignal.set(true);
  }

  signOut(): void {
    this.signedInSignal.set(false);
  }
}
