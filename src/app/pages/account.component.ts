import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DemoUser, KenkeenPlatformService } from '../shared/kenkeen-platform.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="service-hero"><div class="container"><span class="eyebrow">YOUR KENKEEN ACCOUNT</span><h1>{{ mode() === 'signup' ? 'Create your account.' : 'Welcome back.' }}</h1><p>Keep your bookings and service details together in one place.</p></div></section>
    <section class="page-section"><div class="container account-layout">
      <article class="account-card card">
        <div class="mode-tabs" role="tablist" aria-label="Account options">
          <button type="button" [class.active]="mode() === 'login'" (click)="setMode('login')">Log in</button>
          <button type="button" [class.active]="mode() === 'signup'" (click)="setMode('signup')">Sign up</button>
        </div>
        <div *ngIf="platform.currentUser() as user; else accountForm">
          <span class="eyebrow">SIGNED IN  ACCOUNT</span><h2>Hello, {{ user.name }}</h2><p class="muted">{{ user.email }}</p>
          <button class="btn btn-gold" *ngIf="platform.pendingCheckout()" type="button" (click)="continueToPayment()">Continue to payment →</button>
          <a class="btn btn-outline" *ngIf="!platform.pendingCheckout()" routerLink="/orders">View My Bookings →</a>
          <button class="text-button" type="button" (click)="signOut()">Sign out</button>
        </div>
        <ng-template #accountForm>
          <h2>{{ mode() === 'signup' ? 'Create your account' : 'Log in to continue' }}</h2>
          <p class="muted">{{ platform.pendingCheckout() ? 'Sign in to continue your booking.' : 'Access your Kenkeen bookings and services.' }}</p>
          <form #form="ngForm" (ngSubmit)="continue(form)">
            <label class="field" *ngIf="mode() === 'signup'">Full name<input name="name" [(ngModel)]="name" autocomplete="name" maxlength="80" required></label>
            <label class="field">Email address<input name="email" type="email" [(ngModel)]="email" autocomplete="email" maxlength="254" required></label>
            <label class="field">Password<input name="password" type="password" [(ngModel)]="password" [attr.autocomplete]="mode() === 'signup' ? 'new-password' : 'current-password'" minlength="8" maxlength="128" required></label>
            <button class="btn btn-gold submit" type="submit" [disabled]="!form.valid">{{ mode() === 'signup' ? 'Create  account' : 'Continue with  account' }}</button>
          </form>
          <p class="message" *ngIf="message()" [class.error]="messageIsError()" role="status">{{ message() }}</p>
          <p class="demo-help">Demo passwords are hashed and saved only in this browser. This is not production authentication.</p>
        </ng-template>
      </article>
    </div></section>
  `,
  styles: [`
    .account-layout{display:grid;grid-template-columns:minmax(0,520px) minmax(240px,1fr);justify-content:center;align-items:start;gap:20px}
    .account-card{padding:30px}.account-card h2{margin:18px 0 5px;color:var(--navy);font:600 24px var(--serif)}.account-card .muted{margin:0 0 20px;font-size:13px}
    .mode-tabs{display:flex;gap:18px;border-bottom:1px solid var(--line)}.mode-tabs button{border:0;border-bottom:2px solid transparent;background:transparent;padding:0 3px 11px;color:var(--muted);font-size:13px;font-weight:700}.mode-tabs button.active{border-color:var(--gold);color:var(--navy)}
    form{display:grid;gap:15px}.submit{width:100%;margin-top:5px}.text-button{display:block;margin:12px auto 0;border:0;background:transparent;color:var(--muted);font-size:12px}
    .demo-notice{border-left:3px solid var(--gold);border-radius:0 8px 8px 0;background:#fbf6e8;padding:18px;color:#625126;font-size:12px;line-height:1.6}.demo-notice p{margin:6px 0 0}
    .message{color:#426c49;font-size:12px}.message.error{color:#a34232}.demo-help{margin:16px 0 0;color:var(--muted);font-size:11px;line-height:1.55}
    @media(max-width:680px){.account-layout{grid-template-columns:1fr}.account-card{padding:22px}}
  `]
})
export class AccountComponent {
  readonly platform = inject(KenkeenPlatformService);
  private readonly router = inject(Router);
  readonly mode = signal<'login' | 'signup'>('login');
  readonly message = signal('');
  readonly messageIsError = signal(false);
  name = '';
  email = '';
  password = '';

  async continue(form: NgForm): Promise<void> {
    const normalizedEmail = this.email.trim().toLowerCase();
    if (!form.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      this.setMessage('Enter a valid email address and a password of at least 8 characters.', true);
      return;
    }

    if (this.mode() === 'signup') {
      const name = this.name.trim();
      if (!name) {
        this.setMessage('Enter your name to create an account.', true);
        return;
      }
      const result = await this.platform.registerDemoUser({ name, email: normalizedEmail }, this.password);
      if (result === 'already-exists') {
        this.setMessage('An account already exists with this email. Please log in.', true);
        return;
      }
      if (result === 'storage-error') {
        this.setMessage('Could not save your demo account in this browser. Check available storage and try again.', true);
        return;
      }
      if (result === 'crypto-error') {
        this.setMessage('Secure password setup is unavailable in this browser. Try a current browser over HTTPS.', true);
        return;
      }
    } else {
      const result = await this.platform.loginDemoUser(normalizedEmail, this.password);
      if (result === 'not-found') {
        this.setMessage('No account was found for this email. Please sign up first.', true);
        return;
      }
      if (result === 'invalid-password') {
        this.setMessage('That password is incorrect. Please try again.', true);
        return;
      }
      if (result === 'password-not-set') {
        this.setMessage('This demo account needs a password. Choose Sign up to set one.', true);
        return;
      }
      if (result === 'storage-error') {
        this.setMessage('Could not save your signed-in state in this browser. Check available storage and try again.', true);
        return;
      }
      if (result === 'crypto-error') {
        this.setMessage('Secure password verification is unavailable in this browser. Try a current browser over HTTPS.', true);
        return;
      }
    }

    this.password = '';
    if (this.platform.pendingCheckout()) {
      this.continueToPayment();
      return;
    }
    this.setMessage(this.mode() === 'signup' ? 'Demo account created successfully.' : 'You are logged in to your demo account.');
  }

  setMode(mode: 'login' | 'signup'): void {
    this.mode.set(mode);
    this.password = '';
    this.message.set('');
    this.messageIsError.set(false);
  }

  continueToPayment(): void {
    void this.router.navigateByUrl('/checkout');
  }

  signOut(): void {
    this.platform.signOut();
    this.message.set('You have signed out of the account.');
  }

  private setMessage(message: string, isError = false): void {
    this.message.set(message);
    this.messageIsError.set(isError);
  }
}
