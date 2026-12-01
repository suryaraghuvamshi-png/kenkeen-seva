import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

interface DivisionPreview {
  name: string;
  description: string;
  highlights: readonly [string, string];
}

interface Division {
  name: string;
  route: string;
  image: string;
  imageAlt: string;
  previews: readonly [DivisionPreview, DivisionPreview];
}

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
          <a *ngFor="let service of services; let i = index" class="service-card" [id]="service.id" [routerLink]="service.route">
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
        <div class="division-explorer" aria-labelledby="divisions-heading">
          <div class="division-explorer-heading"><span class="eyebrow">SERVICE DETAILS</span><h3 id="divisions-heading">A little more about each division</h3><p>See what each service can help you plan, book or deliver.</p></div>
          <div class="division-grid">
            <article class="division-card card" *ngFor="let division of divisions">
              <img class="division-image" [src]="division.image" [alt]="division.imageAlt" loading="lazy">
              <div class="division-content">
                <!-- <div class="division-heading"><h4>{{ division.name }}</h4><a [routerLink]="division.route">View All &amp; Book <span aria-hidden="true">→</span></a></div> -->
                <div class="preview-grid">
                  <article class="preview-card" *ngFor="let preview of division.previews">
                    <h5>{{ preview.name }}</h5>
                    <p>{{ preview.description }}</p>
                    <ul class="preview-highlights"><li *ngFor="let highlight of preview.highlights">{{ highlight }}</li></ul>
                  </article>
                </div>
              </div>
            </article>
          </div>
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
      <div class="container invitation-inner"><div><span class="eyebrow">FOUR PILLARS. ONE PROMISE.</span><h2>Make room for more.</h2></div><a class="btn btn-gold" routerLink="/adventure">Discover Kenkeen <span>→</span></a></div>
    </section>
  `,
  styles: [`
    .hero { background: linear-gradient(90deg,#f7f7f4ed 0%,#f7f7f4c9 48%,#f7f7f436 100%),url('/assets/home-hero-background.png') center / cover no-repeat; padding: 68px 0 64px; color: var(--navy); }
    .hero-layout { display: block; }
    .hero-copy { max-width: 720px; margin: 0 auto; border: 1px solid #ffffff2d; border-radius: 14px; background: #ffffffd9; padding: 28px 34px; text-align: center; box-shadow: 0 16px 42px #0a192f12; backdrop-filter: blur(3px); }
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
    .services-grid { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 16px; }
    .service-card { display: grid; grid-template-columns: 1fr; min-width: 0; overflow: hidden; border: 1px solid #e7eaf0; border-radius: 14px; background: #fff; color: inherit; box-shadow: 0 8px 24px #0a192f08; scroll-margin-top: 125px; transition: transform .2s,box-shadow .2s,border-color .2s; }
    .service-card:hover { transform: translateY(-3px); border-color: #d4af3780; box-shadow: 0 14px 30px #0a192f12; }
    .service-card:focus-visible { outline: 3px solid var(--gold); outline-offset: 3px; }
    .service-image-wrap { position: relative; min-height: 160px; background: #eef1f4; }
    .service-image { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
    .service-index { position: absolute; top: 12px; left: 12px; display: grid; width: 29px; height: 29px; place-items: center; border: 1px solid #ffffffbb; border-radius: 50%; background: #fff; color: var(--navy); font: 600 10px var(--serif); }
    .service-info { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; padding: 18px; }
    .service-caption { color: #9a7a12; font-size: 11px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
    .service-info h3 { margin: 8px 0; color: var(--navy); font: 600 18px var(--serif); }
    .service-info p { margin: 0; color: #64748b; font-size: 11px; line-height: 1.65; }
    .service-link { margin-top: 11px; color: #8f741e; font-size: 11px; font-weight: 700; }
    .service-link span { margin-left: 5px; }
    .division-explorer { margin-top:42px; border-radius:12px; background:#f7f7f4; padding:24px; }
    .division-explorer-heading { margin-bottom:18px; }
    .division-explorer-heading h3 { margin:7px 0 5px; color:var(--navy); font:600 23px var(--serif); }
    .division-explorer-heading p { margin:0; color:var(--muted); font-size:12px; }
    .division-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; }
    .division-card { overflow:hidden; }
    .division-image { display:block; width:100%; height:145px; object-fit:cover; background:#e8edf0; }
    .division-content { padding:18px 20px 20px; }
    .division-heading { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:13px; }
    .division-heading h4 { margin:0; color:var(--navy); font:600 18px var(--serif); }
    .division-heading a { flex:0 0 auto; color:#8f741e; font-size:11px; font-weight:700; }
    .division-heading a span { margin-left:4px; }
    .preview-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
    .preview-card { min-width:0; border:1px solid #e7eaf0; border-radius:7px; background:#fafbfc; padding:12px; }
    .preview-card h5 { margin:0 0 6px; color:var(--navy); font:600 12px var(--serif); }
    .preview-card p { margin:0; color:#64748b; font-size:10px; line-height:1.55; }
    .preview-highlights { display:grid; gap:4px; margin:9px 0 0; padding:0; list-style:none; }
    .preview-highlights li { position:relative; padding-left:11px; color:#526174; font-size:9px; line-height:1.45; }
    .preview-highlights li::before { position:absolute; top:.45em; left:0; width:4px; height:4px; border-radius:50%; background:var(--gold); content:''; }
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
    @media (max-width: 850px) { .services-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .service-image-wrap { min-height: 170px; } .benefits { grid-template-columns: repeat(2,1fr); } }
    @media (max-width: 650px) { .hero { padding: 48px 0; } .hero-copy { max-width: 530px; padding: 24px 18px; } .services-grid { gap: 14px; } .service-image-wrap { min-height: 145px; } .benefits { gap: 12px; } .benefit { padding: 17px 14px; } .division-grid { grid-template-columns:1fr; } }
    @media (max-width: 440px) { h1 { font-size: 34px; } .hero { padding: 40px 0; } .notify { width: 100%; } .notify input { width: 0; } .notify button { padding: 0 12px; } .invitation-inner { align-items: flex-start; flex-direction: column; } .benefits { grid-template-columns: 1fr 1fr; } .services-grid { grid-template-columns:1fr; } .service-image-wrap { min-height: 175px; } .service-info { padding: 17px; } .service-info h3 { font-size: 19px; } .division-explorer { padding:16px; } .division-content { padding:15px; } .division-heading { align-items:flex-start; flex-direction:column; } }
  `]
})
export class HomeComponent {
  private readonly platform = inject(KenkeenPlatformService);
  email = '';
  readonly feedback = signal('');
  readonly services = [
    { id: 'adventures', name: 'Adventure Tours', caption: 'Find your wild', description: 'Guided outdoor escapes, from easy day hikes to memorable multi-day trips.', route: '/adventure', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQR385oWt1Js5My59qgWwdpFj093DUdyYzFnWSVYyCXVw&s=10' },
    { id: 'travel', name: 'Travel', caption: 'The journey, made easy', description: 'Compare buses, flights and cabs, then keep your trip details together.', route: '/travel', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTICcUOr-lEusST5So8ErOSs3_lpFbExgmH0Ec_3fli7w&s=10' },
    { id: 'parcel', name: 'Parcel Courier', caption: 'There, with care', description: 'Arrange a careful pickup and stay informed from collection to delivery.', route: '/parcel', image: 'https://as2.ftcdn.net/jpg/05/18/94/01/1000_F_518940142_G1QWOZ3hucEtiHqApfCLV5chMMbRfD1O.jpg' },
    { id: 'food', name: 'Food Delivery', caption: 'A little joy, delivered', description: 'Find local favourites and have a fresh meal delivered to your door.', route: '/food', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1000&q=85' }
  ];
  readonly divisions: Division[] = [
    { name: 'Adventure Tours', route: '/adventure', image: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1000&q=85', imageAlt: 'Sunrise over a mountain landscape', previews: [
      { name: 'Guided treks', description: 'Small-group mountain and forest hikes led by local guides, with clear routes and difficulty levels.', highlights: ['Day hikes and multi-day trips', 'Guide, safety gear and route support'] },
      { name: 'Water & wildlife', description: 'Explore rafting, kayaking, coastal dives, safaris and nature walks through curated excursions.', highlights: ['Choose an activity and destination', 'Guided experiences with trip details'] }
    ] },
    { name: 'Travel', route: '/travel', image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=85', imageAlt: 'Travel planning with a map and luggage', previews: [
      { name: 'Buses & flights', description: 'Search by route and date, compare travel options, then choose seats or cabin preferences.', highlights: ['Luxury buses and flight options', 'Trip dates, passengers and seat choices'] },
      { name: 'Routes & getaways', description: 'Plan intercity rides, outstation cabs, temple visits and journeys to popular destinations.', highlights: ['Popular routes and featured places', 'Cab choices and pilgrimage details'] }
    ] },
    { name: 'Parcel Courier', route: '/parcel', image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1000&q=85', imageAlt: 'Packages prepared for courier transport', previews: [
      { name: 'Doorstep pickup', description: 'Enter pickup and drop-off details, parcel category and weight to get an estimate and schedule collection.', highlights: ['Home, office or shop collection', 'Choose express or same-day delivery'] },
      { name: 'Track a delivery', description: 'Follow your parcel from pickup request and rider assignment through transit to delivery.', highlights: ['Updates at each delivery milestone', 'Guidance on packing and restricted items'] }
    ] },
    { name: 'Food Delivery', route: '/food', image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1000&q=85', imageAlt: 'Fresh vegetables arranged for a meal', previews: [
      { name: 'Local favourites', description: 'Browse nearby restaurants, menus and signature dishes, with useful delivery and rating details.', highlights: ['Search by dish or restaurant', 'Filter by cuisine and dietary preference'] },
      { name: 'Easy ordering', description: 'Add meals to your cart, review the order total and place delivery from one simple flow.', highlights: ['Adjust quantities and review fees', 'Find your placed order in My Bookings'] }
    ] }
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
