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
          <div class="badge"><span></span> A NEW EXPERIENCE IS ON THE WAY</div>
          <p class="brand-name">KENKEEN <em>SEVA</em></p>
          <h1>Life has many<br><span>directions.</span><br>We make them easier.</h1>
          <p class="tagline">One name. Four ways to make life easier.</p>
          <p class="intro">From the thrill of a new trail to the comfort of a meal at home, everything you need is coming together in one place.</p>
          <form class="notify" (ngSubmit)="subscribe()">
            <label class="sr-only" for="email">Your email address</label>
            <input id="email" name="email" type="email" [(ngModel)]="email" placeholder="Your email address" required>
            <button type="submit">Notify me <span>→</span></button>
          </form>
          <p class="feedback" *ngIf="feedback()">{{ feedback() }}</p>
          <div class="quick-links">
            <a *ngFor="let service of services" [routerLink]="service.route"><span>{{ service.icon }}</span>{{ service.name }}</a>
          </div>
        </div>
        <div class="showcase" aria-label="Explore Kenkeen services">
          <a *ngFor="let service of services; let i = index" class="showcase-panel" [class]="'showcase-panel panel-' + i" [routerLink]="service.route" [style.background-image]="'linear-gradient(90deg, #0a192fcc, #0a192f12), url(' + service.image + ')'">
            <span class="panel-index">0{{ i + 1 }}</span><span class="panel-label"><b>{{ service.name }}</b><small>{{ service.caption }}</small></span><span class="panel-arrow">↗</span>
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
    .hero { position: relative; overflow: hidden; background: linear-gradient(115deg,#fbfaf7 0%,#fff 54%,#f6f7f8 100%); padding: 68px 0 82px; }
    .hero-layout { display: grid; grid-template-columns: .92fr 1.08fr; align-items: center; gap: 42px; }
    .badge { display: inline-flex; align-items: center; gap: 8px; color: #8b6f1c; font-size: 9px; font-weight: 700; letter-spacing: .14em; }
    .badge span { width: 7px; height: 7px; border-radius: 50%; background: var(--gold); box-shadow: 0 0 0 4px #d4af3720; }
    .brand-name { margin: 23px 0 8px; color: var(--navy); font: 700 16px var(--serif); letter-spacing: .13em; }
    .brand-name em { color: #b6942a; font-style: normal; }
    h1 { margin: 0; color: var(--navy); font: 600 clamp(35px, 4.1vw, 55px)/1.16 var(--serif); letter-spacing: -.025em; }
    h1 span { color: #b6942a; }
    .tagline { margin: 17px 0 8px; color: var(--navy); font-size: 15px; font-weight: 700; }
    .intro { max-width: 450px; color: #697586; font-size: 13px; line-height: 1.75; }
    .notify { display: flex; max-width: 430px; margin-top: 23px; border: 1px solid #dfe3e8; border-radius: 6px; background: #fff; padding: 4px; box-shadow: 0 8px 22px #0a192f0c; }
    .notify input { min-width: 0; flex: 1; border: 0; outline: 0; padding: 0 12px; color: var(--navy); font-size: 12px; }
    .notify button { min-height: 42px; border: 0; border-radius: 4px; background: linear-gradient(110deg,var(--gold),var(--gold-light)); padding: 0 17px; color: var(--navy); font-size: 12px; font-weight: 700; }
    .notify button span { margin-left: 10px; }
    .feedback { margin: 8px 0; color: #386c4d; font-size: 11px; }
    .quick-links { display: flex; flex-wrap: wrap; gap: 10px 17px; margin-top: 25px; }
    .quick-links a { color: #536071; font-size: 10px; font-weight: 700; }
    .quick-links a span { margin-right: 5px; color: #b6942a; }
    .showcase { position: relative; display: grid; gap: 9px; padding: 6px 12px 6px 0; }
    .showcase-panel { position: relative; display: flex; height: 104px; align-items: center; gap: 15px; overflow: hidden; border: 1px solid #d4af37a6; border-radius: 5px 35px 5px 35px; background-position: center 47%; background-size: cover; color: white; transition: transform .25s, box-shadow .25s; }
    .showcase-panel:hover { z-index: 2; transform: translateX(7px); box-shadow: 0 12px 30px #0a192f38; }
    .panel-1 { border-radius: 35px 5px 35px 5px; }
    .panel-3 { border-radius: 35px 5px 35px 5px; }
    .panel-index { margin-left: 21px; color: var(--gold-light); font: 600 12px var(--serif); }
    .panel-label { display: grid; gap: 4px; }
    .panel-label b { font: 600 15px var(--serif); }
    .panel-label small { color: #e3e7ed; font-size: 10px; }
    .panel-arrow { margin-left: auto; margin-right: 23px; color: var(--gold-light); font-size: 18px; }
    .gold-arc { position: absolute; z-index: -1; top: -22px; right: -9px; width: 80%; height: 105%; border: 1px solid var(--gold); border-radius: 49%; transform: rotate(7deg); }
    .showcase-note { position: absolute; right: 2px; bottom: -19px; color: #9e8125; font-size: 8px; font-weight: 700; letter-spacing: .2em; }
    .hero-curve { position: absolute; right: -5%; bottom: -58px; width: 110%; height: 90px; border-top: 1px solid var(--gold); border-radius: 50%; transform: rotate(1deg); }
    .center-heading { text-align: center; }
    .center-heading .muted { font-size: 13px; }
    .benefits { display: grid; grid-template-columns: repeat(4,1fr); gap: 17px; margin-top: 36px; }
    .benefit { padding: 23px 20px; }
    .benefit-icon { display: grid; width: 40px; height: 40px; place-items: center; border-radius: 50%; background: #fbf5df; color: #a98719; font-size: 19px; }
    .benefit h3 { margin: 15px 0 7px; color: var(--navy); font: 600 14px var(--serif); }
    .benefit p { margin: 0; color: #778293; font-size: 11px; line-height: 1.7; }
    .invitation { background: var(--navy); padding: 36px 0; color: #fff; }
    .invitation-inner { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
    .invitation h2 { margin: 8px 0 0; font: 500 28px var(--serif); }
    .sr-only { position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0; }
    @media (max-width: 850px) { .hero-layout { grid-template-columns: 1fr 1fr; gap: 25px; } .showcase-panel { height: 90px; } .benefits { grid-template-columns: repeat(2,1fr); } }
    @media (max-width: 650px) { .hero { padding: 47px 0 68px; } .hero-layout { grid-template-columns: 1fr; } .hero-copy { max-width: 530px; } .showcase { margin: 20px 4px 5px 0; } .showcase-panel { height: 78px; } .benefits { gap: 12px; } .benefit { padding: 17px 14px; } }
    @media (max-width: 440px) { h1 { font-size: 36px; } .quick-links { gap: 9px 12px; } .invitation-inner { align-items: flex-start; flex-direction: column; } .benefits { grid-template-columns: 1fr 1fr; } }
  `]
})
export class HomeComponent {
  private readonly platform = inject(KenkeenPlatformService);
  email = '';
  readonly feedback = signal('');
  readonly services = [
    { name: 'Adventure Tours', caption: 'Find your wild', route: '/adventures', icon: '⌁', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85' },
    { name: 'Travel', caption: 'The journey, made easy', route: '/travel', icon: '✈', image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=85' },
    { name: 'Parcel Courier', caption: 'There, with care', route: '/parcel', icon: '▣', image: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?auto=format&fit=crop&w=1000&q=85' },
    { name: 'Food Delivery', caption: 'A little joy, delivered', route: '/food', icon: '♨', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1000&q=85' }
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
