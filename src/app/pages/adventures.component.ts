import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

interface AdventurePlace {
  name: string;
  region: string;
  country?: string;
  category: string;
  difficulty: string;
  fitness?: 'Low' | 'Moderate' | 'High';
  guide?: string;
  meals?: string;
  emergencyContact?: string;
  altitude: string;
  duration: string;
  bestSeason: string;
  price: number;
  brief: string;
  history: string;
  travelPlanning: {
    baseCamp: string;
    howToReach: {
      airport: string;
      railwayStation: string;
      roadRoute: string;
    };
    permitsAndFitness: string;
    packingEssentials: string[];
  };
  gallery: { src: string; alt: string }[];
}

interface AdventureBooking {
  id: string;
  place: string;
  date: string;
  travelers: number;
  name: string;
  phone: string;
  pickupCity: string;
  total: number;
}

interface AdventureReview {
  adventure: string;
  rating: number;
  name: string;
  comment: string;
  photo?: string;
  createdAt: string;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="adventure-page">
    <section class="service-hero adventure-hero">
      <div class="container">
        <span class="eyebrow">GO BEYOND THE EVERYDAY</span>
        <h1>Explore the <span class="gold-text">Extraordinary.</span></h1>
        <p>Browse guided treks, water activities, wildlife walks and curated destinations. Review difficulty, season, planning notes and sample prices before sending a trip request to demo checkout.</p>
      </div>
    </section>

    <section class="division-overview">
      <div class="container">
        <article class="definition-card card">
          <span class="eyebrow">WHAT IS AN ADVENTURE TOUR?</span>
          <h2>Go further, with a plan.</h2>
          <p>An adventure tour pairs active exploration with local knowledge and thoughtful safety planning, so you can focus on the landscapes, people and stories along the way.</p>
        </article>
        <div class="division-gallery" aria-label="Adventure inspiration gallery">
          <figure *ngFor="let photo of inspirationGallery">
            <img [src]="photo.src" [alt]="photo.alt" loading="lazy">
            <figcaption>{{ photo.caption }}</figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="category-section">
      <div class="container">
        <div class="section-heading">
          <div><span class="eyebrow">CHOOSE YOUR KIND OF THRILL</span><h2 class="section-title">Seven ways to seek adventure</h2></div>
          <p>From mountain trails to river rapids, find an experience that matches your curiosity and comfort level.</p>
        </div>
        <div class="category-grid">
          <article class="category-card" *ngFor="let way of adventureWays">
            <span class="category-icon">{{ way.icon }}</span>
            <h3>{{ way.name }}</h3>
            <p>{{ way.activities }}</p>
          </article>
        </div>
        <nav class="division-paths" aria-label="Adventure guides">
          <a routerLink="/adventure/treks"><span>GUIDED TREKS</span><strong>Choose a trail and plan a guided hike.</strong><b aria-hidden="true">→</b></a>
          <a routerLink="/adventure/water-wildlife"><span>WATER &amp; WILDLIFE</span><strong>Explore responsible outdoor experiences.</strong><b aria-hidden="true">→</b></a>
        </nav>
      </div>
    </section>

    <section class="page-section destinations">
      <div class="container">
        <div class="section-heading">
          <div><span class="eyebrow">CURATED FOR YOU</span><h2 class="section-title">Find your next story</h2></div>
          <p>Every destination includes the details you need to plan with confidence, from local context to what to pack.</p>
        </div>
        <div class="destination-scope" role="group" aria-label="Choose destination scope">
          <button *ngFor="let scope of destinationScopes" type="button" [class.active]="destinationScope === scope.value" [attr.aria-pressed]="destinationScope === scope.value" (click)="setDestinationScope(scope.value)">{{ scope.label }}</button>
        </div>
        <p class="catalog-note">State filters explore destinations across India; international guides feature Nepal, Bhutan and Sri Lanka. Trip prices and entry rules are previews—confirm current details with official sources before travel.</p>
        <div class="filters">
          <select class="control" aria-label="Filter by region" [(ngModel)]="location">
            <option value="All">All states / destinations</option>
            <option *ngFor="let region of regions" [value]="region">{{ region }}</option>
          </select>
          <select class="control" aria-label="Filter by adventure category" [(ngModel)]="category">
            <option value="All">All adventures</option>
            <option *ngFor="let item of categories" [value]="item">{{ item }}</option>
          </select>
          <select class="control" aria-label="Filter by difficulty" [(ngModel)]="difficulty">
            <option value="All">All levels</option><option>Easy</option><option>Moderate</option><option>Challenging</option>
          </select>
          <select class="control" aria-label="Filter by duration" [(ngModel)]="duration">
            <option value="Any">Any duration</option><option value="short">1–2 days</option><option value="long">3+ days</option>
          </select>
          <select class="control" aria-label="Filter by budget" [(ngModel)]="budget">
            <option value="Any">Any budget</option><option value="under">Under ₹5,000</option><option value="over">₹5,000+</option>
          </select>
          <select class="control" aria-label="Filter by fitness level" [(ngModel)]="fitness">
            <option value="Any">Any fitness level</option><option>Low</option><option>Moderate</option><option>High</option>
          </select>
        </div>

        <div class="tour-grid">
          <article class="tour card" *ngFor="let place of filteredPlaces()">
            <div class="tour-image-wrap">
              <img class="tour-image" [src]="place.gallery[0].src" [alt]="place.gallery[0].alt" loading="lazy">
              <button class="wishlist-button" type="button" [class.saved]="isWishlisted(place)" (click)="toggleWishlist(place)" [attr.aria-label]="(isWishlisted(place) ? 'Remove ' : 'Save ') + place.name">
                {{ isWishlisted(place) ? '♥' : '♡' }}
              </button>
              <button class="share-button" type="button" (click)="shareAdventure(place)" [attr.aria-label]="'Share ' + place.name">↗</button>
            </div>
            <div class="tour-body">
              <div class="tour-meta"><span class="destination-country">{{ place.country || 'India' }}</span><span>{{ place.region }}</span><span>·</span>{{ place.duration }}<span>·</span>{{ place.difficulty }}</div>
              <h3>{{ place.name }}</h3>
              <p>{{ place.brief.split('\\n\\n')[0] }}</p>
              <div class="tour-tags"><span>{{ place.category }}</span><span>{{ place.bestSeason }}</span></div>
              <div class="tour-facts"><span><b>Fitness</b> {{ fitnessLevel(place) }}</span><span><b>Guide</b> {{ guideInfo(place) }}</span></div>
              <div class="tour-bottom">
                <strong>₹{{ place.price | number }} <small>/ person</small></strong>
                <button class="btn btn-gold explore-btn" type="button" (click)="openPlace(place)">Explore Details &amp; Book</button>
              </div>
            </div>
          </article>
          <p class="empty card" *ngIf="filteredPlaces().length === 0">No adventures match those filters. Try broadening your search.</p>
        </div>
      </div>
    </section>

    <section class="reviews-section">
      <div class="container">
        <div class="section-heading">
          <div><span class="eyebrow">A LITTLE LOVE FROM THE TRAIL</span><h2 class="section-title">Traveler reviews</h2></div>
        </div>
        <div class="review-grid">
          <article class="review-card card" *ngFor="let review of visibleReviews()">
            <div class="review-top">
              <span class="review-stars" role="img" [attr.aria-label]="review.rating + ' out of 5 stars'">{{ '★'.repeat(review.rating) }}{{ '☆'.repeat(5 - review.rating) }}</span>
              <span class="review-sample">{{ review.createdAt ? 'Guest review' : 'Sample' }}</span>
            </div>
            <blockquote>“{{ review.comment }}”</blockquote>
            <img class="review-photo" *ngIf="review.photo" [src]="review.photo" alt="Photo shared by an adventure guest">
            <div class="review-author">
              <strong>{{ review.adventure }}</strong>
              <span>{{ review.name || 'Adventure guest' }}</span>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section class="safety-section">
      <div class="container">
        <div class="section-heading">
          <div><span class="eyebrow">YOUR CONFIDENCE COMES FIRST</span><h2 class="section-title">Adventure, with safety built in</h2></div>
          <p>Good preparation helps you enjoy the experience responsibly. Follow local guidance and check current conditions before setting out.</p>
        </div>
        <div class="safety-grid">
          <article *ngFor="let point of safetyPoints">
            <span>{{ point.number }}</span><h3>{{ point.title }}</h3><p>{{ point.description }}</p>
          </article>
        </div>
        <div class="safety-note"><strong>Travel thoughtfully:</strong> Share relevant health information with your guide, use the recommended equipment and never attempt an activity beyond your ability or the conditions.</div>
      </div>
    </section>

    <div class="overlay" *ngIf="selectedPlace() as place" (click)="closePlace()">
      <section class="detail-modal card" role="dialog" aria-modal="true" [attr.aria-label]="place.name" (click)="$event.stopPropagation()">
        <button class="close" type="button" (click)="closePlace()" aria-label="Close destination details">×</button>
        <div class="detail-heading">
          <span class="eyebrow">{{ place.category }} · {{ place.region }}</span>
          <h2>{{ place.name }}</h2>
        </div>
        <div class="gallery">
          <img class="gallery-main" [src]="place.gallery[activeImage()].src" [alt]="place.gallery[activeImage()].alt">
          <div class="gallery-thumbnails" aria-label="Destination photo gallery">
            <button type="button" *ngFor="let photo of place.gallery; let i = index" [class.active]="activeImage() === i" (click)="activeImage.set(i)" [attr.aria-label]="'Show photo ' + (i + 1) + ' of ' + place.name">
              <img [src]="photo.src" [alt]="photo.alt" loading="lazy">
            </button>
          </div>
        </div>

        <div class="detail-layout">
          <div class="place-information">
            <div class="stats">
              <div><span>Altitude</span><strong>{{ place.altitude }}</strong></div>
              <div><span>Duration</span><strong>{{ place.duration }}</strong></div>
              <div><span>Difficulty</span><strong>{{ place.difficulty }}</strong></div>
              <div><span>Best season</span><strong>{{ place.bestSeason }}</strong></div>
            </div>
            <section class="info-section">
              <span class="eyebrow">THE EXPERIENCE</span><h3>What makes this place special</h3>
              <p *ngFor="let paragraph of paragraphs(place.brief)">{{ paragraph }}</p>
            </section>
            <section class="history-section">
              <span class="eyebrow">PLACE &amp; MEMORY</span><h3>History of the place</h3><p>{{ place.history }}</p>
            </section>
            <section class="planning-section">
              <span class="eyebrow">BEFORE YOU GO</span><h3>Travel planning guide</h3>
              <div class="planning-grid">
                <article class="planning-card"><h4>Base camp</h4><p>{{ place.travelPlanning.baseCamp }}</p></article>
                <article class="planning-card"><h4>Trip inclusions</h4><p><b>Guide:</b> {{ guideInfo(place) }}<br><b>Meals:</b> {{ mealInfo(place) }}</p></article>
                <article class="planning-card"><h4>How to reach</h4>
                  <ul><li><b>Nearest airport</b> {{ place.travelPlanning.howToReach.airport }}</li><li><b>Railway station</b> {{ place.travelPlanning.howToReach.railwayStation }}</li><li><b>By road</b> {{ place.travelPlanning.howToReach.roadRoute }}</li></ul>
                </article>
                <article class="planning-card"><h4>Permits &amp; fitness</h4><p>{{ place.travelPlanning.permitsAndFitness }}</p></article>
                <article class="planning-card"><h4>Packing essentials</h4><ul><li *ngFor="let item of place.travelPlanning.packingEssentials">{{ item }}</li></ul></article>
                <article class="planning-card safety-card"><h4>Safety & emergency</h4><p>Follow the guide’s briefing, activity rules and weather instructions. Emergency contact: <b>{{ place.emergencyContact || '112' }}</b></p></article>
              </div>
            </section>
            <section class="review-entry">
              <span class="eyebrow">SHARE YOUR EXPERIENCE</span>
              <h3>Leave a guest review</h3>
              <div class="rating-picker" role="group" aria-label="Choose review rating">
                <button type="button" *ngFor="let rating of [1,2,3,4,5]" [class.active]="reviewRating >= rating" (click)="reviewRating = rating" [attr.aria-label]="rating + ' stars'">★</button>
              </div>
              <div class="review-form-grid">
                <label class="field">Your name<input type="text" [(ngModel)]="reviewName" name="reviewName" maxlength="60" placeholder="Guest name"></label>
                <div class="field"><span>Photo</span><label class="photo-upload"><input type="file" accept="image/*" (change)="onReviewPhotoSelected($event)" aria-label="Upload review photo"><span>{{ reviewPhoto() ? 'Photo selected' : 'Choose a photo' }}</span></label></div>
              </div>
              <label class="field">Review<textarea [(ngModel)]="reviewComment" name="reviewComment" rows="3" maxlength="500" placeholder="How was the adventure?"></textarea></label>
              <button class="btn btn-outline" type="button" (click)="submitReview(place)">Post guest review</button>
              <p class="review-notice" *ngIf="reviewNotice()">{{ reviewNotice() }}</p>
            </section>
          </div>

