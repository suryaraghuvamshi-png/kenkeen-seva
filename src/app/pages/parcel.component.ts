import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="service-hero"><div class="container parcel-hero-inner"><div><span class="eyebrow">A LITTLE CLOSER, A LITTLE FASTER</span><h1>Send with <span class="gold-text">Confidence.</span></h1><p>Arrange an eligible parcel pickup, get a demo price estimate and follow sample order milestones. Review accepted item categories, prepare secure packaging and provide clear pickup and delivery details before continuing to checkout.</p></div><img class="parcel-hero-image" src="/assets/parcel-hero.png" alt="Courier handing a parcel to a customer" loading="lazy"></div></section>
    <section class="division-overview"><div class="container">
      <article class="definition-card card"><span class="eyebrow">WHAT IS PARCEL COURIER?</span><h2>A careful handoff, door to door.</h2><p>Parcel courier is a pickup and delivery service for sending eligible items between addresses, with clear handling choices and updates from collection through delivery.</p></article>
      <div class="division-gallery" aria-label="Parcel courier photo gallery"><figure *ngFor="let photo of gallery"><img [src]="photo.src" [alt]="photo.alt" loading="lazy"><figcaption>{{ photo.caption }}</figcaption></figure></div>
      <!-- <section class="tier-section" aria-labelledby="parcel-tiers"><div class="tier-heading"><span class="eyebrow">PICK THE RIGHT LEVEL OF CARE</span><h2 id="parcel-tiers" class="section-title">Hospitality &amp; facilities</h2><p>Compare pickup convenience, handling and delivery support.</p></div><div class="tier-grid"><article class="tier-card card" *ngFor="let tier of hospitalityTiers"><span class="tier-level">{{ tier.level }}</span><h3>{{ tier.name }}</h3><dl><div><dt>Pickup</dt><dd>{{ tier.pickup }}</dd></div><div><dt>Handling &amp; speed</dt><dd>{{ tier.handling }}</dd></div><div><dt>Updates &amp; support</dt><dd>{{ tier.support }}</dd></div></dl></article></div></section> -->
    </div></section>
    <section class="container division-paths parcel-paths" aria-label="Parcel delivery guides">
      <a routerLink="/parcel/delivery-options"><span>PICKUP &amp; DELIVERY</span><strong>Check delivery options and prepare a request.</strong><b aria-hidden="true">→</b></a>
      <a routerLink="/parcel/packaging"><span>PACKING &amp; ACCEPTANCE</span><strong>Pack safely and review restricted items.</strong><b aria-hidden="true">→</b></a>
    </section>
    <section class="page-section"><div class="container parcel-layout">
      <div class="quote-card card"><span class="eyebrow">YOUR DELIVERY, YOUR WAY</span><h2 class="section-title">Get an instant estimate</h2><p class="muted">Tell us a little about your parcel. No surprises, just a clear price.</p>
        <button class="estimate-toggle" type="button" [attr.aria-expanded]="formOpen()" aria-controls="parcel-estimate-form" (click)="formOpen.set(!formOpen())"><span>{{ formOpen() ? 'Close estimate form' : 'Get a parcel estimate' }}</span><span aria-hidden="true">{{ formOpen() ? '−' : '+' }}</span></button>
        <form id="parcel-estimate-form" *ngIf="formOpen()" (ngSubmit)="placeOrder()">
          <div class="address-fields">
            <label class="field">Pickup address<input [(ngModel)]="pickup" name="pickup" placeholder="Street, area or landmark" required></label>
            <label class="field">Drop address<input [(ngModel)]="drop" name="drop" placeholder="Street, area or landmark" required></label>
          </div>
          <div class="address-fields">
            <label class="field">Pickup date<input type="date" [(ngModel)]="pickupDate" name="pickupDate" [min]="minDate" required></label>
            <label class="field">Preferred pickup window<select [(ngModel)]="pickupWindow" name="pickupWindow" required><option value="" disabled>Choose a time window</option><option>9:00 AM–12:00 PM</option><option>12:00 PM–3:00 PM</option><option>3:00 PM–6:00 PM</option><option>6:00 PM–9:00 PM</option></select></label>
          </div>
          <div class="form-grid">
            <label class="field">Package category<select [(ngModel)]="category" name="category" required><option value="" disabled>Select a category</option><option>Documents</option><option>Electronics</option><option>Fragile</option><option>Groceries</option></select></label>
            <label class="field">Package weight<select [(ngModel)]="weightTier" name="weight" required><option value="" disabled>Select a weight</option><option value="under1">&lt; 1 kg</option><option value="1to5">1–5 kg</option><option value="5to15">5–15 kg</option><option value="over15">15+ kg</option></select></label>
          </div>
          <label class="field">Package size<select [(ngModel)]="packageSize" name="packageSize" required><option value="" disabled>Choose package size</option><option>Small · up to 20 × 15 × 10 cm</option><option>Medium · up to 40 × 30 × 20 cm</option><option>Large · over 40 × 30 × 20 cm</option></select></label>
          <div class="delivery-options"><label><input type="radio" name="speed" [(ngModel)]="speed" value="express" required><span><b>Express</b><small>Within 2–3 hours</small></span><i>+₹49</i></label><label><input type="radio" name="speed" [(ngModel)]="speed" value="same-day" required><span><b>Same-day</b><small>By 9:00 PM today</small></span><i>Included</i></label></div>
          <div class="price-breakdown" *ngIf="canEstimate()"><div><span>Base fare</span><b>₹{{ baseFare() }}</b></div><div><span>Delivery estimate</span><b>₹{{ distanceFare() }}</b></div><div><span>{{ speed === 'express' ? 'Express handling' : 'Same-day delivery' }}</span><b>{{ speed === 'express' ? '₹49' : 'Included' }}</b></div><div class="total"><span>Estimated total</span><b>₹{{ totalFare() }}</b></div></div>
          <p class="estimate-prompt" *ngIf="!canEstimate()">Enter both locations, choose a pickup date and window, and select package details and delivery speed to see your estimate.</p>
          <p class="estimate-note">This is a demo estimate. Final availability and courier pricing may differ.</p>
          <button type="submit" class="btn btn-gold place-btn" [disabled]="!canEstimate()">Schedule a pickup <span>→</span></button>
        </form>
        <div class="trust-strip" aria-label="Parcel service and restricted-items information">
          <article class="trust-item"><span class="trust-icon">⌂</span><div><h3>Free doorstep pickup</h3><p>Pickup from your home, office or shop with an OTP-verified handover.</p></div></article>
          <article class="trust-item"><span class="trust-icon">✓</span><div><h3>Delivery updates</h3><p>Follow your order from pickup request and rider assignment through delivery.</p></div></article>
          <article class="trust-item restricted"><span class="trust-icon">!</span><div><h3>Restricted items</h3><p>We cannot carry flammables, hazardous chemicals, illegal goods, cash or bullion.</p></div></article>
        </div>
      </div>
      <aside class="tracking card"><div class="tracking-head"><span class="eyebrow">A WINDOW INTO YOUR DELIVERY</span><h2>Every step, in the know.</h2><p>Once booked, follow your parcel from pickup to doorstep.</p></div>
        <div class="tracking-list"><div *ngFor="let step of trackingSteps;let i=index" class="tracking-step" [class.complete]="trackingStage() >= i" [class.current]="trackingStage() === i"><span class="step-icon">{{ trackingStage() > i ? '✓' : step.icon }}</span><div><b>{{ step.title }}</b><small>{{ trackingStage() >= i ? step.description : 'Coming up next' }}</small></div><small class="step-time">{{ trackingStage() >= i ? step.time : '' }}</small></div></div>
        <button class="demo-link" (click)="advanceTracking()">Preview tracking updates <span>↗</span></button>
      </aside>
    </div>
    <div class="container"><section class="parcel-guide">
      <div class="guide-heading"><div><span class="eyebrow">A SMOOTH HANDOVER</span><h2 class="section-title">A few things to know before sending</h2></div><p>Get your parcel ready, choose the right service, then keep an eye on each delivery update.</p></div>
      <div class="guide-grid">
        <article><span>01</span><h3>Pack it securely</h3><p>Use a sturdy, sealed package. Add protective padding for fragile items and label the parcel clearly.</p></article>
        <article><span>02</span><h3>Enter accurate details</h3><p>Include complete pickup and drop addresses, nearby landmarks and a reachable contact number.</p></article>
        <article><span>03</span><h3>Choose the right service</h3><p>Select the closest package category and weight range. Delivery estimates depend on distance and service availability.</p></article>
      </div>
      <p class="policy-note"><strong>Restricted items:</strong> Do not book flammables, hazardous chemicals, illegal goods, cash or bullion. Please check applicable shipping rules before packing your parcel.</p>
    </section></div>
    </section><div class="toast" *ngIf="notice()">{{ notice() }}</div>
  `,
  styles: [`
    .division-overview{padding:42px 0 0}.definition-card{border-left:4px solid var(--gold);padding:22px 26px}.definition-card h2{margin:8px 0;color:var(--navy);font:600 24px var(--serif)}.definition-card p{max-width:780px;margin:0;color:var(--muted);font-size:13px;line-height:1.75}
    .division-gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:13px;margin:22px 0 42px}.division-gallery figure{position:relative;height:205px;overflow:hidden;margin:0;border-radius:8px;background:#e8edf0}.division-gallery img{width:100%;height:100%;object-fit:cover}.division-gallery figcaption{position:absolute;right:0;bottom:0;left:0;background:linear-gradient(transparent,#071323c9);padding:25px 14px 12px;color:#fff;font-size:11px;font-weight:700}
    .tier-section{padding-bottom:10px}.tier-heading{margin-bottom:18px}.tier-heading .section-title{margin-bottom:5px}.tier-heading p{margin:0;color:var(--muted);font-size:12px}.tier-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:13px}.tier-card{padding:18px}.tier-level{color:#9a7a12;font-size:9px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}.tier-card h3{margin:7px 0 14px;color:var(--navy);font:600 17px var(--serif)}.tier-card dl{margin:0}.tier-card dl div{display:grid;grid-template-columns:125px 1fr;gap:8px;border-top:1px solid var(--line);padding:9px 0}.tier-card dt{color:#8791a0;font-size:10px}.tier-card dd{margin:0;color:var(--slate);font-size:10px;line-height:1.5}
    .parcel-hero-inner{display:grid;grid-template-columns:1fr minmax(220px,.7fr);align-items:center;gap:35px}.parcel-hero-image{width:100%;height:220px;border-radius:10px;object-fit:cover;box-shadow:0 12px 30px #0002}
    .trust-strip{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin-top:18px;border-top:1px solid var(--line);padding-top:16px}.trust-item{display:flex;align-items:flex-start;gap:8px;min-width:0;border:1px solid #e8e4d760;border-radius:7px;background:#faf9f5;padding:10px 8px}.trust-icon{display:grid;flex:0 0 25px;width:25px;height:25px;place-items:center;border-radius:50%;background:#fbf0d2;color:#765b0d;font-size:12px;font-weight:700}.trust-item h3{margin:1px 0 5px;color:#0a192f;font:600 11px var(--serif)}.trust-item p{margin:0;color:#334155;font-size:10px;line-height:1.55}.trust-item.restricted{border-color:#efd9cb;background:#fff8f4}.trust-item.restricted .trust-icon{background:#fce5d8;color:#87391c}.trust-item.restricted h3{color:#71391f}
    .parcel-guide{margin-top:42px;border-radius:12px;background:#f4f6f8;padding:26px}.guide-heading{display:flex;align-items:end;justify-content:space-between;gap:25px;margin-bottom:19px}.guide-heading p{max-width:400px;margin:0 0 9px;color:#334155;font-size:12px;line-height:1.7}.guide-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:13px}.guide-grid article{border:1px solid #dfe4ea;border-radius:8px;background:#fff;padding:19px}.guide-grid article>span{display:grid;width:27px;height:27px;place-items:center;border-radius:50%;background:#fbf0d2;color:#765b0d;font-size:10px;font-weight:700}.guide-grid h3{margin:12px 0 7px;color:#0a192f;font:600 13px var(--serif)}.guide-grid p{margin:0;color:#334155;font-size:11px;line-height:1.7}.policy-note{margin:14px 0 0;border-left:3px solid #b75c2f;border-radius:0 5px 5px 0;background:#fff4ed;padding:12px 15px;color:#71391f;font-size:11px;line-height:1.6}.policy-note strong{color:#71391f}
    .parcel-layout{display:grid;grid-template-columns:1.1fr .9fr;gap:24px;align-items:start}.quote-card{padding:27px}.quote-card .section-title{font-size:28px}.quote-card>.muted{margin:0 0 18px;font-size:12px}.estimate-toggle{display:flex;width:100%;min-height:44px;align-items:center;justify-content:space-between;border:1px solid #e4d7a8;border-radius:6px;background:#fbf5e5;padding:0 13px;color:#765b0d;font-size:12px;font-weight:700;text-align:left;cursor:pointer}.estimate-toggle span:last-child{font-size:18px}.estimate-prompt{margin:13px 0;color:var(--muted);font-size:10px;line-height:1.6}.address-fields,.form-grid{display:grid;grid-template-columns:1fr 1fr;gap:13px;margin:14px 0}.field{font-size:11px}.field input,.field select{font-size:11px}.delivery-options{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:17px 0}.delivery-options label{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:6px;padding:12px;cursor:pointer}.delivery-options input{accent-color:#b6942a}.delivery-options span{display:grid;gap:4px;flex:1}.delivery-options b{color:var(--navy);font-size:11px}.delivery-options small{color:var(--muted);font-size:9px}.delivery-options i{color:#a98719;font-size:9px;font-style:normal;font-weight:700}
    .price-breakdown{border-top:1px solid var(--line);padding-top:10px}.price-breakdown div{display:flex;justify-content:space-between;padding:7px 0;color:var(--muted);font-size:11px}.price-breakdown b{color:var(--slate)}.price-breakdown .total{margin-top:5px;border-top:1px dashed #dfe3e9;padding-top:13px;color:var(--navy);font-size:13px;font-weight:700}.price-breakdown .total b{color:var(--navy);font-size:18px}.estimate-note{margin:8px 0;color:#7a6322;font-size:10px;line-height:1.5}.place-btn{width:100%;margin-top:13px}.place-btn:disabled{opacity:.5;cursor:not-allowed}
    .tracking{overflow:hidden}.tracking-head{background:#f9f7ef;padding:25px}.tracking-head h2{margin:8px 0;color:var(--navy);font:600 22px var(--serif)}.tracking-head p{margin:0;color:var(--muted);font-size:11px;line-height:1.6}.tracking-list{padding:17px 24px 4px}.tracking-step{position:relative;display:grid;grid-template-columns:32px 1fr auto;align-items:center;gap:11px;min-height:63px;color:#a6afbb}.tracking-step:not(:last-child):after{position:absolute;top:43px;left:15px;width:1px;height:26px;background:#dfe3e9;content:''}.tracking-step.complete:after{background:#c9aa4c}.step-icon{display:grid;width:31px;height:31px;place-items:center;border:1px solid #dfe3e9;border-radius:50%;background:#fff;font-size:13px}.tracking-step.complete .step-icon{border-color:var(--gold);background:#fbf4df;color:#8f711a}.tracking-step div{display:grid;gap:4px}.tracking-step b{font-size:11px}.tracking-step small{font-size:9px}.tracking-step.complete b{color:var(--navy)}.tracking-step.current b{color:#987917}.step-time{color:var(--muted)}.demo-link{display:block;width:100%;border:0;border-top:1px solid var(--line);background:#fff;padding:16px;color:#a98719;font-size:11px;font-weight:700;text-align:center}.demo-link span{margin-left:7px}
    @media(max-width:850px){.parcel-hero-inner{grid-template-columns:1fr minmax(180px,.7fr);gap:22px}.parcel-layout{grid-template-columns:1fr}.tracking{display:grid;grid-template-columns:.8fr 1.2fr}.tracking-head{grid-row:span 2}.tracking-list{padding-top:10px}.demo-link{grid-column:2}}
    @media(max-width:700px){.division-gallery figure{height:165px}.tier-grid{grid-template-columns:1fr}}
    @media(max-width:700px){.trust-strip{grid-template-columns:1fr}.guide-heading{align-items:flex-start;flex-direction:column;gap:5px}.guide-grid{grid-template-columns:1fr 1fr}}
    @media(max-width:560px){.parcel-hero-inner{grid-template-columns:1fr;gap:15px}.parcel-hero-image{height:180px}.quote-card{padding:19px}.address-fields,.form-grid{grid-template-columns:1fr}.delivery-options{gap:7px}.delivery-options label{padding:9px 6px}.tracking{display:block}.tracking-head{padding:20px}.tracking-list{padding:14px 18px}.demo-link{width:100%}.guide-grid{grid-template-columns:1fr}.parcel-guide{margin-top:32px}}
    @media(max-width:520px){.division-overview{padding-top:28px}.division-gallery{grid-template-columns:1fr 1fr;gap:8px;margin-bottom:32px}.division-gallery figure{height:135px}.division-gallery figure:first-child{grid-column:1/-1;height:180px}.definition-card{padding:18px}.tier-card dl div{grid-template-columns:110px 1fr}}
  `]
})
export class ParcelComponent {
  private readonly platform = inject(KenkeenPlatformService);
  readonly minDate = this.today();
  pickup = '';
  drop = '';
  pickupDate = this.minDate;
  pickupWindow = '';
  category = '';
  weightTier = '';
  packageSize = '';
  speed: 'express' | 'same-day' | '' = '';
  readonly formOpen = signal(false);
  readonly trackingStage = signal(0);
  readonly notice = signal('');
  readonly gallery: { src: string; alt: string; caption: string }[] = [
    { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQpl4yuS-7HBcJfYot7S7-frGcbHNg7A1VssO7o-xePNA&s=10', alt: 'A neatly wrapped parcel ready to send', caption: 'Pack with care' },
    { src: 'https://images.unsplash.com/photo-1580674285054-bed31e145f59?auto=format&fit=crop&w=900&q=85', alt: 'A courier preparing a delivery', caption: 'Pickup made simple' },
    { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRzd1NXAQqQEK2Sgw8fjzGIv3H7NPEwyMoQ2J5X5sDt3g&s=10', alt: 'Packages prepared for shipping', caption: 'On its way' }
  ];
  readonly hospitalityTiers: { name: string; level: string; pickup: string; handling: string; support: string }[] = [
    { name: 'Budget', level: 'Low service', pickup: 'Drop-off at a nearby point', handling: 'Standard handling and delivery window', support: 'Basic order status updates' },
    { name: 'Standard', level: 'Mid service', pickup: 'Scheduled doorstep pickup', handling: 'Careful handling with same-day options', support: 'Milestone tracking and service help' },
    { name: 'Luxury', level: 'High service', pickup: 'Priority pickup at your preferred time', handling: 'Dedicated handling and express delivery', support: 'Live progress updates and priority care' }
  ];
  readonly trackingSteps = [
    { title: 'Order Placed', description: 'Pickup request received', time: 'Just now', icon: '✓' },
    { title: 'Rider Assigned', description: 'Your rider is on the way', time: 'In 5 min', icon: '⌖' },
    { title: 'In Transit', description: 'Parcel moving to destination', time: 'On the way', icon: '➜' },
    { title: 'Delivered', description: 'Safely at the doorstep', time: 'Complete', icon: '⌂' }
  ];
  canEstimate(): boolean {
    return Boolean(this.pickup.trim() && this.drop.trim() && this.pickupDate >= this.minDate && this.pickupWindow && this.category && this.weightTier && this.packageSize && this.speed);
  }
  baseFare(): number {
    return this.weightPrice(this.weightTier) + (this.category === 'Fragile' ? 25 : this.category === 'Electronics' ? 15 : 0);
  }
  distanceFare(): number {
    return this.pickup.trim() && this.drop.trim() ? 35 : 0;
  }
  totalFare(): number {
    return this.baseFare() + this.distanceFare() + (this.speed === 'express' ? 49 : 0);
  }

  advanceTracking(): void { this.trackingStage.update((stage) => (stage + 1) % this.trackingSteps.length); }
  private weightPrice(tier: string): number {
    const prices: Record<string, number> = { under1: 45, '1to5': 75, '5to15': 125, over15: 190 };
    return prices[tier] ?? 45;
  }

  placeOrder(): void {
    if (!this.canEstimate()) {
      this.showNotice('Complete the locations and parcel details to continue.');
      return;
    }
    this.platform.startCheckout({ type: 'Parcel', title: `${this.category} delivery`, detail: `${this.pickup} → ${this.drop} · ${this.pickupDate}, ${this.pickupWindow} · ${this.packageSize} · ${this.speed === 'express' ? 'Express' : 'Same-day'}`, amount: this.totalFare(), status: 'Order placed' });
    this.trackingStage.set(0);
    this.showNotice('Continue to checkout to confirm your pickup.');
  }
  private showNotice(message: string): void { this.notice.set(message); setTimeout(() => this.notice.set(''), 3500); }

  private today(): string {
    const date = new Date();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }
}
