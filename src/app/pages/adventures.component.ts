import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

interface Tour {
  name: string;
  region: string;
  difficulty: string;
  days: number;
  price: number;
  rating: string;
  image: string;
  description: string;
  itinerary: string[];
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="service-hero"><div class="container"><span class="eyebrow">GO BEYOND THE EVERYDAY</span><h1>Explore the <span class="gold-text">Extraordinary.</span></h1><p>Small-group adventures, carefully planned by people who know the trail. All you need to bring is your sense of wonder.</p></div></section>
    <section class="page-section"><div class="container">
      <div class="intro-row"><div><span class="eyebrow">CURATED FOR YOU</span><h2 class="section-title">Find your next story</h2></div><div class="filters">
        <select class="control" aria-label="Filter by difficulty" [(ngModel)]="difficulty"><option value="All">All levels</option><option>Easy</option><option>Moderate</option><option>Challenging</option></select>
        <select class="control" aria-label="Filter by duration" [(ngModel)]="duration"><option value="Any">Any duration</option><option value="short">1–2 days</option><option value="long">3+ days</option></select>
        <select class="control" aria-label="Filter by budget" [(ngModel)]="budget"><option value="Any">Any budget</option><option value="under">Under ₹5,000</option><option value="over">₹5,000+</option></select>
      </div></div>
      <div class="tour-grid">
        <article class="tour card" *ngFor="let tour of filteredTours()">
          <div class="tour-image" [style.background-image]="'url(' + tour.image + ')'"><span class="rating">★ {{ tour.rating }}</span></div>
          <div class="tour-body"><div class="tour-meta">{{ tour.region }} <span>·</span> {{ tour.days }} days <span>·</span> {{ tour.difficulty }}</div><h3>{{ tour.name }}</h3><p>{{ tour.description }}</p><div class="tour-bottom"><strong>₹{{ tour.price | number }} <small>/ person</small></strong><button class="text-btn" (click)="openTour(tour)">Explore →</button></div></div>
        </article>
        <p class="empty" *ngIf="filteredTours().length === 0">No journeys match those filters. Try broadening your search.</p>
      </div>
    </div></section>
    <div class="overlay" *ngIf="selectedTour() as tour" (click)="selectedTour.set(null)">
      <section class="tour-modal card" role="dialog" aria-modal="true" [attr.aria-label]="tour.name" (click)="$event.stopPropagation()">
        <button class="close" (click)="selectedTour.set(null)" aria-label="Close">×</button><div class="modal-image" [style.background-image]="'url(' + tour.image + ')'"></div>
        <div class="modal-content"><span class="eyebrow">{{ tour.region }} · {{ tour.days }} DAYS</span><h2>{{ tour.name }}</h2><p>{{ tour.description }} Includes expert trip leaders, local stays and all listed activities. Travel to the meeting point is not included.</p>
          <h3>Your itinerary</h3><details *ngFor="let day of tour.itinerary; let i = index" [open]="i === 0"><summary>Day {{ i + 1 }} <span>{{ day }}</span></summary><p>Settle in, meet your local guide and enjoy a thoughtfully planned day at an easy pace.</p></details>
          <div class="booking-fields"><label class="field">Choose a batch<select [(ngModel)]="batch"><option>Dec 14 – Dec 16, 2026</option><option>Jan 09 – Jan 11, 2027</option><option>Feb 20 – Feb 22, 2027</option></select></label><label class="field">Travellers<input type="number" min="1" max="12" [(ngModel)]="travellers"></label></div>
          <div class="modal-footer"><strong>₹{{ tour.price * travellers | number }} <small>total</small></strong><button class="btn btn-gold" (click)="book(tour)">Reserve your place</button></div>
        </div>
      </section>
    </div>
    <div class="toast" *ngIf="notice()">{{ notice() }}</div>
  `,
  styles: [`
    .intro-row { display:flex; align-items:end; justify-content:space-between; gap:20px; margin-bottom:25px; }
    .filters { display:flex; flex-wrap:wrap; gap:9px; }.filters select { min-width:130px; width:auto; font-size:12px; }
    .tour-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:18px; }.tour { overflow:hidden; }
    .tour-image { position:relative; height:165px; background-size:cover; background-position:center; }.rating { position:absolute; top:12px; right:12px; border-radius:20px; background:#fff; padding:5px 8px; color:#8d6f16; font-size:10px; font-weight:700; }
    .tour-body { padding:16px; }.tour-meta { color:#8a94a3; font-size:10px; }.tour-meta span { margin:0 4px; color:var(--gold); }.tour h3 { margin:9px 0; color:var(--navy); font:600 16px var(--serif); }.tour p { min-height:53px; color:#758091; font-size:11px; line-height:1.6; }
    .tour-bottom { display:flex; align-items:center; justify-content:space-between; border-top:1px solid var(--line); padding-top:12px; }.tour-bottom strong { color:var(--navy); font-size:14px; }.tour-bottom small { color:#8993a2; font-size:9px; font-weight:400; }.text-btn { border:0; background:none; color:#a98719; font-size:11px; font-weight:700; }
    .empty { grid-column:1/-1; padding:35px; text-align:center; color:var(--muted); }.overlay { position:fixed; z-index:30; inset:0; display:grid; place-items:center; background:#071323a8; padding:20px; }
    .tour-modal { position:relative; display:grid; grid-template-columns:.75fr 1.25fr; width:min(820px,100%); max-height:90vh; overflow:auto; }.modal-image { min-height:100%; background-position:center; background-size:cover; }.modal-content { padding:28px; }.modal-content h2 { margin:8px 0; color:var(--navy); font:600 26px var(--serif); }.modal-content > p { color:var(--muted); font-size:12px; line-height:1.7; }.modal-content h3 { color:var(--navy); font:600 15px var(--serif); }
    details { border-top:1px solid var(--line); padding:11px 0; font-size:11px; }summary { cursor:pointer; color:#a98719; font-weight:700; }summary span { padding-left:12px; color:var(--slate); font-weight:500; }details p { color:var(--muted); line-height:1.5; }
    .booking-fields { display:grid; grid-template-columns:1.5fr .7fr; gap:12px; margin-top:14px; }.field { font-size:11px; }.field input,.field select { font-size:11px; }.modal-footer { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-top:17px; }.modal-footer strong { color:var(--navy); font-size:18px; }.modal-footer small { color:var(--muted); font-size:10px; font-weight:400; }.close { position:absolute; z-index:2; top:9px; right:10px; width:34px; height:34px; border:0; border-radius:50%; background:#fff; font-size:23px; }
    @media(max-width:950px){.tour-grid{grid-template-columns:repeat(2,1fr)}.intro-row{align-items:start;flex-direction:column}}
    @media(max-width:600px){.tour-grid{grid-template-columns:1fr}.filters{width:100%}.filters select{flex:1;min-width:100px}.tour-modal{grid-template-columns:1fr}.modal-image{min-height:145px}.modal-content{padding:20px}.booking-fields{grid-template-columns:1fr 1fr}.modal-footer{align-items:start;flex-direction:column}}
  `]
})
export class AdventuresComponent {
  private readonly platform = inject(KenkeenPlatformService);
  readonly selectedTour = signal<Tour | null>(null);
  readonly notice = signal('');
  difficulty = 'All';
  duration = 'Any';
  budget = 'Any';
  batch = 'Dec 14 – Dec 16, 2026';
  travellers = 1;
  readonly tours: Tour[] = [
    { name: 'Kudremukh Green Trail', region: 'Karnataka', difficulty: 'Moderate', days: 2, price: 4299, rating: '4.9', image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=900&q=85', description: 'Walk through misty shola forests to one of the Western Ghats’ most rewarding summits.', itinerary: ['Arrive at Mullodi · forest walk', 'Summit trek · return to Bengaluru'] },
    { name: 'River Rush in Dandeli', region: 'Karnataka', difficulty: 'Easy', days: 2, price: 5499, rating: '4.8', image: 'https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=900&q=85', description: 'White-water thrills, riverside evenings and forest trails in the heart of Dandeli.', itinerary: ['Check-in · riverside camp', 'Rafting · nature trail'] },
    { name: 'Nagarhole Wild Escape', region: 'Karnataka', difficulty: 'Easy', days: 2, price: 6899, rating: '4.9', image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=900&q=85', description: 'A slow, considered safari experience among the teak forests and wildlife of Nagarhole.', itinerary: ['Arrive · evening forest drive', 'Morning safari · village lunch'] },
    { name: 'Chikmagalur Star Camp', region: 'Karnataka', difficulty: 'Challenging', days: 3, price: 8999, rating: '4.7', image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=900&q=85', description: 'Sleep beneath a canopy of stars and wake up to the rolling coffee estates of the Ghats.', itinerary: ['Estate walk · camp set-up', 'Mullayanagiri sunrise trek', 'Breakfast · return journey'] }
  ];

  filteredTours(): Tour[] {
    return this.tours.filter((tour) =>
      (this.difficulty === 'All' || tour.difficulty === this.difficulty) &&
      (this.duration === 'Any' || (this.duration === 'short' ? tour.days <= 2 : tour.days >= 3)) &&
      (this.budget === 'Any' || (this.budget === 'under' ? tour.price < 5000 : tour.price >= 5000))
    );
  }

  openTour(tour: Tour): void {
    this.platform.setBookingDraft({ service: 'Adventure', details: { title: tour.name, batch: this.batch, travellers: this.travellers } });
    this.selectedTour.set(tour);
  }

  book(tour: Tour): void {
    this.platform.addOrder({ type: 'Adventure', title: tour.name, detail: `${this.batch} · ${this.travellers} traveller${this.travellers > 1 ? 's' : ''}`, amount: tour.price * this.travellers, status: 'Confirmed' });
    this.selectedTour.set(null);
    this.notice.set('Your adventure is reserved. Find it in My Bookings.');
    setTimeout(() => this.notice.set(''), 3500);
  }
}
