import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

interface ServiceReview {
  id: string;
  name: string;
  route: string;
  icon: string;
  description: string;
  reviews: {
    rating: number;
    quote: string;
    author: string;
    context: string;
  }[];
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="reviews-hero">
      <div class="container">
        <span class="eyebrow">GOOD WORDS, ALL TOGETHER</span>
        <h1>Stories from the <span>Kenkeen community.</span></h1>
        <p>Explore feedback across Adventure, Travel, Parcel and Food. Each section explains what the service offers, with sample star-rated comments ready to be replaced by verified customer reviews.</p>
      </div>
    </section>

    <section class="review-directory page-section">
      <div class="container">
        <div class="review-intro">
          <div>
            <span class="eyebrow">FOUR SERVICES, ONE PLACE</span>
            <h2 class="section-title">A little good word</h2>
          </div>
        </div>

        <div class="review-filters" role="group" aria-label="Filter reviews by service">
          <button *ngFor="let option of filterOptions" type="button" [class.active]="activeService() === option.id" [attr.aria-pressed]="activeService() === option.id" (click)="activeService.set(option.id)">
            {{ option.name }}
          </button>
        </div>

        <div class="service-reviews">
          <section class="service-block card" *ngFor="let service of visibleSections()" [attr.aria-labelledby]="service.id + '-reviews-title'">
            <div class="service-heading">
              <span class="service-icon" aria-hidden="true">{{ service.icon }}</span>
              <div>
                <span class="eyebrow">{{ service.name }}</span>
                <h2 [id]="service.id + '-reviews-title'">{{ service.name }} reviews</h2>
                <p>{{ service.description }}</p>
              </div>
            </div>
            <div class="review-grid">
              <article class="review-card" *ngFor="let review of service.reviews">
                <div class="review-rating">
                  <span role="img" [attr.aria-label]="review.rating + ' out of 5 stars'">
                    <span *ngFor="let star of stars" aria-hidden="true">★</span>
                  </span>
                  <strong>{{ review.rating | number:'1.1-1' }}</strong>
                  <!-- <span class="sample-label">Sample review</span> -->
                </div>
                <blockquote>“{{ review.quote }}”</blockquote>
                <div class="review-byline">
                  <!-- <strong>{{ review.author }}</strong> -->
                  <span>{{ review.context }}</span>
                </div>
              </article>
            </div>
            <a class="service-link" [routerLink]="service.route">Explore {{ service.name }} <span aria-hidden="true">→</span></a>
          </section>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .reviews-hero{background:linear-gradient(115deg,#0b1d36 0%,#142f50 100%);padding:62px 0 70px;color:#fff}
    .reviews-hero .eyebrow{color:var(--gold-light)}
    .reviews-hero h1{max-width:760px;margin:10px 0;color:#fff;font:600 clamp(32px,5vw,52px)/1.15 var(--serif)}
    .reviews-hero h1 span{color:var(--gold-light)}
    .reviews-hero p{max-width:720px;margin:12px 0 0;color:#d4dde8;font-size:16px;line-height:1.65}
    .review-directory{background:var(--ivory)}
    .review-intro{display:flex;align-items:end;justify-content:space-between;gap:24px;margin-bottom:22px}
    .review-intro .section-title{margin-bottom:0}
    .review-intro>p{max-width:470px;margin:0;color:var(--muted)}
    .review-filters{display:flex;flex-wrap:wrap;gap:9px;margin-bottom:22px}
    .review-filters button{min-height:42px;border:1px solid #e3dfd4;border-radius:24px;background:#fff;padding:0 16px;color:#536071;font-weight:700}
    .review-filters button.active{border-color:var(--gold);background:var(--navy);color:#fff}
    .service-reviews{display:grid;gap:18px}
    .service-block{padding:24px}
    .service-heading{display:grid;grid-template-columns:46px 1fr;align-items:start;gap:13px;margin-bottom:18px}
    .service-icon{display:grid;width:44px;height:44px;place-items:center;border-radius:50%;background:#f8f1db;color:#886b18;font-size:21px}
    .service-heading h2{margin:4px 0;color:var(--navy);font:600 23px/1.3 var(--serif)}
    .service-heading p{max-width:760px;margin:0;color:var(--muted)}
    .review-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
    .review-card{border:1px solid var(--line);border-radius:8px;background:#fff;padding:17px}
    .review-rating{display:flex;align-items:center;gap:8px}
    .review-rating>span:first-child{color:var(--gold);font-size:17px;letter-spacing:1px}
    .review-rating>strong{color:var(--navy);font-size:13px}
    .sample-label{margin-left:auto;border-radius:20px;background:#f5f0e2;padding:4px 8px;color:#705b24;font-size:10px;font-weight:700}
    .review-card blockquote{margin:14px 0;min-height:52px;color:var(--navy);font:500 16px/1.6 var(--serif)}
    .review-byline{display:grid;gap:3px;border-top:1px solid var(--line);padding-top:10px}
    .review-byline strong{color:var(--navy);font-size:13px}
    .review-byline span{color:var(--muted);font-size:12px}
    .service-link{display:inline-flex;gap:7px;margin-top:16px;color:#8b6d18;font-size:13px;font-weight:700}
    @media(max-width:700px){.review-intro{align-items:flex-start;flex-direction:column}.review-grid{grid-template-columns:1fr}.service-block{padding:17px}.reviews-hero{padding:48px 0 54px}}
  `]
})
export class ReviewsComponent {
  readonly activeService = signal('all');
  readonly stars = [1, 2, 3, 4, 5];
  readonly filterOptions = [
    { id: 'all', name: 'All reviews' },
    { id: 'adventure', name: 'Adventure' },
    { id: 'travel', name: 'Travel' },
    { id: 'parcel', name: 'Parcel' },
    { id: 'food', name: 'Food' }
  ];

  readonly serviceReviews: ServiceReview[] = [
    {
      id: 'adventure',
      name: 'Adventure',
      route: '/adventure',
      icon: '⛰',
      description: 'Guided outdoor experiences across India’s mountains, rivers and forests, with helpful destination details and practical trip planning.',
      reviews: [
        { rating: 5, quote: 'Incredible scenery and a well-planned day from start to finish.', author: 'Sample adventure guest', context: 'Mountain and nature trips' },
        { rating: 5, quote: 'The local guidance made it easy to enjoy every moment outdoors.', author: 'Sample adventure guest', context: 'Guided outdoor experience' }
      ]
    },
    {
      id: 'travel',
      name: 'Travel',
      route: '/travel',
      icon: '✈',
      description: 'A simpler way to compare travel options, plan routes and keep the important details of a journey together.',
      reviews: [
        { rating: 5, quote: 'Finding a route and comparing options felt clear and straightforward.', author: 'Sample traveler', context: 'Journey planning' },
        { rating: 5, quote: 'I could review the trip details in one place before making a decision.', author: 'Sample traveler', context: 'Travel booking' }
      ]
    },
    {
      id: 'parcel',
      name: 'Parcel',
      route: '/parcel',
      icon: '▣',
      description: 'Convenient parcel pickup and delivery planning, with clear service choices and booking details you can follow.',
      reviews: [
        { rating: 5, quote: 'Booking a pickup was simple, and the delivery details were easy to follow.', author: 'Sample sender', context: 'Parcel pickup and delivery' },
        { rating: 5, quote: 'A handy way to arrange a delivery without the extra back and forth.', author: 'Sample sender', context: 'Local parcel service' }
      ]
    },
    {
      id: 'food',
      name: 'Food',
      route: '/food',
      icon: '♨',
      description: 'Discover local restaurants and dishes, browse menus and put together an order in a few simple steps.',
      reviews: [
        { rating: 5, quote: 'The menu was easy to browse, and I found a new local favorite.', author: 'Sample diner', context: 'Restaurant discovery' },
        { rating: 5, quote: 'A smooth way to choose a meal and keep the order details together.', author: 'Sample diner', context: 'Food ordering' }
      ]
    }
  ];

  visibleSections(): ServiceReview[] {
    return this.activeService() === 'all'
      ? this.serviceReviews
      : this.serviceReviews.filter((service) => service.id === this.activeService());
  }
}
