import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

interface Tour {
  name: string;
  region: string;
  difficulty: string;
  category: string;
  days: number;
  price: number;
  rating: string;
  image: string;
  description: string;
  highlights: string[];
  itinerary: string[];
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="service-hero adventure-hero"><div class="container"><span class="eyebrow">GO BEYOND THE EVERYDAY</span><h1>Explore the <span class="gold-text">Extraordinary.</span></h1><p>Discover breathtaking destinations, exciting adventures, and unforgettable travel experiences. From peaceful getaways to thrilling outdoor activities, we bring you carefully planned journeys, comfortable stays, and personalized services. All you need to do is choose your destination and enjoy every moment.</p></div></section>
    <section class="division-overview"><div class="container">
      <article class="definition-card card"><span class="eyebrow">WHAT IS AN ADVENTURE TOUR?</span><h2>Go further, with a plan.</h2><p>An adventure tour is a guided outdoor experience that pairs active exploration with local expertise, suitable equipment and thoughtful safety planning.</p></article>
      <div class="division-gallery" aria-label="Adventure tour photo gallery"><figure *ngFor="let photo of gallery"><img [src]="photo.src" [alt]="photo.alt" loading="lazy"><figcaption>{{ photo.caption }}</figcaption></figure></div>
      <!-- <section class="tier-section" aria-labelledby="adventure-tiers"><div class="tier-heading"><span class="eyebrow">COMFORT FOR EVERY KIND OF JOURNEY</span><h2 id="adventure-tiers" class="section-title">Hospitality &amp; facilities</h2><p>Choose the support and comfort level that suits your trip.</p></div><div class="tier-grid"><article class="tier-card card" *ngFor="let tier of hospitalityTiers"><span class="tier-level">{{ tier.level }}</span><h3>{{ tier.name }}</h3><dl><div><dt>Stay</dt><dd>{{ tier.stay }}</dd></div><div><dt>Guidance &amp; gear</dt><dd>{{ tier.guidance }}</dd></div><div><dt>Meals &amp; support</dt><dd>{{ tier.support }}</dd></div></dl></article></div></section> -->
    </div></section>
    <section class="category-section"><div class="container">
      <div class="section-heading"><div><span class="eyebrow">CHOOSE YOUR KIND OF THRILL</span><h2 class="section-title">Seven ways to seek adventure</h2></div><p>Find an experience that matches your energy, comfort level and sense of curiosity.</p></div>
      <div class="category-grid">
        <article class="category-card" *ngFor="let item of categories">
          <span class="category-icon">{{ item.icon }}</span><h3>{{ item.name }}</h3><p>{{ item.activities }}</p>
        </article>
      </div>
    </div></section>
    <section class="page-section"><div class="container">
      <div class="intro-row"><div><span class="eyebrow">CURATED FOR YOU</span><h2 class="section-title">Find your next story</h2></div><div class="filters">
        <select class="control" aria-label="Filter by location" [(ngModel)]="location"><option value="All">All locations</option><option *ngFor="let region of regions" [value]="region">{{ region }}</option></select>
        <select class="control" aria-label="Filter by adventure type" [(ngModel)]="category"><option value="All">All adventures</option><option *ngFor="let item of categories">{{ item.name }}</option></select>
        <select class="control" aria-label="Filter by difficulty" [(ngModel)]="difficulty"><option value="All">All levels</option><option>Easy</option><option>Moderate</option><option>Challenging</option></select>
        <select class="control" aria-label="Filter by duration" [(ngModel)]="duration"><option value="Any">Any duration</option><option value="short">1–2 days</option><option value="long">3+ days</option></select>
        <select class="control" aria-label="Filter by budget" [(ngModel)]="budget"><option value="Any">Any budget</option><option value="under">Under ₹5,000</option><option value="over">₹5,000+</option></select>
      </div></div>
      <div class="tour-grid">
        <article class="tour card" *ngFor="let tour of filteredTours()">
          <div class="tour-image" [style.background-image]="'url(' + tour.image + ')'"><span class="rating">★ {{ tour.rating }}</span></div>
          <div class="tour-body"><div class="tour-meta">{{ tour.region }} <span>·</span> {{ tour.days }} days <span>·</span> {{ tour.difficulty }}</div><h3>{{ tour.name }}</h3><p>{{ tour.description }}</p><div class="tour-highlights"><span *ngFor="let highlight of tour.highlights">{{ highlight }}</span></div><div class="tour-bottom"><strong>₹{{ tour.price | number }} <small>/ person</small></strong><button class="text-btn" (click)="openTour(tour)">Explore →</button></div></div>
        </article>
        <p class="empty" *ngIf="filteredTours().length === 0">No journeys match those filters. Try broadening your search.</p>
      </div>
    </div></section>
    <section class="safety-section"><div class="container">
      <div class="safety-heading"><div><span class="eyebrow">YOUR CONFIDENCE COMES FIRST</span><h2 class="section-title">Adventure, with safety built in</h2></div><p>Every outing follows a prepared safety plan. The goal is not to remove excitement, but to help you enjoy it responsibly.</p></div>
      <div class="safety-grid">
        <article><span>01</span><h3>Qualified leaders</h3><p>Certified, experienced guides lead every trip and hold current first-aid training.</p></article>
        <article><span>02</span><h3>Checked equipment</h3><p>Helmets, harnesses and activity gear are inspected and fitted before every session.</p></article>
        <article><span>03</span><h3>Clear readiness checks</h3><p>We confirm fitness, weather, skill level and health requirements before confirming a booking.</p></article>
        <article><span>04</span><h3>Prepared for emergencies</h3><p>Routes include communication plans, emergency contacts and access to local support.</p></article>
      </div>
      <div class="safety-note"><strong>Please participate safely:</strong> Follow your guide, disclose relevant health conditions, wear the provided equipment and do not attempt an activity beyond your comfort or fitness level.</div>
    </div></section>
    <div class="overlay" *ngIf="selectedTour() as tour" (click)="selectedTour.set(null)">
      <section class="tour-modal card" role="dialog" aria-modal="true" [attr.aria-label]="tour.name" (click)="$event.stopPropagation()">
        <button class="close" (click)="selectedTour.set(null)" aria-label="Close">×</button><div class="modal-image" [style.background-image]="'url(' + tour.image + ')'"></div>
        <div class="modal-content"><span class="eyebrow">{{ tour.category }} · {{ tour.region }} · {{ tour.days }} DAYS</span><h2>{{ tour.name }}</h2><p>{{ tour.description }} Includes expert trip leaders, local stays and all listed activities. Travel to the meeting point is not included.</p>
          <div class="modal-highlights"><span *ngFor="let highlight of tour.highlights">{{ highlight }}</span></div>
          <h3>Your itinerary</h3><details *ngFor="let day of tour.itinerary; let i = index" [open]="i === 0"><summary>Day {{ i + 1 }} <span>{{ day }}</span></summary><p>Settle in, meet your local guide and enjoy a thoughtfully planned day at an easy pace.</p></details>
          <div class="booking-fields"><label class="field">Choose a batch<select [(ngModel)]="batch"><option>Dec 14 – Dec 16, 2026</option><option>Jan 09 – Jan 11, 2027</option><option>Feb 20 – Feb 22, 2027</option></select></label><label class="field">Travellers<input type="number" min="1" max="12" [(ngModel)]="travellers"></label></div>
          <div class="modal-footer"><strong>₹{{ tour.price * travellers | number }} <small>total</small></strong><button class="btn btn-gold" (click)="book(tour)">Reserve your place</button></div>
        </div>
      </section>
    </div>
    <div class="toast" *ngIf="notice()">{{ notice() }}</div>
  `,
  styles: [`
    .adventure-hero{background:linear-gradient(90deg,#0a192fe8 0%,#0a192fc2 48%,#0a192f2b 100%),url('/assets/adventure-hero.png') center / cover no-repeat}
    .division-overview{padding:42px 0 0}.definition-card{border-left:4px solid var(--gold);padding:22px 26px}.definition-card h2{margin:8px 0;color:var(--navy);font:600 24px var(--serif)}.definition-card p{max-width:780px;margin:0;color:var(--muted);font-size:13px;line-height:1.75}
    .division-gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:13px;margin:22px 0 42px}.division-gallery figure{position:relative;height:205px;overflow:hidden;margin:0;border-radius:8px;background:#e8edf0}.division-gallery img{width:100%;height:100%;object-fit:cover}.division-gallery figcaption{position:absolute;right:0;bottom:0;left:0;background:linear-gradient(transparent,#071323c9);padding:25px 14px 12px;color:#fff;font-size:11px;font-weight:700}
    .tier-section{padding-bottom:10px}.tier-heading{margin-bottom:18px}.tier-heading .section-title{margin-bottom:5px}.tier-heading p{margin:0;color:var(--muted);font-size:12px}.tier-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:13px}.tier-card{padding:18px}.tier-level{color:#9a7a12;font-size:9px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}.tier-card h3{margin:7px 0 14px;color:var(--navy);font:600 17px var(--serif)}.tier-card dl{margin:0}.tier-card dl div{display:grid;grid-template-columns:105px 1fr;gap:8px;border-top:1px solid var(--line);padding:9px 0}.tier-card dt{color:#8791a0;font-size:10px}.tier-card dd{margin:0;color:var(--slate);font-size:10px;line-height:1.5}
    .category-section { background:#f7f8fa; padding:54px 0; }.section-heading,.safety-heading { display:flex; align-items:end; justify-content:space-between; gap:30px; margin-bottom:24px; }.section-heading p,.safety-heading p { max-width:430px; color:var(--muted); font-size:12px; line-height:1.7; }.category-grid { display:grid; grid-template-columns:repeat(7,1fr); gap:10px; }.category-card { min-height:155px; border:1px solid var(--line); border-radius:8px; background:#fff; padding:14px 12px; text-align:center; }.category-icon { display:grid; width:42px; height:42px; place-items:center; border-radius:50%; background:#faf5df; margin:0 auto 10px; font-size:20px; }.category-card h3 { min-height:38px; margin:0 0 7px; color:var(--navy); font:600 13px/1.35 var(--serif); }.category-card p { margin:0; color:var(--muted); font-size:9px; line-height:1.5; }
    .intro-row { display:grid; gap:18px; margin-bottom:25px; }
    .filters { display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); gap:9px; }.filters select { min-width:0; width:100%; font-size:12px; }
    .tour-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:18px; }.tour { overflow:hidden; }
    .tour-image { position:relative; height:165px; background-size:cover; background-position:center; }.rating { position:absolute; top:12px; right:12px; border-radius:20px; background:#fff; padding:5px 8px; color:#8d6f16; font-size:10px; font-weight:700; }
    .tour-body { padding:16px; }.tour-meta { color:#8a94a3; font-size:10px; }.tour-meta span { margin:0 4px; color:var(--gold); }.tour h3 { margin:9px 0; color:var(--navy); font:600 16px var(--serif); }.tour p { min-height:53px; color:#758091; font-size:11px; line-height:1.6; }
    .tour-bottom { display:flex; align-items:center; justify-content:space-between; border-top:1px solid var(--line); padding-top:12px; }.tour-bottom strong { color:var(--navy); font-size:14px; }.tour-bottom small { color:#8993a2; font-size:9px; font-weight:400; }.text-btn { border:0; background:none; color:#a98719; font-size:11px; font-weight:700; }
    .tour-highlights,.modal-highlights { display:flex; flex-wrap:wrap; gap:5px; margin:10px 0 12px; }.tour-highlights span,.modal-highlights span { border-radius:20px; background:#f5f6f8; color:#657185; padding:5px 7px; font-size:8px; }.modal-highlights span { font-size:9px; }
    .safety-section { background:var(--navy); color:#fff; padding:58px 0; }.safety-section .section-title { color:#fff; }.safety-section .safety-heading p { color:#bcc7d4; }.safety-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; }.safety-grid article { border:1px solid #ffffff1c; border-radius:8px; background:#ffffff08; padding:20px; }.safety-grid article > span { color:var(--gold-light); font-size:11px; font-weight:700; }.safety-grid h3 { margin:12px 0 8px; font:600 15px var(--serif); }.safety-grid p { margin:0; color:#bec9d6; font-size:11px; line-height:1.7; }.safety-note { border-left:3px solid var(--gold); margin-top:18px; background:#ffffff08; padding:13px 16px; color:#d7dee7; font-size:11px; line-height:1.6; }.safety-note strong { color:#fff; }
    .empty { grid-column:1/-1; padding:35px; text-align:center; color:var(--muted); }.overlay { position:fixed; z-index:30; inset:0; display:grid; place-items:center; background:#071323a8; padding:20px; }
    .tour-modal { position:relative; display:grid; grid-template-columns:.75fr 1.25fr; width:min(820px,100%); max-height:90vh; overflow:auto; }.modal-image { min-height:100%; background-position:center; background-size:cover; }.modal-content { padding:28px; }.modal-content h2 { margin:8px 0; color:var(--navy); font:600 26px var(--serif); }.modal-content > p { color:var(--muted); font-size:12px; line-height:1.7; }.modal-content h3 { color:var(--navy); font:600 15px var(--serif); }
    details { border-top:1px solid var(--line); padding:11px 0; font-size:11px; }summary { cursor:pointer; color:#a98719; font-weight:700; }summary span { padding-left:12px; color:var(--slate); font-weight:500; }details p { color:var(--muted); line-height:1.5; }
    .booking-fields { display:grid; grid-template-columns:1.5fr .7fr; gap:12px; margin-top:14px; }.field { font-size:11px; }.field input,.field select { font-size:11px; }.modal-footer { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-top:17px; }.modal-footer strong { color:var(--navy); font-size:18px; }.modal-footer small { color:var(--muted); font-size:10px; font-weight:400; }.close { position:absolute; z-index:2; top:9px; right:10px; width:34px; height:34px; border:0; border-radius:50%; background:#fff; font-size:23px; }
    @media(max-width:950px){.tour-grid{grid-template-columns:repeat(2,1fr)}}
    @media(max-width:950px){.category-grid{grid-template-columns:repeat(4,1fr)}.safety-grid{grid-template-columns:repeat(2,1fr)}}
    @media(max-width:800px){.filters{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media(max-width:700px){.division-gallery figure{height:165px}.tier-grid{grid-template-columns:1fr}}
    @media(max-width:600px){.tour-grid{grid-template-columns:1fr}.filters{grid-template-columns:repeat(2,minmax(0,1fr))}.tour-modal{grid-template-columns:1fr}.modal-image{min-height:145px}.modal-content{padding:20px}.booking-fields{grid-template-columns:1fr 1fr}.modal-footer{align-items:start;flex-direction:column}.category-grid{grid-template-columns:repeat(2,1fr)}.section-heading,.safety-heading{align-items:start;flex-direction:column}.category-card{min-height:145px}.safety-grid{grid-template-columns:1fr}}
    @media(max-width:520px){.division-overview{padding-top:28px}.division-gallery{grid-template-columns:1fr 1fr;gap:8px;margin-bottom:32px}.division-gallery figure{height:135px}.division-gallery figure:first-child{grid-column:1/-1;height:180px}.definition-card{padding:18px}.tier-card dl div{grid-template-columns:95px 1fr}}
  `]
})
export class AdventuresComponent {
  private readonly platform = inject(KenkeenPlatformService);
  readonly selectedTour = signal<Tour | null>(null);
  readonly notice = signal('');
  readonly gallery: { src: string; alt: string; caption: string }[] = [
    { src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1000&q=85', alt: 'Mountain range beneath a starry night sky', caption: 'Find your trail' },
    { src: 'https://images.unsplash.com/photo-1523712999610-f77fbcfc3843?auto=format&fit=crop&w=900&q=85', alt: 'Sunlight falling through a green forest', caption: 'Explore the wild' },
    { src: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=900&q=85', alt: 'Wild deer in a forest clearing', caption: 'Meet the outdoors' }
  ];
  readonly hospitalityTiers: { name: string; level: string; stay: string; guidance: string; support: string }[] = [
    { name: 'Budget', level: 'Low comfort', stay: 'Shared campsite or simple homestay', guidance: 'Small group, essential checked gear', support: 'Basic meals and trail support' },
    { name: 'Standard', level: 'Mid comfort', stay: 'Comfortable lodge or private tent', guidance: 'Smaller group, quality gear included', support: 'Planned meals and guide assistance' },
    { name: 'Luxury', level: 'High comfort', stay: 'Boutique stay with private rooms', guidance: 'Private expert guide and premium kit', support: 'Curated dining and dedicated support' }
  ];
  difficulty = 'All';
  category = 'All';
  location = 'All';
  duration = 'Any';
  budget = 'Any';
  batch = 'Dec 14 – Dec 16, 2026';
  travellers = 1;
  readonly categories = [
    { name: 'Mountain Adventures', icon: '⛰', activities: 'Trekking, hiking, climbing, camping' },
    { name: 'Air Adventures', icon: '◉', activities: 'Skydiving, paragliding, parasailing' },
    { name: 'Water Adventures', icon: '≈', activities: 'Rafting, diving, kayaking, surfing' },
    { name: 'Road Adventures', icon: '↗', activities: 'Jeep safaris, biking, ATV rides' },
    { name: 'Wildlife Adventures', icon: '♧', activities: 'Safari, photography, bird watching' },
    { name: 'Exploration Adventures', icon: '⌖', activities: 'Caves, forests, waterfalls, deserts' },
    { name: 'Extreme Adventures', icon: '↯', activities: 'Bungee jumping, rappelling, free fall' }
  ];
  readonly tours: Tour[] = [
    { name: 'Kudremukh Green Trail', region: 'Karnataka', difficulty: 'Moderate', category: 'Mountain Adventures', days: 2, price: 4299, rating: '4.9', image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=900&q=85', description: 'Walk through misty shola forests to one of the Western Ghats’ most rewarding summits.', highlights: ['Expert trek leader', 'Forest permits', 'Packed lunch'], itinerary: ['Arrive at Mullodi · forest walk', 'Summit trek · return to Bengaluru'] },
    { name: 'Skandagiri Sunrise Trek', region: 'Karnataka', difficulty: 'Moderate', category: 'Mountain Adventures', days: 1, price: 2499, rating: '4.8', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85', description: 'Climb into the dawn sky for cool mountain air, views from the peak and a memorable sunrise.', highlights: ['Certified trek guide', 'Headlamp', 'Breakfast'], itinerary: ['Meet at base · night trek briefing', 'Summit sunrise · return trail'] },
    { name: 'River Rush in Dandeli', region: 'Karnataka', difficulty: 'Easy', category: 'Water Adventures', days: 2, price: 5499, rating: '4.8', image: 'https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=900&q=85', description: 'White-water thrills, riverside evenings and forest trails in the heart of Dandeli.', highlights: ['Safety briefing', 'Rafting gear', 'Riverside camp'], itinerary: ['Check-in · riverside camp', 'Rafting · nature trail'] },
    { name: 'Malvan Island Dive', region: 'Maharashtra', difficulty: 'Moderate', category: 'Water Adventures', days: 2, price: 7999, rating: '4.9', image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=85', description: 'Discover clear coastal waters, colourful marine life and guided open-water diving sessions.', highlights: ['PADI-led dives', 'Dive equipment', 'Island stay'], itinerary: ['Dive briefing · pool practice', 'Boat dives · beach evening'] },
    { name: 'Nagarhole Wild Escape', region: 'Karnataka', difficulty: 'Easy', category: 'Wildlife Adventures', days: 2, price: 6899, rating: '4.9', image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=900&q=85', description: 'A slow, considered safari experience among the teak forests and wildlife of Nagarhole.', highlights: ['Naturalist guide', 'Park entry', 'Village lunch'], itinerary: ['Arrive · evening forest drive', 'Morning safari · village lunch'] },
    { name: 'Kabini Birding Weekend', region: 'Karnataka', difficulty: 'Easy', category: 'Wildlife Adventures', days: 2, price: 6199, rating: '4.8', image: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=900&q=85', description: 'Explore lakeside habitats with an expert naturalist and look for rare birds and woodland wildlife.', highlights: ['Naturalist-led walk', 'Birding kit', 'Forest lodge'], itinerary: ['Lodge check-in · bird walk', 'Dawn safari · lakeside brunch'] },
    { name: 'Chikmagalur Star Camp', region: 'Karnataka', difficulty: 'Challenging', category: 'Exploration Adventures', days: 3, price: 8999, rating: '4.7', image: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=900&q=85', description: 'Sleep beneath a canopy of stars and wake up to the rolling coffee estates of the Ghats.', highlights: ['Sunrise trek', 'Camp gear', 'Coffee estate walk'], itinerary: ['Estate walk · camp set-up', 'Mullayanagiri sunrise trek', 'Breakfast · return journey'] },
    { name: 'Sahyadri Cave Quest', region: 'Maharashtra', difficulty: 'Moderate', category: 'Exploration Adventures', days: 2, price: 5799, rating: '4.7', image: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=900&q=85', description: 'Explore ancient rock formations, cave passages and remote viewpoints with an experienced local team.', highlights: ['Cave guide', 'Safety helmet', 'Village meal'], itinerary: ['Trail walk · cave briefing', 'Cave exploration · return hike'] },
    { name: 'Mysore Tandem Flight', region: 'Karnataka', difficulty: 'Moderate', category: 'Air Adventures', days: 1, price: 9999, rating: '4.9', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6L-u31Qy6ABkTJ-zoSKx7r7K9pMlKR2Mo7nzDqtPXcaO3-X12fJH7X7s&s=10', description: 'Experience a licensed tandem flight with a pre-flight safety briefing and a complete equipment check.', highlights: ['Licensed pilot', 'Safety harness', 'Flight certificate'], itinerary: ['Arrival · safety briefing', 'Tandem flight · debrief'] },
    { name: 'Bir Mountain Glide', region: 'Himachal Pradesh', difficulty: 'Moderate', category: 'Air Adventures', days: 2, price: 6499, rating: '4.8', image: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=900&q=85', description: 'Soar over Himalayan foothills with a certified tandem paragliding pilot and an easy mountain stay.', highlights: ['Certified pilot', 'Pre-flight training', 'Weather check'], itinerary: ['Ground briefing · hill transfer', 'Paragliding session · café evening'] },
    { name: 'Rajasthan Jeep Safari', region: 'Rajasthan', difficulty: 'Moderate', category: 'Road Adventures', days: 2, price: 7499, rating: '4.7', image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=85', description: 'Travel through dramatic desert tracks, village roads and dunes in a professionally driven off-road jeep.', highlights: ['Experienced driver', 'Desert camp', 'Route briefing'], itinerary: ['Jaisalmer briefing · village trail', 'Dune crossing · sunset camp'] },
    { name: 'Western Ghats Bike Ride', region: 'Karnataka', difficulty: 'Challenging', category: 'Road Adventures', days: 3, price: 8699, rating: '4.8', image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=85', description: 'Ride winding ghat roads and plantation stretches with a support team and carefully paced rest stops.', highlights: ['Ride marshal', 'Road safety gear', 'Support vehicle'], itinerary: ['Bike check · practice ride', 'Coffee route ride', 'Hill descent · return'] },
    { name: 'Rishikesh Bungee Jump', region: 'Uttarakhand', difficulty: 'Challenging', category: 'Extreme Adventures', days: 1, price: 7499, rating: '4.9', image: 'https://d204ke7nckkrzf.cloudfront.net/a0fe0492-64b9-4917-a608-6610e25f2caf', description: 'Take a controlled jump at an approved adventure site with a complete harness check and expert crew.', highlights: ['Approved platform', 'Dual safety checks', 'Jump certificate'], itinerary: ['Registration · safety briefing', 'Harness fitting · jump and recovery'] },
    { name: 'Rock Rappelling Ridge', region: 'Maharashtra', difficulty: 'Challenging', category: 'Extreme Adventures', days: 1, price: 4499, rating: '4.8', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTddiS4pyMoJN4W5sytRVRiLCYHpRxV8vsBKNne0-FiRw&s=10', description: 'Descend a secured cliff face under the supervision of trained instructors using professionally checked gear.', highlights: ['Instructor-led descent', 'Certified harness', 'Anchor checks'], itinerary: ['Equipment fitting · technique practice', 'Guided cliff rappel · debrief'] }
  ];
  readonly regions = [...new Set(this.tours.map((tour) => tour.region))].sort();

  filteredTours(): Tour[] {
    return this.tours.filter((tour) =>
      (this.location === 'All' || tour.region === this.location) &&
      (this.category === 'All' || tour.category === this.category) &&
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
