import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

interface DivisionPreview {
  name: string;
  description: string;
  route: string;
  highlights: readonly [string, string];
}

interface Division {
  name: string;
  route: string;
  image: string;
  imageAlt: string;
  previews: readonly [DivisionPreview, DivisionPreview];
}

interface CitySpotlight {
  region: string;
  headline: string;
  copy: string;
  ideas: readonly [string, string, string];
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="hero">
      <div class="hero-slides" aria-hidden="true">
        <img *ngFor="let slide of [slides[activeSlide()]]" [src]="slide.image" alt="">
      </div>
      <div class="container hero-layout">
        <div class="hero-copy">
          <div class="badge"><span></span> THOUGHTFULLY MADE FOR INDIA</div>
          <p class="brand-name">KENKEEN <em>SEVA</em></p>
          <h1>Everyday services,<br><span>one simpler place.</span></h1>
          <p class="tagline">Adventure. Travel. Parcels. Food.</p>
          <p class="intro">Kenkeen Seva brings trip planning, transport bookings, parcel delivery and local food together in one simple platform. Choose a service and manage your plans in one place.</p>
          <div class="hero-actions">
            <a class="hero-primary" href="#services-heading">Explore services <span aria-hidden="true">↓</span></a>
            <a class="hero-secondary" routerLink="/adventure">Find an adventure <span aria-hidden="true">→</span></a>
          </div>
          <div class="notify-heading"><span class="notify-mark" aria-hidden="true">✦</span><span>Stay close to what’s next</span></div>
          <form class="notify" (ngSubmit)="subscribe()">
            <label class="sr-only" for="email">Your email address</label>
            <input id="email" name="email" type="email" [(ngModel)]="email" placeholder="Your email address" required>
            <button type="submit">Notify me <span>→</span></button>
          </form>
          <p class="feedback" *ngIf="feedback()" role="status" aria-live="polite">{{ feedback() }}</p>
        </div>
      </div>
      <div class="slide-controls" role="group" aria-label="Featured images">
        <button type="button" class="slide-arrow" aria-label="Previous image" (click)="showPreviousSlide()">‹</button>
        <button *ngFor="let slide of slides; let i = index" type="button" class="slide-indicator" [class.active]="i === activeSlide()" [attr.aria-label]="'Show image ' + (i + 1) + ': ' + slide.name" [attr.aria-current]="i === activeSlide() ? 'true' : null" (click)="showSlide(i)"></button>
        <button type="button" class="slide-arrow" aria-label="Next image" (click)="showNextSlide()">›</button>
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
                <div class="division-heading"><h4>{{ division.name }}</h4><a [routerLink]="division.route">Explore service <span aria-hidden="true">→</span></a></div>
                <div class="preview-grid">
                  <a class="preview-card" *ngFor="let preview of division.previews" [routerLink]="preview.route">
                    <h5>{{ preview.name }}</h5>
                    <p>{{ preview.description }}</p>
                    <ul class="preview-highlights"><li *ngFor="let highlight of preview.highlights">{{ highlight }}</li></ul>
                    <span class="preview-link">Explore guide and request a booking →</span>
                  </a>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
    <section class="how-it-works page-section" aria-labelledby="how-heading">
      <div class="container">
        <div class="how-heading">
          <span class="eyebrow">A CLEARER WAY TO GET STARTED</span>
          <h2 id="how-heading" class="section-title">From first thought to your next plan.</h2>
          <p class="muted">Choose a service, add the details that matter, then keep your plans easy to find.</p>
        </div>
        <div class="steps-grid">
          <article class="step-card">
            <span class="step-number">01</span><span class="step-icon" aria-hidden="true">⌖</span>
            <h3>Choose your direction</h3>
            <p>Pick an adventure, compare a journey, send a parcel or find a meal.</p>
          </article>
          <article class="step-card">
            <span class="step-number">02</span><span class="step-icon" aria-hidden="true">↗</span>
            <h3>Shape the details</h3>
            <p>Explore your options and add the dates, places or preferences for your plan.</p>
          </article>
          <article class="step-card">
            <span class="step-number">03</span><span class="step-icon" aria-hidden="true">▤</span>
            <h3>Keep it together</h3>
            <p>Find your saved bookings and order details in one convenient place.</p>
            <a routerLink="/orders">Go to My Bookings <span aria-hidden="true">→</span></a>
          </article>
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
    .hero { position:relative; overflow:hidden; background:#fbf9f4; padding:62px 0 66px; color:var(--navy); }
    .hero::after { position:absolute; z-index:0; inset:0; background:linear-gradient(90deg,#fbf9f4f2 0%,#fbf9f4e8 34%,#fbf9f48c 57%,#081a2b36 100%); content:''; pointer-events:none; }
    .hero-slides { position:absolute; z-index:0; inset:0; }
    .hero-slides img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:center; animation:hero-slide-in .8s ease both; }
    @keyframes hero-slide-in { from { opacity:0; } to { opacity:1; } }
    .hero-layout { position:relative; z-index:1; display:grid; grid-template-columns:minmax(0,1.15fr) minmax(280px,.72fr); align-items:center; gap:42px; }
    .slide-controls { position:absolute; z-index:2; right:max(24px,calc((100% - 1160px)/2)); bottom:18px; display:flex; align-items:center; gap:8px; border:1px solid #ffffff99; border-radius:24px; background:#ffffffd9; padding:6px 9px; box-shadow:0 4px 14px #0a192f18; }
    .slide-controls button { display:grid; place-items:center; border:0; background:transparent; color:var(--navy); }
    .slide-arrow { width:26px; height:26px; border-radius:50%; font-size:20px; line-height:1; }
    .slide-arrow:hover { background:#f3ecd9; }
    .slide-indicator { width:8px; height:8px; border-radius:50%; background:#87909a !important; padding:0; }
    .slide-indicator.active { width:18px; border-radius:5px; background:var(--gold) !important; }
    .slide-controls button:focus-visible { outline:2px solid var(--gold); outline-offset:2px; }
    .hero-copy { max-width:690px; margin:0; border:0; border-radius:0; background:transparent; padding:8px 0; text-align:left; box-shadow:none; backdrop-filter:none; }
    .badge { display: inline-flex; align-items: center; gap: 9px; border:1px solid #e6e1d1; border-radius:30px; background:#fff; padding:9px 13px; color:#8f741e; font-size:9px; font-weight:700; letter-spacing:.14em; }
    .badge span { width: 7px; height: 7px; border-radius: 50%; background: var(--gold); }
    .brand-name { margin: 22px 0 10px; color: var(--navy); font: 700 13px var(--serif); letter-spacing: .2em; }
    .brand-name em { color: #a98719; font-style: normal; }
    h1 { margin: 0; color: var(--navy); font: 600 clamp(38px, 4.2vw, 58px)/1.12 var(--serif); letter-spacing: -.035em; }
    h1 span { color: #a98719; }
    .tagline { margin: 15px 0 8px; color: #8f741e; font-size: 13px; font-weight: 700; letter-spacing:.04em; }
    .intro { max-width: 565px; margin: 0; color: #586779; font-size: 13px; line-height: 1.85; }
    .hero-actions { display:flex; align-items:center; gap:18px; margin-top:22px; }
    .hero-primary { display:inline-flex; min-height:46px; align-items:center; gap:18px; border:1px solid var(--navy); border-radius:5px; background:var(--navy); padding:0 16px; color:#fff; font-size:11px; font-weight:700; transition:background .2s,transform .2s; }
    .hero-primary:hover { transform:translateY(-2px); background:#183553; }
    .hero-secondary { color:#596779; font-size:11px; font-weight:700; }
    .hero-secondary span { margin-left:6px; color:#9a761a; }
    .hero-primary:focus-visible,.hero-secondary:focus-visible,.hero-note a:focus-visible,.steps-grid a:focus-visible { outline:3px solid var(--gold); outline-offset:3px; }
    .notify-heading { display:flex; align-items:center; gap:7px; margin:22px 0 7px; color:#697586; font-size:10px; font-weight:700; }
    .notify-mark { color:#a98719; }
    .notify { display: flex; max-width: 390px; margin: 0; border: 1px solid #dfe3e9; border-radius: 6px; background: #fff; padding: 4px; box-shadow: 0 8px 22px #0a192f0d; }
    .notify input { min-width: 0; flex: 1; border: 0; outline: 0; padding: 0 12px; color: var(--navy); font-size: 12px; }
    .notify button { min-height: 42px; border: 0; border-radius: 4px; background: linear-gradient(110deg,var(--gold),var(--gold-light)); padding: 0 17px; color: var(--navy); font-size: 12px; font-weight: 700; }
    .notify button span { margin-left: 10px; }
    .feedback { margin: 8px 0; color: #64748b; font-size: 11px; }
    .hero-note { justify-self:end; width:min(100%,360px); border:1px solid #ffffff48; border-radius:13px; background:linear-gradient(145deg,#0b1d36ed,#102b3be8); padding:24px; color:#fff; box-shadow:0 22px 55px #07132338; backdrop-filter:blur(8px); }
    .hero-note-label { color:#e4c36e; font-size:9px; font-weight:700; letter-spacing:.15em; }
    .hero-note h2 { margin:12px 0 9px; font:500 29px/1.18 var(--serif); }
    .hero-note h2 em { color:#e4c36e; font-style:normal; }
    .hero-note>p { margin:0; color:#d5dde5; font-size:11px; line-height:1.75; }
    .hero-stats { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:19px; border-top:1px solid #ffffff27; padding-top:16px; }
    .hero-stats div { display:grid; gap:3px; }
    .hero-stats strong { color:#f1d98e; font:600 24px var(--serif); }
    .hero-stats span { color:#c7d0da; font-size:9px; }
    .hero-note>a { display:flex; justify-content:space-between; margin-top:17px; border-top:1px solid #ffffff27; padding-top:13px; color:#fff; font-size:10px; font-weight:700; }
    .hero-note>a span { color:#e4c36e; }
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
    .city-spotlight { display:flex; align-items:center; justify-content:space-between; gap:20px 28px; margin-top:28px; border:1px solid #e9e3d3; border-radius:12px; background:linear-gradient(115deg,#fcfaf4,#fff); padding:22px 24px; }
    .city-copy { flex:0 0 265px; }
    .city-copy h3 { margin:7px 0 4px; color:var(--navy); font:600 19px var(--serif); }
    .city-copy p { margin:0; color:var(--muted); font-size:11px; }
    .city-list { display:flex; justify-content:flex-end; flex-wrap:wrap; gap:8px; }
    .city-list button { display:inline-flex; min-height:35px; align-items:center; gap:6px; border:1px solid #e5e8ed; border-radius:20px; background:#fff; padding:0 11px; color:#526174; font-size:10px; font-weight:700; transition:border-color .2s,background .2s,color .2s; }
    .city-list button:hover,.city-list button.active { border-color:#d4af37; background:#fbf5df; color:#806615; }
    .city-list button:focus-visible { outline:2px solid var(--gold); outline-offset:2px; }
    .city-list button span { color:#a98719; font-size:13px; }
    .city-detail { display:grid; flex:1 0 100%; grid-template-columns:minmax(210px,1fr) auto auto; align-items:center; gap:16px; border-top:1px solid #e9e3d3; padding-top:17px; }
    .city-detail-copy .eyebrow { font-size:9px; letter-spacing:.12em; }
    .city-detail-copy h4 { margin:5px 0 3px; color:var(--navy); font:600 16px var(--serif); }
    .city-detail-copy p { margin:0; color:var(--muted); font-size:10px; line-height:1.6; }
    .city-ideas { display:flex; flex-wrap:wrap; gap:6px; }
    .city-ideas span { border:1px solid #e8e3d8; border-radius:16px; background:#fff; padding:6px 9px; color:#596779; font-size:9px; white-space:nowrap; }
    .city-detail-link { color:#8f741e; font-size:10px; font-weight:700; white-space:nowrap; }
    .city-detail-link span { margin-left:5px; }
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
    .preview-card { display:block; min-width:0; border:1px solid #e7eaf0; border-radius:7px; background:#fafbfc; padding:12px; color:inherit; text-decoration:none; transition:border-color .2s,transform .2s,box-shadow .2s; }
    .preview-card:hover { transform:translateY(-2px); border-color:#d6c18a; box-shadow:0 8px 18px #0b1d360d; }
    .preview-card h5 { margin:0 0 6px; color:var(--navy); font:600 12px var(--serif); }
    .preview-card p { margin:0; color:#64748b; font-size:10px; line-height:1.55; }
    .preview-highlights { display:grid; gap:4px; margin:9px 0 0; padding:0; list-style:none; }
    .preview-highlights li { position:relative; padding-left:11px; color:#526174; font-size:9px; line-height:1.45; }
    .preview-highlights li::before { position:absolute; top:.45em; left:0; width:4px; height:4px; border-radius:50%; background:var(--gold); content:''; }
    .preview-link { display:block; margin-top:10px; color:#8f741e; font-size:9px; font-weight:700; }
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
    .how-it-works { background:#fff; }
    .how-heading { max-width:650px; margin-bottom:28px; }
    .how-heading .section-title { margin-bottom:7px; }
    .how-heading .muted { margin:0; font-size:13px; }
    .steps-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px; }
    .step-card { position:relative; min-height:190px; border:1px solid #e7eaf0; border-radius:10px; background:linear-gradient(145deg,#fff,#fbfaf6); padding:20px; transition:transform .2s,border-color .2s,box-shadow .2s; }
    .step-card:hover { transform:translateY(-3px); border-color:#d8c580; box-shadow:0 13px 28px #0a192f0d; }
    .step-number { color:#a98719; font:600 11px var(--serif); letter-spacing:.12em; }
    .step-icon { position:absolute; top:17px; right:18px; display:grid; width:34px; height:34px; place-items:center; border-radius:50%; background:#f7f1df; color:#957419; font-size:17px; }
    .step-card h3 { margin:25px 0 7px; color:var(--navy); font:600 16px var(--serif); }
    .step-card p { margin:0; color:#697586; font-size:11px; line-height:1.7; }
    .steps-grid a { display:inline-block; margin-top:10px; color:#8f741e; font-size:10px; font-weight:700; }
    .steps-grid a span { margin-left:5px; }
    .sr-only { position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0; }
    @media (max-width: 850px) { .hero-layout { grid-template-columns:minmax(0,1.05fr) minmax(245px,.8fr); gap:22px; } .hero-note { padding:20px; } .services-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } .service-image-wrap { min-height: 170px; } .benefits { grid-template-columns: repeat(2,1fr); } }
    @media (max-width: 850px) { .city-spotlight { align-items:flex-start; flex-direction:column; gap:15px; } .city-copy { flex-basis:auto; } .city-list { justify-content:flex-start; } .city-detail { flex:0 0 auto; width:100%; grid-template-columns:1fr; gap:11px; } .city-detail-link { justify-self:start; } }
    @media (max-width: 650px) { .hero { padding:42px 0; } .hero-slides img { object-position:62% center; } .slide-controls { position:relative; right:auto; bottom:auto; width:max-content; margin:14px 16px 0 auto; } .hero-layout { grid-template-columns:1fr; gap:22px; } .hero-copy { max-width:600px; } .hero-note { justify-self:start; width:min(100%,480px); } .steps-grid { grid-template-columns:1fr; } .step-card { min-height:0; } .services-grid { gap:14px; } .service-image-wrap { min-height:145px; } .benefits { gap:12px; } .benefit { padding:17px 14px; } .division-grid { grid-template-columns:1fr; } }
    @media (max-width: 440px) { h1 { font-size: 34px; } .hero { padding:36px 0; } .slide-controls { right:auto; bottom:auto; margin-right:12px; } .hero-actions { align-items:flex-start; flex-direction:column; gap:12px; } .hero-note { padding:18px; } .hero-note h2 { font-size:25px; } .notify { width: 100%; } .notify input { width: 0; } .notify button { padding: 0 12px; } .invitation-inner { align-items: flex-start; flex-direction: column; } .benefits { grid-template-columns: 1fr 1fr; } .services-grid { grid-template-columns:1fr; } .service-image-wrap { min-height:175px; } .service-info { padding:17px; } .service-info h3 { font-size:19px; } .division-explorer { padding:16px; } .division-content { padding:15px; } .division-heading { align-items:flex-start; flex-direction:column; } .city-spotlight { padding:18px 15px; } .city-list { gap:7px; } .city-list button { padding:0 9px; } }
    @media (prefers-reduced-motion: reduce) { .hero-slides img { animation:none; } }
  `]
})
export class HomeComponent implements OnDestroy {
  readonly platform = inject(KenkeenPlatformService);
  readonly slides = [
    { name: 'Kenkeen Seva', image: '/assets/home-hero-background.png' },
    { name: 'Adventure tours', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQR385oWt1Js5My59qgWwdpFj093DUdyYzFnWSVYyCXVw&s=10' },
    { name: 'Travel', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTICcUOr-lEusST5So8ErOSs3_lpFbExgmH0Ec_3fli7w&s=10' },
    { name: 'Parcel courier', image: 'https://as2.ftcdn.net/jpg/05/18/94/01/1000_F_518940142_G1QWOZ3hucEtiHqApfCLV5chMMbRfD1O.jpg' },
    { name: 'Food delivery', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1000&q=85' }
  ];
  readonly activeSlide = signal(0);
  private readonly slideTimer = setInterval(() => this.showNextSlide(), 5000);
  readonly citySpotlights: Record<string, CitySpotlight> = {
    Bengaluru: { region: 'Karnataka', headline: 'A little closer to the Western Ghats.', copy: 'Mix city plans with heritage walks, hill trails and Karnataka favourites.', ideas: ['Nandi Hills', 'Hampi heritage', 'Mysuru'] },
    Mumbai: { region: 'Maharashtra', headline: 'Coast, caves and hill escapes.', copy: 'Find inspiration from Mumbai’s waterfront, island heritage and nearby Sahyadri hills.', ideas: ['Elephanta Caves', 'Lonavala', 'Pav bhaji'] },
    Delhi: { region: 'Delhi NCR', headline: 'A gateway to North India.', copy: 'Start with Old Delhi’s lanes, then look toward Rajasthan forts and Himalayan foothills.', ideas: ['Old Delhi', 'Jaipur', 'Rishikesh'] },
    Hyderabad: { region: 'Telangana', headline: 'Heritage and Deccan flavour.', copy: 'Explore the old city, historic forts and the food traditions Hyderabad is known for.', ideas: ['Charminar', 'Warangal', 'Dum biryani'] },
    Chennai: { region: 'Tamil Nadu', headline: 'Temple towns meet the Coromandel coast.', copy: 'Plan a coastal day out or discover the architecture and food culture of Tamil Nadu.', ideas: ['Mahabalipuram', 'Marina Beach', 'Madurai'] },
    Pune: { region: 'Maharashtra', headline: 'Take the scenic road out.', copy: 'Pair Pune’s cultural scene with Sahyadri forts, hill routes and regional comfort food.', ideas: ['Sinhagad Fort', 'Lonavala', 'Misal pav'] },
    Kochi: { region: 'Kerala', headline: 'Backwaters, heritage and highlands.', copy: 'Use Kochi as a starting point for coastal history, boat journeys and green hill country.', ideas: ['Fort Kochi', 'Alappuzha', 'Munnar'] }
  };
  email = '';
  readonly feedback = signal('');
  readonly services = [
    { id: 'adventures', name: 'Adventure Tours', caption: 'Find your wild', description: 'Guided outdoor escapes, from easy day hikes to memorable multi-day trips.', route: '/adventure', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQR385oWt1Js5My59qgWwdpFj093DUdyYzFnWSVYyCXVw&s=10' },
    { id: 'travel', name: 'Travel', caption: 'The journey, made easy', description: 'Compare buses, flights and cabs, then keep your trip details together.', route: '/travel', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTICcUOr-lEusST5So8ErOSs3_lpFbExgmH0Ec_3fli7w&s=10' },
    { id: 'parcel', name: 'Parcel Courier', caption: 'There, with care', description: 'Arrange a careful pickup and stay informed from collection to delivery.', route: '/parcel', image: 'https://as2.ftcdn.net/jpg/05/18/94/01/1000_F_518940142_G1QWOZ3hucEtiHqApfCLV5chMMbRfD1O.jpg' },
    { id: 'food', name: 'Food Delivery', caption: 'A little joy, delivered', description: 'Find local favourites and have a fresh meal delivered to your door.', route: '/food', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1000&q=85' }
  ];
  readonly divisions: Division[] = [
    { name: 'Adventure Tours', route: '/adventure', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQR385oWt1Js5My59qgWwdpFj093DUdyYzFnWSVYyCXVw&s=10', imageAlt: 'Guided outdoor adventure trip', previews: [
      { name: 'Guided treks', description: 'Small-group mountain and forest hikes led by local guides, with clear routes and difficulty levels.', route: '/adventure/treks', highlights: ['Day hikes and multi-day trips', 'Guide, safety gear and route support'] },
      { name: 'Water & wildlife', description: 'Explore rafting, kayaking, coastal dives, safaris and nature walks through curated excursions.', route: '/adventure/water-wildlife', highlights: ['Choose an activity and destination', 'Guided experiences with trip details'] }
    ] },
    { name: 'Travel', route: '/travel', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTICcUOr-lEusST5So8ErOSs3_lpFbExgmH0Ec_3fli7w&s=10', imageAlt: 'A journey planned for the road', previews: [
      { name: 'Buses, flights & cabs', description: 'Search by route and date, compare travel options, then choose seats or cabin preferences.', route: '/travel/transport', highlights: ['Luxury buses and flight options', 'Trip dates, passengers and seat choices'] },
      { name: 'Pilgrimage & heritage', description: 'Plan intercity rides, outstation cabs, temple visits and journeys to popular destinations.', route: '/travel/pilgrimage', highlights: ['Popular routes and featured places', 'Cab choices and pilgrimage details'] }
    ] },
    { name: 'Parcel Courier', route: '/parcel', image: 'https://as2.ftcdn.net/jpg/05/18/94/01/1000_F_518940142_G1QWOZ3hucEtiHqApfCLV5chMMbRfD1O.jpg', imageAlt: 'Parcel courier pickup service', previews: [
      { name: 'Pickup & delivery', description: 'Enter pickup and drop-off details, parcel category and weight to get an estimate and schedule collection.', route: '/parcel/delivery-options', highlights: ['Home, office or shop collection', 'Choose express or same-day delivery'] },
      { name: 'Packing & acceptance', description: 'Follow practical packing guidance and check which items can be accepted before arranging a pickup.', route: '/parcel/packaging', highlights: ['Prepare packages for safe handling', 'Review restricted and hazardous items'] }
    ] },
    { name: 'Food Delivery', route: '/food', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1000&q=85', imageAlt: 'A freshly prepared meal ready to enjoy', previews: [
      { name: 'Local menus', description: 'Browse nearby restaurants, menus and signature dishes, with useful delivery and rating details.', route: '/food/menus', highlights: ['Search by dish or restaurant', 'Filter by cuisine and dietary preference'] },
      { name: 'Order & delivery', description: 'Add meals to your cart, review the order total and place delivery from one simple flow.', route: '/food/delivery', highlights: ['Adjust quantities and review fees', 'Find your placed order in My Bookings'] }
    ] }
  ];
  readonly benefits = [
    { icon: '◎', title: 'One account, all of it', copy: 'A single, seamless experience across every Kenkeen service.' },
    { icon: '⌖', title: 'Know where things are', copy: 'Follow your bookings and deliveries, all in real time.' },
    { icon: '✦', title: 'People you can trust', copy: 'Thoughtfully chosen partners who care about the details.' },
    { icon: '♡', title: 'Here when you need us', copy: 'Real help and thoughtful support, around the clock.' }
  ];
  citySpotlight(): CitySpotlight {
    return this.citySpotlights[this.platform.selectedCity()];
  }

  showSlide(index: number): void {
    this.activeSlide.set(index);
  }

  showPreviousSlide(): void {
    this.activeSlide.update(index => (index - 1 + this.slides.length) % this.slides.length);
  }

  showNextSlide(): void {
    this.activeSlide.update(index => (index + 1) % this.slides.length);
  }

  ngOnDestroy(): void {
    clearInterval(this.slideTimer);
  }

  subscribe(): void {
    const success = this.platform.addLead(this.email);
    this.feedback.set(success ? 'You’re on the list. We’ll be in touch when we launch!' : 'Please enter a valid email address.');
  }
}
