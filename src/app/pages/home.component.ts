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
          <p class="feedback" *ngIf="feedback()">{{ feedback() }}</p>
        </div>
        <div class="showcase" aria-label="Explore Kenkeen services">
          <a *ngFor="let service of services; let i = index" class="showcase-panel" [class]="'showcase-panel panel-' + i" [routerLink]="service.route" [style.background-image]="'linear-gradient(90deg, #0a192f88, #0a192f12), url(' + service.image + ')'">
            <span class="panel-index">0{{ i + 1 }}</span><span class="panel-label"><b>{{ service.name }}</b><small>{{ service.caption }}</small><span class="panel-description">{{ service.description }}</span></span><span class="panel-arrow">↗</span>
          </a>
          <div class="gold-arc"></div>
          <span class="showcase-note">YOUR WORLD, BEAUTIFULLY CONNECTED</span>
        </div>
      </div>
      <div class="hero-curve"></div>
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
    .hero { position: relative; overflow: hidden; background: radial-gradient(ellipse at 82% 22%,#d4af3726 0,transparent 32%),linear-gradient(125deg,#08172c 0%,#0d2137 58%,#142b43 100%); padding: 72px 0 82px; color:#fff; }
    .hero-layout { display: grid; grid-template-columns: .94fr 1.06fr; align-items: center; gap: 54px; }
    .badge { display: inline-flex; align-items: center; gap: 9px; border:1px solid #ffffff2b; border-radius:30px; background:#ffffff0b; padding:9px 13px; color:#f3d06b; font-size:9px; font-weight:700; letter-spacing:.14em; }
    .badge span { width: 7px; height: 7px; border-radius: 50%; background: var(--gold-light); box-shadow: 0 0 0 4px #d4af3720; }
    .brand-name { margin: 22px 0 10px; color: #fff; font: 700 15px var(--serif); letter-spacing: .16em; }
    .brand-name em { color: var(--gold-light); font-style: normal; }
    h1 { margin: 0; color: #fff; font: 600 clamp(35px, 4.1vw, 54px)/1.16 var(--serif); letter-spacing: -.025em; }
    h1 span { color: var(--gold-light); }
    .tagline { margin: 17px 0 8px; color: #f3d06b; font-size: 14px; font-weight: 700; letter-spacing:.03em; }
    .intro { max-width: 450px; color: #d3dce7; font-size: 13px; line-height: 1.8; }
    .notify { display: flex; max-width: 430px; margin-top: 23px; border: 1px solid #ffffff36; border-radius: 7px; background: #fff; padding: 4px; box-shadow: 0 12px 30px #0003; }
    .notify input { min-width: 0; flex: 1; border: 0; outline: 0; padding: 0 12px; color: var(--navy); font-size: 12px; }
    .notify button { min-height: 42px; border: 0; border-radius: 4px; background: linear-gradient(110deg,var(--gold),var(--gold-light)); padding: 0 17px; color: var(--navy); font-size: 12px; font-weight: 700; }
    .notify button span { margin-left: 10px; }
    .feedback { margin: 8px 0; color: #e3eaf2; font-size: 11px; }
    .showcase { position: relative; isolation:isolate; display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 13px; padding: 8px 8px 23px 0; }
    .showcase-panel { position: relative; display: flex; min-width: 0; height: 190px; align-items: flex-end; overflow: hidden; border: 1px solid #f3d06b88; border-radius: 15px; background-position: center; background-size: cover; color: white; box-shadow: 0 14px 30px #0004; transition: transform .25s, box-shadow .25s, border-color .25s; }
    .showcase-panel::before { position: absolute; inset: 0; background: linear-gradient(180deg,#08172c12 5%,#08172ce8 100%); content: ''; transition:background .25s; }
    .showcase-panel:hover { z-index: 2; transform: translateY(-5px); border-color:var(--gold-light); box-shadow: 0 20px 36px #0006; }
    .showcase-panel:focus-visible { outline: 3px solid var(--gold-light); outline-offset: 3px; }
    .panel-index { position: absolute; top: 12px; left: 13px; display: grid; width: 28px; height: 28px; place-items: center; border: 1px solid #ffffff66; border-radius: 50%; background: #08172c99; color: var(--gold-light); font: 600 10px var(--serif); }
    .panel-label { position: relative; z-index: 1; display: grid; gap: 4px; width: 100%; padding: 0 15px 15px; }
    .panel-label b { color:#fff; font: 600 14px var(--serif); }
    .panel-label small { color: #f3d06b; font-size: 9px; font-weight: 700; }
    .panel-description { max-width: 230px; color: #e3eaf2; font-size: 9px; line-height: 1.5; }
    .panel-arrow { position: absolute; top: 12px; right: 14px; z-index: 1; color: var(--gold-light); font-size: 17px; }
    .gold-arc { position: absolute; z-index: -1; top: -15px; right: -5px; width: 80%; height: 105%; border: 1px solid #d4af3766; border-radius: 49%; transform: rotate(7deg); }
    .showcase-note { position: absolute; right: 2px; bottom: 0; color: #f3d06b; font-size: 8px; font-weight: 700; letter-spacing: .2em; }
    .hero-curve { position: absolute; right: -5%; bottom: -58px; width: 110%; height: 90px; border-top: 1px solid #d4af3766; border-radius: 50%; transform: rotate(1deg); }
    .why { background:#f6f7f9; }
    .center-heading { text-align: center; }
    .center-heading .muted { font-size: 13px; }
    .benefits { display: grid; grid-template-columns: repeat(4,1fr); gap: 17px; margin-top: 36px; }
    .benefit { padding: 23px 20px; transition:transform .2s,box-shadow .2s; }
    .benefit:hover { transform:translateY(-4px); box-shadow:0 16px 38px #0a192f12; }
    .benefit-icon { display: grid; width: 40px; height: 40px; place-items: center; border-radius: 50%; background: #fbf5df; color: #a98719; font-size: 19px; }
    .benefit h3 { margin: 15px 0 7px; color: var(--navy); font: 600 14px var(--serif); }
    .benefit p { margin: 0; color: #778293; font-size: 11px; line-height: 1.7; }
    .invitation { background: linear-gradient(115deg,#08172c,#132b43); padding: 42px 0; color: #fff; }
    .invitation-inner { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
    .invitation h2 { margin: 8px 0 0; font: 500 28px var(--serif); }
    .sr-only { position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0; }
    @media (max-width: 850px) { .hero-layout { grid-template-columns: 1fr 1fr; gap: 25px; } .showcase { gap: 10px; padding-right: 0; } .showcase-panel { height: 155px; } .panel-label { padding: 0 11px 12px; } .panel-label b { font-size: 12px; } .panel-description { font-size: 8px; } .benefits { grid-template-columns: repeat(2,1fr); } }
    @media (max-width: 650px) { .hero { padding: 48px 0 68px; } .hero-layout { grid-template-columns: 1fr; gap:28px; } .hero-copy { max-width: 530px; } .showcase { margin: 8px 4px 5px 0; } .showcase-panel { height: 180px; } .panel-label { padding: 0 15px 15px; } .panel-label b { font-size: 14px; } .panel-description { font-size: 9px; } .benefits { gap: 12px; } .benefit { padding: 17px 14px; } }
    @media (max-width: 440px) { h1 { font-size: 34px; } .invitation-inner { align-items: flex-start; flex-direction: column; } .benefits { grid-template-columns: 1fr 1fr; } .showcase { grid-template-columns: 1fr; gap: 10px; margin-right: 0; } .showcase-panel { height: 125px; border-radius: 10px 24px; } .panel-label { padding-left: 16px; } }
  `]
})
export class HomeComponent {
  private readonly platform = inject(KenkeenPlatformService);
  email = '';
  readonly feedback = signal('');
  readonly services = [
    { name: 'Adventure Tours', caption: 'Find your wild', description: 'Small-group outdoor experiences led by local experts.', route: '/adventures', icon: '⌁', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85' },
    { name: 'Travel', caption: 'The journey, made easy', description: 'Compare buses, flights and cabs for your next trip.', route: '/travel', icon: '✈', image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=85' },
    { name: 'Parcel Courier', caption: 'There, with care', description: 'Arrange parcel pickup and delivery with booking updates.', route: '/parcel', icon: '▣', image: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?auto=format&fit=crop&w=1000&q=85' },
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
