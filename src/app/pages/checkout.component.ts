import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

@Component({
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="service-hero"><div class="container"><span class="eyebrow">SECURE CHECKOUT PREVIEW</span><h1>Review &amp; <span class="gold-text">pay.</span></h1><p>Confirm your booking details before continuing.</p></div></section>
    <section class="page-section"><div class="container checkout-layout" *ngIf="platform.pendingCheckout() as checkout; else noCheckout">
      <article class="checkout-card card">
        <span class="eyebrow">PAYMENT METHOD</span><h2>Choose how to pay</h2>
        <div class="payment-methods" role="group" aria-label="Select demo payment method">
          <button type="button" *ngFor="let method of methods" [class.active]="paymentMethod() === method" (click)="paymentMethod.set(method)">
            <span class="method-icon">{{ method === 'UPI' ? '⌁' : method === 'Card' ? '▤' : '₹' }}</span><span>{{ method }}<small>Simulation only</small></span><i *ngIf="paymentMethod() === method">✓</i>
          </button>
        </div>
        <button class="btn btn-gold pay-button" type="button" [disabled]="!paymentMethod() || paying()" (click)="pay()">{{ paying() ? 'Completing demo…' : 'Simulate payment · ₹' + (checkout.amount | number) }}</button>
        <button class="cancel-button" type="button" [disabled]="paying()" (click)="cancel()">Cancel and return</button>
      </article>
      <aside class="summary card"><span class="eyebrow">ORDER SUMMARY</span><h2>{{ checkout.title }}</h2><p>{{ checkout.detail }}</p><dl><div><dt>Service</dt><dd>{{ checkout.type }}</dd></div><div><dt> account</dt><dd>{{ platform.currentUser()?.email }}</dd></div><div class="summary-total"><dt>Total</dt><dd>₹{{ checkout.amount | number }}</dd></div></dl></aside>
    </div>
    <ng-template #noCheckout><div class="container no-checkout card"><h2>No pending checkout</h2><p>Choose a service and start a booking to review it here.</p><button class="btn btn-outline" type="button" (click)="router.navigateByUrl('/travel')">Explore services</button></div></ng-template>
    <p class="success-note" *ngIf="message()" role="status">{{ message() }}</p>
    </section>
  `,
  styles: [`
    .checkout-layout{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(280px,.9fr);align-items:start;gap:20px}
    .checkout-card,.summary{padding:26px}.checkout-card h2,.summary h2,.no-checkout h2{margin:8px 0;color:var(--navy);font:600 23px var(--serif)}
    .payment-methods{display:grid;gap:9px;margin:20px 0}.payment-methods button{display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-radius:8px;background:#fff;padding:13px;text-align:left;color:var(--navy)}.payment-methods button.active{border-color:var(--gold);background:#fffaf0}.method-icon{display:grid;width:38px;height:38px;place-items:center;border-radius:50%;background:#fbf4df;color:#8f711a;font-size:19px}.payment-methods button>span:nth-child(2){display:grid;gap:3px;font-size:13px;font-weight:700}.payment-methods small{color:var(--muted);font-size:10px;font-weight:400}.payment-methods i{margin-left:auto;color:#52805b;font-style:normal}
    .demo-banner{display:grid;gap:4px;border-left:3px solid #d5a82f;border-radius:0 6px 6px 0;background:#fff7e2;padding:12px;color:#6b551c;font-size:11px;line-height:1.55}.demo-banner span{color:#756943}
    .pay-button{width:100%;margin-top:18px}.pay-button:disabled{opacity:.55;cursor:not-allowed}.cancel-button{display:block;margin:10px auto 0;border:0;background:transparent;color:var(--muted);font-size:12px}
    .summary{background:#fbfcfd}.summary p{color:var(--muted);font-size:12px;line-height:1.6}.summary dl{margin:18px 0 0}.summary dl div{display:flex;justify-content:space-between;gap:12px;border-top:1px solid var(--line);padding:11px 0;color:var(--muted);font-size:11px}.summary dd{margin:0;color:var(--navy);font-weight:700;text-align:right}.summary .summary-total{margin-top:4px;color:var(--navy);font-size:14px;font-weight:700}.summary-total dd{font-size:18px}
    .no-checkout{max-width:560px;padding:36px;text-align:center}.no-checkout p{color:var(--muted)}
    .success-note{max-width:1160px;margin:16px auto;color:#426c49;font-size:12px}
    @media(max-width:700px){.checkout-layout{grid-template-columns:1fr}.checkout-card,.summary{padding:20px}}
  `]
})
export class CheckoutComponent {
  readonly platform = inject(KenkeenPlatformService);
  readonly router = inject(Router);
  readonly methods = ['UPI', 'Card', 'Cash'] as const;
  readonly paymentMethod = signal<string>('UPI');
  readonly paying = signal(false);
  readonly message = signal('');

  pay(): void {
    if (!this.platform.pendingCheckout() || !this.platform.currentUser() || this.paying()) return;
    this.paying.set(true);
    window.setTimeout(() => {
      const order = this.platform.completeDemoPayment(this.paymentMethod());
      this.paying.set(false);
      if (!order) {
        this.message.set('No pending booking was found. Start again from a service page.');
        return;
      }
      this.message.set('Demo payment recorded. No payment was made.');
      void this.router.navigateByUrl('/orders');
    }, 500);
  }

  cancel(): void {
    if (this.paying()) return;
    const type = this.platform.pendingCheckout()?.type;
    this.platform.cancelCheckout();
    const route = type === 'Parcel' ? '/parcel' : type === 'Food' ? '/food' : type === 'Adventure' ? '/adventure' : '/travel';
    void this.router.navigateByUrl(route);
  }
}
