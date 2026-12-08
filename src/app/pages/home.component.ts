

import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { KenkeenPlatformService, RECOMMENDATION_INTERESTS, RecommendationInterest } from '../shared/kenkeen-platform.service';

interface HomePhoto {
  src: string;
  alt: string;
  label: string;
}

interface HomeExperience extends HomePhoto {
  name: string;
  description: string;
  service: string;
  route: string;
  interests: RecommendationInterest[];
  keywords: string[];
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="homepage">
      <section class="home-hero" aria-labelledby="home-title">
        <span class="hero-glow hero-glow-a" aria-hidden="true"></span><span class="hero-glow hero-glow-b" aria-hidden="true"></span>
        <img class="hero-image" src="/assets/home-hero-background.png" alt="" fetchpriority="high">
        <div class="home-wrap hero-content">
          <span class="eyebrow hero-eyebrow">One home for the journeys that matter</span>
          <h1 id="home-title">Explore More.<br>Experience More.<br><span>Live More.</span></h1>
          <p>Discover unforgettable adventures, plan amazing journeys, send parcels with confidence and enjoy delicious food – all in one place with Kenkeen Seva.</p>
          <div class="hero-actions">
            <a class="button button-gold" routerLink="/" fragment="services">Explore Our Services <span aria-hidden="true">↓</span></a>
            <a class="button button-glass" routerLink="/" fragment="about">Discover More <span aria-hidden="true">→</span></a>
          </div>
          <div class="hero-proof"><span>Adventure</span><i></i><span>Travel</span><i></i><span>Courier</span><i></i><span>Food</span></div>
        </div>
        <a class="hero-scroll" routerLink="/" fragment="about" aria-label="Scroll to learn about Kenkeen Seva">Scroll to explore <span aria-hidden="true">↓</span></a>
      </section>

      <nav class="service-shortcuts" id="services" aria-label="Explore our four services">
        <div class="home-wrap shortcut-grid">
          <a *ngFor="let service of services" [routerLink]="service.route" class="shortcut">
            <span class="shortcut-number">{{ service.number }}</span>
            <span><b>{{ service.name }}</b><small>{{ service.tagline }}</small></span>
            <span class="shortcut-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </nav>

      <div class="ticker" aria-hidden="true"><div class="ticker-track"><span>Adventure</span><i></i><span>Tours &amp; Travels</span><i></i><span>Parcel &amp; Courier</span><i></i><span>Food Delivery</span><i></i><span>Adventure</span><i></i><span>Tours &amp; Travels</span><i></i><span>Parcel &amp; Courier</span><i></i><span>Food Delivery</span><i></i><span>Adventure</span><i></i><span>Tours &amp; Travels</span><i></i><span>Parcel &amp; Courier</span><i></i><span>Food Delivery</span><i></i></div></div>

      <section class="about-section" id="about" aria-labelledby="about-title">
        <div class="home-wrap about-layout">
          <div class="about-copy">
            <span class="eyebrow">A little about us</span>
            <h2 id="about-title">Everything You Need,<br><em>All in One Place</em></h2>
            <p>Kenkeen Seva is a multi-service platform designed to make everyday experiences easier and more enjoyable. From exciting outdoor adventures and memorable travel experiences to reliable parcel delivery and convenient food ordering, we bring multiple services together through one platform.</p>
            <a class="text-link" routerLink="/" fragment="service-previews">Learn More <span aria-hidden="true">→</span></a>
          </div>
          <div class="about-gallery" aria-label="People and places that inspire Kenkeen Seva">
            <figure *ngFor="let photo of aboutPhotos"><img [src]="photo.src" [alt]="photo.alt" loading="lazy"><figcaption>{{ photo.label }}</figcaption></figure>
          </div>
        </div>
      </section>

      <main id="service-previews">
        <section class="service-section adventure-section" id="adventure-preview" aria-labelledby="adventure-title">
          <div class="home-wrap">
            <div class="service-layout adventure-layout">
              <div class="service-copy">
                <span class="eyebrow">01 / Get outside</span>
                <h2 id="adventure-title">Discover the Spirit<br>of Adventure</h2>
                <p>Adventure is about exploring nature, discovering new places and enjoying exciting outdoor experiences. From mountain trekking and camping to wildlife safaris and water adventures, experience the thrill of every journey.</p>
                <div class="service-points"><span>Guided mountain treks</span><span>Forest camping</span><span>Wildlife and water trips</span></div>
                <a class="button button-dark" routerLink="/adventure">Explore Adventure <span aria-hidden="true">→</span></a>
              </div>
              <div class="adventure-mosaic" aria-label="Adventure experiences">
                <figure *ngFor="let photo of adventurePhotos; let i = index" [class]=" 'mosaic-photo mosaic-' + (i + 1)">
                  <img [src]="photo.src" [alt]="photo.alt" loading="lazy"><figcaption>{{ photo.label }}</figcaption>
                </figure>
              </div>
            </div>
            <div class="featured-line">
              <div><span class="eyebrow">Featured experiences</span><p>From a quiet forest camp to a new trail above the clouds.</p></div>
              <a routerLink="/adventure/trips">Browse adventure trips <span aria-hidden="true">→</span></a>
            </div>
          </div>
        </section>

        <section class="service-section travel-section" id="travel-preview" aria-labelledby="travel-title">
          <div class="home-wrap">
            <div class="section-heading travel-heading">
              <div><span class="eyebrow">02 / Find your way</span><h2 id="travel-title">Your Journey,<br><em>Our Passion</em></h2></div>
              <div><p>Travel allows you to explore new destinations, discover different cultures and create unforgettable memories. We help you discover holiday destinations, family trips, weekend getaways and exciting travel experiences.</p><a class="text-link" routerLink="/travel">Explore Travel <span aria-hidden="true">→</span></a></div>
            </div>
            <div class="travel-gallery" aria-label="Travel destinations and holidays">
              <figure *ngFor="let photo of travelPhotos"><img [src]="photo.src" [alt]="photo.alt" loading="lazy"><figcaption><span>{{ photo.label }}</span></figcaption></figure>
            </div>
            <div class="destination-bar">
              <strong>Start with a place in mind</strong>
              <div class="destination-tags"><span>Coorg &amp; Chikmagalur</span><span>Gokarna coast</span><span>Mountain escapes</span><span>Family holidays</span></div>
              <a routerLink="/travel/places">See destinations <span aria-hidden="true">→</span></a>
            </div>
          </div>
        </section>

