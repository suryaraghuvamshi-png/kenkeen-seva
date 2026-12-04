import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

type DivisionKind = 'adventure' | 'travel' | 'parcel' | 'food';

interface DivisionInnerPage {
  kind: DivisionKind;
  route: string;
  service: string;
  theme: string;
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
  definition: string;
  image: string;
  imageAlt: string;
  price: number;
  optionsLabel: string;
  options: string[];
  highlights: readonly [string, string, string];
  planning: readonly [string, string];
}

const INNER_PAGES: Record<string, DivisionInnerPage> = {
  'adventure-treks': {
    kind: 'adventure', route: '/adventure/treks', service: 'Adventure', theme: 'adventure-detail', eyebrow: 'ADVENTURE · GUIDED TREKS',
    title: 'Find your trail.', accent: 'Go at your pace.',
    description: 'Explore guided day hikes and weekend trails with local route knowledge, a clear difficulty level and practical preparation notes before you set out.',
    definition: 'A guided trek is a planned hike led by a local professional who helps with route finding, pace, safety checks and the details that make time outdoors more rewarding.',
    image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'Hikers walking together along a mountain trail', price: 2499, optionsLabel: 'Trek style',
    options: ['Guided day hike', 'Weekend mountain trek', 'Forest and waterfall walk'],
    highlights: ['Choose a route and difficulty that suits your group.', 'See duration, season and fitness guidance before booking.', 'A local guide shares route context and safety information.'],
    planning: ['Bring grippy walking shoes, water and weather-appropriate layers.', 'Confirm current trail access and local conditions before departure.']
  },
  'adventure-water-wildlife': {
    kind: 'adventure', route: '/adventure/water-wildlife', service: 'Adventure', theme: 'adventure-detail', eyebrow: 'ADVENTURE · WATER & WILDLIFE',
    title: 'Make a day of it.', accent: 'Stay close to nature.',
    description: 'Discover guided river, coast and wildlife experiences designed around responsible operators, suitable conditions and clear activity requirements.',
    definition: 'Water and wildlife adventures are outdoor activities such as rafting, kayaking and guided nature walks, planned with local conditions and participant safety in mind.',
    image: 'https://images.unsplash.com/photo-1530789253388-582c481c54b0?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'A traveller looking out over a dramatic natural landscape', price: 1899, optionsLabel: 'Experience',
    options: ['Guided river rafting', 'Coastal kayaking', 'Wildlife and nature walk'],
    highlights: ['Review activity requirements and expected duration.', 'Ask about equipment, guide credentials and group size.', 'Activities may change with weather, water levels or wildlife guidance.'],
    planning: ['Wear activity-appropriate clothing and follow guide instructions.', 'Check age, health and seasonal requirements before confirming.']
  },
  'travel-transport': {
    kind: 'travel', route: '/travel/transport', service: 'Travel', theme: 'travel-detail', eyebrow: 'TRAVEL · BUSES, FLIGHTS & CABS',
    title: 'Choose the way.', accent: 'Enjoy the journey.',
    description: 'Compare practical intercity transport options, keep the important route details together and choose a journey that works for your dates and group.',
    definition: 'Journey planning brings route, departure date, passenger and transport preferences together so you can compare example options before you book.',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'A passenger coach travelling on a road', price: 1499, optionsLabel: 'Travel mode',
    options: ['Luxury bus', 'Flight', 'Outstation cab'],
    highlights: ['Compare example fares and travel modes for your route.', 'Keep passenger count and departure date with your request.', 'Seat, baggage, cancellation and timing rules vary by operator.'],
    planning: ['Carry valid photo identification and your booking details.', 'Allow extra time for traffic, check-in and schedule changes.']
  },
  'travel-pilgrimage': {
    kind: 'travel', route: '/travel/pilgrimage', service: 'Travel', theme: 'travel-detail', eyebrow: 'TRAVEL · PILGRIMAGE & HERITAGE',
    title: 'Travel with meaning.', accent: 'Plan each stop.',
    description: 'Shape a thoughtful visit around temple towns, heritage landmarks and scenic routes, with enough time for local travel and a comfortable return.',
    definition: 'Pilgrimage and heritage travel combines transport planning with destination context, access guidance and time for the places that matter to you.',
    image: 'https://images.unsplash.com/photo-1602643163983-ed0babc39797?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'Historic Indian temple architecture', price: 3299, optionsLabel: 'Trip style',
    options: ['Temple day trip', 'Heritage weekend', 'Multi-stop pilgrimage'],
    highlights: ['Choose a destination and share your preferred departure city.', 'Plan extra time for queues, local transport and seasonal crowds.', 'Current opening hours and entry rules should be checked locally.'],
    planning: ['Check destination dress guidance and visitor rules.', 'Keep water, essential medication and a photo ID with you.']
  },
  'parcel-delivery-options': {
    kind: 'parcel', route: '/parcel/delivery-options', service: 'Parcel', theme: 'parcel-detail', eyebrow: 'PARCEL · PICKUP & DELIVERY',
    title: 'Send it thoughtfully.', accent: 'We’ll handle the handoff.',
    description: 'Choose a delivery speed, tell us where the parcel is going and get a clear demo estimate before continuing to checkout.',
    definition: 'Parcel courier collects an eligible, securely packed item from a pickup address and delivers it to a destination address with order updates along the way.',
    image: 'https://images.unsplash.com/photo-1580674285054-bed31e145f59?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'A courier preparing a parcel for delivery', price: 75, optionsLabel: 'Parcel type',
    options: ['Documents', 'Everyday parcel', 'Fragile item'],
    highlights: ['Share complete pickup and drop-off addresses.', 'The estimate uses a demo base fare and delivery option.', 'Availability and final price depend on the route and parcel.'],
    planning: ['Use sturdy packaging and cushioning for delicate items.', 'Hazardous, illegal, restricted and high-value items cannot be accepted.']
  },
  'parcel-packaging': {
    kind: 'parcel', route: '/parcel/packaging', service: 'Parcel', theme: 'parcel-detail', eyebrow: 'PARCEL · PACKING & ACCEPTANCE',
    title: 'A safer parcel starts here.', accent: 'Pack for the journey.',
    description: 'Prepare an eligible item for collection with secure packaging, accurate dimensions and clear sender and recipient details.',
    definition: 'Good parcel preparation protects the contents, helps the courier handle the shipment correctly and makes pickup and delivery details easier to verify.',
    image: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'A carefully packaged parcel ready to send', price: 75, optionsLabel: 'Package category',
    options: ['Documents', 'Electronics', 'Fragile parcel', 'Clothing and household goods'],
    highlights: ['Seal the parcel and cushion items that can break.', 'Use accurate parcel details and a reachable contact number.', 'Check weight, size and route requirements before scheduling.'],
    planning: ['Do not send flammables, hazardous chemicals, cash or illegal goods.', 'Rules can differ by carrier and route; confirm before handing over.']
  },
  'food-menus': {
    kind: 'food', route: '/food/menus', service: 'Food', theme: 'food-detail', eyebrow: 'FOOD · LOCAL MENUS',
    title: 'A table of favourites.', accent: 'Find your next bite.',
    description: 'Explore regional favourites and choose a dish for a convenient demo order. Menu items and prices are sample listings, not live restaurant availability.',
    definition: 'Food delivery connects a customer with a restaurant menu, supports a dish and quantity selection, then prepares an order summary for checkout.',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'A freshly prepared meal served with colourful ingredients', price: 240, optionsLabel: 'Dish',
    options: ['Masala dosa', 'Veg thali', 'Paneer wrap', 'Chicken biryani'],
    highlights: ['Choose a dish and quantity for a clear order estimate.', 'Ask the restaurant directly about ingredients and allergens.', 'Delivery range and preparation times are sample information.'],
    planning: ['Review dietary needs and allergen information before ordering.', 'Keep delivery instructions clear and include a reachable contact.']
  },
  'food-delivery': {
    kind: 'food', route: '/food/delivery', service: 'Food', theme: 'food-detail', eyebrow: 'FOOD · ORDERING & DELIVERY',
    title: 'Good food, closer.', accent: 'Easy from menu to meal.',
    description: 'Build a simple meal order with a delivery address and quantity. Your demo total includes sample food, delivery and packaging charges.',
    definition: 'A food order includes selected menu items, quantities, a delivery location and a total that can be reviewed before the demo checkout flow.',
    image: 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=1400&q=85',
    imageAlt: 'A freshly plated meal ready to enjoy', price: 290, optionsLabel: 'Meal choice',
    options: ['South Indian breakfast', 'Regional vegetarian meal', 'Freshly prepared biryani', 'Chef’s seasonal special'],
    highlights: ['Choose a meal and tell us where to deliver it.', 'Review the item, quantity and sample delivery charges.', 'Your checkout remains a demo and does not charge a payment method.'],
    planning: ['Confirm the delivery address and any entry instructions.', 'Contact the restaurant for current ingredients and allergen advice.']
  }
};

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <main class="inner-page" [ngClass]="page.theme">
      <section class="inner-hero">
        <div class="container inner-hero-grid">
          <div class="inner-hero-copy">
            <a class="back-link" [routerLink]="baseRoute">← Back to {{ page.service }}</a>
            <span class="inner-eyebrow">{{ page.eyebrow }}</span>
            <h1>{{ page.title }} <em>{{ page.accent }}</em></h1>
            <p>{{ page.description }}</p>
            <a class="inner-primary" href="#request-form">Plan this with Kenkeen <span aria-hidden="true">↓</span></a>
          </div>
          <figure class="inner-image">
            <img [src]="page.image" [alt]="page.imageAlt" fetchpriority="high">
            <figcaption>{{ page.imageAlt }}</figcaption>
          </figure>
        </div>
      </section>

      <section class="container inner-content">
        <article class="inner-definition">
          <span class="inner-eyebrow">HOW THIS SERVICE WORKS</span>
          <h2>Clear details. A better start.</h2>
          <p>{{ page.definition }}</p>
        </article>
        <div class="inner-info-grid">
          <article class="inner-info-card">
            <span class="card-number">01</span><h3>What you can expect</h3>
            <ul><li *ngFor="let highlight of page.highlights">{{ highlight }}</li></ul>
          </article>
          <article class="inner-info-card planning-card">
            <span class="card-number">02</span><h3>Before you continue</h3>
            <ul><li *ngFor="let note of page.planning">{{ note }}</li></ul>
          </article>
        </div>

        <section class="request-panel" id="request-form">
          <div class="request-heading">
            <span class="inner-eyebrow">START A {{ page.service.toUpperCase() }} REQUEST</span>
            <h2>Make it yours.</h2>
            <p>Enter the details below to continue to the site’s demo checkout. No payment is taken.</p>
          </div>
          <form #requestForm="ngForm" (ngSubmit)="submit(requestForm)">
            <div class="request-fields" [ngSwitch]="page.kind">
              <ng-container *ngSwitchCase="'adventure'">
                <label class="field">{{ page.optionsLabel }}<select name="option" [(ngModel)]="option" required><option value="" disabled>Choose an experience</option><option *ngFor="let choice of page.options">{{ choice }}</option></select></label>
                <label class="field">Preferred date<input type="date" name="date" [(ngModel)]="date" [min]="minDate" required></label>
              </ng-container>
              <ng-container *ngSwitchCase="'travel'">
                <label class="field">From<input name="origin" [(ngModel)]="origin" placeholder="Departure city" required></label>
                <label class="field">To<input name="destination" [(ngModel)]="destination" placeholder="Destination" required></label>
                <label class="field">{{ page.optionsLabel }}<select name="option" [(ngModel)]="option" required><option value="" disabled>Choose a travel style</option><option *ngFor="let choice of page.options">{{ choice }}</option></select></label>
                <label class="field">Departure date<input type="date" name="date" [(ngModel)]="date" [min]="minDate" required></label>
              </ng-container>
              <ng-container *ngSwitchCase="'parcel'">
                <label class="field">Pickup address<input name="origin" [(ngModel)]="origin" placeholder="Street, area or landmark" required></label>
                <label class="field">Delivery address<input name="destination" [(ngModel)]="destination" placeholder="Street, area or landmark" required></label>
                <label class="field">{{ page.optionsLabel }}<select name="option" [(ngModel)]="option" required><option value="" disabled>Choose a category</option><option *ngFor="let choice of page.options">{{ choice }}</option></select></label>
                <label class="field">Pickup date<input type="date" name="date" [(ngModel)]="date" [min]="minDate" required></label>
              </ng-container>
              <ng-container *ngSwitchCase="'food'">
                <label class="field">{{ page.optionsLabel }}<select name="option" [(ngModel)]="option" required><option value="" disabled>Choose a meal</option><option *ngFor="let choice of page.options">{{ choice }}</option></select></label>
                <label class="field">Delivery address<input name="destination" [(ngModel)]="destination" placeholder="Street, area or landmark" required></label>
              </ng-container>
            </div>
            <div class="request-fields contact-fields">
              <label class="field">{{ page.kind === 'parcel' ? 'Sender name' : page.kind === 'food' ? 'Your name' : 'Contact name' }}<input name="name" [(ngModel)]="name" autocomplete="name" required></label>
              <label class="field">Phone number<input name="phone" [(ngModel)]="phone" type="tel" autocomplete="tel" pattern="[0-9+() -]{7,20}" required></label>
              <label class="field" *ngIf="page.kind !== 'parcel'">{{ page.kind === 'food' ? 'Quantity' : 'People / items' }}<input name="quantity" [(ngModel)]="quantity" type="number" min="1" max="20" required></label>
            </div>
            <p class="form-error" *ngIf="requestForm.submitted && requestForm.invalid" role="alert">Please complete the required details using a valid date, phone number and quantity.</p>
            <div class="request-submit">
              <span>Example from <strong>₹{{ page.price | number }}</strong>{{ page.kind === 'food' ? ' / meal' : page.kind === 'adventure' || page.kind === 'travel' ? ' / person' : ' starting estimate' }}</span>
              <button class="inner-primary" type="submit">Continue to checkout <span aria-hidden="true">→</span></button>
            </div>
          </form>
        </section>
        <nav class="inner-related" [attr.aria-label]="'More ' + page.service + ' guides'">
          <div><span class="inner-eyebrow">KEEP EXPLORING</span><h2>More from {{ page.service }}.</h2></div>
          <a *ngFor="let related of relatedPages" [routerLink]="related.route">
            <span>{{ related.eyebrow }}</span><strong>{{ related.title }} {{ related.accent }}</strong><b aria-hidden="true">→</b>
          </a>
        </nav>
      </section>
    </main>
  `,
  styles: [`
    .inner-page{--inner-accent:#a98719;--inner-dark:#102846;--inner-tint:#f8f5e9;color:#233044}
    .inner-hero{position:relative;overflow:hidden;background:var(--inner-dark);color:#fff}
    .inner-hero-grid{display:grid;grid-template-columns:1fr .9fr;align-items:center;gap:46px;padding-top:62px;padding-bottom:62px}
    .inner-hero-copy{max-width:590px}
    .back-link{display:inline-block;margin-bottom:25px;color:#e3e7ed;font-size:11px;font-weight:700}
    .back-link:hover{color:#f2d781}
    .inner-eyebrow{display:block;color:var(--inner-accent);font-size:10px;font-weight:700;letter-spacing:.15em}
    .inner-hero .inner-eyebrow{color:#e8c86d}
    .inner-hero h1{margin:12px 0;color:#fff;font:600 clamp(36px,4.6vw,57px)/1.1 var(--serif)}
    .inner-hero h1 em{display:block;color:#e8c86d;font-style:normal}
    .inner-hero-copy>p{max-width:540px;margin:0 0 24px;color:#d4dce6;font-size:13px;line-height:1.85}
    .inner-primary{display:inline-flex;min-height:44px;align-items:center;justify-content:center;gap:12px;border:0;border-radius:5px;background:var(--inner-accent);padding:0 17px;color:#fff;font-size:11px;font-weight:700;text-decoration:none;cursor:pointer;transition:transform .2s,filter .2s}
    .inner-primary:hover{transform:translateY(-2px);filter:brightness(1.06)}
    .inner-primary:focus-visible,.back-link:focus-visible{outline:3px solid #e8c86d;outline-offset:3px}
    .inner-image{position:relative;height:330px;overflow:hidden;margin:0;border:1px solid #ffffff38;border-radius:12px;background:#1a293a}
    .inner-image img{width:100%;height:100%;object-fit:cover}
    .inner-image figcaption{position:absolute;right:0;bottom:0;left:0;background:linear-gradient(transparent,#071323cb);padding:35px 17px 14px;color:#fff;font-size:10px}
    .inner-content{padding-top:48px;padding-bottom:72px}
    .inner-definition{max-width:820px;margin-bottom:28px}
    .inner-definition h2,.request-heading h2{margin:8px 0;color:var(--inner-dark);font:600 27px/1.2 var(--serif)}
    .inner-definition p{margin:0;color:#5e6b7b;font-size:13px;line-height:1.8}
    .inner-info-grid{display:grid;grid-template-columns:1.1fr .9fr;gap:15px}
    .inner-info-card{border:1px solid #e6e9ed;border-top:3px solid var(--inner-accent);border-radius:8px;background:#fff;padding:22px}
    .planning-card{background:var(--inner-tint)}
    .card-number{color:var(--inner-accent);font:600 11px var(--serif)}
    .inner-info-card h3{margin:8px 0 12px;color:var(--inner-dark);font:600 17px var(--serif)}
    .inner-info-card ul{display:grid;gap:9px;margin:0;padding-left:17px;color:#5e6b7b;font-size:11px;line-height:1.65}
    .request-panel{margin-top:30px;border:1px solid #e5e8ec;border-radius:10px;background:#fff;padding:26px;box-shadow:0 12px 34px #0a192f0a}
    .request-heading{margin-bottom:20px}
    .request-heading h2{margin-bottom:5px}
    .request-heading p{margin:0;color:#677487;font-size:11px}
    .request-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px;margin:14px 0}
    .contact-fields{grid-template-columns:repeat(3,minmax(0,1fr))}
    .field{display:grid;gap:6px;color:#27364a;font-size:11px;font-weight:700}
    .field input,.field select{width:100%;min-height:43px;border:1px solid #dfe3e9;border-radius:5px;background:#fff;padding:0 11px;color:#27364a;font:400 11px var(--sans)}
    .field input:focus,.field select:focus{border-color:var(--inner-accent);outline:2px solid color-mix(in srgb,var(--inner-accent),transparent 82%)}
    .form-error{margin:7px 0;color:#a33b2c;font-size:11px}
    .request-submit{display:flex;align-items:center;justify-content:space-between;gap:15px;margin-top:18px;border-top:1px solid #e8ebef;padding-top:17px;color:#637083;font-size:11px}
    .request-submit strong{color:var(--inner-dark);font:600 17px var(--serif)}
    .inner-related{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch;gap:12px;margin-top:30px}
    .inner-related>div{align-self:center}
    .inner-related h2{margin:7px 0;color:var(--inner-dark);font:600 21px var(--serif)}
    .inner-related>a{display:grid;align-content:center;gap:7px;min-height:95px;border:1px solid #e6e9ed;border-radius:8px;background:var(--inner-tint);padding:15px;color:var(--inner-dark);text-decoration:none;transition:transform .2s,border-color .2s}
    .inner-related>a:hover{transform:translateY(-2px);border-color:var(--inner-accent)}
    .inner-related>a span{color:var(--inner-accent);font-size:8px;font-weight:700;letter-spacing:.1em}
    .inner-related>a strong{font:600 13px var(--serif)}
    .inner-related>a b{color:var(--inner-accent);font-size:12px}
    .inner-related>a:focus-visible{outline:2px solid var(--inner-accent);outline-offset:3px}
    .adventure-detail{--inner-accent:#b58432;--inner-dark:#18362e;--inner-tint:#f3f6f1}
    .adventure-detail .inner-hero{background:linear-gradient(120deg,#15332beF,#1b3c31d9 48%,#263d34a6),url('https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1800&q=85') center/cover}
    .adventure-detail .inner-image{border-radius:44% 44% 10px 10px}
    .travel-detail{--inner-accent:#537b9e;--inner-dark:#0c2945;--inner-tint:#eff5f9}
    .travel-detail .inner-hero{background:linear-gradient(120deg,#0b2744f2,#153852d9 53%,#123a5a9a),url('https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1800&q=85') center/cover}
    .travel-detail .inner-image{border-radius:8px 58px 8px 8px}
    .parcel-detail{--inner-accent:#b65d36;--inner-dark:#3b2b24;--inner-tint:#fbf2ed}
    .parcel-detail .inner-hero{background:linear-gradient(120deg,#3b2b24f2,#5b3526d9 54%,#5b35269a),url('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1800&q=85') center/cover}
    .parcel-detail .inner-image{border-radius:8px;box-shadow:0 18px 42px #21160f44}
    .food-detail{--inner-accent:#66864a;--inner-dark:#213a2c;--inner-tint:#f1f6ed}
    .food-detail .inner-hero{background:linear-gradient(120deg,#1d3628f2,#284935dc 52%,#35583aa6),url('https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1800&q=85') center/cover}
    .food-detail .inner-image{border-radius:48% 48% 8px 8px}
    @media(max-width:760px){.inner-hero-grid{grid-template-columns:1fr;gap:25px;padding-top:42px;padding-bottom:42px}.inner-image{height:260px}.inner-info-grid{grid-template-columns:1fr}.contact-fields{grid-template-columns:1fr 1fr}.inner-related{grid-template-columns:1fr 1fr}.inner-related>div{grid-column:1/-1}}
    @media(max-width:520px){.inner-content{padding-top:34px;padding-bottom:48px}.request-panel{padding:18px}.request-fields,.contact-fields,.inner-related{grid-template-columns:1fr}.request-submit{align-items:flex-start;flex-direction:column}.inner-image{height:220px}}
    @media(prefers-reduced-motion:reduce){.inner-primary{transition:none}}
  `]
})
export class DivisionInnerPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly platform = inject(KenkeenPlatformService);
  readonly page = INNER_PAGES[this.route.snapshot.data['page'] as string];
  readonly relatedPages = Object.values(INNER_PAGES).filter((page) => page.kind === this.page.kind && page.route !== this.page.route);
  readonly baseRoute = `/${this.page.kind === 'adventure' ? 'adventure' : this.page.kind}`;
  readonly minDate = this.today();
  date = this.minDate;
  option = '';
  origin = '';
  destination = this.platform.selectedCity();
  name = this.platform.currentUser()?.name ?? '';
  phone = '';
  quantity = 1;

  submit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const quantity = Number(this.quantity);
    const amount = this.page.kind === 'parcel'
      ? this.page.price + 35
      : this.page.kind === 'food'
        ? Math.round(this.page.price * quantity * 1.05) + 29
        : this.page.price * quantity;
    const detail = this.page.kind === 'adventure'
      ? `${this.option} · ${this.date} · ${quantity} traveller(s) · ${this.name} · ${this.phone}`
      : this.page.kind === 'travel'
        ? `${this.option} · ${this.origin} → ${this.destination} · ${this.date} · ${quantity} passenger(s) · ${this.name} · ${this.phone}`
        : this.page.kind === 'parcel'
          ? `${this.option} · ${this.origin} → ${this.destination} · pickup ${this.date} · ${this.name} · ${this.phone}`
          : `${quantity} × ${this.option} · delivery to ${this.destination} · ${this.name} · ${this.phone}`;

    this.platform.startCheckout({
      type: this.page.service,
      title: this.page.title.replace('.', '').replace('!', ''),
      detail,
      amount,
      status: 'Request started'
    });
  }

  private today(): string {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }
}
