import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="service-hero"><div class="container"><span class="eyebrow">ALL YOUR PLANS, IN ONE PLACE</span><h1>My <span class="gold-text">Bookings.</span></h1><p>Your journeys, deliveries and meals, together at a glance.</p></div></section>
    <section class="page-section"><div class="container">
      <div class="dashboard-head"><div><span class="eyebrow">YOUR KENKEEN ACCOUNT</span><h2 class="section-title">A little life, all together.</h2></div><span class="count">{{ platform.orderCount() }} {{ platform.orderCount() === 1 ? 'booking' : 'bookings' }}</span></div>
      <div class="booking-list" *ngIf="platform.orders().length; else emptyState">
        <article class="booking card" *ngFor="let order of platform.orders()">
          <div class="booking-icon" [ngClass]="order.type.toLowerCase()">{{ iconFor(order.type) }}</div>
          <div class="booking-info"><div class="type">{{ order.type }} <span>·</span> {{ order.id }}</div><h3>{{ order.title }}</h3><p>{{ order.detail }}</p><small>{{ order.createdAt | date:'medium' }}</small></div>
          <div class="booking-end"><span class="status" [class.live]="order.status === 'Preparing' || order.status === 'Order placed'">{{ order.status }}</span><b>₹{{ order.amount | number }}</b><button *ngIf="order.type === 'Parcel'" (click)="trackingId.set(trackingId() === order.id ? '' : order.id)">Track parcel →</button></div>
          <div class="tracking-inline" *ngIf="trackingId() === order.id"><span class="active">✓ Order placed</span><span>Rider assigned</span><span>In transit</span><span>Delivered</span></div>
        </article>
      </div>
      <ng-template #emptyState><div class="empty card"><div class="empty-crown">♛</div><h3>Your next story starts here.</h3><p>When you book a trip, send a parcel or order something lovely, you’ll find it here.</p><div class="discover-links"><a routerLink="/adventures">Explore adventures</a><a routerLink="/travel">Find a journey</a><a routerLink="/food">Order a favourite</a></div></div></ng-template>
      <div class="help"><span>Need a hand?</span><a href="mailto:hello@kenkeen.com">We’re right here →</a></div>
    </div></section>
  `,
  styles: [`
    .dashboard-head{display:flex;align-items:end;justify-content:space-between;margin-bottom:23px}.dashboard-head .section-title{font-size:30px}.count{border:1px solid var(--line);border-radius:20px;padding:8px 12px;color:#8f711a;font-size:10px;font-weight:700}.booking-list{display:grid;gap:12px}.booking{display:grid;grid-template-columns:48px 1fr auto;align-items:center;gap:16px;padding:18px}.booking-icon{display:grid;width:46px;height:46px;place-items:center;border-radius:50%;background:#fbf4de;color:#9c7d20;font-size:19px}.booking-icon.travel{background:#edf4fb;color:#466a8e}.booking-icon.parcel{background:#eef6ef;color:#438353}.booking-icon.food{background:#fbefed;color:#b45442}.booking-info .type{color:#a98719;font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:.08em}.booking-info .type span{margin:0 4px}.booking-info h3{margin:5px 0;color:var(--navy);font:600 15px var(--serif)}.booking-info p{margin:0;color:#697586;font-size:10px}.booking-info small{display:block;margin-top:7px;color:#9aa3b0;font-size:9px}.booking-end{display:grid;justify-items:end;gap:8px}.status{border-radius:12px;background:#eff4ed;padding:5px 9px;color:#4f8058;font-size:9px;font-weight:700}.status.live{background:#fff5da;color:#947716}.booking-end b{color:var(--navy);font-size:14px}.booking-end button{border:0;background:none;color:#a98719;font-size:10px;font-weight:700}.tracking-inline{grid-column:2/-1;display:flex;justify-content:space-between;gap:8px;border-top:1px solid var(--line);padding-top:12px;color:#98a1ae;font-size:9px}.tracking-inline span:before{display:inline-block;width:6px;height:6px;margin-right:5px;border-radius:50%;background:#d9dee5;content:''}.tracking-inline .active{color:#55835f}.tracking-inline .active:before{background:#68a876}.empty{padding:55px 25px;text-align:center}.empty-crown{color:var(--gold);font-size:28px}.empty h3{margin:12px 0 7px;color:var(--navy);font:600 21px var(--serif)}.empty p{max-width:440px;margin:0 auto;color:var(--muted);font-size:12px;line-height:1.7}.discover-links{display:flex;justify-content:center;flex-wrap:wrap;gap:10px;margin-top:22px}.discover-links a{border:1px solid #e4e6eb;border-radius:20px;padding:8px 13px;color:#8d701b;font-size:10px;font-weight:700}.help{display:flex;justify-content:center;gap:8px;margin-top:30px;color:var(--muted);font-size:11px}.help a{color:#a98719;font-weight:700}
    @media(max-width:620px){.dashboard-head{align-items:start;gap:10px;flex-direction:column}.booking{grid-template-columns:40px 1fr;gap:12px;padding:14px}.booking-icon{width:38px;height:38px}.booking-end{grid-column:2;display:flex;justify-content:space-between;align-items:center}.tracking-inline{grid-column:1/-1;flex-wrap:wrap}.booking-info h3{font-size:13px}}
  `]
})
export class OrdersComponent {
  readonly platform = inject(KenkeenPlatformService);
  readonly trackingId = signal('');
  iconFor(type: string): string {
    switch (type) {
      case 'Adventure': return '⌁';
      case 'Travel': return '✈';
      case 'Parcel': return '▣';
      case 'Food': return '♨';
      default: return '✦';
    }
  }
}