        <section class="service-section parcel-section" id="courier-preview" aria-labelledby="courier-title">
          <div class="home-wrap parcel-layout">
            <div class="parcel-gallery" aria-label="Parcel pickup and courier service">
              <figure *ngFor="let photo of parcelPhotos; let i = index" [class]=" 'parcel-photo parcel-photo-' + (i + 1)">
                <img [src]="photo.src" [alt]="photo.alt" loading="lazy"><figcaption>{{ photo.label }}</figcaption>
              </figure>
            </div>
            <div class="service-copy parcel-copy">
              <span class="eyebrow">03 / Send with care</span>
              <h2 id="courier-title">Send with Confidence</h2>
              <p>Courier services provide a convenient way to send documents, parcels and packages safely from one destination to another. We aim to make sending and receiving packages simple and reliable.</p>
              <ul class="check-list"><li>Doorstep pickup and clear handover details</li><li>Delivery options to suit your timing</li><li>Keep an eye on parcel progress</li></ul>
              <div class="service-actions">
                <a class="button button-dark" routerLink="/parcel">Explore Courier <span aria-hidden="true">→</span></a>
                <a class="button button-outline" routerLink="/parcel/track">Track Parcel <span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </div>
        </section>

        <section class="service-section food-section" id="food-preview" aria-labelledby="food-title">
          <div class="home-wrap">
            <div class="section-heading food-heading">
              <div><span class="eyebrow">04 / A little joy, delivered</span><h2 id="food-title">Good Food,<br><em>Delivered Fresh</em></h2></div>
              <div><p>Food delivery brings delicious meals and favourite dishes directly to your doorstep. Discover different cuisines, explore restaurant menus and enjoy convenient food ordering.</p><a class="button button-food" routerLink="/food">Explore Food <span aria-hidden="true">→</span></a></div>
            </div>
            <div class="food-gallery">
              <article class="food-photo-card" *ngFor="let photo of foodPhotos">
                <img [src]="photo.src" [alt]="photo.alt" loading="lazy">
                <div><span>{{ photo.label }}</span><h3>{{ photo.title }}</h3></div>
              </article>
            </div>
            <div class="food-categories"><span>Popular picks</span><b>South Indian</b><b>North Indian</b><b>Traditional meals</b><b>Snacks &amp; desserts</b></div>
          </div>
        </section>
      </main>

      <section class="experiences-section" aria-labelledby="experiences-title">
        <div class="home-wrap">
          <div class="section-heading experiences-heading">
            <div><span class="eyebrow">A little more personal</span><h2 id="experiences-title">Recommendations<br>for your next trip.</h2></div>
            <p>Choose a few interests. Suggestions adapt to your preferences and the adventure or travel bookings saved in this browser.</p>
          </div>
          <div class="preference-row" role="group" aria-label="Choose travel interests">
            <span>I'm interested in</span>
            <button *ngFor="let interest of recommendationOptions" type="button"
              [class.selected]="platform.recommendationPreferences().includes(interest)"
              [attr.aria-pressed]="platform.recommendationPreferences().includes(interest)"
              (click)="toggleRecommendationPreference(interest)">{{ interest }}</button>
          </div>
          <p *ngIf="recommendationFeedback()" class="recommendation-feedback" role="status">{{ recommendationFeedback() }}</p>
          <div class="experience-grid">
            <a *ngFor="let experience of recommendedExperiences()" class="experience-card" [routerLink]="experience.route">
              <img [src]="experience.src" [alt]="experience.alt" loading="lazy">
              <div class="experience-copy"><span>{{ experience.reason }} · {{ experience.service }}</span><h3>{{ experience.name }}</h3><p>{{ experience.description }}</p><b>Explore experiences <span aria-hidden="true">→</span></b></div>
            </a>
          </div>
          <div class="center-action"><a class="button button-dark" routerLink="/adventure/trips">View All Experiences <span aria-hidden="true">→</span></a></div>
        </div>
      </section>

      <section class="why-section" aria-labelledby="why-title">
        <div class="home-wrap">
          <div class="center-heading"><span class="eyebrow">Why Kenkeen Seva</span><h2 id="why-title">One platform.<br><em>More possibilities.</em></h2></div>
          <div class="benefit-grid">
            <article *ngFor="let benefit of benefits" class="benefit-card">
              <!-- <span class="benefit-number">{{ benefit.number }}</span> -->
              <h3>{{ benefit.title }}</h3><p>{{ benefit.copy }}</p>
            </article>
          </div>
        </div>
      </section>

      <!-- <section class="how-section" aria-labelledby="how-title">
        <div class="home-wrap">
          <div class="section-heading how-heading"><div><span class="eyebrow">Simple from the start</span><h2 id="how-title">How it works</h2></div><p>Four simple steps from a spark of inspiration to a plan you can enjoy.</p></div>
          <ol class="how-grid">
            <li *ngFor="let step of steps">
            <h3>{{ step.title }}</h3><p>{{ step.copy }}</p></li>
          </ol>
        </div>
      </section> -->

      <!-- <section class="testimonials-section" aria-labelledby="testimonials-title">
        <div class="home-wrap">
          <div class="section-heading testimonials-heading"><div><span class="eyebrow">Kind words</span><h2 id="testimonials-title">Good journeys<br>leave a feeling.</h2></div><p>These are sample testimonials for layout preview only, not reviews from real customers.</p></div>
          <div class="testimonial-grid">
            <article *ngFor="let testimonial of testimonials" class="testimonial-card">
              <div class="stars" aria-label="5 out of 5 stars">★★★★★</div>
              <blockquote>“{{ testimonial.quote }}”</blockquote><p><b>{{ testimonial.name }}</b><span>{{ testimonial.service }}</span></p>
            </article>
          </div>
        </div>
      </section> -->

      <section class="contact-section" id="contact" aria-labelledby="contact-title">
        <div class="home-wrap contact-layout">
          <div class="contact-copy">
            <span class="eyebrow">We’re here to help</span><h2 id="contact-title">Let’s make your<br><em>next step easier.</em></h2>
            <p>Tell us what you’re planning. Your email app will open with the details ready to send to our team.</p>
            <a class="contact-email" href="mailto:kenchain@kgfipl.com">kenchain&#64;kgfipl.com <span aria-hidden="true">↗</span></a>
            <div class="newsletter">
              <h3>Stay in the loop</h3><p>Get occasional updates from Kenkeen Seva.</p>
              <form (ngSubmit)="subscribe()">
                <label class="sr-only" for="newsletter-email">Email address for updates</label>
                <input id="newsletter-email" name="newsletterEmail" type="email" [(ngModel)]="newsletterEmail" placeholder="Your email address" required>
                <button type="submit">Subscribe <span aria-hidden="true">→</span></button>
              </form>
              <p *ngIf="newsletterFeedback()" class="form-feedback" role="status" aria-live="polite">{{ newsletterFeedback() }}</p>
            </div>
          </div>
          <form class="contact-form" (ngSubmit)="sendEnquiry()">
            <h3>Send us an enquiry</h3><p class="form-intro">Complete the form to prepare an email. Nothing is sent until you choose to send it.</p>
            <div class="form-grid">
              <label>Name<input name="name" [(ngModel)]="contact.name" autocomplete="name" required></label>
              <label>Email<input name="email" type="email" [(ngModel)]="contact.email" autocomplete="email" required></label>
              <label>Phone<input name="phone" type="tel" [(ngModel)]="contact.phone" autocomplete="tel" required></label>
              <label>Service<select name="service" [(ngModel)]="contact.service" required><option value="" disabled>Select a service</option><option *ngFor="let service of services" [value]="service.name">{{ service.name }}</option></select></label>
              <label class="form-wide">Message<textarea name="message" rows="4" [(ngModel)]="contact.message" required></textarea></label>
            </div>
            <button type="submit" class="button button-gold">Prepare Email <span aria-hidden="true">→</span></button>
          </form>
        </div>
      </section>

