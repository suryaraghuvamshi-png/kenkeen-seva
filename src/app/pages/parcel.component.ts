import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="service-hero"><div class="container"><span class="eyebrow">A LITTLE CLOSER, A LITTLE FASTER</span><h1>Send with <span class="gold-text">Confidence.</span></h1><p>From an important document to a thoughtful parcel, send it across town with care and confidence.</p></div></section>
    <section class="page-section"><div class="container parcel-layout">
      <div class="quote-card card"><span class="eyebrow">YOUR DELIVERY, YOUR WAY</span><h2 class="section-title">Get an instant estimate</h2><p class="muted">Tell us a little about your parcel. No surprises, just a clear price.</p>
        <form (ngSubmit)="placeOrder()">
          <div class="address-fields">
            <label class="field">Pickup address<input [(ngModel)]="pickup" name="pickup" placeholder="Street, area or landmark" required></label>
            <label class="field">Drop address<input [(ngModel)]="drop" name="drop" placeholder="Street, area or landmark" required></label>
          </div>
          <div class="form-grid">
            <label class="field">Package category<select [(ngModel)]="category" name="category"><option>Documents</option><option>Electronics</option><option>Fragile</option><option>Groceries</option></select></label>
            <label class="field">Package weight<select [(ngModel)]="weightTier" name="weight"><option value="under1">&lt; 1 kg</option><option value="1to5">1–5 kg</option><option value="5to15">5–15 kg</option><option value="over15">15+ kg</option></select></label>
          </div>
          <div class="delivery-options"><label><input type="radio" name="speed" [(ngModel)]="speed" value="express"><span><b>Express</b><small>Within 2–3 hours</small></span><i>+₹49</i></label><label><input type="radio" name="speed" [(ngModel)]="speed" value="same-day"><span><b>Same-day</b><small>By 9:00 PM today</small></span><i>Included</i></label></div>
          <div class="price-breakdown"><div><span>Base fare</span><b>₹{{ baseFare() }}</b></div><div><span>Distance estimate</span><b>₹{{ distanceFare() }}</b></div><div><span>{{ speed === 'express' ? 'Express handling' : 'Same-day delivery' }}</span><b>{{ speed === 'express' ? '₹49' : 'Included' }}</b></div><div class="total"><span>Estimated total</span><b>₹{{ totalFare() }}</b></div></div>
          <button type="submit" class="btn btn-gold place-btn">Schedule a pickup <span>→</span></button>
        </form>
      </div>
      <aside class="tracking card"><div class="tracking-head"><span class="eyebrow">A WINDOW INTO YOUR DELIVERY</span><h2>Every step, in the know.</h2><p>Once booked, follow your parcel from pickup to doorstep.</p></div>
        <div class="tracking-list"><div *ngFor="let step of trackingSteps;let i=index" class="tracking-step" [class.complete]="trackingStage() >= i" [class.current]="trackingStage() === i"><span class="step-icon">{{ trackingStage() > i ? '✓' : step.icon }}</span><div><b>{{ step.title }}</b><small>{{ trackingStage() >= i ? step.description : 'Coming up next' }}</small></div><small class="step-time">{{ trackingStage() >= i ? step.time : '' }}</small></div></div>
        <button class="demo-link" (click)="advanceTracking()">Preview tracking updates <span>↗</span></button>
      </aside>
    </div></section><div class="toast" *ngIf="notice()">{{ notice() }}</div>
  `,
  styles: [`
    .parcel-layout{display:grid;grid-template-columns:1.1fr .9fr;gap:24px;align-items:start}.quote-card{padding:27px}.quote-card .section-title{font-size:28px}.quote-card>.muted{margin:0 0 23px;font-size:12px}.address-fields,.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px;margin-bottom:14px}.field{font-size:11px}.field input,.field select{font-size:11px}.delivery-options{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:17px 0}.delivery-options label{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:6px;padding:12px;cursor:pointer}.delivery-options input{accent-color:#b6942a}.delivery-options span{display:grid;gap:4px;flex:1}.delivery-options b{color:var(--navy);font-size:11px}.delivery-options small{color:var(--muted);font-size:9px}.delivery-options i{color:#a98719;font-size:9px;font-style:normal;font-weight:700}
    .price-breakdown{border-top:1px solid var(--line);padding-top:10px}.price-breakdown div{display:flex;justify-content:space-between;padding:7px 0;color:var(--muted);font-size:11px}.price-breakdown b{color:var(--slate)}.price-breakdown .total{margin-top:5px;border-top:1px dashed #dfe3e9;padding-top:13px;color:var(--navy);font-size:13px;font-weight:700}.price-breakdown .total b{color:var(--navy);font-size:18px}.place-btn{width:100%;margin-top:13px}
    .tracking{overflow:hidden}.tracking-head{background:#f9f7ef;padding:25px}.tracking-head h2{margin:8px 0;color:var(--navy);font:600 22px var(--serif)}.tracking-head p{margin:0;color:var(--muted);font-size:11px;line-height:1.6}.tracking-list{padding:17px 24px 4px}.tracking-step{position:relative;display:grid;grid-template-columns:32px 1fr auto;align-items:center;gap:11px;min-height:63px;color:#a6afbb}.tracking-step:not(:last-child):after{position:absolute;top:43px;left:15px;width:1px;height:26px;background:#dfe3e9;content:''}.tracking-step.complete:after{background:#c9aa4c}.step-icon{display:grid;width:31px;height:31px;place-items:center;border:1px solid #dfe3e9;border-radius:50%;background:#fff;font-size:13px}.tracking-step.complete .step-icon{border-color:var(--gold);background:#fbf4df;color:#8f711a}.tracking-step div{display:grid;gap:4px}.tracking-step b{font-size:11px}.tracking-step small{font-size:9px}.tracking-step.complete b{color:var(--navy)}.tracking-step.current b{color:#987917}.step-time{color:var(--muted)}.demo-link{display:block;width:100%;border:0;border-top:1px solid var(--line);background:#fff;padding:16px;color:#a98719;font-size:11px;font-weight:700;text-align:center}.demo-link span{margin-left:7px}
    @media(max-width:850px){.parcel-layout{grid-template-columns:1fr}.tracking{display:grid;grid-template-columns:.8fr 1.2fr}.tracking-head{grid-row:span 2}.tracking-list{padding-top:10px}.demo-link{grid-column:2}}
    @media(max-width:560px){.quote-card{padding:19px}.address-fields,.form-grid{grid-template-columns:1fr}.delivery-options{gap:7px}.delivery-options label{padding:9px 6px}.tracking{display:block}.tracking-head{padding:20px}.tracking-list{padding:14px 18px}.demo-link{width:100%}}
  `]
})
export class ParcelComponent {
  private readonly platform = inject(KenkeenPlatformService);
  pickup = '';
  drop = '';
  category = 'Documents';
  weightTier = 'under1';
  speed = 'express';
  readonly trackingStage = signal(0);
  readonly notice = signal('');
  readonly trackingSteps = [
    { title: 'Order Placed', description: 'Pickup request received', time: 'Just now', icon: '✓' },
    { title: 'Rider Assigned', description: 'Your rider is on the way', time: 'In 5 min', icon: '⌖' },
    { title: 'In Transit', description: 'Parcel moving to destination', time: 'On the way', icon: '➜' },
    { title: 'Delivered', description: 'Safely at the doorstep', time: 'Complete', icon: '⌂' }
  ];
  readonly baseFare = computed(() => this.weightPrice(this.weightTier) + (this.category === 'Fragile' ? 25 : this.category === 'Electronics' ? 15 : 0));
  readonly distanceFare = computed(() => this.pickup && this.drop ? 35 : 0);
  readonly totalFare = computed(() => this.baseFare() + this.distanceFare() + (this.speed === 'express' ? 49 : 0));

  advanceTracking(): void { this.trackingStage.update((stage) => (stage + 1) % this.trackingSteps.length); }
  private weightPrice(tier: string): number {
    const prices: Record<string, number> = { under1: 45, '1to5': 75, '5to15': 125, over15: 190 };
    return prices[tier] ?? 45;
  }

  placeOrder(): void {
    if (!this.pickup.trim() || !this.drop.trim()) {
      this.showNotice('Add pickup and drop addresses to continue.');
      return;
    }
    this.platform.addOrder({ type: 'Parcel', title: `${this.category} delivery`, detail: `${this.pickup} → ${this.drop} · ${this.speed === 'express' ? 'Express' : 'Same-day'}`, amount: this.totalFare(), status: 'Order placed' });
    this.trackingStage.set(0);
    this.showNotice('Pickup scheduled! Follow your parcel in My Bookings.');
  }
  private showNotice(message: string): void { this.notice.set(message); setTimeout(() => this.notice.set(''), 3500); }
}