          <aside class="booking-panel">
            <ng-container *ngIf="confirmation() as booking; else bookingForm">
              <span class="eyebrow">YOU’RE GOING PLACES</span><h3>Booking confirmed</h3>
              <p class="receipt-id">Booking ID <strong>{{ booking.id }}</strong></p>
              <dl class="receipt">
                <div><dt>Adventure</dt><dd>{{ booking.place }}</dd></div>
                <div><dt>Travel date</dt><dd>{{ booking.date | date:'mediumDate' }}</dd></div>
                <div><dt>Travelers</dt><dd>{{ booking.travelers }}</dd></div>
                <div><dt>Lead traveler</dt><dd>{{ booking.name }}</dd></div>
                <div><dt>Pickup city</dt><dd>{{ booking.pickupCity }}</dd></div>
                <div class="receipt-total"><dt>Total price</dt><dd>₹{{ booking.total | number }}</dd></div>
              </dl>
              <p class="confirmation-note" role="status">Your booking is saved in My Bookings.</p>
              <button class="btn btn-gold full-button" type="button" (click)="closePlace()">Done</button>
            </ng-container>
            <ng-template #bookingForm>
              <span class="eyebrow">YOUR ADVENTURE STARTS HERE</span><h3>Book this adventure</h3>
              <p class="price-line"><strong>₹{{ place.price | number }}</strong> per person</p>
              <div class="available-dates" aria-label="Suggested available dates">
                <span>Suggested dates</span>
                <button type="button" *ngFor="let date of suggestedDates()" [class.active]="travelDate === date.value" (click)="travelDate = date.value">{{ date.label }}</button>
              </div>
              <p class="group-discount" *ngIf="travelers >= 5">{{ groupDiscountPercent() }}% group discount applied</p>
              <form #form="ngForm" (ngSubmit)="book(place, form)">
                <label class="field">Travel date
                  <input type="date" name="travelDate" [(ngModel)]="travelDate" [min]="minDate" required>
                </label>
                <label class="field">Number of travelers
                  <input type="number" name="travelers" [(ngModel)]="travelers" min="1" max="12" step="1" required>
                </label>
                <label class="field">Full name
                  <input type="text" name="fullName" [(ngModel)]="fullName" autocomplete="name" maxlength="100" required>
                </label>
                <label class="field">Phone number
                  <input type="tel" name="phone" [(ngModel)]="phone" autocomplete="tel" inputmode="numeric" pattern="[0-9]{10}" maxlength="10" placeholder="10-digit mobile number" required>
                </label>
                <label class="field">Pickup city
                  <input type="text" name="pickupCity" [(ngModel)]="pickupCity" autocomplete="address-level2" maxlength="80" required>
                </label>
                <div class="total-line"><span>Total for {{ travelers }} traveler{{ travelers === 1 ? '' : 's' }}</span><strong><small *ngIf="travelers >= 5">₹{{ place.price * travelers | number }}</small> ₹{{ bookingTotal(place) | number }}</strong></div>
                <button class="btn btn-gold full-button" type="submit" [disabled]="!form.valid">Confirm booking</button>
              </form>
            </ng-template>
          </aside>
        </div>
        
      </section>
      
    </div>
    