      <section class="legal-section home-wrap" aria-label="Policy summaries">
        <details id="privacy-policy"><summary>Privacy Policy</summary><p>This website preview stores some preferences, saved items, sample bookings and update sign-ups in your browser. The enquiry form prepares an email on your device; it does not send information to a server by itself.</p></details>
        <details id="terms-and-conditions"><summary>Terms &amp; Conditions</summary><p>Service descriptions, itineraries, menus, testimonials, prices and availability shown here are examples. Confirm current details with the relevant provider. Demo checkout does not charge a payment method.</p></details>
      </section>
    </div>
  `,
  styles: [`
    :host{display:block}
    .homepage{--ink:#0c1d38;--ink2:#16325c;--muted:#56657a;--gold:#c8a04a;--gold2:#e9cd84;--line:#e1e7ef;--paper:#f4f6fa;--home-ink:var(--ink);--home-muted:var(--muted);--home-line:var(--line);color:var(--ink);background:#fff;font-family:var(--sans,Arial,sans-serif);overflow-x:clip}
    .home-wrap{width:min(1200px,calc(100% - 56px));margin-inline:auto}
    .eyebrow{display:inline-flex;align-items:center;gap:10px;color:#8d6d1c;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
    .eyebrow:before{width:26px;height:2px;background:var(--gold);content:''}

    /* Hero */
    .home-hero{position:relative;isolation:isolate;display:flex;min-height:min(780px,calc(100svh - 78px));align-items:center;overflow:hidden;background:#0a1a33;color:#fff}
    .hero-image{position:absolute;z-index:-3;inset:0;width:100%;height:100%;object-fit:cover;animation:kenburns 26s ease-in-out infinite alternate}
    .home-hero:before{position:absolute;z-index:-2;inset:0;background:linear-gradient(100deg,#091a33f2 0%,#0b2142d0 45%,#0b214238 100%);content:''}
    .home-hero:after{position:absolute;z-index:-1;inset:0;background-image:linear-gradient(#ffffff0a 1px,transparent 1px),linear-gradient(90deg,#ffffff0a 1px,transparent 1px);background-size:64px 64px;mask-image:linear-gradient(90deg,#000,transparent 70%);-webkit-mask-image:linear-gradient(90deg,#000,transparent 70%);content:''}
    .hero-glow{position:absolute;z-index:-1;border-radius:50%;filter:blur(70px);pointer-events:none}
    .hero-glow-a{top:-140px;right:8%;width:440px;height:440px;background:#c8a04a45;animation:drift 14s ease-in-out infinite alternate}
    .hero-glow-b{bottom:-180px;left:30%;width:380px;height:380px;background:#2f6fb544;animation:drift 18s ease-in-out infinite alternate-reverse}
    .hero-content{padding-block:96px 130px}
    .hero-content>*{animation:rise .9s cubic-bezier(.2,.7,.2,1) both}
    .hero-content>:nth-child(2){animation-delay:.1s}.hero-content>:nth-child(3){animation-delay:.22s}.hero-content>:nth-child(4){animation-delay:.34s}.hero-content>:nth-child(5){animation-delay:.46s}
    .hero-eyebrow{color:var(--gold2)}.hero-eyebrow:before{background:var(--gold2)}
    .home-hero h1{max-width:800px;margin:22px 0 18px;color:#fff;font:700 clamp(42px,6.2vw,80px)/1.04 var(--serif,Georgia,serif);letter-spacing:-.03em}
    .home-hero h1 span{background:linear-gradient(90deg,var(--gold2),#fff3cf,var(--gold2));background-size:200% auto;-webkit-background-clip:text;background-clip:text;color:transparent;animation:sheen 6s linear infinite}
    .home-hero p{max-width:640px;margin:0;color:#e8eef6;font-size:clamp(15px,1.6vw,18px);line-height:1.8}
    .hero-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}
    .button{display:inline-flex;min-height:50px;align-items:center;justify-content:center;gap:12px;border:1px solid transparent;border-radius:6px;padding:0 24px;font-size:13px;font-weight:700;letter-spacing:.02em;text-decoration:none;transition:transform .25s,box-shadow .25s,background .25s,border-color .25s}
    .button span{transition:transform .25s}.button:hover span{transform:translateX(4px)}.button:hover{transform:translateY(-2px)}
    .button-gold{background:linear-gradient(110deg,#c8a04a,#ecd48c);color:var(--ink);box-shadow:0 10px 26px #00000038}
    .button-glass{border-color:#ffffff80;background:#ffffff14;color:#fff;backdrop-filter:blur(6px)}.button-glass:hover{background:#ffffff2b}
    .button-dark{background:var(--ink);color:#fff;box-shadow:0 10px 24px #0c1d3830}.button-dark:hover{background:var(--ink2)}
    .button-outline{border-color:#b9c5d4;color:var(--ink)}.button-outline:hover{border-color:var(--ink);background:#fff}
    .hero-proof{display:flex;flex-wrap:wrap;align-items:center;gap:14px;margin-top:48px;color:#dfe8f2;font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
    .hero-proof i{width:5px;height:5px;border-radius:50%;background:var(--gold)}
    .hero-scroll{position:absolute;right:max(28px,calc((100% - 1200px)/2));bottom:70px;display:flex;align-items:center;gap:10px;color:#fff;font-size:11px;font-weight:700;text-decoration:none}
    .hero-scroll span{display:grid;width:30px;height:30px;place-items:center;border:1px solid #ffffff85;border-radius:50%;animation:bob 2s ease-in-out infinite}

    /* Service bar overlaps the hero */
    .service-shortcuts{position:relative;z-index:3;margin-top:-58px;scroll-margin-top:82px}
    .shortcut-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));overflow:hidden;border-radius:12px;background:#fff;box-shadow:0 26px 60px #0c1d3835}
    .shortcut{position:relative;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:14px;min-height:112px;border-right:1px solid var(--line);padding:18px 24px;color:inherit;text-decoration:none;transition:background .25s}
    .shortcut:last-child{border-right:0}
    .shortcut:after{position:absolute;inset:auto 0 0;height:3px;background:linear-gradient(90deg,var(--gold),var(--gold2));transform:scaleX(0);transform-origin:left;transition:transform .35s;content:''}
    .shortcut:hover{background:#f8f9fc}.shortcut:hover:after{transform:scaleX(1)}
    .shortcut-number{display:grid;width:40px;height:40px;place-items:center;border-radius:50%;background:var(--ink);color:var(--gold2);font:700 13px var(--serif,Georgia,serif)}
    .shortcut b,.shortcut small{display:block}.shortcut b{font:700 15px var(--serif,Georgia,serif)}.shortcut small{margin-top:4px;color:var(--muted);font-size:11px}
    .shortcut-arrow{color:#a67f21;font-size:20px;transition:transform .25s}.shortcut:hover .shortcut-arrow{transform:translate(3px,-3px)}

    /* Ticker */
    .ticker{margin-top:56px;overflow:hidden;border-block:1px solid var(--line);background:var(--paper);padding:15px 0}
    .ticker-track{display:flex;width:max-content;align-items:center;gap:34px;animation:marquee 38s linear infinite}
    .ticker span{color:#7a8aa0;font:600 20px var(--serif,Georgia,serif);white-space:nowrap}
    .ticker i{width:8px;height:8px;flex:none;transform:rotate(45deg);background:var(--gold)}

    /* Shared headings */
    .about-copy h2,.service-copy h2,.section-heading h2,.center-heading h2,.contact-copy h2{margin:14px 0 18px;color:var(--ink);font:600 clamp(32px,4vw,50px)/1.12 var(--serif,Georgia,serif);letter-spacing:-.022em}
    .about-copy h2 em,.section-heading h2 em,.center-heading h2 em,.contact-copy h2 em{color:#a37c1a;font-style:normal}
    .about-copy>p,.service-copy>p,.section-heading>div>p,.section-heading>p{color:var(--muted);font-size:15px;line-height:1.85}
    .text-link{display:inline-flex;align-items:center;gap:10px;margin-top:10px;border-bottom:2px solid var(--gold);padding-bottom:3px;color:var(--ink);font-size:13px;font-weight:700;text-decoration:none}.text-link:hover{gap:16px}
    .section-heading{display:flex;align-items:end;justify-content:space-between;gap:48px;margin-bottom:34px}
    .section-heading h2{margin-bottom:0}.section-heading>div:last-child{max-width:520px}.section-heading>div>p{margin:0 0 10px}

    /* About */
    .about-section{position:relative;padding:96px 0;scroll-margin-top:82px;background:radial-gradient(circle at 92% 12%,#c8a04a1c,transparent 32%),#fff}
    .about-layout{display:grid;grid-template-columns:.92fr 1.08fr;align-items:center;gap:clamp(40px,7vw,100px)}
    .about-gallery{position:relative;display:grid;grid-template-columns:1.15fr .85fr;align-items:center;gap:16px}
    .about-gallery:before{position:absolute;z-index:-1;top:-26px;right:-22px;width:62%;height:70%;border:2px solid var(--gold);border-radius:18px;opacity:.5;content:''}
    .about-gallery figure{position:relative;height:340px;margin:0;overflow:hidden;border-radius:14px;background:#e8edf2;box-shadow:0 22px 46px #0c1d3822}
    .about-gallery figure+figure{height:270px;margin-top:64px}
    .about-gallery img,.travel-gallery img,.adventure-mosaic img,.parcel-gallery img,.food-photo-card img,.experience-card>img{width:100%;height:100%;object-fit:cover;transition:transform .7s cubic-bezier(.2,.7,.2,1)}
    .about-gallery figure:hover img,.travel-gallery figure:hover img,.adventure-mosaic figure:hover img,.parcel-gallery figure:hover img,.food-photo-card:hover img,.experience-card:hover>img{transform:scale(1.07)}
    .about-gallery figcaption{position:absolute;inset:auto 0 0;padding:46px 16px 14px;background:linear-gradient(transparent,#071323d0);color:#fff;font-size:12px;font-weight:700}

    /* Services */
    .service-section{position:relative;padding:96px 0;scroll-margin-top:82px}
    .adventure-section{background:radial-gradient(circle at 85% 0,#2c6a6040,transparent 40%),linear-gradient(140deg,#0e2431,#143a3d 58%,#1c4a42);color:#fff}
    .adventure-section:before{position:absolute;inset:0;background:repeating-linear-gradient(135deg,#ffffff06 0 1px,transparent 1px 22px);content:'';pointer-events:none}
    .adventure-section>.home-wrap{position:relative}
    .adventure-layout{display:grid;grid-template-columns:.8fr 1.2fr;align-items:center;gap:clamp(36px,6vw,82px)}
    .adventure-section .eyebrow{color:var(--gold2)}.adventure-section .eyebrow:before{background:var(--gold2)}
    .adventure-section .service-copy h2{color:#fff}.adventure-section .service-copy>p{color:#d4e2e0}
    .service-points{display:grid;gap:11px;margin:26px 0}
    .service-points span{display:flex;align-items:center;gap:12px;color:#e6efed;font-size:13px}
    .service-points span:before{width:7px;height:7px;transform:rotate(45deg);background:var(--gold2);content:''}
    .adventure-section .button-dark{background:linear-gradient(110deg,#c8a04a,#ecd48c);color:var(--ink)}
    .adventure-mosaic{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:230px 190px;gap:14px}
    .adventure-mosaic figure,.parcel-gallery figure{position:relative;overflow:hidden;margin:0;border-radius:14px;background:#dce4e5;box-shadow:0 20px 44px #00000038}
    .adventure-mosaic .mosaic-1{grid-row:span 2}
    .adventure-mosaic img,.parcel-gallery img{position:absolute;inset:0}
    .adventure-mosaic figcaption,.parcel-gallery figcaption{position:absolute;inset:auto 0 0;padding:38px 15px 12px;background:linear-gradient(transparent,#061520dc);color:#fff;font-size:12px;font-weight:700}
    .featured-line{display:flex;align-items:center;justify-content:space-between;gap:22px;margin-top:44px;border-top:1px solid #ffffff30;padding-top:26px}
    .featured-line p{margin:6px 0 0;color:#d4e0dd;font-size:13px}
    .featured-line>a{border-bottom:2px solid var(--gold2);padding-bottom:3px;color:var(--gold2);font-size:13px;font-weight:700;text-decoration:none}.featured-line>a span{margin-left:7px}

    .travel-section{background:linear-gradient(180deg,#f4f6fa,#fff)}
    .travel-gallery{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
    .travel-gallery figure{position:relative;height:290px;margin:0;overflow:hidden;border-radius:14px;background:#e2e8ec;box-shadow:0 16px 36px #0c1d3820}
    .travel-gallery figure:nth-child(even){transform:translateY(22px)}
    .travel-gallery figcaption{position:absolute;inset:auto 0 0;padding:52px 16px 16px;background:linear-gradient(transparent,#081827d4);color:#fff;font:700 15px var(--serif,Georgia,serif)}
    .destination-bar{display:flex;flex-wrap:wrap;align-items:center;gap:14px 22px;margin-top:52px;border:1px solid var(--line);border-radius:12px;background:#fff;padding:20px 24px;box-shadow:0 10px 30px #0c1d3810}
    .destination-bar>strong{font:700 15px var(--serif,Georgia,serif)}
    .destination-tags{display:flex;flex:1;flex-wrap:wrap;gap:8px}
    .destination-tags span{border-radius:24px;background:var(--paper);padding:8px 13px;color:#44556a;font-size:11px;font-weight:700}
    .destination-bar>a{color:#8d6d1c;font-size:12px;font-weight:700;text-decoration:none;white-space:nowrap}

    .parcel-section{position:relative;isolation:isolate;overflow:hidden;background:linear-gradient(118deg,#fff 0%,#eef6f2 47%,#fff7ea 100%);background-size:200% 200%;animation:courier-gradient 22s ease-in-out infinite}
    .parcel-section:before{position:absolute;z-index:0;inset:0;background:radial-gradient(ellipse at 14% 75%,#d8eadf 0,transparent 42%),radial-gradient(ellipse at 82% 18%,#f5e6cb 0,transparent 39%);content:'';opacity:.8;animation:courier-glow 18s ease-in-out infinite alternate}
    .parcel-section:after{position:absolute;z-index:0;left:0;right:0;bottom:46px;border-top:2px dashed #c9d6cf;content:''}
    .parcel-section>.home-wrap{position:relative;z-index:1}
    .parcel-layout{display:grid;grid-template-columns:1.08fr .92fr;align-items:center;gap:clamp(38px,7vw,92px)}
    .parcel-gallery{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:210px 210px;gap:14px}
    .parcel-photo-1{grid-column:span 2}
    .parcel-copy .eyebrow{color:#a2501f}.parcel-copy .eyebrow:before{background:#a2501f}
    .check-list{display:grid;gap:13px;margin:24px 0;padding:0;list-style:none}
    .check-list li{position:relative;padding-left:32px;color:#43546a;font-size:13px;line-height:1.6}
    .check-list li:before{position:absolute;top:0;left:0;display:grid;width:22px;height:22px;place-items:center;border-radius:50%;background:var(--ink);color:var(--gold2);content:'✓';font-size:11px;font-weight:800}
    .service-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}

    .food-section{background:radial-gradient(circle at 8% 10%,#f0d6bd 0,transparent 32%),#fbf3ea}
    .food-heading .eyebrow{color:#a05630}.food-heading .eyebrow:before{background:#a05630}
    .food-heading>div:last-child{display:grid;justify-items:start;gap:14px}
    .button-food{background:#a94324;color:#fff;box-shadow:0 10px 24px #a9432433}.button-food:hover{background:#862f16}
    .food-gallery{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
    .food-photo-card{position:relative;height:320px;overflow:hidden;border-radius:16px;background:#eaded3;box-shadow:0 16px 34px #4a281220}
    .food-photo-card:after{position:absolute;inset:35% 0 0;background:linear-gradient(transparent,#1a120edf);content:''}
    .food-photo-card img{position:absolute;inset:0}
    .food-photo-card>div{position:absolute;z-index:1;inset:auto 18px 18px;color:#fff}
    .food-photo-card span{color:var(--gold2);font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase}
    .food-photo-card h3{margin:6px 0 0;font:700 19px var(--serif,Georgia,serif)}
    .food-categories{display:flex;flex-wrap:wrap;align-items:center;gap:9px;margin-top:22px}
    .food-categories>span{margin-right:8px;color:#6c4d39;font-size:12px;font-weight:700}
    .food-categories b{border:1px solid #e6d4c2;border-radius:24px;background:#fff;padding:9px 14px;color:#5c4331;font-size:11px}

    /* Recommendations */
    .experiences-section{padding:96px 0;background:#fff}
    .experiences-heading>p{max-width:360px;margin-bottom:3px}
    .preference-row{display:flex;flex-wrap:wrap;align-items:center;gap:9px;margin:0 0 24px;border:1px solid var(--line);border-radius:12px;background:var(--paper);padding:14px 16px}
    .preference-row>span{margin-right:6px;color:#44556a;font-size:12px;font-weight:700}
    .preference-row button{min-height:36px;border:1px solid #d6dde7;border-radius:20px;background:#fff;padding:0 15px;color:#44556a;font:700 11px var(--sans,Arial,sans-serif);cursor:pointer;transition:background .2s,border-color .2s,color .2s,transform .2s}
    .preference-row button:hover{border-color:var(--gold);transform:translateY(-1px)}
    .preference-row button.selected{border-color:var(--ink);background:var(--ink);color:#fff}
    .recommendation-feedback{margin:-8px 0 16px;color:#276247;font-size:12px}
    .experience-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
    .experience-card{display:flex;min-width:0;flex-direction:column;overflow:hidden;border:1px solid var(--line);border-radius:14px;background:#fff;color:inherit;text-decoration:none;box-shadow:0 10px 30px #0c1d3810;transition:transform .3s,box-shadow .3s}
    .experience-card:hover{transform:translateY(-6px);box-shadow:0 22px 44px #0c1d3822}
    .experience-card>img{height:230px}
    .experience-copy{display:flex;flex:1;flex-direction:column;align-items:flex-start;padding:22px}
    .experience-copy>span{color:#8d6d1c;font-size:10px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
    .experience-copy h3{margin:9px 0;color:var(--ink);font:700 20px var(--serif,Georgia,serif)}
    .experience-copy p{margin:0;color:var(--muted);font-size:13px;line-height:1.7}
    .experience-copy b{margin-top:auto;padding-top:18px;color:#8d6d1c;font-size:12px}.experience-copy b span{margin-left:5px;display:inline-block;transition:transform .25s}.experience-card:hover b span{transform:translateX(5px)}
    .center-action{display:flex;justify-content:center;margin-top:36px}

    /* Why / How */
    .why-section{padding:96px 0;background:linear-gradient(150deg,#0c1d38,#16325c);color:#fff}
    .center-heading{text-align:center}.center-heading .eyebrow{justify-content:center;color:var(--gold2)}.center-heading .eyebrow:before{background:var(--gold2)}
    .center-heading h2{margin-bottom:0;color:#fff}.center-heading h2 em{color:var(--gold2)}
    .benefit-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;margin-top:40px}
    .benefit-card{min-height:190px;border:1px solid #ffffff24;border-top:3px solid var(--gold);border-radius:12px;background:#ffffff0d;padding:26px 22px;backdrop-filter:blur(4px);transition:transform .3s,background .3s}
    .benefit-card:hover{transform:translateY(-5px);background:#ffffff18}
    .benefit-card h3{margin:0 0 10px;color:#fff;font:700 17px var(--serif,Georgia,serif)}
    .benefit-card p{margin:0;color:#c9d6e6;font-size:13px;line-height:1.75}
    .how-section{padding:96px 0;background:var(--paper)}
    .how-heading>p{max-width:340px;margin-bottom:4px}
    .how-grid{position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;margin:0;padding:0;list-style:none;counter-reset:steps}
    .how-grid li{position:relative;min-height:190px;counter-increment:steps;border:1px solid var(--line);border-radius:12px;background:#fff;padding:26px 22px;box-shadow:0 10px 26px #0c1d3810;transition:transform .3s}
    .how-grid li:hover{transform:translateY(-4px)}
    .how-grid li:before{display:grid;width:38px;height:38px;margin-bottom:16px;place-items:center;border-radius:50%;background:var(--ink);color:var(--gold2);content:counter(steps);font:700 15px var(--serif,Georgia,serif)}
    .how-grid li:not(:last-child):after{position:absolute;top:44px;left:calc(100% - 2px);width:22px;border-top:2px dashed var(--gold);content:''}
    .how-grid h3{margin:0 0 8px;color:var(--ink);font:700 19px var(--serif,Georgia,serif)}
    .how-grid p{margin:0;color:var(--muted);font-size:13px;line-height:1.7}

    /* Contact */
    .contact-section{padding:96px 0;scroll-margin-top:82px;background:radial-gradient(circle at 0 100%,#c8a04a1f,transparent 35%),linear-gradient(120deg,#f4f6fa,#fffaf2)}
    .contact-layout{display:grid;grid-template-columns:.8fr 1.2fr;align-items:start;gap:clamp(36px,7vw,92px)}
    .contact-copy h2{margin-bottom:16px}.contact-copy>p{max-width:430px;color:var(--muted);font-size:14px;line-height:1.8}
    .contact-email{display:inline-flex;align-items:center;gap:8px;margin-top:8px;color:#7f6213;font-size:14px;font-weight:700;text-decoration:none}
    .newsletter{margin-top:38px;border-top:1px solid #d9e0e9;padding-top:24px}
    .newsletter h3{margin:0;color:var(--ink);font:700 19px var(--serif,Georgia,serif)}.newsletter>p{margin:6px 0 14px;color:var(--muted);font-size:12px}
    .newsletter form{display:flex;max-width:430px;border:1px solid #d1dae5;border-radius:8px;background:#fff;padding:5px}
    .newsletter input{min-width:0;flex:1;border:0;background:transparent;padding:0 12px;font:inherit;font-size:13px}
    .newsletter button{min-height:42px;border:0;border-radius:6px;background:var(--ink);padding:0 16px;color:#fff;font-size:12px;font-weight:700;cursor:pointer}
    .form-feedback{color:#276247!important}
    .contact-form{border:1px solid var(--line);border-top:4px solid var(--gold);border-radius:14px;background:#fff;padding:clamp(22px,4vw,38px);box-shadow:0 24px 56px #0c1d3814}
    .contact-form h3{margin:0;color:var(--ink);font:700 25px var(--serif,Georgia,serif)}
    .form-intro{margin:8px 0 22px;color:var(--muted);font-size:12px;line-height:1.6}
    .form-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
    .form-grid label{display:grid;gap:7px;color:#33445a;font-size:12px;font-weight:700}
    .form-grid input,.form-grid select,.form-grid textarea{width:100%;min-width:0;border:1px solid #d6dde7;border-radius:7px;background:#fff;padding:12px 13px;color:var(--ink);font:400 14px var(--sans,Arial,sans-serif);transition:border-color .2s,box-shadow .2s}
    .form-grid input,.form-grid select{min-height:46px}.form-grid textarea{resize:vertical}
    .form-grid :is(input,select,textarea):focus{border-color:var(--gold);outline:0;box-shadow:0 0 0 4px #c8a04a2e}
    .form-wide{grid-column:1/-1}.contact-form>.button{margin-top:18px}
    .legal-section{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding-block:26px}
    .legal-section details{border:1px solid var(--line);border-radius:9px;background:#fff;padding:14px 16px;scroll-margin-top:95px}
    .legal-section summary{color:#33445a;font-size:12px;font-weight:700;cursor:pointer}
    .legal-section details p{margin:10px 0 2px;color:var(--muted);font-size:12px;line-height:1.7}
    .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
    :is(.homepage a,.homepage button,.homepage input,.homepage select,.homepage textarea,.homepage summary):focus-visible{outline:3px solid var(--gold);outline-offset:3px}

    /* Motion */
    @keyframes kenburns{from{transform:scale(1) translate3d(0,0,0)}to{transform:scale(1.12) translate3d(-1.5%,-1%,0)}}
    @keyframes drift{from{transform:translate3d(0,0,0)}to{transform:translate3d(-40px,30px,0)}}
    @keyframes rise{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
    @keyframes sheen{to{background-position:200% center}}
    @keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}
    @keyframes marquee{to{transform:translateX(-33.333%)}}
    @keyframes courier-gradient{0%,100%{background-position:0 50%}50%{background-position:100% 50%}}
    @keyframes courier-glow{0%{transform:translate3d(-1.5%,0,0) scale(1)}100%{transform:translate3d(1.5%,1%,0) scale(1.035)}}
    @keyframes reveal{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
    @supports (animation-timeline:view()){
      .about-layout,.adventure-layout,.parcel-layout,.contact-layout,.section-heading,.center-heading,.travel-gallery,.food-gallery,.experience-grid,.benefit-grid,.how-grid,.destination-bar,.featured-line,.preference-row{animation:reveal both linear;animation-timeline:view();animation-range:entry 0% entry 38%}
    }

    @media(max-width:1000px){.about-layout,.adventure-layout,.parcel-layout,.contact-layout{grid-template-columns:1fr 1fr;gap:36px}.adventure-layout{grid-template-columns:.85fr 1.15fr}.travel-gallery{grid-template-columns:repeat(2,minmax(0,1fr))}.travel-gallery figure{height:240px}.travel-gallery figure:nth-child(even){transform:none}.food-gallery,.experience-grid,.benefit-grid,.how-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.how-grid li:after{display:none}.shortcut{padding-inline:15px}}
    @media(max-width:760px){.home-wrap{width:min(100% - 36px,1200px)}.home-hero{min-height:640px}.hero-content{padding-block:80px 120px}.home-hero:before{background:linear-gradient(90deg,#091a33f2 0%,#0b2142d6 70%,#0b21428a 100%)}.hero-scroll{display:none}.service-shortcuts{margin-top:-44px}.shortcut-grid{grid-template-columns:1fr 1fr}.shortcut{min-height:92px;border-bottom:1px solid var(--line)}.shortcut:nth-child(2n){border-right:0}.shortcut-number{width:34px;height:34px}.ticker{margin-top:40px}.about-section,.service-section,.experiences-section,.why-section,.how-section,.contact-section{padding-block:60px}.about-layout,.adventure-layout,.parcel-layout,.contact-layout{grid-template-columns:1fr}.about-gallery{max-width:620px}.adventure-mosaic{grid-template-rows:200px 165px}.parcel-gallery{max-width:650px}.section-heading{align-items:flex-start;flex-direction:column;gap:16px}.destination-bar{align-items:flex-start;flex-direction:column}.destination-tags{flex:auto}.legal-section{grid-template-columns:1fr}}
    @media(max-width:520px){.home-wrap{width:min(100% - 30px,1200px)}.home-hero h1{font-size:clamp(40px,12vw,58px)}.hero-proof{gap:9px;margin-top:34px;font-size:10px}.shortcut{grid-template-columns:auto 1fr;gap:8px;padding:12px 10px}.shortcut-arrow{display:none}.shortcut b{font-size:13px}.shortcut small{font-size:10px}.about-gallery{gap:9px}.about-gallery figure{height:230px}.about-gallery figure+figure{height:190px;margin-top:30px}.adventure-mosaic{grid-template-rows:160px 130px;gap:9px}.featured-line{align-items:flex-start;flex-direction:column}.travel-gallery{gap:9px}.travel-gallery figure{height:170px}.parcel-gallery{grid-template-rows:155px 140px;gap:9px}.food-gallery{gap:10px}.food-photo-card{height:230px}.food-photo-card>div{inset:auto 12px 13px}.food-photo-card h3{font-size:15px}.experience-grid,.how-grid{grid-template-columns:1fr}.experience-card>img{height:220px}.benefit-grid{gap:10px}.benefit-card{min-height:0;padding:18px 15px}.benefit-card h3{font-size:14px}.form-grid{grid-template-columns:1fr}.form-wide{grid-column:auto}.newsletter form{max-width:none}.service-actions{align-items:stretch;flex-direction:column}.service-actions .button{width:100%}}
    @media(prefers-reduced-motion:reduce){.homepage *,.homepage *:before,.homepage *:after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}
  `]
})
export class HomeComponent {
  readonly platform = inject(KenkeenPlatformService);
  readonly services = [
    { number: '01', name: 'Adventure', tagline: 'Find your wild', route: '/adventure' },
    { number: '02', name: 'Tours & Travels', tagline: 'The journey, made easy', route: '/travel' },
    { number: '03', name: 'Parcel & Courier', tagline: 'There, with care', route: '/parcel' },
    { number: '04', name: 'Food Delivery', tagline: 'A little joy, delivered', route: '/food' }
  ];
  readonly aboutPhotos: HomePhoto[] = [
    { src: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=85', alt: 'Friends enjoying time together outdoors', label: 'Make room for good moments' },
    { src: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=700&q=85', alt: 'A traveler looking out across a wide landscape', label: 'Find somewhere new' }
  ];
  readonly adventurePhotos: HomePhoto[] = [
    { src: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1000&q=85', alt: 'Hikers following a trail through the mountains', label: 'Mountain trekking' },
    { src: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=900&q=85', alt: 'Tents set up at a quiet forest campsite', label: 'Forest camping' },
    { src: 'https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=900&q=85', alt: 'Wildlife in a natural grassland habitat', label: 'Wildlife safari' },
    { src: 'https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=900&q=85', alt: 'A white-water rafting trip on a fast river', label: 'River rafting' }
  ];
  readonly travelPhotos: HomePhoto[] = [
    { src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1000&q=85', alt: 'Snow-capped peaks above a mountain destination', label: 'Beautiful destinations' },
    { src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1000&q=85', alt: 'A quiet lake beneath high mountain slopes', label: 'Mountain escapes' },
    { src: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1000&q=85', alt: 'Palm-lined beach and clear coastal water', label: 'Coastal holidays' },
    { src: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1000&q=85', alt: 'A family spending time together outdoors', label: 'Family getaways' }
  ];
  readonly parcelPhotos: HomePhoto[] = [
    { src: '/assets/parcel-hero.png', alt: 'Courier handing a carefully packed parcel to a customer', label: 'Simple handover' },
    { src: 'https://images.unsplash.com/photo-1580674285054-bed31e145f59?auto=format&fit=crop&w=900&q=85', alt: 'A courier preparing a parcel for delivery', label: 'Courier pickup' },
    { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRzKd_RyikRvpb2l-RpljoNOtLZ888LUTe1KSVEsgFBMw&s=10', alt: 'A package wrapped and ready to be sent', label: 'Careful packaging' },
    { src: 'https://images.unsplash.com/photo-1566576721346-d4a3b4eaeb55?auto=format&fit=crop&w=900&q=85', alt: 'Packages organised for sorting and dispatch', label: 'Ready for dispatch' }
  ];
  readonly foodPhotos = [
    { src: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=85', alt: 'South Indian dosa served with chutney', label: 'South Indian', title: 'A crisp local classic' },
    { src: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=85', alt: 'A rich North Indian curry with fresh herbs', label: 'North Indian', title: 'Comfort in every bite' },
    { src: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85', alt: 'A freshly prepared traditional meal with vegetables', label: 'Traditional meals', title: 'Made for sharing' },
    { src: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=900&q=85', alt: 'Freshly glazed pastries and sweet treats', label: 'Snacks & desserts', title: 'A little something sweet' }
  ];
  readonly experiences: HomeExperience[] = [
    { name: 'Hampi Heritage Exploration', description: 'Ancient stonework, riverside trails and a landscape made for slow discovery.', service: 'Adventure', route: '/adventure/trips', interests: ['Heritage', 'Adventure'], keywords: ['hampi', 'heritage', 'ruins', 'temple'], src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSy8kFj7hfbho7yWN5IIKkJTHSe1nKYsDd3APx3drT6qQ&s=10', alt: 'Historic Indian architecture framed by gardens', label: 'Heritage' },
    { name: 'Kabini Wildlife Experience', description: 'A chance to explore forest country and its remarkable wildlife.', service: 'Adventure', route: '/adventure/trips', interests: ['Wildlife', 'Adventure'], keywords: ['kabini', 'wildlife', 'safari', 'forest'], src: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=900&q=85', alt: 'Wild animals gathered near a forest water source', label: 'Wildlife' },
    { name: 'Coorg Hill Station', description: 'Green hills, coffee country and refreshing Western Ghats air.', service: 'Travel', route: '/travel/places', interests: ['Mountains', 'Adventure'], keywords: ['coorg', 'coffee', 'western ghats', 'hill'], src: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=85', alt: 'Lush tea and coffee plantations on a hillside', label: 'Hill escape' },
    { name: 'Gokarna Beach Escape', description: 'Take the slower route to a quiet stretch of the Karnataka coast.', service: 'Travel', route: '/travel/places', interests: ['Coastal', 'Family'], keywords: ['gokarna', 'coast', 'beach', 'shore'], src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=85', alt: 'A peaceful beach with turquoise water', label: 'Coastal break' },
    { name: 'Mountain Trekking', description: 'Trade the everyday for fresh air, open trails and mountain views.', service: 'Adventure', route: '/adventure/trips', interests: ['Mountains', 'Adventure'], keywords: ['trek', 'mountain', 'trail', 'himalaya'], src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=85', alt: 'A dramatic mountain summit beneath a starry sky', label: 'On the trail' },
    { name: 'Weekend Family Trips', description: 'Make an easy weekend count with a little time somewhere different.', service: 'Travel', route: '/travel/places', interests: ['Family', 'Coastal'], keywords: ['family', 'weekend', 'getaway', 'holiday'], src: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=900&q=85', alt: 'A calm mountain lake surrounded by green hills', label: 'Weekend away' }
  ];
  readonly recommendationOptions = RECOMMENDATION_INTERESTS;
  readonly recommendationFeedback = signal('');
  readonly recommendedExperiences = computed(() => {
    const preferences = new Set(this.platform.recommendationPreferences());
    const travelTypes = new Set(['Travel', 'Luxury buses', 'Flights', 'Outstation cabs', 'Bus']);
    const bookings = this.platform.orders().filter((order) => order.type === 'Adventure' || travelTypes.has(order.type));
    const history = bookings.map((order) => `${order.title} ${order.detail}`.toLowerCase()).join(' ');
    const historyInterests = new Set(
      this.experiences
        .filter((experience) => experience.keywords.some((keyword) => history.includes(keyword)))
        .flatMap((experience) => experience.interests)
    );

    return this.experiences
      .map((experience, index) => {
        const preferenceMatches = experience.interests.filter((interest) => preferences.has(interest)).length;
        const historyMatches = experience.interests.filter((interest) => historyInterests.has(interest)).length;
        const keywordMatch = experience.keywords.some((keyword) => history.includes(keyword));
        const serviceMatch = bookings.some((order) =>
          experience.service === 'Adventure' ? order.type === 'Adventure' : travelTypes.has(order.type)
        );
        const alreadyBooked = history.includes(experience.name.toLowerCase());
        const score = preferenceMatches * 5 + historyMatches * 2 + (keywordMatch ? 4 : 0) + (serviceMatch ? 1 : 0) - (alreadyBooked ? 20 : 0);
        const reason = preferenceMatches ? 'Matches your interests'
          : keywordMatch || historyMatches ? 'Inspired by your booking history'
            : serviceMatch ? 'Based on your trip history' : 'A popular place to start';
        return { ...experience, reason, score, index };
      })
      .sort((left, right) => right.score - left.score || left.index - right.index)
      .slice(0, 3);
  });
  readonly benefits = [
    { number: '01', title: 'Multiple Services in One Platform', copy: 'Adventure, travel, courier and food in one easy-to-find place.' },
    { number: '02', title: 'Easy Access and Navigation', copy: 'Clear service pages help you get to the right details quickly.' },
    { number: '03', title: 'Convenient Booking and Enquiries', copy: 'Explore options and share the details that matter to your plans.' },
    { number: '04', title: 'Memorable Customer Experiences', copy: 'Thoughtful previews help you choose with greater confidence.' }
  ];
  readonly steps = [
    { number: '01', title: 'Explore', copy: 'Discover the service that fits your next idea.' },
    { number: '02', title: 'Choose', copy: 'Select an experience, destination or delivery option.' },
    { number: '03', title: 'Book or Enquire', copy: 'Share your requirements and preferred details.' },
    { number: '04', title: 'Enjoy', copy: 'Look forward to the journey, delivery or meal ahead.' }
  ];
  readonly testimonials = [
    { quote: 'It was easy to find an experience that felt right for our weekend.', name: 'Demo customer 1', service: 'Adventure preview' },
    { quote: 'Having the travel details together made planning feel simpler.', name: 'Demo customer 2', service: 'Travel preview' },
    { quote: 'The service information made it clear what to do next.', name: 'Demo customer 3', service: 'Courier preview' }
  ];
  readonly newsletterFeedback = signal('');
  newsletterEmail = '';
  contact = { name: '', email: '', phone: '', service: '', message: '' };

  toggleRecommendationPreference(interest: RecommendationInterest): void {
    const preferences = new Set(this.platform.recommendationPreferences());
    if (preferences.has(interest)) preferences.delete(interest);
    else preferences.add(interest);
    const saved = this.platform.setRecommendationPreferences([...preferences]);
    this.recommendationFeedback.set(saved
      ? 'Your interests are saved on this device.'
      : 'Your interests could not be saved in this browser.');
  }

  subscribe(): void {
    const saved = this.platform.addLead(this.newsletterEmail);
    this.newsletterFeedback.set(saved
      ? 'Thanks — your email has been saved on this device for launch updates.'
      : 'Please enter a valid email address.');
  }

  sendEnquiry(): void {
    const subject = encodeURIComponent(`${this.contact.service} enquiry from ${this.contact.name.trim()}`);
    const body = encodeURIComponent([
      `Name: ${this.contact.name.trim()}`,
      `Email: ${this.contact.email.trim()}`,
      `Phone: ${this.contact.phone.trim()}`,
      `Service: ${this.contact.service}`,
      '',
      this.contact.message.trim()
    ].join('\n'));
    window.location.href = `mailto:kenchan@kgfipl.com?subject=${subject}&body=${body}`;
  }
}