import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="hero">
      <div class="container hero-layout">
        <div class="hero-copy">
          <div class="badge"><span></span> ONE PLATFORM, FOUR SERVICES</div>
          <p class="brand-name">KENKEEN <em>SEVA</em></p>
          <h1>Everyday services,<br><span>one simpler place.</span></h1>
          <p class="tagline">Adventure. Travel. Parcels. Food.</p>
          <p class="intro">Kenkeen Seva brings trip planning, transport bookings, parcel delivery and local food together in one simple platform. Choose a service and manage your plans in one place.</p>
          <form class="notify" (ngSubmit)="subscribe()">
            <label class="sr-only" for="email">Your email address</label>
            <input id="email" name="email" type="email" [(ngModel)]="email" placeholder="Your email address" required>
            <button type="submit">Notify me <span>→</span></button>
          </form>
          <p class="feedback" *ngIf="feedback()" role="status" aria-live="polite">{{ feedback() }}</p>
        </div>
      </div>
    </section>
    <section class="services-section page-section" aria-labelledby="services-heading">
      <div class="container">
        <div class="services-heading">
          <span class="eyebrow">FOUR WAYS TO MAKE LIFE EASIER</span>
          <h2 id="services-heading" class="section-title">Choose what you need.</h2>
          <p class="muted">Everyday plans, made simpler with Kenkeen Seva.</p>
        </div>
        <div class="services-grid">
          <a *ngFor="let service of services; let i = index" class="service-card" [routerLink]="service.route">
            <div class="service-image-wrap">
              <img class="service-image" [src]="service.image" [alt]="service.name" loading="lazy">
              <span class="service-index">0{{ i + 1 }}</span>
            </div>
            <div class="service-info">
              <span class="service-caption">{{ service.caption }}</span>
              <h3>{{ service.name }}</h3>
              <p>{{ service.description }}</p>
              <span class="service-link">Explore service <span aria-hidden="true">→</span></span>
            </div>
          </a>
        </div>
      </div>
    </section>
    <section class="why page-section">
      <div class="container">
        <div class="center-heading"><span class="eyebrow">THE KENKEEN DIFFERENCE</span><h2 class="section-title">More life. Less juggling.</h2><p class="muted">All the little things that make every day feel a little easier.</p></div>
        <div class="benefits">
          <article *ngFor="let item of benefits" class="benefit card"><span class="benefit-icon">{{ item.icon }}</span><h3>{{ item.title }}</h3><p>{{ item.copy }}</p></article>
        </div>
      </div>
    </section>
    <section class="invitation">
      <div class="container invitation-inner"><div><span class="eyebrow">FOUR PILLARS. ONE PROMISE.</span><h2>Make room for more.</h2></div><a class="btn btn-gold" routerLink="/adventures">Discover Kenkeen <span>→</span></a></div>
    </section>
  `,
  styles: [`
    .hero { background: #f7f7f4; padding: 68px 0 64px; color: var(--navy); }
    .hero-layout { display: block; }
    .hero-copy { max-width: 720px; margin: 0 auto; text-align: center; }
    .badge { display: inline-flex; align-items: center; gap: 9px; border:1px solid #e6e1d1; border-radius:30px; background:#fff; padding:9px 13px; color:#8f741e; font-size:9px; font-weight:700; letter-spacing:.14em; }
    .badge span { width: 7px; height: 7px; border-radius: 50%; background: var(--gold); }
    .brand-name { margin: 22px 0 10px; color: var(--navy); font: 700 15px var(--serif); letter-spacing: .16em; }
    .brand-name em { color: #a98719; font-style: normal; }
    h1 { margin: 0; color: var(--navy); font: 600 clamp(35px, 4.1vw, 54px)/1.16 var(--serif); letter-spacing: -.025em; }
    h1 span { color: #a98719; }
    .tagline { margin: 17px 0 8px; color: #8f741e; font-size: 14px; font-weight: 700; letter-spacing:.03em; }
    .intro { max-width: 580px; margin: 0 auto; color: #64748b; font-size: 13px; line-height: 1.8; }
    .notify { display: flex; max-width: 430px; margin: 23px auto 0; border: 1px solid #e0e3e7; border-radius: 7px; background: #fff; padding: 4px; box-shadow: 0 8px 22px #0a192f0d; }
    .notify input { min-width: 0; flex: 1; border: 0; outline: 0; padding: 0 12px; color: var(--navy); font-size: 12px; }
    .notify button { min-height: 42px; border: 0; border-radius: 4px; background: linear-gradient(110deg,var(--gold),var(--gold-light)); padding: 0 17px; color: var(--navy); font-size: 12px; font-weight: 700; }
    .notify button span { margin-left: 10px; }
    .feedback { margin: 8px 0; color: #64748b; font-size: 11px; }
    .services-section { background: #fff; }
    .services-heading { margin-bottom: 30px; text-align: center; }
    .services-heading .section-title { margin-bottom: 7px; }
    .services-heading .muted { margin: 0; font-size: 13px; }
    .services-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 20px; }
    .service-card { display: grid; grid-template-columns: minmax(150px,.9fr) 1.1fr; min-width: 0; overflow: hidden; border: 1px solid #e7eaf0; border-radius: 12px; background: #fff; color: inherit; box-shadow: 0 8px 24px #0a192f08; transition: transform .2s,box-shadow .2s,border-color .2s; }
    .service-card:hover { transform: translateY(-3px); border-color: #d4af3780; box-shadow: 0 14px 30px #0a192f12; }
    .service-card:focus-visible { outline: 3px solid var(--gold); outline-offset: 3px; }
    .service-image-wrap { position: relative; min-height: 190px; background: #eef1f4; }
    .service-image { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .service-index { position: absolute; top: 12px; left: 12px; display: grid; width: 29px; height: 29px; place-items: center; border: 1px solid #ffffffbb; border-radius: 50%; background: #fff; color: var(--navy); font: 600 10px var(--serif); }
    .service-info { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; padding: 20px; }
    .service-caption { color: #9a7a12; font-size: 9px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
    .service-info h3 { margin: 8px 0; color: var(--navy); font: 600 17px var(--serif); }
    .service-info p { margin: 0; color: #64748b; font-size: 11px; line-height: 1.65; }
    .service-link { margin-top: 14px; color: #8f741e; font-size: 11px; font-weight: 700; }
    .service-link span { margin-left: 5px; }
    .why { background:#f7f7f4; }
    .center-heading { text-align: center; }
    .center-heading .muted { font-size: 13px; }
    .benefits { display: grid; grid-template-columns: repeat(4,1fr); gap: 17px; margin-top: 36px; }
    .benefit { padding: 23px 20px; transition:transform .2s,box-shadow .2s; }
    .benefit:hover { transform:translateY(-4px); box-shadow:0 16px 38px #0a192f12; }
    .benefit-icon { display: grid; width: 40px; height: 40px; place-items: center; border-radius: 50%; background: #fbf5df; color: #a98719; font-size: 19px; }
    .benefit h3 { margin: 15px 0 7px; color: var(--navy); font: 600 14px var(--serif); }
    .benefit p { margin: 0; color: #778293; font-size: 11px; line-height: 1.7; }
    .invitation { background: var(--navy); padding: 42px 0; color: #fff; }
    .invitation-inner { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
    .invitation h2 { margin: 8px 0 0; font: 500 28px var(--serif); }
    .sr-only { position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0; }
    @media (max-width: 850px) { .services-grid { gap: 14px; } .service-card { grid-template-columns: 1fr; } .service-image-wrap { min-height: 175px; } .service-info { padding: 17px; } .benefits { grid-template-columns: repeat(2,1fr); } }
    @media (max-width: 650px) { .hero { padding: 48px 0; } .hero-copy { max-width: 530px; } .services-grid { grid-template-columns: 1fr; } .service-card { grid-template-columns: minmax(125px,.8fr) 1.2fr; } .service-image-wrap { min-height: 170px; } .benefits { gap: 12px; } .benefit { padding: 17px 14px; } }
    @media (max-width: 440px) { h1 { font-size: 34px; } .hero { padding: 40px 0; } .notify { width: 100%; } .notify input { width: 0; } .notify button { padding: 0 12px; } .invitation-inner { align-items: flex-start; flex-direction: column; } .benefits { grid-template-columns: 1fr 1fr; } .service-card { grid-template-columns: 1fr; } .service-image-wrap { min-height: 185px; } .service-info { padding: 16px; } }
  `]
})
export class HomeComponent {
  private readonly platform = inject(KenkeenPlatformService);
  email = '';
  readonly feedback = signal('');
  readonly services = [
    { name: 'Adventure Tours', caption: 'Find your wild', description: 'Small-group outdoor experiences led by local experts.', route: '/adventures', icon: '⌁', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQR385oWt1Js5My59qgWwdpFj093DUdyYzFnWSVYyCXVw&s=10' },
    { name: 'Travel', caption: 'The journey, made easy', description: 'Compare buses, flights and cabs for your next trip.', route: '/travel', icon: '✈', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTICcUOr-lEusST5So8ErOSs3_lpFbExgmH0Ec_3fli7w&s=10' },
    { name: 'Parcel Courier', caption: 'There, with care', description: 'Arrange parcel pickup and delivery with booking updates.', route: '/parcel', icon: '▣', image: 'https://as2.ftcdn.net/jpg/05/18/94/01/1000_F_518940142_G1QWOZ3hucEtiHqApfCLV5chMMbRfD1O.jpg' },
    { name: 'Food Delivery', caption: 'A little joy, delivered', description: 'Discover local meals and have them delivered to you.', route: '/food', icon: '♨', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1000&q=85' }
  ];
  readonly benefits = [
    { icon: '◎', title: 'One account, all of it', copy: 'A single, seamless experience across every Kenkeen service.' },
    { icon: '⌖', title: 'Know where things are', copy: 'Follow your bookings and deliveries, all in real time.' },
    { icon: '✦', title: 'People you can trust', copy: 'Thoughtfully chosen partners who care about the details.' },
    { icon: '♡', title: 'Here when you need us', copy: 'Real help and thoughtful support, around the clock.' }
  ];

  subscribe(): void {
    const success = this.platform.addLead(this.email);
    this.feedback.set(success ? 'You’re on the list. We’ll be in touch when we launch!' : 'Please enter a valid email address.');
  }
}