    </div>
    <div class="share-toast" *ngIf="shareFeedback()" role="status" aria-live="polite">{{ shareFeedback() }}</div>
  `,
  styles: [`
    .adventure-hero{background:linear-gradient(90deg,#0b1d36ed 0%,#0b1d36b8 58%,#0b1d3620 100%),url('/assets/adventure-hero.png') center/cover no-repeat}
    .adventure-hero p{max-width:720px}
    .division-overview{padding:36px 0 0;background:#fcf9f4}
    .definition-card{border-left:4px solid var(--gold);padding:20px 24px}
    .definition-card h2{margin:6px 0;color:var(--navy);font:600 24px/1.35 var(--serif)}
    .definition-card p{max-width:800px;margin:0;color:var(--muted)}
    .division-gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px;margin:20px 0 38px}
    .division-gallery figure{position:relative;height:190px;overflow:hidden;margin:0;border-radius:8px;background:#e8edf0}
    .division-gallery img{width:100%;height:100%;object-fit:cover}
    .division-gallery figcaption{position:absolute;right:0;bottom:0;left:0;background:linear-gradient(transparent,#071323c9);padding:28px 14px 11px;color:#fff;font-size:14px;font-weight:700}
    .category-section{background:radial-gradient(ellipse at top right,#f3ead4 0%,#f7f8fa 46%);padding:48px 0}
    .category-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px}
    .category-card{min-height:160px;border:1px solid var(--line);border-radius:8px;background:#ffffffd9;padding:14px 11px;text-align:center}
    .category-icon{display:grid;width:42px;height:42px;place-items:center;border-radius:50%;background:#faf5df;margin:0 auto 10px;font-size:21px}
    .category-card h3{min-height:42px;margin:0 0 7px;color:var(--navy);font:600 14px/1.35 var(--serif)}
    .category-card p{margin:0;color:var(--muted);font-size:13px;line-height:1.5}
    .destinations{background:#fcf9f4}
    .section-heading{display:flex;align-items:end;justify-content:space-between;gap:24px;margin-bottom:22px}
    .section-heading p{max-width:440px;margin:0;color:var(--muted)}
    .destination-scope{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
    .destination-scope button{min-height:38px;border:1px solid #dfe5dc;border-radius:22px;background:#fff;padding:0 15px;color:#526174;font-size:12px;font-weight:700;transition:background .2s,border-color .2s,color .2s}
    .destination-scope button:hover{border-color:#6f9b68;color:#2e6f3a}
    .destination-scope button.active{border-color:#2e6f3a;background:#2e6f3a;color:#fff}
    .destination-scope button:focus-visible{outline:3px solid #78a76c70;outline-offset:2px}
    .catalog-note{margin:0 0 16px;color:#687466;font-size:12px;line-height:1.6}
    .filters{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;margin-bottom:22px}
    .filters select{min-width:0}
    .filters select:focus-visible,.explore-btn:focus-visible,.close:focus-visible{outline:3px solid #c6972770;outline-offset:3px}
    .tour-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
    .tour{overflow:hidden}
    .tour-image-wrap{position:relative}
    .tour-image{display:block;width:100%;height:205px;object-fit:cover}
    .wishlist-button,.share-button{position:absolute;top:10px;display:grid;width:38px;height:38px;place-items:center;border:1px solid #ffffffb8;border-radius:50%;background:#ffffffed;color:var(--navy);box-shadow:0 5px 16px #0a192f20;font-size:19px;cursor:pointer}
    .wishlist-button{right:54px}.wishlist-button.saved{color:#a54835}.share-button{right:10px}
    .tour-body{padding:18px}
    .tour-meta{display:flex;align-items:center;flex-wrap:wrap;gap:4px;color:#697586;font-size:13px}
    .tour-meta span{color:var(--gold)}
    .tour-meta .destination-country{margin-right:3px;border-radius:14px;background:#edf4e9;padding:3px 8px;color:#356b3b;font-size:10px;font-weight:700}
    .tour h3{margin:9px 0;color:var(--navy);font:600 19px/1.35 var(--serif)}
    .tour-body>p{min-height:78px;margin:0;color:var(--muted);font-size:14px;line-height:1.65}
    .tour-tags{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0}
    .tour-tags span{border-radius:20px;background:#f3efe4;padding:5px 9px;color:#705b24;font-size:12px}
    .tour-facts{display:flex;gap:12px;margin:-2px 0 12px;color:var(--muted);font-size:12px}.tour-facts span{display:grid}.tour-facts b{color:var(--navy)}
    .tour-bottom{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid var(--line);padding-top:13px}
    .tour-bottom strong{flex:none;color:var(--navy);font-size:17px}
    .tour-bottom small{color:var(--muted);font-size:12px;font-weight:400}
    .explore-btn{min-height:42px;padding:0 12px;font-size:12px}
    .empty{grid-column:1/-1;padding:30px;text-align:center;color:var(--muted)}
    .reviews-section{background:#fff;padding:54px 0}
    .review-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
    .review-card{padding:20px}
    .review-top{display:flex;align-items:center;justify-content:space-between}
    .review-stars{color:var(--gold);font-size:20px;letter-spacing:2px}
    .review-sample{border-radius:20px;background:#f5f0e2;padding:4px 9px;color:#705b24;font-size:11px;font-weight:700}
    .review-card blockquote{min-height:82px;margin:17px 0;color:var(--navy);font:500 17px/1.6 var(--serif)}
    .review-author{display:grid;gap:3px;border-top:1px solid var(--line);padding-top:12px}
    .review-author strong{color:var(--navy);font-size:13px}
    .review-author span{color:var(--muted);font-size:12px}
    .safety-section{background:var(--navy);padding:52px 0;color:#fff}
    .safety-section .section-title{color:#fff}
    .safety-section .section-heading p{color:#d5dde7}
    .safety-section .eyebrow{color:var(--gold-light)}
    .safety-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px}
    .safety-grid article{border:1px solid #ffffff24;border-radius:8px;background:#ffffff08;padding:18px}
    .safety-grid article>span{color:var(--gold-light);font-size:13px;font-weight:700}
    .safety-grid h3{margin:10px 0 7px;font:600 17px/1.35 var(--serif)}
    .safety-grid p{margin:0;color:#d5dde7;font-size:14px;line-height:1.65}
    .safety-note{border-left:3px solid var(--gold);margin-top:16px;background:#ffffff0b;padding:13px 15px;color:#e3e8ef;font-size:14px}
    .safety-note strong{color:#fff}
    .overlay{position:fixed;z-index:30;inset:0;display:grid;place-items:center;background:#071323b8;padding:18px}
    .detail-modal{position:relative;width:min(1100px,100%);max-height:94vh;overflow:auto;background:#fcf9f4}
    .detail-heading{padding:24px 30px 12px}
    .detail-heading h2{margin:5px 44px 0 0;color:var(--navy);font:600 clamp(24px,3vw,34px)/1.2 var(--serif)}
    .close{position:absolute;z-index:3;top:17px;right:17px;width:40px;height:40px;border:1px solid var(--line);border-radius:50%;background:#fff;color:var(--navy);font-size:25px}
    .gallery{padding:0 30px}
    .gallery-main{display:block;width:100%;height:clamp(210px,32vw,360px);border-radius:9px;object-fit:cover}
    .gallery-thumbnails{display:flex;gap:9px;margin-top:9px}
    .gallery-thumbnails button{width:90px;height:62px;overflow:hidden;border:2px solid transparent;border-radius:6px;padding:0;background:#fff;cursor:pointer}
    .gallery-thumbnails button.active{border-color:var(--gold)}
    .gallery-thumbnails img{width:100%;height:100%;object-fit:cover}
    .detail-layout{display:grid;grid-template-columns:minmax(0,1fr) 320px;align-items:start;gap:24px;padding:22px 30px 30px}
    .stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
    .stats div{display:grid;gap:5px;border:1px solid #e8e1d3;border-radius:7px;background:#fff;padding:11px}
    .stats span{color:var(--muted);font-size:12px}
    .stats strong{color:var(--navy);font-size:14px}
    .info-section,.planning-section{padding:21px 0}
    .info-section h3,.history-section h3,.planning-section h3{margin:5px 0 10px;color:var(--navy);font:600 21px/1.35 var(--serif)}
    .info-section p,.history-section p,.planning-card p{margin:0 0 10px;color:#455365;line-height:1.65}
    .history-section{border-radius:9px;background:var(--navy);padding:21px;color:#fff}
    .history-section .eyebrow{color:var(--gold-light)}
    .history-section h3{color:#fff}
    .history-section p{margin:0;color:#e3e8ef}
    .planning-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
    .planning-card{border:1px solid #e8e1d3;border-radius:8px;background:#fff;padding:14px}
    .planning-card h4{margin:0 0 8px;color:var(--navy);font-size:15px}
    .planning-card p,.planning-card li{font-size:14px;line-height:1.6}
    .planning-card ul{margin:0;padding-left:18px;color:#455365}
    .planning-card li+li{margin-top:5px}
    .planning-card b{color:var(--navy)}
    .safety-card{border-color:#d9c98f;background:#fffaf0}
    .review-entry{margin-top:4px;border-top:1px solid var(--line);padding-top:20px}
    .review-entry h3{margin:5px 0 10px;color:var(--navy);font:600 20px var(--serif)}
    .rating-picker{display:flex;gap:4px;margin-bottom:10px}
    .rating-picker button{border:0;background:transparent;color:#d1d5db;font-size:24px;padding:0 2px}
    .rating-picker button.active{color:var(--gold)}
    .review-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .photo-upload{display:block!important;min-height:44px;border:1px solid #dfe3e9;border-radius:5px;background:#fff;color:#697586!important;text-align:center;padding:12px 8px;cursor:pointer}
    .photo-upload input{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
    .review-entry textarea{resize:vertical}
    .review-entry .btn{margin-top:10px}
    .review-notice{margin:8px 0 0;color:#426c49;font-size:12px}
    .review-photo{width:100%;max-height:180px;margin:10px 0;object-fit:cover;border-radius:7px}
    .share-toast{position:fixed;z-index:40;right:24px;bottom:24px;max-width:min(440px,calc(100vw - 32px));border-radius:8px;background:var(--navy);padding:13px 17px;color:#fff;box-shadow:0 12px 32px #0a192f33;font-size:12px;line-height:1.5;overflow-wrap:anywhere;user-select:text}
    .booking-panel{position:sticky;top:0;border:1px solid #e5dcc8;border-radius:10px;background:#fff;padding:20px;box-shadow:0 12px 34px #0b1d3610}
    .booking-panel h3{margin:5px 0;color:var(--navy);font:600 21px/1.35 var(--serif)}
    .price-line{margin:0 0 15px;color:var(--muted)}
    .price-line strong{color:var(--navy);font-size:23px}
    .available-dates{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
    .available-dates>span{flex:1 0 100%;color:var(--muted);font-size:12px}
    .available-dates button{border:1px solid var(--line);border-radius:20px;background:#fff;padding:7px 9px;color:var(--navy);font-size:11px}
    .available-dates button.active{border-color:var(--gold);background:#faf2d7}
    .group-discount{border-radius:6px;background:#edf6ef;padding:8px;color:#426c49;font-size:12px;font-weight:700}
    .booking-panel form{display:grid;gap:12px}
    .booking-panel .field{font-size:14px}
    .booking-panel .field input{min-height:44px}
    .total-line{display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--line);padding-top:13px;color:var(--slate)}
    .total-line strong{color:var(--navy);font-size:20px}
    .total-line strong small{margin-right:5px;color:var(--muted);font-size:12px;text-decoration:line-through}
    .full-button{width:100%;min-height:47px}
    .full-button:disabled{cursor:not-allowed;opacity:.55}
    .receipt-id{margin:12px 0;border-radius:6px;background:#f5f0e2;padding:10px;color:#67551e;font-size:13px}
    .receipt-id strong{display:block;margin-top:4px;color:var(--navy);font-size:16px;letter-spacing:.04em}
    .receipt{margin:0}
    .receipt div{display:flex;justify-content:space-between;gap:10px;border-bottom:1px solid var(--line);padding:9px 0}
    .receipt dt{color:var(--muted);font-size:13px}
    .receipt dd{margin:0;color:var(--navy);font-size:13px;font-weight:600;text-align:right}
    .receipt .receipt-total dd{font-size:17px}
    .confirmation-note{color:#426c49;font-size:14px}
    @media(max-width:1000px){.category-grid{grid-template-columns:repeat(4,minmax(0,1fr))}.safety-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.filters{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(max-width:900px){.tour-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.detail-layout{grid-template-columns:1fr}.booking-panel{position:static}.review-grid{grid-template-columns:1fr 1fr}}
    @media(max-width:650px){.section-heading{align-items:start;flex-direction:column}.filters{grid-template-columns:repeat(2,minmax(0,1fr))}.tour-grid{grid-template-columns:1fr}.tour-image{height:220px}.tour-body>p{min-height:0}.tour-facts{flex-direction:column}.overlay{padding:8px}.detail-modal{max-height:96vh}.detail-heading{padding:20px 18px 10px}.gallery{padding:0 18px}.gallery-main{height:230px}.detail-layout{padding:18px;gap:16px}.stats{grid-template-columns:repeat(2,minmax(0,1fr))}.planning-grid,.review-form-grid{grid-template-columns:1fr}.close{top:12px;right:12px}.tour-bottom{align-items:flex-start;flex-direction:column}.explore-btn{width:100%}.division-gallery{grid-template-columns:1fr 1fr}.division-gallery figure{height:145px}.division-gallery figure:first-child{grid-column:1/-1;height:190px}.category-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.safety-grid,.review-grid{grid-template-columns:1fr}.review-card blockquote{min-height:0}}
  `]
})
export class AdventuresComponent {
  private readonly platform = inject(KenkeenPlatformService);
  readonly selectedPlace = signal<AdventurePlace | null>(null);
  readonly activeImage = signal(0);
  readonly confirmation = signal<AdventureBooking | null>(null);
  readonly minDate = this.today();
  readonly wishlistedPlaces = signal<string[]>(this.readStringArray('kenkeen_adventure_wishlist'));
  readonly guestReviews = signal<AdventureReview[]>(this.readReviews());
  readonly reviewPhoto = signal('');
  readonly reviewNotice = signal('');
  readonly shareFeedback = signal('');

  location = 'All';
  category = 'All';
  destinationScope: 'All' | 'India' | 'International' = 'All';
  difficulty = 'All';
  duration = 'Any';
  budget = 'Any';
  fitness = 'Any';
  travelDate = '';
  travelers = 1;
  fullName = '';
  phone = '';
  pickupCity = '';
  reviewRating = 5;
  reviewName = '';
  reviewComment = '';

  readonly inspirationGallery = [
    { src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1100&q=85', alt: 'Mountain peak under a starry night sky', caption: 'Find your trail' },
    { src: 'https://images.unsplash.com/photo-1523712999610-f77fbcfc3843?auto=format&fit=crop&w=1100&q=85', alt: 'Sunlight filtering through a green forest', caption: 'Explore the wild' },
    { src: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1100&q=85', alt: 'Wildlife in a forest clearing', caption: 'Meet the outdoors' }
  ];
  readonly sampleReviews = [
    { adventure: 'Jaipur Sunrise Hot Air Balloon Safari', rating: 5, name: 'Adventure guest', comment: 'A beautiful sunrise and a wonderfully memorable morning.', createdAt: '', photo: undefined },
    { adventure: 'Havelock Reef Scuba & Sea Walk', rating: 5, name: 'Adventure guest', comment: 'Clear water, colorful reefs and a lovely first dive.', createdAt: '', photo: undefined },
    { adventure: 'Hampta Pass Trek', rating: 5, name: 'Adventure guest', comment: 'Incredible mountain views and a trail worth every step.', createdAt: '', photo: undefined }
  ];
  readonly adventureWays = [
    { name: 'Mountain Adventures', icon: '⛰', activities: 'Trekking, hiking, climbing and camping' },
    { name: 'Air Adventures', icon: '◉', activities: 'Paragliding and other guided air activities' },
    { name: 'Water Adventures', icon: '≈', activities: 'Rafting, diving, kayaking and surfing' },
    { name: 'Road Adventures', icon: '↗', activities: 'Scenic drives, cycling and off-road routes' },
    { name: 'Wildlife Adventures', icon: '♧', activities: 'Safaris, birdwatching and nature walks' },
    { name: 'Exploration Adventures', icon: '⌖', activities: 'Caves, forests, waterfalls and deserts' },
    { name: 'Extreme Adventures', icon: '↯', activities: 'Supervised jumps, rappelling and challenges' }
  ];
  readonly destinationScopes: { value: 'All' | 'India' | 'International'; label: string }[] = [
    { value: 'All', label: 'All destinations' },
    { value: 'India', label: 'India · National' },
    { value: 'International', label: 'International' }
  ];
  readonly safetyPoints = [
    { number: '01', title: 'Qualified leaders', description: 'Choose experienced local guides with appropriate training for the activity and route.' },
    { number: '02', title: 'Checked equipment', description: 'Use correctly fitted, activity-specific gear and ask your guide about safety checks.' },
    { number: '03', title: 'Clear readiness checks', description: 'Review fitness, health, skill level and weather before confirming your plans.' },
    { number: '04', title: 'Prepared for emergencies', description: 'Know the route plan, local emergency contacts and how to reach support.' }
  ];

  readonly places: AdventurePlace[] = [
     {
      name: 'Jaipur Sunrise Hot Air Balloon Safari', region: 'Rajasthan', category: 'Air Adventures', difficulty: 'Easy',
      altitude: 'Up to 1,200 m above ground', duration: '1 day', bestSeason: 'September–April', price: 11999,
      brief: 'Drift gently with the morning breeze above the Aravalli hills, hidden lakes, historic forts and royal palaces around Amber and Jaipur as the first golden rays illuminate the Pink City.\n\nEach flight lasts roughly 45 to 60 minutes under the guidance of commercially licensed balloon pilots, offering quiet 360-degree aerial views and memorable photography.',
      history: 'Founded in 1727 by Maharaja Sawai Jai Singh II, Jaipur is India’s first planned walled city, ringed by defensive hilltop bastions like Amber, Nahargarh and Jaigarh. Floating over these centuries-old ramparts reveals the strategic layout of Rajput architecture from above.',
      travelPlanning: {
        baseCamp: 'Amber Fort / Delhi-Jaipur highway launch grounds, confirmed the evening prior based on wind direction.',
        howToReach: { airport: 'Jaipur International Airport (JAI), about 25 km from the Amber launch zone.', railwayStation: 'Jaipur Junction, well connected to Delhi, Mumbai and major Indian cities.', roadRoute: 'Smooth 4-to-5-hour drive from Delhi via NH-48 or the Delhi–Mumbai Expressway.' },
        permitsAndFitness: 'Flights operate strictly under DGCA safety norms and depend on calm dawn wind conditions. Passengers must be at least 5 years old, able to stand for an hour and bend knees slightly during landing.',
        packingEssentials: ['Comfortable layered morning wear (dawn air is cool)', 'Closed-toe flat shoes (no heels)', 'Sunglasses and sun hat', 'Camera or smartphone with wrist strap']
      },
      gallery: [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQt6CWLJ4WCOXQTfBp6nuCIaHOr2GZ7bKJhOSKDOD668A&s=10', alt: 'Hot air balloons floating at golden sunrise' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQrhpTs1xan2co55583iBX2SUcglOZaEEcnQ106I2ilaw&s=10', alt: 'Historic sandstone fort and palace walls in Rajasthan' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgxO7wzo-mZkPxchCcXpjm7mjuADZLMWYopNFsnx9a-Q&s=10', alt: 'Aravalli hills and heritage monuments at dawn' }
      ]
    },

    // 3. WATER ADVENTURES
    {
      name: 'Havelock Reef Scuba & Sea Walk', region: 'Andaman & Nicobar Islands', category: 'Water Adventures', difficulty: 'Easy',
      altitude: 'Sea level (Up to 12 m depth)', duration: '2 days', bestSeason: 'November–April', price: 5499,
      brief: 'Descend into the warm, crystal-clear waters of the Andaman Sea to explore vibrant coral gardens, schools of reef fish, sea turtles and anemones around Havelock (Swaraj Dweep).\n\nBeginner-friendly shore and boat dives include thorough pool or shallow-water orientation with a certified dive instructor, ensuring calm, unhurried underwater exploration.',
      history: 'Surrounded by the rich marine ecosystem of Ritchie’s Archipelago, Havelock Island transitioned from quiet agricultural and forestry settlements into one of India’s leading centers for responsible reef conservation and PADI/SSI underwater training.',
      travelPlanning: {
        baseCamp: 'Govind Nagar / Beach No. 2, Havelock Island (Swaraj Dweep).',
        howToReach: { airport: 'Veer Savarkar International Airport, Port Blair.', railwayStation: 'No rail network; connect via Port Blair airport.', roadRoute: 'Take a 90-minute high-speed government or private catamaran ferry from Port Blair jetty to Havelock.' },
        permitsAndFitness: 'Indian citizens require valid photo ID; foreign nationals should verify current Restricted Area rules. Participants must wait at least 18–24 hours after scuba diving before flying and be free of severe ear, sinus or respiratory conditions.',
        packingEssentials: ['Swimwear and quick-dry beachwear', 'Reef-safe sunscreen and polarized sunglasses', 'Microfiber towel and dry bag', 'Motion-sickness tablets for ferry crossings']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1600&q=90', alt: 'Scuba diver swimming over colorful coral reef' },
        { src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=90', alt: 'Turquoise tropical waters along white sand shore' },
        { src: 'https://images.unsplash.com/photo-1582967788606-a171c1080cb0?auto=format&fit=crop&w=1200&q=90', alt: 'Underwater marine life in clear tropical sea' }
      ]
    },
    {
      name: 'Mulki Surf & Backwater Kayaking', region: 'Karnataka', category: 'Water Adventures', difficulty: 'Easy',
      altitude: 'Sea level', duration: '2 days', bestSeason: 'October–May', price: 4799,
      brief: 'Learn to catch your first waves along the uncrowded sandy breaks where the Shambhavi River meets the Arabian Sea near Mangaluru, paired with peaceful mangrove kayaking at sunset.\n\nCertified surf coaches cover board balance, paddling technique and ocean safety on gentle beginner waves before transitioning into open-water surf sessions.',
      history: 'Mulki put India on the international surfing map in the early 2000s when the country’s first dedicated surf ashram opened along the Shambhavi river mouth, fostering a thriving coastal surf community and national surfing championships.',
      travelPlanning: {
        baseCamp: 'Mulki / Sasihithlu Beach, 30 km north of Mangaluru.',
        howToReach: { airport: 'Mangaluru International Airport (IXE), about 25 km south of Mulki.', railwayStation: 'Mulki Railway Station on the Konkan Railway line, or Mangaluru Central.', roadRoute: 'Located right off NH-66 along the scenic coastal highway between Mangaluru and Udupi.' },
        permitsAndFitness: 'Basic comfort in water is helpful, though beginner lessons take place in waist-to-chest-deep sandy breaks with leash-attached soft-top boards. Morning sessions offer the cleanest glassy waves.',
        packingEssentials: ['Rash guard or UV-protective surf shirt and boardshorts', 'Water-resistant zinc sunscreen', 'Flip-flops, microfiber towel and change of clothes', 'Reusable water bottle']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?auto=format&fit=crop&w=1600&q=90', alt: 'Surfer riding a clean wave along sandy coast' },
        { src: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=90', alt: 'Palm-lined coastal estuary and calm shoreline' },
        { src: 'https://images.unsplash.com/photo-1472745942893-4b9f730c7668?auto=format&fit=crop&w=1200&q=90', alt: 'Kayaking through quiet mangrove backwaters' }
      ]
    },

    // 4. ROAD ADVENTURES
    {
      name: 'Spiti Valley High-Altitude Bike Expedition', region: 'Himachal Pradesh', category: 'Road Adventures', difficulty: 'Challenging',
      altitude: '4,590 m (Kunzum Pass)', duration: '7 days', bestSeason: 'June–September', price: 21999,
      brief: 'Ride along winding cliff-cut highways, glacial riverbeds and ancient mountain villages on an epic motorcycle circuit linking Shimla, Kinnaur, Kaza, Key Monastery and Chandratal.\n\nFrom rocky river crossings to the world’s highest motorable villages at Komic and Hikkim, every kilometer tests riding focus while delivering vast trans-Himalayan vistas.',
      history: 'Spiti—meaning "The Middle Land" between Tibet and India—has preserved thousand-year-old Vajrayana Buddhist monasteries such as Tabo and Key. Historic Indo-Tibetan trade trails once carried salt, wool and spices across these arid passes.',
      travelPlanning: {
        baseCamp: 'Shimla or Manali, depending on circuit direction (Shimla entry aids gradual acclimatization).',
        howToReach: { airport: 'Chandigarh International Airport or Jubbarhatti Airport (Shimla).', railwayStation: 'Kalka or Chandigarh railway stations with road transfers to Shimla.', roadRoute: 'Follow NH-5 via Narkanda, Reckong Peo and Nako into Kaza, exiting over Kunzum La toward Manali.' },
        permitsAndFitness: 'Valid two-wheeler driving license, vehicle registration and Green Tax permits (for Rohtang/Manali exit) are mandatory. Riders should have prior hill-riding experience and allow buffer days for weather or water crossings.',
        packingEssentials: ['CE-certified riding jacket, knee guards and full-face helmet', 'Waterproof riding gloves and thermal innerwear', 'Bungee cords, spare fuel funnel and basic puncture kit', 'Balaclava, hydrating lip care and altitude medication']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1600&q=90', alt: 'Motorcycle touring on a high mountain road' },
        { src: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=90', alt: 'Barren Himalayan peaks and winding valley road' },
        { src: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=90', alt: 'Remote mountain monastery overlooking river valley' }
      ]
    },
    {
      name: 'Manali to Leh Trans-Himalayan Overland Drive', region: 'Himachal Pradesh & Ladakh', category: 'Road Adventures', difficulty: 'Challenging',
      altitude: '5,328 m (Tanglang La)', duration: '6 days', bestSeason: 'June–September', price: 18999,
      brief: 'Cross five dramatic high-altitude mountain passes—Atal Tunnel, Baralacha La, Nakee La, Lachulung La and Tanglang La—along one of the world’s highest and most scenic overland highways.\n\nTransition from alpine pine valleys through the moonscapes of Sarchu and the vast More Plains before descending into the Indus Valley at Leh.',
      history: 'Constructed by the Border Roads Organisation to connect Himachal Pradesh with Ladakh, the Manali–Leh highway parallels ancient Central Asian caravan routes that once linked Kullu and Leh with Yarkand and Tibet.',
      travelPlanning: {
        baseCamp: 'Manali (start) and Leh (finish), with overnight acclimatization halts at Jispa and Sarchu.',
        howToReach: { airport: 'Bhuntar Airport near Kullu for start; Kushok Bakula Rimpochee Airport (Leh) for return.', railwayStation: 'Chandigarh Railway Station is the primary railhead connecting to Manali.', roadRoute: '428 km mountain highway via Keylong, Jispa, Baralacha La, Sarchu and Upshi.' },
        permitsAndFitness: 'Inner Line Permits are required if extending onward to Nubra Valley or Pangong Tso; carry valid government photo ID. Gradual overnight staging at Jispa before Sarchu helps reduce acute mountain sickness.',
        packingEssentials: ['Warm fleece, down jacket and windproof outer shell', 'Polarized sunglasses and high-SPF sunscreen', 'Prescribed altitude sickness medication and ORS sachets', 'Power bank and offline GPS maps']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1600&q=90', alt: 'Winding mountain pass surrounded by snow peaks' },
        { src: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=90', alt: 'Overland SUV driving across vast high-altitude plateau' },
        { src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=90', alt: 'Clear mountain river alongside Himalayan highway' }
      ]
    },

    // 5. WILDLIFE ADVENTURES
    {
      name: 'Kaziranga Floodplain Jeep & Birding Safari', region: 'Assam', category: 'Wildlife Adventures', difficulty: 'Easy',
      altitude: '60 m', duration: '3 days', bestSeason: 'November–April', price: 8999,
      brief: 'Traverse tall elephant-grass meadows, wetlands and semi-evergreen forests in open 4x4 gypsies to spot the iconic Indian one-horned rhinoceros, wild water buffalo, swamp deer and migratory birds.\n\nEarly-morning mist rising off the Brahmaputra floodplains creates dramatic wildlife tracking conditions across the Central (Kohora) and Western (Bagori) ranges.',
      history: 'Originally proposed as a reserve forest in 1905 to protect the dwindling population of one-horned rhinoceroses, Kaziranga grew into a National Park and UNESCO World Heritage Site, celebrated globally as one of Asia’s greatest wildlife conservation recoveries.',
      travelPlanning: {
        baseCamp: 'Kohora (Central Range), along National Highway 715.',
        howToReach: { airport: 'Jorhat Airport (approx. 95 km) or Lokpriya Gopinath Bordoloi Airport, Guwahati (approx. 215 km).', railwayStation: 'Furkating Junction or Guwahati Railway Station.', roadRoute: 'Direct highway access via NH-715 from Guwahati, Tezpur and Jorhat.' },
        permitsAndFitness: 'Forest Department safari permits and zone slots must be booked in advance; the park remains closed during monsoon floods (May to October). Suitable for all ages with light walking required.',
        packingEssentials: ['Neutral earth-toned clothing (olive, beige, brown)', 'Warm fleece or windcheater for chilly dawn jeep rides', 'Binoculars and telephoto camera gear', 'Sun hat, insect repellent and reusable water bottle']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=1600&q=90', alt: 'One-horned rhinoceros in tall grassland habitat' },
        { src: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=90', alt: '4x4 safari vehicle moving through forest reserve' },
        { src: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=90', alt: 'Morning mist over lush green wetlands' }
      ]
    },
    {
      name: 'Kabini Backwater & Nagarhole Tiger Safari', region: 'Karnataka', category: 'Wildlife Adventures', difficulty: 'Easy',
      altitude: '750 m', duration: '3 days', bestSeason: 'October–May', price: 10999,
      brief: 'Explore the southern edge of Nagarhole Tiger Reserve where teak forests meet the Kabini reservoir, famous for high-density sightings of Bengal tigers, leopards, black panthers and massive herds of Asiatic elephants.\n\nCombine dawn and dusk jeep safaris through dense bamboo brakes with a scenic boat safari along the Kabini riverbanks.',
      history: 'Once the private hunting reserve of the Maharajas of Mysore and British viceroys, Nagarhole and the Kabini river basin were brought under strict wildlife protection and designated as part of the Nilgiri Biosphere Reserve.',
      travelPlanning: {
        baseCamp: 'Karapura / Dammanakatte Safari Gate near Kabini backwaters.',
        howToReach: { airport: 'Mysuru Airport (approx. 75 km) or Kempegowda International Airport, Bengaluru (approx. 240 km).', railwayStation: 'Mysuru Junction is the nearest major railhead.', roadRoute: 'Drive via Mysuru and HD Kote (SH-33) straight to the Kabini forest zone.' },
        permitsAndFitness: 'Jungle Lodges / Forest Department safari seats are strictly capped and require advance ID registration. Open to all ages with minimal physical exertion.',
        packingEssentials: ['Muted forest colors (khaki, olive, grey)', 'Light jacket for crisp early-morning open-jeep drives', 'Binoculars, camera and extra memory cards', 'Dust scarf or buff for dry forest tracks']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1561731216-c3a4d99437d5?auto=format&fit=crop&w=1600&q=90', alt: 'Royal Bengal tiger walking through forest foliage' },
        { src: 'https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?auto=format&fit=crop&w=1200&q=90', alt: 'Wild elephant herd near forest waterhole' },
        { src: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=90', alt: 'Sunlit teak and bamboo forest trail' }
      ]
    },

    // 6. EXPLORATION ADVENTURES
    {
      name: 'Meghalaya Living Root & Cave Exploration', region: 'Meghalaya', category: 'Exploration Adventures', difficulty: 'Moderate',
      altitude: '730 m–1,400 m', duration: '4 days', bestSeason: 'October–April', price: 10499,
      brief: 'Descend thousands of stone steps through subtropical rainforests to cross centuries-old bio-engineered living root bridges in Nongriat, then venture underground with headlamps into ancient limestone cavern systems near Cherrapunji.\n\nThis expedition blends geological discovery, turquoise canyon pools and remote Khasi forest trails.',
      history: 'For generations, the indigenous War-Khasi communities trained the aerial roots of Ficus elastica rubber trees across bamboo scaffolding to build living bridges capable of withstanding Meghalaya’s intense monsoon torrents—structures that grow stronger with each passing decade.',
      travelPlanning: {
        baseCamp: 'Tyrna village (for Nongriat trek) and Sohra / Cherrapunji (for limestone caving).',
        howToReach: { airport: 'Shillong Airport (Umroi) or Guwahati Airport (approx. 150 km from Sohra).', railwayStation: 'Guwahati Railway Station is the main rail gateway.', roadRoute: 'Scenic hill highway connects Guwahati and Shillong to Cherrapunji and Tyrna.' },
        permitsAndFitness: 'Local village entry fees and licensed caving guides are mandatory for non-tourist limestone caves; avoid deep caving during heavy rain. Good knee strength is important for the 3,500+ stone steps to Nongriat.',
        packingEssentials: ['High-traction non-slip shoes for wet limestone and stone steps', 'Headlamp with spare batteries and protective helmet (provided for caves)', 'Quick-dry clothing and lightweight rain jacket', 'Waterproof dry pouch for electronics']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=1600&q=90', alt: 'Lush green rainforest canyon and waterfall in Meghalaya' },
        { src: 'https://images.unsplash.com/photo-1504386106331-3e4e71712b38?auto=format&fit=crop&w=1200&q=90', alt: 'Explorer shining headlamp inside a limestone cave' },
        { src: 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=90', alt: 'Dense misty forest trail in Northeast India' }
      ]
    },
        // 1. MOUNTAIN ADVENTURES
    {
      name: 'Sandakphu Phalut Ridge Trek', region: 'West Bengal & Sikkim', category: 'Mountain Adventures', difficulty: 'Moderate',
      altitude: '3,636 m', duration: '6 days', bestSeason: 'October–April', price: 11499,
      brief: 'Walking the Singalila Ridge along the India–Nepal border offers one of the rarest high-mountain panoramas in the world, revealing four of the five highest peaks on Earth—Everest, Kangchenjunga, Lhotse and Makalu—on clear mornings.\n\nThe trail winds through rhododendron and bamboo forests, stone border villages and high alpine meadows. Steady ridge climbs and crisp Himalayan air make it an ideal multi-day mountain journey.',
      history: 'Established during the British era as a frontier inspection trail along the Singalila Ridge, the route has long linked remote Nepali and Sherpa border hamlets. Traditional wooden tea houses along the ridge preserve over a century of Himalayan hospitality.',
      travelPlanning: {
        baseCamp: 'Manebhanjan, located near Darjeeling at the edge of Singalila National Park.',
        howToReach: { airport: 'Bagdogra Airport (IXB), followed by a 3-hour hill drive to Manebhanjan.', railwayStation: 'New Jalpaiguri (NJP) is the primary railhead with taxis and shared jeeps onward.', roadRoute: 'Well-connected by mountain roads via Siliguri and Mirik or Darjeeling.' },
        permitsAndFitness: 'Singalila National Park entry permit and valid government ID are mandatory for all trekkers. Moderate cardio fitness and comfort with cold winds are recommended.',
        packingEssentials: ['Windproof insulated jacket and thermal layers', 'Sturdy ankle-support trekking shoes', 'Sunglasses, lip balm and high-SPF sunscreen', 'Refillable water flask and personal first-aid kit']
      },
          gallery: [
      { src: 'https://unsplash.com/photos/frc5G1fJB8U/download?force=true&w=1600', alt: 'Kangchenjunga snow peaks viewed from Singalila Ridge' },
      { src: 'https://unsplash.com/photos/OWZdXMuN_Vo/download?force=true&w=1200', alt: 'Sunrise over rocky summit ridge at Sandakphu' },
      { src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=85', alt: 'High Himalayan ridge trail at dawn' }
        ]

    },
    {
      name: 'Kalsubai Peak Sahyadri Climb', region: 'Maharashtra', category: 'Mountain Adventures', difficulty: 'Moderate',
      altitude: '1,646 m', duration: '1 day', bestSeason: 'June–February', price: 1599,
      brief: 'Ascend the highest peak in Maharashtra, standing tall in the Kalsubai Harishchandragad Wildlife Sanctuary above the Bhandardara backwaters. The trail combines terraced village fields, rocky steps, iron ladders bolted into steep basalt cliffs and sweeping Sahyadri ridge views.\n\nPopular for sunrise and monsoon cloud-sea treks, the summit temple offers a panoramic vantage over neighboring forts like Alang, Madan, Kulang and Ratangad.',
      history: 'Named after a local Koli maiden revered in regional folklore, the summit houses a small shrine visited year-round by villagers from Bari. Surrounding hill forts date back to the Yadava and Maratha eras, guarding historic trade passes between the Konkan coast and the Deccan plateau.',
      travelPlanning: {
        baseCamp: 'Bari village, located near Bhandardara in Ahmednagar district.',
        howToReach: { airport: 'Chhatrapati Shivaji Maharaj International Airport, Mumbai (approx. 165 km).', railwayStation: 'Kasara or Igatpuri on the Central Railway line, followed by a local jeep to Bari.', roadRoute: 'Accessible via the Mumbai–Nashik highway (NH-160) turning toward Ghoti and Bhandardara.' },
        permitsAndFitness: 'Forest check-post entry fee applies at Bari village; start before dawn in warmer months to avoid midday heat on exposed rock. Basic stamina and comfort climbing steep iron ladders are required.',
        packingEssentials: ['High-grip trekking shoes for wet basalt rock', '2 litres of water and hydration salts', 'Headlamp for pre-dawn sunrise ascents', 'Windcheater or rain poncho during monsoon']
      },
      gallery: [
       { src: 'https://unsplash.com/photos/LVCIaZxeLRg/download?force=true&w=1600', alt: 'Early morning view from Kalsubai Peak in the Sahyadris' },
  { src: 'https://unsplash.com/photos/STK9l0GSTAA/download?force=true&w=1200', alt: 'Sunset over Kalsubai mountain range in Maharashtra' },
  { src: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=85', alt: 'Green Western Ghats hills and misty valley' }
      ]
    },

    // 2. AIR ADVENTURES
    {
      name: 'Bir Billing Tandem Paragliding', region: 'Himachal Pradesh', category: 'Air Adventures', difficulty: 'Easy',
      altitude: '2,400 m (Take-off)', duration: '1 day', bestSeason: 'March–May & October–November', price: 3499,
      brief: 'Launch from the high mountain meadow of Billing and soar silently above pine forests, terraced tea gardens and the Kangra Valley with the snow-dusted Dhauladhar range rising behind you.\n\nIdeal for first-time flyers, tandem flights pair you with a licensed pilot who manages take-off, thermal soaring and smooth landing at the Bir landing site below.',
      history: 'Bir became a prominent Tibetan settlement in the 1960s, home to peaceful monasteries and handicraft centers. Its predictable valley thermals and high take-off elevation later earned Bir Billing international acclaim as Asia’s premier paragliding destination and host of the Paragliding World Cup.',
      travelPlanning: {
        baseCamp: 'Bir village, with a 45-minute jeep transfer up to the Billing launch site.',
        howToReach: { airport: 'Kangra Airport (Gaggal), roughly 65 km away by taxi.', railwayStation: 'Pathankot Junction is the nearest broad-gauge railhead; Ahju is a local narrow-gauge stop.', roadRoute: 'Overnight Volvo buses run directly from Delhi and Chandigarh to Bir.' },
        permitsAndFitness: 'Fly only with certified pilots registered under Himachal Pradesh tourism guidelines; participant weight typically falls between 30 kg and 95 kg. No prior flying experience is required, though participants must be able to run a few steps at take-off.',
        packingEssentials: ['Windbreaker jacket (air at 2,400 m is chilly)', 'Laced running or trekking shoes (mandatory)', 'Full-length trousers and sunglasses', 'Zippered pocket or secure strap for phone/camera']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1503220317375-aaad61436b1b?auto=format&fit=crop&w=1600&q=90', alt: 'Paraglider soaring over green mountain valley' },
        { src: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?auto=format&fit=crop&w=1200&q=90', alt: 'Aerial view of Himalayan foothills and valley' },
        { src: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=90', alt: 'Scenic mountain landscape below clear skies' }
      ]
    },
   
    {
      name: 'Hampi Boulder Ridge & Ancient Ruins Trail', region: 'Karnataka', category: 'Exploration Adventures', difficulty: 'Easy',
      altitude: '467 m', duration: '3 days', bestSeason: 'October–February', price: 5999,
      brief: 'Scramble across massive, sun-baked granite boulder hills, cross the Tungabhadra River in traditional round coracles and explore hidden cave shrines, royal aqueducts and temple complexes scattered across a surreal 26-square-kilometer landscape.\n\nSunrise hikes up Matanga and Anjanadri hills reveal the dramatic interplay of geology and monumental architecture.',
      history: 'Once the opulent 14th-century capital of the Vijayanagara Empire—and one of the largest, wealthiest cities in the medieval world—Hampi’s monolithic stone chariots, stepped tanks and pillared halls stand as a UNESCO World Heritage treasure.',
      travelPlanning: {
        baseCamp: 'Hampi Bazaar / Kamalapura on the south bank of the Tungabhadra River.',
        howToReach: { airport: 'Jindal Vijayanagar Airport (Toranagallu, 40 km) or Hubballi Airport (165 km).', railwayStation: 'Hosapete Junction (HPT), just 13 km from Hampi.', roadRoute: 'Overnight buses and highways connect Hampi with Bengaluru, Hyderabad and Goa.' },
        permitsAndFitness: 'ASI monument entry tickets are required for the Vittala Temple and Royal Enclosure complexes. Expect uneven stone steps and warm sun; start hill climbs at dawn.',
        packingEssentials: ['Grippy trail sneakers for scrambling over granite boulders', 'Wide-brim sun hat, sunglasses and high-SPF sunscreen', '2 litres of water and electrolyte packets', 'Socks (required when walking barefoot on warm temple stone floors)']
      },
      gallery: [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSwFvkiQO8267ZLCmfmYcEH-ErOvSv8o3UnSu5COT8qEg&s=10', alt: 'Ancient stone temple architecture framed by granite boulders' },
        { src: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=90', alt: 'Sunrise view over boulder hills and river valley' },
        { src: 'https://images.unsplash.com/photo-1600100397608-f010f423b971?auto=format&fit=crop&w=1600&q=90', alt: 'Intricately carved heritage pillars in India' }
      ]
    },

    // 7. EXTREME ADVENTURES
    {
      name: 'Rishikesh Giant Canyon Bungee Jump', region: 'Uttarakhand', category: 'Extreme Adventures', difficulty: 'Challenging',
      altitude: '83 m free-fall drop', duration: '1 day', bestSeason: 'September–June', price: 4199,
      brief: 'Step onto a steel cantilever platform suspended 83 meters above a rocky Himalayan river gorge in Mohan Chatti and experience India’s highest fixed-platform bungee free-fall.\n\nOperated under strict international safety protocols with triple-checked harnesses and elastic cords tailored to body weight, the jump delivers pure adrenaline followed by a scenic walk back up the valley.',
      history: 'Introduced in Mohan Chatti near Rishikesh by jump masters trained in New Zealand, this site established India’s first permanent fixed-platform bungee facility, transforming the quiet forested valley into a landmark destination for extreme sports.',
      travelPlanning: {
        baseCamp: 'Mohan Chatti Jump Zone, located 15 km from Laxman Jhula, Rishikesh.',
        howToReach: { airport: 'Jolly Grant Airport in Dehradun (approx. 35 km away).', railwayStation: 'Yog Nagari Rishikesh or Haridwar Junction.', roadRoute: 'Reach Rishikesh by bus/taxi, then take a shuttle or cab up the Neelkanth temple road to Mohan Chatti.' },
        permitsAndFitness: 'Minimum age is 12 years and body weight must be between 40 kg and 110 kg; medical declaration required. Not permitted for individuals with heart conditions, high blood pressure, recent fractures or pregnancy.',
        packingEssentials: ['Snug athletic wear and well-fitted lace-up sneakers', 'Secure hair tie for long hair', 'Valid government photo ID for registration', 'Light snacks and water for post-jump recovery']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=1600&q=90', alt: 'High mountain gorge and canyon adventure site' },
        { src: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=90', alt: 'Forested Himalayan valley and river canyon' },
        { src: 'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?auto=format&fit=crop&w=1200&q=90', alt: 'Cliffside overlook in the Himalayan foothills' }
      ]
    },
    {
      name: 'Gulmarg Off-Piste Powder Skiing', region: 'Jammu & Kashmir', category: 'Extreme Adventures', difficulty: 'Challenging',
      altitude: '3,980 m (Apharwat Peak)', duration: '5 days', bestSeason: 'January–March', price: 24999,
      brief: 'Ride one of the world’s highest gondolas to the snow-laden bowls of Mount Apharwat and carve through deep, dry Himalayan powder across open alpine faces and pine-lined glades.\n\nGuided backcountry and intermediate runs offer steep vertical drops, avalanche-monitored terrain and legendary winter snow conditions.',
      history: 'Established as a winter ski resort in 1927 during the British Raj, Gulmarg has hosted India’s National Winter Games and evolved into a world-renowned freeride powder destination thanks to the installation of the two-stage Gulmarg Gondola.',
      travelPlanning: {
        baseCamp: 'Gulmarg Ski Bowl, 50 km southwest of Srinagar.',
        howToReach: { airport: 'Sheikh ul-Alam International Airport, Srinagar (SXR), about 55 km away.', railwayStation: 'Jammu Tawi or Banihal/Baramulla rail links with road onward.', roadRoute: '2-hour drive from Srinagar via Tangmarg; winter snow chains are mandatory from Tangmarg to Gulmarg.' },
        permitsAndFitness: 'Gulmarg Gondola Phase 1 & 2 passes must be booked in advance; off-piste runs require a certified ski guide and avalanche safety gear. Strong leg conditioning and prior skiing experience are recommended for Phase 2 slopes.',
        packingEssentials: ['Waterproof ski jacket, snow pants and thermal base layers', 'UV-blocking ski goggles, insulated gloves and neck gaiter', 'High-SPF sunscreen and lip balm (strong snow glare)', 'Wool ski socks and personal altitude/cold medication']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1551524559-8af4e6624178?auto=format&fit=crop&w=1600&q=90', alt: 'Skier carving down deep Himalayan powder snow' },
        { src: 'https://images.unsplash.com/photo-1483664852095-d6cc6870702d?auto=format&fit=crop&w=1200&q=90', alt: 'Snow-covered pine forest in Gulmarg winter' },
        { src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=90', alt: 'High alpine snow ridge under clear blue sky' }
      ]
    },

    {
      name: 'Hampta Pass Trek', region: 'Himachal Pradesh', category: 'Mountain Trek', difficulty: 'Challenging',
      altitude: '4,270 m', duration: '5 days', bestSeason: 'June–September', price: 14999,
      brief: 'The Hampta Pass route crosses from the lush Kullu Valley into the stark, high-desert landscape of Lahaul. Forest paths, wildflower meadows and the glacially shaped pass make each day feel like a journey between two different worlds.\n\nExpect steep, sustained climbs, stream crossings and changing mountain weather, with highlights including the open slopes above Jobra and the dramatic descent toward Chhatru. It is a rewarding first high Himalayan crossing for hikers who arrive fit and are prepared for altitude.',
      history: 'Hampta is a traditional high mountain crossing between the Kullu and Lahaul regions. For generations, local shepherds have used seasonal routes through these mountains to move livestock toward summer pasture; the pass also reflects the close historical connections between the greener Kullu settlements and the trans-Himalayan valleys beyond.',
      travelPlanning: {
        baseCamp: 'Manali, with the trek starting near Jobra after a road transfer.',
        howToReach: { airport: 'Bhuntar Airport (Kullu-Manali), followed by a road transfer to Manali.', railwayStation: 'Joginder Nagar is the nearest narrow-gauge station; Chandigarh is a more practical rail gateway.', roadRoute: 'Reach Manali by bus or taxi from Chandigarh, Delhi or Kullu; local transport continues to Jobra.' },
        permitsAndFitness: 'Trek registration and local forest permissions may apply and should be confirmed with the operator before departure. Prepare with regular hill walks and cardio; the high pass requires good stamina and several days of acclimatization-aware pacing.',
        packingEssentials: ['Layered warm clothing and a waterproof shell', 'Broken-in trekking boots and wool socks', 'Sun protection, reusable water bottles and personal medicines', 'Headlamp and a small daypack']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=90', alt: 'High Himalayan peaks above a mountain trail' },
        { src: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=90', alt: 'Rugged mountain ridges beneath open skies' },
        { src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=90', alt: 'Mountain lake framed by alpine terrain' }
      ]
    },
    {
      name: 'Kumara Parvatha Trek', region: 'Karnataka', category: 'Mountain Trek', difficulty: 'Challenging',
      altitude: '1,712 m', duration: '2 days', bestSeason: 'October–February', price: 4299,
      brief: 'Kumara Parvatha rises above the Western Ghats in a demanding climb through dense forest, open grassland and exposed rocky slopes. The route rewards patient hikers with sweeping views across the Pushpagiri range and a wonderfully remote summit experience.\n\nThe long ascent from the Kukke Subramanya side is known for steep sections, warm lower-forest conditions and a more exposed upper ridge. Strong legs, an early start and careful attention to weather make the journey as memorable as the summit itself.',
      history: 'The mountain forms part of the Pushpagiri Wildlife Sanctuary landscape in the Western Ghats, a region recognized for exceptional biodiversity and longstanding sacred associations. The nearby Kukke Subramanya temple has drawn pilgrims for centuries, and the surrounding forested hills remain intertwined with local pilgrimage traditions and village life.',
      travelPlanning: {
        baseCamp: 'Kukke Subramanya, the customary trailhead village at the foot of the climb.',
        howToReach: { airport: 'Mangaluru International Airport, followed by a road journey to Kukke Subramanya.', railwayStation: 'Subrahmanya Road is the nearest station; onward local transport is needed.', roadRoute: 'Buses and taxis connect Kukke Subramanya with Mangaluru, Bengaluru and nearby towns.' },
        permitsAndFitness: 'Forest entry rules and overnight camping restrictions can change; confirm current permissions with the local forest office. This is a strenuous trek with a long ascent and descent: build endurance beforehand and avoid attempting it in heavy rain.',
        packingEssentials: ['Trekking shoes with strong grip', 'Two litres of water and electrolyte salts', 'Light rain protection and sun cover', 'Trail snacks, first-aid basics and a charged phone']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=90', alt: 'Dense green forest on a Western Ghats trail' },
        { src: 'https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=90', alt: 'Sunlight filtering through forest canopy' },
        { src: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1200&q=90', alt: 'Green mountain landscape stretching to the horizon' }
      ]
    },
    {
      name: 'Rishikesh White-Water Rafting', region: 'Uttarakhand', category: 'River Adventure', difficulty: 'Moderate',
      altitude: 'Approx. 372 m', duration: '1 day', bestSeason: 'September–June', price: 1999,
      brief: 'Follow the Ganga through a succession of rapids, calm pools and forested river bends on a guided rafting run from the Rishikesh area. The water offers a lively mix of paddling teamwork and quieter stretches where the scale of the surrounding Himalayan foothills comes into view.\n\nRuns vary by season and river conditions, with popular sections passing named rapids such as Roller Coaster and Golf Course. A certified river guide, correctly fitted flotation gear and a clear safety briefing are essential parts of the experience.',
      history: 'Rishikesh is a historic pilgrimage town at the Himalayan gateway, known for its ashrams, temples and long association with yoga and spiritual study. White-water rafting is a much newer chapter in the area’s story, growing as outdoor recreation developed along the Ganga while the river’s religious and ecological importance remained central to local life.',
      travelPlanning: {
        baseCamp: 'Rishikesh or Shivpuri, depending on the selected rafting stretch and operator.',
        howToReach: { airport: 'Jolly Grant Airport in Dehradun, around 20 km from Rishikesh by road.', railwayStation: 'Yog Nagari Rishikesh station; Haridwar has broader rail connections.', roadRoute: 'Rishikesh is connected to Haridwar and Dehradun by regular buses and taxis; rafting operators arrange the river put-in transfer.' },
        permitsAndFitness: 'Use an authorized rafting operator and follow current Uttarakhand river-safety restrictions; age, health and rapid access can vary by stretch. You should be comfortable following instructions, able to swim only if required by the operator, and free of medical conditions that make strenuous activity unsafe.',
        packingEssentials: ['Quick-drying clothes and secure footwear', 'Change of clothes and a small towel', 'Waterproof pouch for essentials', 'Sunscreen and any personal medication']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=1600&q=90', alt: 'White-water rafting on a fast-moving river' },
        { src: 'https://images.unsplash.com/photo-1527489377706-5bf97e608852?auto=format&fit=crop&w=1200&q=90', alt: 'Raft moving through clear river water' },
        { src: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=90', alt: 'Mountain river flowing through a scenic landscape' }
      ]
    },
    {
      name: 'Dandeli Jungle & River Camp', region: 'Karnataka', category: 'River & Wildlife', difficulty: 'Easy',
      altitude: 'Approx. 155 m', duration: '2 days', bestSeason: 'October–May', price: 5499,
      brief: 'Dandeli combines the broad Kali River with the forests of the Western Ghats, creating an easy-going base for river activities and guided nature exploration. Depending on water levels and local operations, visitors can choose a rafting run, a gentler river outing or a forest walk with a naturalist.\n\nThe region is especially special for its rich birdlife, wooded riverbanks and the chance to slow down between active outings. Wildlife sightings are never guaranteed, so the best experience comes from patient observation and respectful distance from the forest’s inhabitants.',
      history: 'The Kali River and the forests around Dandeli have shaped settlement, livelihoods and movement through this part of Uttara Kannada for generations. The area is home to diverse local communities, including Siddis and Halakki Vokkaligas, whose cultural traditions are part of the wider landscape. Dandeli’s later identity as a forest and nature destination grew alongside the establishment of protected areas.',
      travelPlanning: {
        baseCamp: 'Dandeli town, with activity meeting points arranged along the Kali River.',
        howToReach: { airport: 'Hubballi Airport, followed by a road transfer to Dandeli.', railwayStation: 'Alnavar Junction is a nearby railhead; Hubballi offers additional connections.', roadRoute: 'Dandeli is reached by road from Hubballi, Belagavi and Karwar; check river activity transfers with the operator.' },
        permitsAndFitness: 'Check river-activity availability and safety restrictions locally, as water releases and seasonal conditions affect access. Most outings suit beginners when led by an authorized guide; follow wildlife rules and do not enter restricted forest areas.',
        packingEssentials: ['Light, quick-drying clothes and closed-toe shoes', 'Insect repellent and sunscreen', 'Binoculars for birdwatching', 'Reusable water bottle and a small daypack']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1600&q=90', alt: 'Wildlife standing at the edge of a forest clearing' },
        { src: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1200&q=90', alt: 'Elephant moving through a green forest habitat' },
        { src: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=1200&q=90', alt: 'Bird perched among leafy branches' }
      ]
    },
    {
      name: 'Sandakphu Ridge Trek', region: 'West Bengal', category: 'Mountain Trek', difficulty: 'Challenging',
      altitude: '3,636 m', duration: '6 days', bestSeason: 'April–May, October–November', price: 18999,
      brief: 'The Sandakphu ridge route climbs through the Singalila range on a high trail with expansive views toward the world’s tallest Himalayan peaks. Rhododendron forests, open ridgelines and small mountain settlements lend variety to a walk that feels both wild and deeply connected to local communities.\n\nThe classic approach from the Darjeeling hills is a steady multi-day trek with long walking days and changeable mountain weather. Clear mornings can reveal a famous panorama of Everest, Lhotse, Makalu and Kangchenjunga, while the trail’s forests and villages reward exploration in every season.',
      history: 'Sandakphu sits on the Singalila Ridge beside the Nepal border, along a mountain corridor long used by local residents and traders moving between settlements on either side. The wider region reflects intertwined Nepali, Tibetan and Lepcha cultural influences. The route later became known to trekkers and naturalists for its high ridge walks and Himalayan views.',
      travelPlanning: {
        baseCamp: 'Manebhanjan, the traditional starting point for the Sandakphu trail.',
        howToReach: { airport: 'Bagdogra Airport, followed by a road journey via Siliguri to Manebhanjan.', railwayStation: 'New Jalpaiguri (NJP) is the main rail gateway; continue by road.', roadRoute: 'Travel from Siliguri or Darjeeling to Manebhanjan; trail access and vehicle rules are controlled locally.' },
        permitsAndFitness: 'The route enters the Singalila National Park area and requires applicable park entry and local registration; carry valid identification and confirm current rules. Prepare for consecutive full days of walking at altitude and build fitness with regular hill hikes.',
        packingEssentials: ['Warm layers, windproof jacket and rain cover', 'Supportive trekking boots and walking poles', 'Sun protection, headlamp and water bottle', 'Personal medicines and valid photo identification']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=90', alt: 'Snowy Himalayan summit beneath a dramatic sky' },
        { src: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=90', alt: 'Wide mountain ridge in the evening light' },
        { src: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=90', alt: 'Mountain landscape reflected in a quiet lake' }
      ]
    },
    {
      name: 'Spiti Valley Expedition', region: 'Himachal Pradesh', category: 'High-Altitude Expedition', difficulty: 'Challenging',
      altitude: 'Up to 4,590 m', duration: '7 days', bestSeason: 'June–September', price: 24999,
      brief: 'Spiti is a high-altitude cold-desert valley of stark mountains, deep river gorges and villages built in the shelter of the Himalaya. A road expedition links dramatic landscapes with centuries-old monasteries and settlements, while short guided walks offer a closer look at the valley beyond the roadside viewpoints.\n\nThe experience is shaped by long drives, thin air and rapidly changing weather rather than a single summit trail. Acclimatization, flexible planning and respectful visits to local communities make this remote journey safer and more rewarding.',
      history: 'For centuries, Spiti’s high passes linked communities across the western Himalaya and formed part of regional trade and cultural exchange with Tibet. The valley’s Buddhist monasteries, including Tabo, preserve an important religious and artistic heritage. Its distinctive architecture and agricultural life reflect adaptation to a high, arid environment.',
      travelPlanning: {
        baseCamp: 'Kaza, the principal town and practical base for exploring the central Spiti Valley.',
        howToReach: { airport: 'Bhuntar Airport is the nearest airport with regular regional access; road travel onward is long and mountain-dependent.', railwayStation: 'Shimla or Chandigarh are practical broad-gauge rail gateways; continue by road.', roadRoute: 'Common routes run via Shimla–Kinnaur or Manali–Kunzum Pass; seasonal closures and road conditions can change, so confirm before travel.' },
        permitsAndFitness: 'Indian visitors generally need no inner-line permit for the main Spiti circuit, but foreign nationals and certain border areas may have additional requirements; verify current rules with authorities. Allow time to acclimatize, hydrate and avoid strenuous activity on arrival; seek medical advice for altitude-related concerns.',
        packingEssentials: ['Warm layers, insulated jacket and windproof shell', 'Sunglasses, high-SPF sunscreen and lip balm', 'Personal medicines and basic first-aid kit', 'Reusable water bottle, snacks and offline maps']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1600&q=90', alt: 'Remote Himalayan valley beneath a clear sky' },
        { src: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1200&q=90', alt: 'Mountain landscape in the glow of sunrise' },
        { src: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1200&q=90', alt: 'Hikers following a trail through mountain terrain' }
      ]
    },
    {
      name: 'Madurai Meenakshi Temple & Old-Town Walk', region: 'Tamil Nadu', category: 'Exploration Adventures', difficulty: 'Easy',
      altitude: 'Approx. 140 m', duration: '1 day', bestSeason: 'October–March', price: 3499,
      brief: 'Discover the streets and temple precincts of Madurai on a guided heritage walk centered on the Meenakshi Amman Temple. The towering gopurams, sculptural details and lively market lanes offer a close-up introduction to the city’s long-standing temple culture.\n\nTemple entry, photography and dress rules can vary by area and date. Check current visitor guidance before arrival and allow extra time during festivals and busy darshan periods.',
      history: 'The Meenakshi Amman Temple is a major historic landmark in Madurai, associated with the city’s Tamil literary and religious traditions. Its present complex developed over many centuries, with extensive construction and renovation during the Nayak period.',
      travelPlanning: {
        baseCamp: 'Madurai city, with the temple precincts accessible from the central market area.',
        howToReach: { airport: 'Madurai Airport (IXM), with domestic connections and road transfers into the city.', railwayStation: 'Madurai Junction connects with Chennai, Coimbatore and other major cities.', roadRoute: 'Madurai is linked by national highways to Tiruchirappalli, Dindigul and Tirunelveli.' },
        permitsAndFitness: 'Review the temple’s current entry, security, dress and photography guidance before visiting. The walk is mostly on paved streets but includes standing and navigating crowded lanes; follow local instructions.',
        packingEssentials: ['Modest clothing suitable for a place of worship', 'Comfortable walking shoes for the surrounding streets', 'Water bottle and sun protection', 'Small bag and valid photo identification']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1600&q=90', alt: 'Ornate temple architecture in India' },
        { src: 'https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=1200&q=90', alt: 'Colorful carved temple tower viewed from below' },
        { src: 'https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=1200&q=90', alt: 'Historic Indian temple courtyard and stone details' }
      ]
    },
    {
      name: 'Hampi Virupaksha Temple & Bazaar Heritage Trail', region: 'Karnataka', category: 'Exploration Adventures', difficulty: 'Easy',
      altitude: 'Approx. 470 m', duration: '2 days', bestSeason: 'October–February', price: 5999,
      brief: 'Walk through the historic riverside settlement of Hampi, linking Virupaksha Temple, the old bazaar street and nearby Vijayanagara-era monuments. A local guide can help connect the temple landscape, boulder-strewn terrain and remains of the former imperial city.\n\nThe site covers a broad, sunny landscape with uneven stone paths. Start early, carry water and check current monument hours and ticketing information before visiting.',
      history: 'Hampi preserves remains of Vijayanagara, a major South Indian empire whose capital flourished from the fourteenth to sixteenth centuries. The Virupaksha Temple remains an active place of worship within this wider archaeological landscape.',
      travelPlanning: {
        baseCamp: 'Hampi village or Hospet (Hosapete), with local transport to the monument zone.',
        howToReach: { airport: 'Jindal Vijaynagar Airport near Toranagallu, with limited schedules; Hubballi is another regional option.', railwayStation: 'Hosapete Junction is the closest major railway station.', roadRoute: 'Buses and taxis connect Hospet with Bengaluru, Hubballi and other Karnataka cities.' },
        permitsAndFitness: 'Check current monument opening hours, entry tickets and temple visitor instructions. Expect uneven stone paths, heat and significant walking between sites; some temple areas have separate access rules.',
        packingEssentials: ['Comfortable walking shoes with grip', 'Sun hat, sunscreen and refillable water', 'Modest clothing for temple areas', 'Light day bag and photo identification']
      },
      gallery: [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQJaO1zTFbyCLHJZLUWzHlHtLKLwRCNwmbWELfv2GBluw&s=10', alt: 'Historic South Indian temple tower' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQy_NXk3BrRu-Q7FVZxr6JM63kegJaAS6ybAlOll2YypQ&s=10', alt: 'Stone temple architecture surrounded by greenery' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT7ZcnMNs5bx2LqXR3_OJUBbHcT3Wn9iZ6fHAUrobktCQ&s=10', alt: 'Ancient stone courtyard in an Indian heritage site' }
      ]
    },
    {
      name: 'Varanasi Kashi Vishwanath & Ganga Heritage Walk', region: 'Uttar Pradesh', category: 'Exploration Adventures', difficulty: 'Easy',
      altitude: 'Approx. 80 m', duration: '2 days', bestSeason: 'October–March', price: 4999,
      brief: 'Explore Varanasi’s old lanes, riverside ghats and the Kashi Vishwanath Temple precinct with time to learn about the city’s living religious traditions. The walk offers a thoughtful introduction to the relationship between the Ganga, historic neighborhoods and daily life in one of India’s oldest continuously inhabited cities.\n\nCrowds, river conditions and temple access vary. Follow local guidance, use authorized entry routes and confirm current darshan, security and photography rules before travelling.',
      history: 'Kashi Vishwanath is one of the twelve Jyotirlinga shrines in Hindu tradition and a major pilgrimage destination. Varanasi’s ghats and sacred geography have drawn pilgrims, scholars and visitors for centuries.',
      travelPlanning: {
        baseCamp: 'Varanasi city, with local transport to the old city and riverfront.',
        howToReach: { airport: 'Lal Bahadur Shastri International Airport (VNS), north-west of the city.', railwayStation: 'Varanasi Junction and Banaras stations connect with major Indian rail routes.', roadRoute: 'National highways connect Varanasi with Prayagraj, Lucknow and nearby cities; expect slower traffic in the old city.' },
        permitsAndFitness: 'Check current temple entry, security, crowd-management and photography guidance. The old-city walk includes narrow lanes, steps and dense crowds; choose a locally authorized guide and keep personal belongings secure.',
        packingEssentials: ['Comfortable walking shoes suitable for steps', 'Modest clothing for temple visits', 'Small water bottle and sun protection', 'Minimal valuables and valid photo identification']
      },
      gallery: [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSU5bg8B3gFwJv0wweUomElLPTR559SqW7hX_ZlnNRNAA&s=10', alt: 'Historic riverside temples along the Ganga in Varanasi' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUPHc8PudQ0lPpaaMiaCRiI3eFSm0TJNPCZEHtyT7vxw&s=10', alt: 'Temple architecture and a sacred riverfront in India' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRzGeHxRaNerkxWHb9K5F5MPB20UVtasQDTwb-xADyb5Q&s', alt: 'Boats and historic buildings along an Indian river' }
      ]
    },
    {
      name: 'Thiksey Monastery & Leh Valley Cultural Trail', region: 'Ladakh', category: 'Exploration Adventures', difficulty: 'Moderate',
      altitude: 'About 3,600 m', duration: '3 days', bestSeason: 'June–September', price: 10999,
      brief: 'Take a guided day trip through the Indus Valley to Thiksey Monastery, with time to explore its hilltop setting, local settlements and nearby cultural landmarks. The route offers broad views across Ladakh’s high-desert landscape and an introduction to the region’s Buddhist heritage.\n\nLeh is at high altitude. Plan rest and acclimatization on arrival before strenuous activity, and follow monastery etiquette and local advice throughout the visit.',
      history: 'Thiksey Monastery is a Tibetan Buddhist monastery of the Gelug school, set on a hill above the Indus Valley. Its architecture and daily monastic life form part of Ladakh’s distinctive cultural landscape.',
      travelPlanning: {
        baseCamp: 'Leh, with the monastery and Indus Valley sites reached by local road transfers.',
        howToReach: { airport: 'Kushok Bakula Rimpochee Airport (IXL) in Leh.', railwayStation: 'Ladakh has no railway; the nearest broad-gauge railheads are in Jammu or Chandigarh.', roadRoute: 'Seasonal road routes reach Leh from Srinagar or Manali; check official road and weather updates before travel.' },
        permitsAndFitness: 'Allow at least 24–48 hours to acclimatize in Leh before exertion and seek medical guidance if you have altitude-related health concerns. Check current monastery visiting hours, local access rules and any permit requirements.',
        packingEssentials: ['Warm layers and a windproof jacket', 'Sun hat, sunglasses and high-SPF sunscreen', 'Refillable water bottle and personal medication', 'Modest clothing and valid photo identification']
      },
      gallery: [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTHqqVfl2faFWhnFn5ana6Ui2f-VapughG4AF0nKvBu6A&s=10', alt: 'Himalayan monastery landscape beneath high mountain peaks' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEsJCHXu8mG3Ob3eXEuUrP56DuHdawz_wr884WDCy7BA&s=10', alt: 'High-altitude valley in the Himalayas' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR_I8hs7mK4CRWtr2RgLlfK3Xr6DAwv3aywtGw6VseTBA&s=10', alt: 'A snow-covered Himalayan mountain under the evening sky' }
      ]
    },
    {
      name: 'Ghorepani & Poon Hill Himalayan Trek', region: 'Annapurna Region', country: 'Nepal', category: 'Mountain Trek', difficulty: 'Moderate',
      altitude: '3,210 m (Poon Hill)', duration: '6 days', bestSeason: 'March–May, October–November', price: 37999,
      brief: 'Walk through stone-built Gurung and Magar villages, rhododendron forests and mountain viewpoints on a classic foothills trek in Nepal’s Annapurna region. Dawn at Poon Hill can reveal a broad Himalayan panorama when weather is clear.\n\nThis route is a multi-day hike with steep stone stairways and changing altitude. A gradual pace, local guidance and flexible plans help make the journey more comfortable.',
      history: 'The Annapurna region is home to diverse communities and long-established mountain trails connecting villages and high pastures. The Annapurna Conservation Area was established to protect the region’s landscapes, wildlife and cultural heritage while supporting local livelihoods.',
      travelPlanning: {
        baseCamp: 'Pokhara, with road transfers to the trailhead near Nayapul or Ulleri depending on the itinerary.',
        howToReach: { airport: 'Tribhuvan International Airport in Kathmandu, then a domestic flight or road transfer to Pokhara.', railwayStation: 'No passenger railway serves Pokhara; use road connections from Kathmandu or the Indian border.', roadRoute: 'Pokhara connects to Kathmandu by highway; local jeeps and buses reach trail villages.' },
        permitsAndFitness: 'Trekking permits and registration requirements can change; confirm current rules with Nepal Tourism Board or the relevant local authority. Expect long walking days and steep steps; allow time to acclimatize and carry valid travel documents.',
        packingEssentials: ['Layered clothing and a waterproof shell', 'Broken-in trekking shoes and warm socks', 'Sun protection, reusable water bottle and water treatment', 'Personal medication and a headlamp']
      },
      gallery: [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRuz_ArNn6L78UGYTGRvOEQhF1ivA0FjO_aSOk2V-wygw&s=10', alt: 'Himalayan mountain range above a forested Nepal valley' },
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSS75MNx0oKT02QwHCqexQDBddbMFf9hgZMMXkuFe14kg&s=10', alt: 'Snow-covered peaks in the Annapurna region' },
        { src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=90', alt: 'Mountain summit beneath a dramatic evening sky' }
      ]
    },
    {
      name: 'Paro Taktsang Monastery Trail', region: 'Paro Valley', country: 'Bhutan', category: 'Exploration Adventures', difficulty: 'Moderate',
      altitude: 'About 3,120 m', duration: '4 days', bestSeason: 'March–May, September–November', price: 45999,
      brief: 'Hike through pine forest above Paro Valley to the cliffside Taktsang monastery, widely known as the Tiger’s Nest. The route combines mountain scenery, cultural context and a steady uphill walk to one of Bhutan’s best-known landmarks.\n\nThe trail is steep in places and visitors must follow monastery etiquette and local instructions. Weather, access rules and visitor arrangements may change, so plan with current official guidance.',
      history: 'Taktsang Palphug Monastery is associated with the Bhutanese Buddhist tradition and the legend of Guru Padmasambhava’s arrival in the region. The present monastery complex was established in the late seventeenth century on a cliffside above Paro Valley.',
      travelPlanning: {
        baseCamp: 'Paro town, with the trailhead reached by local road transfer.',
        howToReach: { airport: 'Paro International Airport, subject to current international flight schedules and entry requirements.', railwayStation: 'Bhutan has no passenger railway; international visitors commonly connect by air or overland from India.', roadRoute: 'Paro is connected by road to Thimphu and other main valleys; check border and permit arrangements before travel.' },
        permitsAndFitness: 'Check current Bhutan visa, entry permit, guide and Sustainable Development Fee requirements with official Bhutan tourism sources before booking. The hike involves a sustained uphill climb and stairs; use a local guide where required and respect monastery rules.',
        packingEssentials: ['Modest clothing suitable for a monastery visit', 'Comfortable hiking shoes with grip', 'Rain layer, sun protection and refillable water bottle', 'Passport, travel documents and personal medication']
      },
      gallery: [
        { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTa09HzfdAFtzPIy1gZTcAuwNmos4faqy1stFYBl7nirQ&s=10', alt: 'Himalayan mountain slopes surrounding a monastery trail' },
        { src: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=1200&q=90', alt: 'Sunlight over a forested mountain landscape' },
        { src: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=90', alt: 'A mountain valley under a clear sky' }
      ]
    },
    {
      name: 'Ella Rock & Tea Country Walk', region: 'Ella Highlands', country: 'Sri Lanka', category: 'Exploration Adventures', difficulty: 'Moderate',
      altitude: 'About 1,041 m', duration: '4 days', bestSeason: 'December–March', price: 21999,
      brief: 'Follow a local trail through tea country and forest to the Ella Rock viewpoint, with wide views across Sri Lanka’s central highlands on clear days. The experience pairs a rewarding day walk with time to explore the region’s railway heritage and nearby countryside.\n\nTrail conditions and weather can vary, and route-finding is not always straightforward. Check local advice before setting out and consider walking with a registered local guide.',
      history: 'Ella sits in Sri Lanka’s central highlands, a region shaped by tea cultivation, rail connections and the communities who live among the surrounding plantations. The area’s hill-country landscapes are part of the island’s broader cultural and agricultural heritage.',
      travelPlanning: {
        baseCamp: 'Ella town, within reach of the trail and local guesthouses.',
        howToReach: { airport: 'Bandaranaike International Airport near Colombo, followed by a road or rail journey into the hill country.', railwayStation: 'Ella Railway Station is on Sri Lanka’s scenic hill-country rail line.', roadRoute: 'Road transfers connect Ella with Badulla, Nuwara Eliya and other central highland towns.' },
        permitsAndFitness: 'Confirm current trail access, weather and local guidance before departure. The walk includes uneven ground and uphill sections; wear suitable shoes, carry water and avoid walking alone in poor visibility.',
        packingEssentials: ['Comfortable walking shoes with grip', 'Light rain jacket and a warm layer', 'Water, sun protection and insect repellent', 'Passport copy and personal medication']
      },
      gallery: [
        { src: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1600&q=90', alt: 'Sunrise across green highland hills' },
        { src: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1200&q=90', alt: 'Rolling countryside in soft morning light' },
        { src: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=90', alt: 'A calm mountain lake among green hills' }
      ]
    }
  ];

  readonly regions = [...new Set(this.places.map((place) => place.region))].sort();
  readonly categories = [...new Set(this.places.map((place) => place.category))].sort();

  setDestinationScope(scope: 'All' | 'India' | 'International'): void {
    this.destinationScope = scope;
    this.location = 'All';
  }

  filteredPlaces(): AdventurePlace[] {
    return this.places.filter((place) =>
      (this.destinationScope === 'All' || (this.destinationScope === 'India' ? (place.country || 'India') === 'India' : (place.country || 'India') !== 'India')) &&
      (this.location === 'All' || place.region === this.location) &&
      (this.category === 'All' || place.category === this.category) &&
      (this.difficulty === 'All' || place.difficulty === this.difficulty) &&
      (this.fitness === 'Any' || this.fitnessLevel(place) === this.fitness) &&
      (this.duration === 'Any' || (this.duration === 'short' ? this.durationDays(place.duration) <= 2 : this.durationDays(place.duration) >= 3)) &&
      (this.budget === 'Any' || (this.budget === 'under' ? place.price < 5000 : place.price >= 5000))
    );
  }

  paragraphs(brief: string): string[] {
    return brief.split('\n\n');
  }

  openPlace(place: AdventurePlace): void {
    this.selectedPlace.set(place);
    this.activeImage.set(0);
    this.confirmation.set(null);
    this.travelDate = '';
    this.travelers = 1;
    this.fullName = '';
    this.phone = '';
    this.pickupCity = '';
  }

  closePlace(): void {
    this.selectedPlace.set(null);
  }

  fitnessLevel(place: AdventurePlace): 'Low' | 'Moderate' | 'High' {
    if (place.fitness) return place.fitness;
    if (place.difficulty === 'Challenging') return 'High';
    if (place.difficulty === 'Moderate') return 'Moderate';
    return 'Low';
  }

  guideInfo(place: AdventurePlace): string {
    return place.guide || 'Certified local guide';
  }

  mealInfo(place: AdventurePlace): string {
    return place.meals || 'Meals and dietary needs confirmed before departure';
  }

  isWishlisted(place: AdventurePlace): boolean {
    return this.wishlistedPlaces().includes(place.name);
  }

  toggleWishlist(place: AdventurePlace): void {
    const updated = this.isWishlisted(place)
      ? this.wishlistedPlaces().filter((name) => name !== place.name)
      : [place.name, ...this.wishlistedPlaces()];
    this.wishlistedPlaces.set(updated);
    this.writeLocal('kenkeen_adventure_wishlist', updated);
  }

  async shareAdventure(place: AdventurePlace): Promise<void> {
    const shareData = {
      title: place.name,
      text: `${place.name} — ${place.duration}, ${place.difficulty}, from ₹${place.price.toLocaleString('en-IN')}`,
      url: window.location.href
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        this.showShareFeedback('Adventure shared.');
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
    }
    await this.copyShareText(`${shareData.text}\n${shareData.url}`);
  }

  private async copyShareText(text: string): Promise<void> {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard access is unavailable');
      await navigator.clipboard.writeText(text);
      this.showShareFeedback('Adventure details copied. Paste them into a message to share.');
    } catch {
      const copiedText = window.prompt('Copy these adventure details to share:', text);
      this.showShareFeedback(copiedText === null ? 'Sharing was cancelled.' : 'Adventure details are ready to copy and share.');
    }
  }

  private showShareFeedback(message: string): void {
    this.shareFeedback.set(message);
    window.setTimeout(() => this.shareFeedback.set(''), 5000);
  }

  suggestedDates(): { value: string; label: string }[] {
    return [1, 7, 14].map((days, index) => {
      const date = new Date();
      date.setDate(date.getDate() + days);
      return {
        value: this.toDateString(date),
        label: index === 0 ? `Next ${date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })}` : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      };
    });
  }

  groupDiscountPercent(): number {
    if (this.travelers >= 10) return 15;
    if (this.travelers >= 5) return 10;
    return 0;
  }

  bookingTotal(place: AdventurePlace): number {
    const subtotal = place.price * this.travelers;
    return Math.round(subtotal * (1 - this.groupDiscountPercent() / 100));
  }

  visibleReviews(): AdventureReview[] {
    return [...this.guestReviews(), ...this.sampleReviews];
  }

  onReviewPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      this.reviewNotice.set('Please choose a photo smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => this.reviewPhoto.set(String(reader.result));
    reader.readAsDataURL(file);
  }

  submitReview(place: AdventurePlace): void {
    const comment = this.reviewComment.trim();
    if (!comment) {
      this.reviewNotice.set('Please add a short review before posting.');
      return;
    }
    const review: AdventureReview = {
      adventure: place.name,
      rating: this.reviewRating,
      name: this.reviewName.trim() || 'Adventure guest',
      comment,
      photo: this.reviewPhoto() || undefined,
      createdAt: new Date().toISOString()
    };
    const updated = [review, ...this.guestReviews()];
    this.guestReviews.set(updated);
    this.writeLocal('kenkeen_adventure_reviews', updated);
    this.reviewComment = '';
    this.reviewName = '';
    this.reviewPhoto.set('');
    this.reviewRating = 5;
    this.reviewNotice.set('Thank you. Your guest review has been saved.');
  }

  book(place: AdventurePlace, form: NgForm): void {
    if (!form.valid || !this.travelDate || this.travelDate < this.minDate || !Number.isInteger(this.travelers) || this.travelers < 1 || this.travelers > 12) {
      return;
    }

    const booking: AdventureBooking = {
      id: `KKS-ADV-${Math.floor(10000 + Math.random() * 90000)}`,
      place: place.name,
      date: this.travelDate,
      travelers: this.travelers,
      name: this.fullName.trim(),
      phone: this.phone,
      pickupCity: this.pickupCity.trim(),
      total: this.bookingTotal(place)
    };
    this.platform.startCheckout({
      id: booking.id,
      type: 'Adventure',
      title: place.name,
      detail: `${booking.date} · ${booking.travelers} traveler${booking.travelers === 1 ? '' : 's'} · ${booking.pickupCity} · ${booking.name} · ${booking.phone}`,
      amount: booking.total,
      status: 'Confirmed'
    });
  }

  private durationDays(duration: string): number {
    return Number.parseInt(duration, 10);
  }

  private today(): string {
    const date = new Date();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }

  private toDateString(date: Date): string {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }

  private readStringArray(key: string): string[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const value = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
    } catch {
      return [];
    }
  }

  private readReviews(): AdventureReview[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const value = JSON.parse(localStorage.getItem('kenkeen_adventure_reviews') || '[]');
      return Array.isArray(value) ? value as AdventureReview[] : [];
    } catch {
      return [];
    }
  }

  private writeLocal(key: string, value: unknown): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      this.reviewNotice.set('Saved for this view, but browser storage is currently full.');
    }
  }
}
