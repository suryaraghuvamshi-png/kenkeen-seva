/**
 * KenKeen Parcel division: every page, route and rule in one file.
 *
 * Register in app.routes.ts, replacing all existing 'parcel' routes:
 *   { path: 'parcel', loadChildren: () => import('./pages/parcel.component').then((m) => m.PARCEL_ROUTES) },
 */
import { CommonModule } from '@angular/common';
import { Component, Injectable, Input, ViewEncapsulation, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive, RouterOutlet, Routes } from '@angular/router';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

/* ───────────────────────── Data ───────────────────────── */

type Speed = 'express' | 'same-day';

interface ParcelCategory {
  slug: string; name: string; surcharge: number; definition: string; description: string;
  examples: string[]; packing: string[]; avoid: string[];
}
interface Address { id: number; label: string; text: string; }
interface Ticket { id: string; topic: string; reference: string; message: string; createdAt: string; }
interface Booking {
  pickup: string; drop: string; sender: string; senderPhone: string; receiver: string; receiverPhone: string;
  category: string; weight: string; size: string; date: string; window: string; speed: Speed | ''; note: string; accepted: boolean;
}

const CATEGORIES: ParcelCategory[] = [
  { slug: 'documents', name: 'Documents', surcharge: 0,
    definition: 'Flat paper items such as letters, certificates, contracts and files.',
    description: 'Documents are light but easy to bend, tear or soak. A rigid, sealed outer layer protects them through every handover.',
    examples: ['Contracts and forms', 'Certificates', 'Printed reports'],
    packing: ['Place papers in a waterproof sleeve', 'Use a stiff envelope or folder', 'Keep copies of anything important'],
    avoid: ['Cash or bearer instruments', 'Loose, unsealed sheets'] },
  { slug: 'electronics', name: 'Electronics', surcharge: 15,
    definition: 'Powered devices and their accessories, such as phones, routers and small appliances.',
    description: 'Electronics are sensitive to shock, pressure, moisture and static. Back up your data and cushion every side of the device.',
    examples: ['Phones and tablets', 'Computer accessories', 'Small appliances'],
    packing: ['Back up and sign out of the device', 'Wrap in padding with space on all sides', 'Record the serial number and take photos'],
    avoid: ['Loose or damaged batteries', 'Devices that are switched on'] },
  { slug: 'fragile', name: 'Fragile', surcharge: 25,
    definition: 'Items that can crack, chip or shatter, such as glassware, ceramics and framed pieces.',
    description: 'Fragile parcels need cushioning that stops the item moving inside the box. Shake the sealed box gently: nothing should shift.',
    examples: ['Glass and ceramics', 'Framed photographs', 'Decor pieces'],
    packing: ['Wrap each item separately', 'Use a double box with filler between layers', 'Label the box “Fragile” on several sides'],
    avoid: ['Items touching the box walls', 'Reused boxes that have gone soft'] },
  { slug: 'groceries', name: 'Groceries', surcharge: 0,
    definition: 'Sealed, non-hazardous household food and daily essentials.',
    description: 'Groceries travel best when dry goods and anything that can leak are packed apart. Short routes suit them most.',
    examples: ['Packaged staples', 'Sealed snacks', 'Household essentials'],
    packing: ['Seal lids and bag liquids separately', 'Put heavy items at the bottom', 'Mention anything perishable in your note'],
    avoid: ['Open food containers', 'Pressurised or flammable products'] }
];

const WEIGHTS = [
  { value: 'under1', label: 'Under 1 kg', price: 45 },
  { value: '1to5', label: '1–5 kg', price: 75 },
  { value: '5to15', label: '5–15 kg', price: 125 },
  { value: 'over15', label: 'Over 15 kg', price: 190 }
];
const SIZES = ['Small · up to 20 × 15 × 10 cm', 'Medium · up to 40 × 30 × 20 cm', 'Large · over 40 × 30 × 20 cm'];
const WINDOWS = [
  { label: '9:00 AM–12:00 PM', ends: 12 }, { label: '12:00 PM–3:00 PM', ends: 15 },
  { label: '3:00 PM–6:00 PM', ends: 18 }, { label: '6:00 PM–9:00 PM', ends: 21 }
];
const ROUTE_FARE = 35;
const EXPRESS_FEE = 49;

const SPEEDS: { value: Speed; name: string; promise: string; fee: number; definition: string; suits: string[] }[] = [
  { value: 'express', name: 'Express', promise: 'Within 2–3 hours', fee: EXPRESS_FEE,
    definition: 'A priority delivery for items that cannot wait.', suits: ['Urgent documents', 'Forgotten keys or devices', 'Time-sensitive gifts'] },
  { value: 'same-day', name: 'Same-day', promise: 'By 9:00 PM on the pickup date', fee: 0,
    definition: 'A planned delivery that arrives on the day it is collected.', suits: ['Everyday parcels', 'Groceries and essentials', 'Planned returns'] }
];

const RESTRICTED = [
  { name: 'Petrol, diesel and fuels', group: 'Flammable', allowed: false, why: 'Can ignite in transit.' },
  { name: 'LPG and gas cylinders', group: 'Flammable', allowed: false, why: 'Pressurised and flammable.' },
  { name: 'Fireworks and explosives', group: 'Hazardous', allowed: false, why: 'Risk of explosion.' },
  { name: 'Acids and toxic chemicals', group: 'Hazardous', allowed: false, why: 'Can burn or poison handlers.' },
  { name: 'Illegal drugs', group: 'Illegal', allowed: false, why: 'Prohibited by law.' },
  { name: 'Weapons and ammunition', group: 'Illegal', allowed: false, why: 'Not accepted for courier.' },
  { name: 'Cash and bullion', group: 'High value', allowed: false, why: 'Not accepted for courier.' },
  { name: 'Letters and documents', group: 'Accepted', allowed: true, why: 'Seal in a protective envelope.' },
  { name: 'Clothing', group: 'Accepted', allowed: true, why: 'Pack dry in a sealed bag or box.' },
  { name: 'Books', group: 'Accepted', allowed: true, why: 'Protect corners from knocks.' },
  { name: 'Electronic devices', group: 'Accepted', allowed: true, why: 'Pad well and declare as Electronics.' },
  { name: 'Glassware', group: 'Accepted', allowed: true, why: 'Declare as Fragile.' }
];

const STAGES = [
  { title: 'Order placed', text: 'Pickup request received.' },
  { title: 'Rider assigned', text: 'A rider is on the way to collect.' },
  { title: 'In transit', text: 'The parcel is moving to its destination.' },
  { title: 'Delivered', text: 'The parcel is at the doorstep.' }
];

const FAQS = [
  { q: 'Is the price final?', a: 'No. It is a demo estimate. Final availability and courier pricing may differ.' },
  { q: 'Will I be charged now?', a: 'No. Checkout is a demo and does not take payment.' },
  { q: 'Is pickup available at my door?', a: 'You can request pickup from a home, office or shop. Availability depends on the route.' },
  { q: 'What can I not send?', a: 'Flammables, hazardous chemicals, illegal goods, cash and bullion. Use the item checker before packing.' },
  { q: 'Where are my saved addresses?', a: 'They are stored only in this browser.' }
];

/* ───────────────────── Business rules ───────────────────── */

const categoryByName = (name: string) => CATEGORIES.find((c) => c.name === name);

function estimate(category: string, weight: string, speed: Speed | '') {
  const base = (WEIGHTS.find((w) => w.value === weight)?.price ?? 0) + (categoryByName(category)?.surcharge ?? 0);
  const extra = speed === 'express' ? EXPRESS_FEE : 0;
  return { base, route: ROUTE_FARE, extra, total: base + ROUTE_FARE + extra };
}

function toDate(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

function windowOpen(date: string, label: string, now = new Date()): boolean {
  const slot = WINDOWS.find((w) => w.label === label);
  return !!slot && (date !== toDate(now) || now.getHours() < slot.ends);
}

function validateStep(step: number, b: Booking): Record<string, string> {
  const e: Record<string, string> = {};
  const phone = /^[0-9]{10}$/;
  if (step === 0) {
    if (b.pickup.trim().length < 5) e['pickup'] = 'Enter a full pickup address.';
    if (b.drop.trim().length < 5) e['drop'] = 'Enter a full delivery address.';
    else if (b.drop.trim().toLowerCase() === b.pickup.trim().toLowerCase()) e['drop'] = 'Delivery address must differ from pickup.';
    if (!b.sender.trim()) e['sender'] = 'Enter the sender’s name.';
    if (!phone.test(b.senderPhone)) e['senderPhone'] = 'Enter a 10-digit number.';
    if (!b.receiver.trim()) e['receiver'] = 'Enter the receiver’s name.';
    if (!phone.test(b.receiverPhone)) e['receiverPhone'] = 'Enter a 10-digit number.';
  }
  if (step === 1) {
    if (!b.category) e['category'] = 'Choose a category.';
    if (!b.weight) e['weight'] = 'Choose a weight.';
    if (!b.size) e['size'] = 'Choose a size.';
  }
  if (step === 2) {
    if (!b.date || b.date < toDate(new Date())) e['date'] = 'Choose today or a later date.';
    if (!b.window) e['window'] = 'Choose a pickup window.';
    else if (!windowOpen(b.date, b.window)) e['window'] = 'That window has passed. Choose a later one.';
    if (!b.speed) e['speed'] = 'Choose a delivery speed.';
  }
  if (step === 3 && !b.accepted) e['accepted'] = 'Confirm the parcel has no restricted items.';
  return e;
}

const emptyBooking = (): Booking => ({
  pickup: '', drop: '', sender: '', senderPhone: '', receiver: '', receiverPhone: '',
  category: '', weight: '', size: '', date: toDate(new Date()), window: '', speed: '', note: '', accepted: false
});

/* ───────────────────────── State ───────────────────────── */

@Injectable({ providedIn: 'root' })
export class ParcelStore {
  readonly addresses = signal<Address[]>(this.read<Address>('kenkeen_parcel_addresses'));
  readonly tickets = signal<Ticket[]>(this.read<Ticket>('kenkeen_parcel_tickets'));
  readonly notice = signal('');
  /** Kept in memory so moving between pages does not lose a half-filled booking. */
  draft: Booking = emptyBooking();
  private timer: ReturnType<typeof setTimeout> | undefined;

  setAddresses(list: Address[]): void { this.addresses.set(list); this.write('kenkeen_parcel_addresses', list); }
  addTicket(ticket: Ticket): void { const list = [ticket, ...this.tickets()]; this.tickets.set(list); this.write('kenkeen_parcel_tickets', list); }

  say(text: string): void {
    this.notice.set(text);
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.notice.set(''), 3500);
  }

  private read<T>(key: string): T[] {
    try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
  }

  private write(key: string, value: unknown): void {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { this.say('Your browser could not save this.'); }
  }
}

/* ─────────────────────── Page artwork ─────────────────────── */

/** Original inline illustrations, so each page has its own picture with no extra files. */
function artwork(kind: string): string {
  const ink = '#14213d', tan = '#d9a066', dark = '#b87d45', orange = '#e4631b', paper = '#fff4e2';
  const box = (x: number, y: number, s: number) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 30 60 0l60 30-60 30z" fill="#ecc08c"/><path d="M0 30v66l60 30V60z" fill="${tan}"/><path d="M120 30v66l-60 30V60z" fill="${dark}"/><path d="m28 16 60 30v24l-14-7V53L14 23z" fill="${paper}"/></g>`;
  const pin = (x: number, y: number, c: string) => `<path transform="translate(${x} ${y})" d="M0 0c-18-24-28-36-28-52a28 28 0 0 1 56 0c0 16-10 28-28 52z" fill="${c}"/><circle cx="${x}" cy="${y - 52}" r="10" fill="#fff"/>`;
  const sheet = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect width="130" height="170" rx="8" fill="#fff"/><path d="M20 35h90M20 62h90M20 89h60M20 116h75" stroke="#9aa5b8" stroke-width="8"/></g>`;
  const scenes: Record<string, string> = {
    book: box(50, 120, 1.1) + box(190, 80, 1.5) + `<path d="M40 285h330" stroke="${orange}" stroke-width="8" stroke-dasharray="22 14"/>`,
    rates: `<path d="M200 60v190M90 100h220" stroke="#fff" stroke-width="10"/><path d="m90 100-50 90h100zM310 100l-50 90h100z" fill="none" stroke="#fff" stroke-width="6"/><path d="M38 190a52 25 0 0 0 104 0zM258 190a52 25 0 0 0 104 0z" fill="${orange}"/>${box(60, 130, .5)}<rect x="140" y="250" width="120" height="22" rx="8" fill="${tan}"/>`,
    track: `<path d="M55 260C150 100 230 330 345 120" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="4 18" stroke-linecap="round"/>${pin(55, 260, tan)}${pin(345, 120, orange)}${box(170, 150, .6)}`,
    delivery: `<rect x="50" y="110" width="200" height="120" rx="10" fill="${orange}"/><path d="M250 145h65l40 45v40H250z" fill="#fff"/><path d="M268 160h40l24 28h-64z" fill="${ink}"/><circle cx="110" cy="236" r="30" fill="#222" stroke="#fff" stroke-width="9"/><circle cx="300" cy="236" r="30" fill="#222" stroke="#fff" stroke-width="9"/><path d="M5 135h30M0 165h32M12 195h24" stroke="#fff" stroke-width="7"/>`,
    packaging: `<path d="m70 150 130-40 130 40-130 45z" fill="#8f5c30"/><path d="M70 150v100l130 45V195z" fill="${tan}"/><path d="M330 150v100l-130 45V195z" fill="${dark}"/><path d="M70 150 25 105l130-38 45 43zM330 150l45-45-130-38-45 43z" fill="#ecc08c"/><circle cx="165" cy="140" r="22" fill="#cfe7ee"/><circle cx="215" cy="135" r="28" fill="#e5f4f7"/><circle cx="250" cy="155" r="17" fill="#cfe7ee"/>`,
    categories: sheet(40, 80, -9) + box(180, 60, .9) + box(240, 165, .75) + box(105, 175, .8),
    documents: sheet(80, 85, -14) + sheet(150, 70, 0) + sheet(220, 80, 13),
    electronics: `<rect x="80" y="80" width="240" height="155" rx="12" fill="#fff"/><rect x="94" y="94" width="212" height="127" fill="#3d5a80"/><path d="M45 250h310l-18 24H63z" fill="#cfd6e0"/><path d="m215 108-50 62h35l-17 40 57-67h-36z" fill="${orange}"/>`,
    fragile: `<path d="M140 70h120c0 70-20 105-60 105s-60-35-60-105z" fill="#cfe7ee" opacity=".9"/><path d="M200 175v85M150 265h100" stroke="#fff" stroke-width="10"/><path d="m205 70-25 40 28 20-18 35" fill="none" stroke="${orange}" stroke-width="7"/>`,
    groceries: `<path d="M100 130h200l-20 160H120z" fill="${tan}"/><path d="M150 135c0-80 100-80 100 0" fill="none" stroke="#fff" stroke-width="9"/><circle cx="150" cy="120" r="30" fill="${orange}"/><path d="M195 135 235 45l28 12-35 78z" fill="#e9c46a"/><circle cx="265" cy="122" r="27" fill="#6a994e"/>`,
    restricted: `<circle cx="200" cy="170" r="110" fill="#fff"/><circle cx="200" cy="170" r="96" fill="none" stroke="#c0392b" stroke-width="22"/><path d="M200 105c45 55 50 75 35 105-18 33-62 30-73-3-8-26 8-42 20-55 0 20 8 28 18 28 17-22 14-45 0-75z" fill="${orange}"/><path d="m132 102 136 136" stroke="#c0392b" stroke-width="22"/>`,
    addresses: `<path d="m40 130 100-35 110 35 110-35v160l-110 35-110-35-100 35z" fill="${paper}"/><path d="M140 95v160M250 130v160" stroke="${tan}" stroke-width="4"/>${pin(110, 215, orange)}${pin(215, 175, ink)}${pin(310, 230, '#6a994e')}`,
    help: `<path d="M50 80h210v130H130l-50 45v-45H50z" fill="#fff"/><path d="M180 150h175v110h-30v38l-45-38H180z" fill="${orange}"/><path d="M90 120h130M90 150h95M215 190h105M215 220h75" stroke="${ink}" stroke-width="9"/>`,
    'not-found': box(130, 100, 1.2) + `<text x="200" y="85" text-anchor="middle" font-size="90" font-family="Arial" font-weight="700" fill="#fff">?</text>`
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 340"><rect width="400" height="340" rx="26" fill="#27406b"/><circle cx="330" cy="60" r="85" fill="#ffffff12"/><ellipse cx="200" cy="296" rx="160" ry="16" fill="#00000030"/>${scenes[kind] ?? ''}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/* ───────────────────── Shared page banner ───────────────────── */

@Component({
  selector: 'pc-hero',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="hero">
      <div class="container hero-grid">
        <div><h1>{{ heading }}</h1><p>{{ intro }}</p><ng-content></ng-content></div>
        <img [src]="picture" alt="">
      </div>
    </header>
  `
})
class ParcelHero {
  @Input() heading = '';
  @Input() intro = '';
  picture = '';
  @Input() set art(kind: string) { this.picture = kind === 'overview' ? '/assets/parcel-hero.png' : artwork(kind); }
}

/* ───────────────────────── Overview ───────────────────────── */

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ParcelHero],
  template: `
    <pc-hero art="overview" heading="Send with confidence." intro="Arrange a pickup, see a price estimate and follow your parcel orders, from one place.">
      <div class="actions"><a class="btn solid" routerLink="/parcel/book">Book a pickup</a><a class="btn ghost" routerLink="/parcel/rates">Check rates</a></div>
    </pc-hero>
    <div class="container">
      <form class="quick label" (ngSubmit)="track()">
        <label>Track a booking<input name="ref" [(ngModel)]="reference" placeholder="Booking ID, for example KS-12345678"></label>
        <button class="btn solid" type="submit">Track</button>
      </form>
      <section><h2>What is parcel courier?</h2><p class="lead">A pickup and delivery service that collects an eligible, securely packed item from one address and hands it over at another, with order details you can return to.</p></section>
      <section class="gallery" aria-label="Parcel courier photo gallery"><figure *ngFor="let photo of gallery"><img [src]="photo.src" [alt]="photo.alt" loading="lazy"><figcaption>{{ photo.caption }}</figcaption></figure></section>
      <section><h2>Our services</h2>
        <div class="tiles"><a *ngFor="let s of services" [routerLink]="s.link"><b>{{ s.name }}</b><span>{{ s.text }}</span><em>{{ s.action }}</em></a></div>
      </section>
      <section><h2>How a delivery works</h2>
        <ol class="steps"><li *ngFor="let s of stages; let i = index"><i>{{ i + 1 }}</i><b>{{ s.title }}</b><span>{{ s.text }}</span></li></ol>
      </section>
      <section><h2>Pickup and handover</h2>
        <div class="three">
          <article class="card"><h3>Free doorstep pickup</h3><p>Pickup from your home, office or shop with an OTP-verified handover.</p></article>
          <article class="card"><h3>Delivery updates</h3><p>Follow your order from pickup request and rider assignment through delivery.</p></article>
          <article class="card"><h3>Restricted items</h3><p>We cannot carry flammables, hazardous chemicals, illegal goods, cash or bullion.</p></article>
        </div>
      </section>
      <section><h2>A few things to know before sending</h2><p>Get your parcel ready, choose the right service, then keep an eye on each delivery update.</p>
        <div class="three">
          <article class="label"><h3>Pack it securely</h3><p>Use a sturdy, sealed package. Add protective padding for fragile items and label the parcel clearly.</p></article>
          <article class="label"><h3>Enter accurate details</h3><p>Include complete pickup and drop addresses, nearby landmarks and a reachable contact number.</p></article>
          <article class="label"><h3>Choose the right service</h3><p>Select the closest package category and weight range. Delivery estimates depend on distance and service availability.</p></article>
        </div>
        <p class="tip">Please check applicable shipping rules before packing your parcel.</p>
      </section>
    </div>
  `
})
class ParcelOverview {
  private readonly router = inject(Router);
  readonly stages = STAGES;
  reference = '';
  readonly gallery: { src: string; alt: string; caption: string }[] = [
    { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQpl4yuS-7HBcJfYot7S7-frGcbHNg7A1VssO7o-xePNA&s=10', alt: 'A neatly wrapped parcel ready to send', caption: 'Pack with care' },
    { src: 'https://images.unsplash.com/photo-1580674285054-bed31e145f59?auto=format&fit=crop&w=900&q=85', alt: 'A courier preparing a delivery', caption: 'Pickup made simple' },
    { src: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRzd1NXAQqQEK2Sgw8fjzGIv3H7NPEwyMoQ2J5X5sDt3g&s=10', alt: 'Packages prepared for shipping', caption: 'On its way' }
  ];
  readonly services = [
    { name: 'Doorstep pickup', text: 'Request collection from a home, office or shop.', link: '/parcel/book', action: 'Book a pickup' },
    { name: 'Express and same-day', text: 'Pick the speed that matches how urgent it is.', link: '/parcel/delivery-options', action: 'Compare speeds' },
    { name: 'Parcel categories', text: 'Definitions, examples and packing advice for each type.', link: '/parcel/categories', action: 'See categories' },
    { name: 'Packing guidance', text: 'A checklist to get your parcel ready.', link: '/parcel/packaging', action: 'Start packing' },
    { name: 'Item checker', text: 'Find out what cannot be sent.', link: '/parcel/restricted', action: 'Check an item' },
    { name: 'Address book', text: 'Save places you send to often.', link: '/parcel/addresses', action: 'Manage addresses' }
  ];

  track(): void {
    this.router.navigate(['/parcel/track'], { queryParams: { ref: this.reference.trim() || null } });
  }
}

/* ───────────────────────── Booking ───────────────────────── */

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ParcelHero],
  template: `
    <pc-hero art="book" heading="Book a pickup" intro="Four short steps. You review everything before demo checkout."></pc-hero>
    <div class="container split">
      <form class="card" novalidate (ngSubmit)="next()">
        <ol class="progress"><li *ngFor="let name of steps; let i = index" [class.done]="i < step()" [class.now]="i === step()"><button type="button" [disabled]="i >= step()" (click)="step.set(i)">{{ i + 1 }}. {{ name }}</button></li></ol>

        <div *ngIf="step() === 0" class="fields">
          <label class="wide">Pickup address<input name="pickup" [(ngModel)]="b.pickup" placeholder="Flat, street, area and city"><small class="error">{{ errors()['pickup'] }}</small></label>
          <label class="wide" *ngIf="store.addresses().length">Use a saved pickup address<select name="savedPickup" [ngModel]="''" (ngModelChange)="b.pickup = $event"><option value="">Choose</option><option *ngFor="let a of store.addresses()" [value]="a.text">{{ a.label }}</option></select></label>
          <label>Sender name<input name="sender" [(ngModel)]="b.sender" autocomplete="name"><small class="error">{{ errors()['sender'] }}</small></label>
          <label>Sender mobile<input name="senderPhone" type="tel" maxlength="10" [(ngModel)]="b.senderPhone"><small class="error">{{ errors()['senderPhone'] }}</small></label>
          <label class="wide">Delivery address<input name="drop" [(ngModel)]="b.drop" placeholder="Flat, street, area and city"><small class="error">{{ errors()['drop'] }}</small></label>
          <label class="wide" *ngIf="store.addresses().length">Use a saved delivery address<select name="savedDrop" [ngModel]="''" (ngModelChange)="b.drop = $event"><option value="">Choose</option><option *ngFor="let a of store.addresses()" [value]="a.text">{{ a.label }}</option></select></label>
          <label>Receiver name<input name="receiver" [(ngModel)]="b.receiver"><small class="error">{{ errors()['receiver'] }}</small></label>
          <label>Receiver mobile<input name="receiverPhone" type="tel" maxlength="10" [(ngModel)]="b.receiverPhone"><small class="error">{{ errors()['receiverPhone'] }}</small></label>
        </div>

        <div *ngIf="step() === 1" class="fields">
          <label>Category<select name="category" [(ngModel)]="b.category"><option value="">Choose</option><option *ngFor="let c of categories" [value]="c.name">{{ c.name }}</option></select><small class="error">{{ errors()['category'] }}</small></label>
          <label>Weight<select name="weight" [(ngModel)]="b.weight"><option value="">Choose</option><option *ngFor="let w of weights" [value]="w.value">{{ w.label }}</option></select><small class="error">{{ errors()['weight'] }}</small></label>
          <label class="wide">Size<select name="size" [(ngModel)]="b.size"><option value="">Choose</option><option *ngFor="let s of sizes" [value]="s">{{ s }}</option></select><small class="error">{{ errors()['size'] }}</small></label>
          <label class="wide">Note for the rider (optional)<textarea name="note" rows="3" maxlength="200" [(ngModel)]="b.note"></textarea></label>
          <p class="wide tip" *ngIf="advice() as c"><b>Packing tip:</b> {{ c.packing[0] }}. <a [routerLink]="['/parcel/categories', c.slug]">More about {{ c.name }}</a></p>
        </div>

        <div *ngIf="step() === 2" class="fields">
          <label>Pickup date<input type="date" name="date" [(ngModel)]="b.date" [min]="today"><small class="error">{{ errors()['date'] }}</small></label>
          <label>Pickup window<select name="window" [(ngModel)]="b.window"><option value="">Choose</option><option *ngFor="let w of windows" [value]="w.label" [disabled]="!open(w.label)">{{ w.label }}</option></select><small class="error">{{ errors()['window'] }}</small></label>
          <div class="wide choices">
            <label *ngFor="let s of speeds" [class.picked]="b.speed === s.value"><input type="radio" name="speed" [value]="s.value" [(ngModel)]="b.speed"><span><b>{{ s.name }}</b><small>{{ s.promise }}</small></span><i>{{ s.fee ? '+₹' + s.fee : 'Included' }}</i></label>
            <small class="error">{{ errors()['speed'] }}</small>
          </div>
        </div>

        <div *ngIf="step() === 3">
          <h2>Review your booking</h2>
          <dl><div><dt>From</dt><dd>{{ b.pickup }}<br>{{ b.sender }}, {{ b.senderPhone }}</dd></div><div><dt>To</dt><dd>{{ b.drop }}<br>{{ b.receiver }}, {{ b.receiverPhone }}</dd></div><div><dt>Parcel</dt><dd>{{ b.category }}, {{ weightLabel() }}<br>{{ b.size }}</dd></div><div><dt>Pickup</dt><dd>{{ b.date }}, {{ b.window }}</dd></div><div><dt>Speed</dt><dd>{{ b.speed === 'express' ? 'Express' : 'Same-day' }}</dd></div></dl>
          <label class="check"><input type="checkbox" name="accepted" [(ngModel)]="b.accepted"> My parcel has no flammables, hazardous chemicals, illegal goods, cash or bullion.</label>
          <small class="error">{{ errors()['accepted'] }}</small>
        </div>

        <div class="actions between">
          <button class="btn line" type="button" [disabled]="step() === 0" (click)="back()">Back</button>
          <button class="btn solid" type="submit">{{ step() === 3 ? 'Continue to demo checkout' : 'Continue' }}</button>
        </div>
      </form>

      <aside class="label sticky">
        <h3>Estimate</h3>
        <dl><div><dt>Base fare</dt><dd>₹{{ price().base }}</dd></div><div><dt>Delivery estimate</dt><dd>₹{{ price().route }}</dd></div><div><dt>Express handling</dt><dd>₹{{ price().extra }}</dd></div></dl>
        <p class="total" *ngIf="b.category && b.weight; else pending">₹{{ price().total }}</p>
        <ng-template #pending><p>Choose a category and weight to see your total.</p></ng-template>
        <div class="barcode"></div>
        <small>Demo estimate. Final courier pricing may differ.</small>
        <button class="link" type="button" (click)="clear()">Clear form</button>
      </aside>
    </div>
  `
})
class ParcelBooking {
  private readonly platform = inject(KenkeenPlatformService);
  private readonly route = inject(ActivatedRoute);
  readonly store = inject(ParcelStore);
  readonly steps = ['Addresses', 'Parcel', 'Schedule', 'Review'];
  readonly categories = CATEGORIES;
  readonly weights = WEIGHTS;
  readonly sizes = SIZES;
  readonly windows = WINDOWS;
  readonly speeds = SPEEDS;
  readonly today = toDate(new Date());
  readonly step = signal(0);
  readonly errors = signal<Record<string, string>>({});
  b: Booking = this.store.draft;

  constructor() {
    const q = this.route.snapshot.queryParamMap;
    const category = q.get('category'), weight = q.get('weight'), speed = q.get('speed');
    if (category && categoryByName(category)) this.b.category = category;
    if (weight && WEIGHTS.some((w) => w.value === weight)) this.b.weight = weight;
    if (speed === 'express' || speed === 'same-day') this.b.speed = speed;
    if (!this.b.sender) this.b.sender = this.platform.currentUser()?.name ?? '';
  }

  price() { return estimate(this.b.category, this.b.weight, this.b.speed); }
  advice() { return categoryByName(this.b.category); }
  open(label: string) { return windowOpen(this.b.date, label); }
  weightLabel() { return WEIGHTS.find((w) => w.value === this.b.weight)?.label ?? ''; }
  back() { this.errors.set({}); this.step.set(this.step() - 1); }
  clear() { this.store.draft = this.b = emptyBooking(); this.errors.set({}); this.step.set(0); }

  next(): void {
    const last = this.step() === 3;
    for (let i = last ? 0 : this.step(); i <= this.step(); i++) {
      const found = validateStep(i, this.b);
      if (Object.keys(found).length) { this.step.set(i); this.errors.set(found); this.store.say('Please correct the highlighted fields.'); return; }
    }
    this.errors.set({});
    if (!last) { this.step.set(this.step() + 1); return; }
    const b = this.b;
    this.platform.startCheckout({
      type: 'Parcel',
      title: `${b.category} delivery`,
      detail: `${b.pickup.trim()} → ${b.drop.trim()} · ${b.date}, ${b.window} · ${this.weightLabel()} · ${b.size} · ${b.speed === 'express' ? 'Express' : 'Same-day'} · From ${b.sender.trim()} (${b.senderPhone}) to ${b.receiver.trim()} (${b.receiverPhone})${b.note.trim() ? ' · Note: ' + b.note.trim() : ''}`,
      amount: this.price().total,
      status: 'Order placed'
    });
  }
}

/* ───────────────────────── Rates ───────────────────────── */

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ParcelHero],
  template: `
    <pc-hero art="rates" heading="Rates and calculator" intro="See how weight, category and speed make up your estimate."></pc-hero>
    <div class="container">
      <section class="split">
        <form class="card fields">
          <label>Category<select name="category" [(ngModel)]="category"><option *ngFor="let c of categories" [value]="c.name">{{ c.name }}</option></select></label>
          <label>Weight<select name="weight" [(ngModel)]="weight"><option *ngFor="let w of weights" [value]="w.value">{{ w.label }}</option></select></label>
          <label class="wide">Speed<select name="speed" [(ngModel)]="speed"><option *ngFor="let s of speeds" [value]="s.value">{{ s.name }}: {{ s.promise }}</option></select></label>
        </form>
        <aside class="label"><h3>Your estimate</h3><p class="total">₹{{ price().total }}</p><p>Base ₹{{ price().base }}, delivery ₹{{ price().route }}, express ₹{{ price().extra }}</p><a class="btn solid" routerLink="/parcel/book" [queryParams]="{ category: category, weight: weight, speed: speed }">Book with these choices</a></aside>
      </section>
      <section><h2>Same-day rate table</h2>
        <div class="scroll"><table><thead><tr><th>Weight</th><th *ngFor="let c of categories">{{ c.name }}</th></tr></thead>
          <tbody><tr *ngFor="let w of weights"><th>{{ w.label }}</th><td *ngFor="let c of categories">₹{{ rate(c.name, w.value) }}</td></tr></tbody></table></div>
        <p>Express adds ₹49. All figures are demo estimates.</p>
      </section>
    </div>
  `
})
class ParcelRates {
  readonly categories = CATEGORIES;
  readonly weights = WEIGHTS;
  readonly speeds = SPEEDS;
  category = 'Documents';
  weight = 'under1';
  speed: Speed = 'same-day';
  price() { return estimate(this.category, this.weight, this.speed); }
  rate(category: string, weight: string) { return estimate(category, weight, 'same-day').total; }
}

/* ───────────────────────── Tracking ───────────────────────── */

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ParcelHero],
  template: `
    <pc-hero art="track" heading="Track your parcel" intro="Find parcel orders booked in this browser."></pc-hero>
    <div class="container split">
      <div>
        <label class="search">Search by booking ID, address or category<input [(ngModel)]="query" placeholder="KS-12345678"></label>
        <p class="empty" *ngIf="!orders().length">{{ query ? 'No booking matches that search.' : 'No parcel orders yet.' }} <a routerLink="/parcel/book">Book a pickup</a></p>
        <article class="label order" *ngFor="let o of orders()">
          <h3>{{ o.title }}</h3><p><b>{{ o.id }}</b>, booked {{ o.createdAt | date:'medium' }}</p><p>{{ o.detail }}</p>
          <p><span class="pill">{{ o.status }}</span> ₹{{ o.amount | number }}</p>
          <div class="actions"><button class="btn line" type="button" (click)="copy(o.id)">Copy ID</button><a class="btn line" routerLink="/parcel/help" [queryParams]="{ ref: o.id }">Get help</a></div>
        </article>
      </div>
      <aside class="card">
        <h3>Tracking preview</h3><p>Live courier tracking is not connected. Step through a sample journey.</p>
        <ol class="timeline"><li *ngFor="let s of stages; let i = index" [class.done]="i <= stage()"><b>{{ s.title }}</b><span>{{ i <= stage() ? s.text : 'Coming up next' }}</span></li></ol>
        <button class="btn solid" type="button" (click)="advance()">{{ stage() === 3 ? 'Restart preview' : 'Show next update' }}</button>
      </aside>
    </div>
  `
})
class ParcelTracking {
  private readonly platform = inject(KenkeenPlatformService);
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(ParcelStore);
  readonly stages = STAGES;
  readonly stage = signal(0);
  query = this.route.snapshot.queryParamMap.get('ref') ?? '';

  orders() {
    const q = this.query.trim().toLowerCase();
    return this.platform.orders().filter((o) => o.type === 'Parcel' && `${o.id} ${o.title} ${o.detail}`.toLowerCase().includes(q));
  }

  advance() { this.stage.set((this.stage() + 1) % STAGES.length); }

  async copy(id: string) {
    try { await navigator.clipboard.writeText(id); this.store.say('Booking ID copied.'); } catch { this.store.say(`Your booking ID is ${id}`); }
  }
}

/* ───────────────────── Delivery options ───────────────────── */

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, ParcelHero],
  template: `
    <pc-hero art="delivery" heading="Delivery options" intro="Two speeds, explained clearly."></pc-hero>
    <div class="container">
      <section class="two"><article class="card" *ngFor="let s of speeds">
        <h2>{{ s.name }}</h2><p class="pill">{{ s.promise }}</p><p><b>Definition:</b> {{ s.definition }}</p><h3>Suits</h3><ul><li *ngFor="let item of s.suits">{{ item }}</li></ul>
        <p>{{ s.fee ? '₹' + s.fee + ' added to the estimate' : 'No extra speed charge' }}</p>
        <a class="btn solid" routerLink="/parcel/book" [queryParams]="{ speed: s.value }">Book {{ s.name }}</a>
      </article></section>
      <section><h2>Pickup windows</h2><div class="chips"><span *ngFor="let w of windows">{{ w.label }}</span></div><p>For same-day bookings, windows that have already ended cannot be selected. Delivery times depend on route and service availability.</p></section>
    </div>
  `
})
class ParcelDelivery { readonly speeds = SPEEDS; readonly windows = WINDOWS; }

/* ───────────────────────── Packaging ───────────────────────── */

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, ParcelHero],
  template: `
    <pc-hero art="packaging" heading="Packing guide" intro="Choose what you are sending and tick off each step."></pc-hero>
    <div class="container">
      <div class="chips"><button type="button" *ngFor="let c of categories" [class.on]="selected().slug === c.slug" (click)="pick(c)">{{ c.name }}</button></div>
      <section class="split">
        <div class="card"><h2>{{ selected().name }} checklist</h2><p>{{ done().length }} of {{ list().length }} ready</p><progress [value]="done().length" [max]="list().length"></progress>
          <label class="check" *ngFor="let item of list()"><input type="checkbox" [checked]="done().includes(item)" (change)="toggle(item)"> {{ item }}</label>
          <p class="tip" *ngIf="done().length === list().length">Your parcel is ready to book.</p>
          <a class="btn solid" routerLink="/parcel/book" [queryParams]="{ category: selected().name }">Book this parcel</a>
        </div>
        <aside class="label"><h3>Avoid</h3><ul><li *ngFor="let item of selected().avoid">{{ item }}</li></ul></aside>
      </section>
    </div>
  `
})
class ParcelPackaging {
  readonly categories = CATEGORIES;
  readonly selected = signal(CATEGORIES[0]);
  readonly done = signal<string[]>([]);
  list() { return [...this.selected().packing, 'Seal every edge with strong tape', 'Write the receiver’s name and number clearly']; }
  pick(c: ParcelCategory) { this.selected.set(c); this.done.set([]); }
  toggle(item: string) { this.done.set(this.done().includes(item) ? this.done().filter((i) => i !== item) : [...this.done(), item]); }
}

/* ───────────────────────── Categories ───────────────────────── */

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, ParcelHero],
  template: `
    <pc-hero art="categories" heading="Parcel categories" intro="Pick the closest type so your parcel is handled and priced correctly."></pc-hero>
    <div class="container"><section class="two"><article class="card media" *ngFor="let c of categories">
      <img [src]="pictures[c.slug]" alt=""><h2>{{ c.name }}</h2><p>{{ c.definition }}</p><p>{{ c.surcharge ? '+₹' + c.surcharge + ' handling' : 'No category surcharge' }}</p>
      <a class="btn line" [routerLink]="['/parcel/categories', c.slug]">View {{ c.name }} details</a>
    </article></section></div>
  `
})
class ParcelCategoryList {
  readonly categories = CATEGORIES;
  readonly pictures: Record<string, string> = Object.fromEntries(CATEGORIES.map((c) => [c.slug, artwork(c.slug)]));
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, ParcelHero],
  template: `
    <ng-container *ngIf="category() as c; else missing">
      <pc-hero [art]="c.slug" [heading]="c.name" [intro]="c.definition"></pc-hero>
      <div class="container">
        <section><h2>About {{ c.name }}</h2><p class="lead">{{ c.description }}</p></section>
        <section class="three"><article class="card"><h3>Examples</h3><ul><li *ngFor="let i of c.examples">{{ i }}</li></ul></article><article class="card"><h3>How to pack</h3><ul><li *ngFor="let i of c.packing">{{ i }}</li></ul></article><article class="card"><h3>Avoid</h3><ul><li *ngFor="let i of c.avoid">{{ i }}</li></ul></article></section>
        <div class="actions"><a class="btn solid" routerLink="/parcel/book" [queryParams]="{ category: c.name }">Send {{ c.name }}</a><a class="btn line" routerLink="/parcel/categories">All categories</a></div>
      </div>
    </ng-container>
    <ng-template #missing><pc-hero art="not-found" heading="Category not found" intro="Choose one of the listed categories."></pc-hero><div class="container"><a class="btn solid" routerLink="/parcel/categories">All categories</a></div></ng-template>
  `
})
class ParcelCategoryDetail {
  private readonly route = inject(ActivatedRoute);
  readonly category = signal<ParcelCategory | undefined>(undefined);
  constructor() { this.route.paramMap.subscribe((p) => this.category.set(CATEGORIES.find((c) => c.slug === p.get('slug')))); }
}

/* ───────────────────────── Item checker ───────────────────────── */

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, ParcelHero],
  template: `
    <pc-hero art="restricted" heading="What can I send?" intro="Search common items before you pack."></pc-hero>
    <div class="container">
      <label class="search">Item name<input [(ngModel)]="query" placeholder="Try books, fuel or cash"></label>
      <div class="chips"><button type="button" *ngFor="let f of filters" [class.on]="filter === f" (click)="filter = f">{{ f }}</button></div>
      <section class="three"><article class="card verdict" *ngFor="let item of results()" [class.no]="!item.allowed"><span class="pill">{{ item.allowed ? 'Generally accepted' : 'Not accepted' }}</span><h3>{{ item.name }}</h3><p>{{ item.why }}</p></article></section>
      <p class="empty" *ngIf="!results().length">Not on this list. Do not assume it is accepted: check with support first.</p>
      <p class="tip">This list is a guide. Carrier and route rules can differ.</p>
    </div>
  `
})
class ParcelRestricted {
  readonly filters = ['All', 'Accepted', 'Not accepted'];
  filter = 'All';
  query = '';
  results() { return RESTRICTED.filter((i) => `${i.name} ${i.group}`.toLowerCase().includes(this.query.trim().toLowerCase()) && (this.filter === 'All' || i.allowed === (this.filter === 'Accepted'))); }
}

/* ───────────────────────── Address book ───────────────────────── */

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, ParcelHero],
  template: `
    <pc-hero art="addresses" heading="Address book" intro="Save addresses once and pick them while booking."></pc-hero>
    <div class="container split">
      <div>
        <p class="empty" *ngIf="!store.addresses().length">No saved addresses yet. Add your first one.</p>
        <article class="label order" *ngFor="let a of store.addresses()"><h3>{{ a.label }}</h3><p>{{ a.text }}</p>
          <div class="actions"><button class="btn line" type="button" (click)="use(a, 'pickup')">Send from here</button><button class="btn line" type="button" (click)="use(a, 'drop')">Send to here</button><button class="link" type="button" (click)="edit(a)">Edit</button><button class="link" type="button" (click)="remove(a)">Delete</button></div>
        </article>
      </div>
      <form class="card fields" (ngSubmit)="save()">
        <h3 class="wide">{{ editing ? 'Edit address' : 'Add address' }}</h3>
        <label class="wide">Label<input name="label" [(ngModel)]="label" placeholder="Home, office or shop" maxlength="40"></label>
        <label class="wide">Full address<textarea name="text" rows="3" [(ngModel)]="text" maxlength="200"></textarea></label>
        <small class="wide error">{{ error() }}</small>
        <button class="btn solid wide" type="submit">Save address</button>
      </form>
    </div>
  `
})
class ParcelAddresses {
  readonly store = inject(ParcelStore);
  private readonly router = inject(Router);
  readonly error = signal('');
  editing = 0;
  label = '';
  text = '';

  save(): void {
    if (!this.label.trim() || this.text.trim().length < 5) { this.error.set('Enter a label and a full address.'); return; }
    const item: Address = { id: this.editing || Date.now(), label: this.label.trim(), text: this.text.trim() };
    const list = this.store.addresses();
    this.store.setAddresses(this.editing ? list.map((a) => (a.id === item.id ? item : a)) : [...list, item]);
    this.editing = 0;
    this.label = this.text = '';
    this.error.set('');
    this.store.say('Address saved.');
  }

  edit(a: Address) { this.editing = a.id; this.label = a.label; this.text = a.text; }
  remove(a: Address) { this.store.setAddresses(this.store.addresses().filter((x) => x.id !== a.id)); if (this.editing === a.id) { this.editing = 0; this.label = this.text = ''; } }
  use(a: Address, field: 'pickup' | 'drop') { this.store.draft[field] = a.text; this.router.navigate(['/parcel/book']); }
}

/* ───────────────────────── Help ───────────────────────── */

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, ParcelHero],
  template: `
    <pc-hero art="help" heading="Help and support" intro="Find an answer or write down what went wrong."></pc-hero>
    <div class="container split">
      <div><h2>Common questions</h2><details *ngFor="let f of faqs"><summary>{{ f.q }}</summary><p>{{ f.a }}</p></details>
        <h2 *ngIf="store.tickets().length">Your saved requests</h2>
        <article class="label order" *ngFor="let t of store.tickets()"><h3>{{ t.topic }}</h3><p><b>{{ t.id }}</b> {{ t.reference }}</p><p>{{ t.message }}</p></article>
      </div>
      <form class="card fields" (ngSubmit)="send()">
        <h3 class="wide">Support request</h3>
        <label class="wide">Topic<select name="topic" [(ngModel)]="topic"><option *ngFor="let t of topics" [value]="t">{{ t }}</option></select></label>
        <label class="wide">Booking ID (optional)<input name="reference" [(ngModel)]="reference"></label>
        <label class="wide">What happened?<textarea name="message" rows="5" [(ngModel)]="message" maxlength="600"></textarea></label>
        <small class="wide error">{{ error() }}</small>
        <button class="btn solid wide" type="submit">Save request</button>
        <small class="wide">Requests are saved on this device and are not sent yet. To reach the team, email hello&#64;kenkeen.com.</small>
      </form>
    </div>
  `
})
class ParcelHelp {
  readonly store = inject(ParcelStore);
  private readonly route = inject(ActivatedRoute);
  readonly faqs = FAQS;
  readonly topics = ['Pickup', 'Delivery', 'Damaged parcel', 'Payment', 'Something else'];
  readonly error = signal('');
  topic = 'Pickup';
  reference = this.route.snapshot.queryParamMap.get('ref') ?? '';
  message = '';

  send(): void {
    if (this.message.trim().length < 10) { this.error.set('Describe the problem in at least 10 characters.'); return; }
    this.store.addTicket({ id: `HELP-${Date.now().toString().slice(-6)}`, topic: this.topic, reference: this.reference.trim(), message: this.message.trim(), createdAt: new Date().toISOString() });
    this.message = '';
    this.error.set('');
    this.store.say('Request saved on this device.');
  }
}

@Component({
  standalone: true,
  imports: [RouterLink, ParcelHero],
  template: `<pc-hero art="not-found" heading="Page not found" intro="This parcel page does not exist."></pc-hero><div class="container"><a class="btn solid" routerLink="/parcel">Back to Parcel</a></div>`
})
class ParcelNotFound {}

/* ───────────────────────── Layout ───────────────────────── */

@Component({
  selector: 'ks-parcel',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="pc">
      <nav class="tabs" aria-label="Parcel"><div class="container">
        <a routerLink="/parcel" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">Overview</a>
        <a *ngFor="let item of menu" [routerLink]="item.path" routerLinkActive="on">{{ item.label }}</a>
      </div></nav>
      <router-outlet></router-outlet>
      <div class="toast" *ngIf="store.notice()" role="status">{{ store.notice() }}</div>
    </div>
  `,
  styles: [`
    @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&display=swap');
    .pc{--ink:#172a46;--orange:#b94f1e;--kraft:#fff5e9;--line:#e1e7ef;--text:#58677a;display:block;min-height:70vh;padding-bottom:56px;background:linear-gradient(180deg,#f5f8fc 0%,#fff 44%,#f7f9fc 100%);color:var(--ink);line-height:1.65}
    .pc *{box-sizing:border-box}
    .pc h1,.pc h2,.pc h3{margin:0 0 10px;font-family:'Space Grotesk','Segoe UI',sans-serif;line-height:1.15;color:inherit}
    .pc h2{font-size:clamp(22px,3vw,30px)}
    .pc a{color:#a8450b}
    .pc section{margin-top:38px}
    .pc section>h2{display:flex;align-items:center;gap:12px;margin-bottom:14px}
    .pc section>h2:before{content:'';flex:none;width:4px;height:1.05em;border-radius:4px;background:var(--orange)}
    .pc .tabs{background:#fff;border-bottom:1px solid var(--line);box-shadow:0 4px 16px #172a4608}
    .pc .tabs .container{display:flex;gap:6px;overflow-x:auto;padding-block:10px}
    .pc .tabs a{white-space:nowrap;border-radius:99px;padding:7px 14px;color:var(--ink);font-size:13px;font-weight:700;text-decoration:none}
    .pc .tabs a.on{background:var(--ink);color:#fff}
    .pc .hero{background:linear-gradient(125deg,#fff 0%,#fffaf5 58%,#f0f6fb 100%);color:var(--ink);padding:54px 0;margin-bottom:30px;border-bottom:1px solid var(--line)}
    .pc .hero-grid{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,.8fr);gap:34px;align-items:center}
    .pc .hero h1{font-size:clamp(34px,5.4vw,62px)}
    .pc .hero p{max-width:52ch;color:var(--text);font-size:17px;line-height:1.75}
    .pc .hero img{width:100%;max-height:320px;object-fit:cover;border:1px solid #fff;border-radius:18px;box-shadow:0 18px 42px #172a4618}
    .pc .btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;border:2px solid transparent;border-radius:8px;padding:0 18px;font:inherit;font-size:14px;font-weight:700;text-decoration:none;cursor:pointer}
    .pc .btn.solid{background:var(--orange);color:#fff;box-shadow:0 8px 18px #b94f1e24;transition:background .18s,transform .18s,box-shadow .18s}
    .pc .btn.solid:hover{background:#a94318;transform:translateY(-1px);box-shadow:0 11px 22px #b94f1e30}
    .pc .btn.ghost{border-color:#cbd4df;background:#ffffffa8;color:var(--ink)}
    .pc .btn.ghost:hover{border-color:var(--orange);background:#fff}
    .pc .btn.line{border-color:var(--ink);background:transparent;color:var(--ink)}
    .pc button:disabled{opacity:.45;cursor:not-allowed}
    .pc :is(a,button,input,select,textarea,summary):focus-visible{outline:3px solid #ffb454;outline-offset:2px}
    .pc .link{border:0;background:none;color:#a8450b;text-decoration:underline;cursor:pointer;padding:6px}
    .pc .actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}.pc .between{justify-content:space-between}
    .pc .card{border:1px solid var(--line);border-radius:14px;background:#fff;padding:22px;box-shadow:0 10px 28px #172a4608}
    .pc .label{border:1px solid var(--line);border-left:4px solid var(--orange);border-radius:12px;background:#fff;padding:20px;box-shadow:0 8px 24px #172a4608}
    .pc .quick{display:flex;gap:12px;align-items:end}.pc .quick label{flex:1}
    .pc label{display:grid;gap:5px;align-content:start;font-size:13px;font-weight:700}
    .pc :is(input:not([type=checkbox]):not([type=radio]),select,textarea){width:100%;min-height:44px;border:1px solid #cfc4b2;border-radius:8px;background:#fff;padding:9px 11px;font:inherit;font-weight:400;color:var(--ink)}
    .pc .fields{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-content:start}.pc .wide{grid-column:1/-1}
    .pc .error{min-height:0;color:#b3261e;font-size:12px}
    .pc .split{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:22px;align-items:start}
    .pc .two,.pc .three,.pc .tiles{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))}
    .pc .three,.pc .tiles{grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr))}
    .pc .tiles a{display:grid;gap:8px;border:1px solid var(--line);border-top:4px solid var(--orange);border-radius:12px;background:#fff;padding:20px;color:var(--ink);text-decoration:none;box-shadow:0 8px 22px #172a4608;transition:transform .18s,border-color .18s,box-shadow .18s}
    .pc .tiles a:hover{transform:translateY(-3px);border-color:#d6b79f;box-shadow:0 14px 30px #172a4612}
    .pc .tiles b{font:700 19px 'Space Grotesk',sans-serif}.pc .tiles span{color:var(--text);font-size:14px}.pc .tiles em{font-style:normal;font-weight:700;color:#a8450b;font-size:13px}
    .pc .gallery{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.pc .gallery figure{position:relative;height:210px;margin:0;overflow:hidden;border-radius:12px;background:var(--kraft)}.pc .gallery img{width:100%;height:100%;object-fit:cover}.pc .gallery figcaption{position:absolute;inset:auto 0 0;padding:28px 14px 11px;background:linear-gradient(transparent,#071323d9);color:#fff;font-weight:700;font-size:13px}
    .pc .lead{max-width:68ch;font-size:18px}
    .pc .steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;padding:0;list-style:none}
    .pc .steps li{display:grid;gap:5px;border-top:3px solid var(--ink);padding-top:12px}.pc .steps i{font:700 26px 'Space Grotesk',sans-serif;color:var(--orange)}.pc .steps span{color:var(--text);font-size:14px}
    .pc .progress{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 20px;padding:0;list-style:none}
    .pc .progress li{flex:1;border-bottom:4px solid var(--line)}.pc .progress li.done{border-color:#4f8a4b}.pc .progress li.now{border-color:var(--orange)}
    .pc .progress button{border:0;background:none;padding:4px 0;font:inherit;font-size:13px;font-weight:700;color:var(--ink);opacity:1}
    .pc .choices{display:grid;gap:9px}.pc .choices label{display:flex;align-items:center;gap:12px;border:2px solid var(--line);border-radius:10px;padding:14px;cursor:pointer}.pc .choices label.picked{border-color:var(--orange);background:#fff6ee}.pc .choices span{display:grid;flex:1}.pc .choices small{font-weight:400}.pc .choices i{font-style:normal}
    .pc .sticky{position:sticky;top:96px}
    .pc dl{margin:0}.pc dl div{display:flex;justify-content:space-between;gap:14px;border-bottom:1px solid var(--line);padding:9px 0;font-size:14px}.pc dt{color:var(--text)}.pc dd{margin:0;text-align:right;font-weight:700;overflow-wrap:anywhere}
    .pc .total{margin:12px 0;font:700 40px 'Space Grotesk',sans-serif}
    .pc .barcode{height:38px;margin:10px 0;background:repeating-linear-gradient(90deg,var(--ink) 0 3px,transparent 3px 5px,var(--ink) 5px 6px,transparent 6px 11px)}
    .pc .check{display:flex;gap:10px;align-items:center;margin:9px 0;font-weight:400}.pc .check input{width:19px;height:19px;flex:none;accent-color:var(--orange)}
    .pc .tip{border-left:4px solid var(--orange);background:#fff2e6;padding:11px 14px;margin-block:14px}
    .pc .scroll{overflow-x:auto}.pc table{width:100%;min-width:540px;border-collapse:collapse;background:#fff}.pc th,.pc td{border:1px solid var(--line);padding:12px;text-align:left}.pc thead{background:var(--kraft)}
    .pc .search{max-width:560px;margin-bottom:12px}
    .pc .order{margin-bottom:14px;overflow-wrap:anywhere}
    .pc .pill{display:inline-block;border-radius:99px;background:#e7efe3;padding:4px 12px;color:#2f5f2c;font-size:12px;font-weight:700}
    .pc .verdict.no{border-color:#e7b7ae;background:#fff3f1}.pc .verdict.no .pill{background:#fbdcd6;color:#912a1c}
    .pc .chips{display:flex;flex-wrap:wrap;gap:8px}.pc .chips>*{border:1px solid #cfc4b2;border-radius:99px;background:#fff;padding:8px 15px;font:inherit;font-size:13px;color:var(--ink)}.pc .chips button{cursor:pointer}.pc .chips button.on{background:var(--ink);color:#fff}
    .pc .timeline{padding:0;list-style:none}.pc .timeline li{display:grid;position:relative;border-left:3px solid var(--line);padding:0 0 20px 20px;color:#8c93a5}.pc .timeline li:before{content:'';position:absolute;left:-9px;top:4px;width:15px;height:15px;border-radius:50%;background:var(--line)}.pc .timeline li.done{border-color:var(--orange);color:var(--ink)}.pc .timeline li.done:before{background:var(--orange)}
    .pc progress{width:100%;accent-color:var(--orange)}
    .pc .media img{width:100%;height:230px;object-fit:contain;background:#27406b;border-radius:14px;margin-bottom:14px}
    .pc .empty{border:2px dashed var(--line);border-radius:12px;padding:26px;text-align:center}
    .pc details{border-bottom:1px solid var(--line);padding:13px 0}.pc summary{font-weight:700;cursor:pointer}
    .pc .toast{position:fixed;z-index:1000;right:16px;bottom:16px;max-width:calc(100vw - 32px);border-radius:10px;background:var(--ink);padding:13px 18px;color:#fff;box-shadow:0 10px 30px #0004}
    @media(max-width:860px){.pc .split,.pc .hero-grid{grid-template-columns:minmax(0,1fr)}.pc .sticky{position:static}.pc .hero img{max-height:210px}}
    @media(max-width:560px){.pc .gallery{grid-template-columns:minmax(0,1fr)}.pc .fields{grid-template-columns:minmax(0,1fr)}.pc .quick{flex-direction:column;align-items:stretch}}
  `]
})
export class ParcelComponent {
  readonly store = inject(ParcelStore);
  readonly menu = [
    { path: '/parcel/book', label: 'Book' }, { path: '/parcel/rates', label: 'Rates' }, { path: '/parcel/track', label: 'Track' },
    { path: '/parcel/delivery-options', label: 'Delivery options' }, { path: '/parcel/categories', label: 'Categories' },
    { path: '/parcel/packaging', label: 'Packing' }, { path: '/parcel/restricted', label: 'Item checker' },
    { path: '/parcel/addresses', label: 'Addresses' }, { path: '/parcel/help', label: 'Help' }
  ];
}

/* ───────────────────────── Routes ───────────────────────── */

export const PARCEL_ROUTES: Routes = [
  {
    path: '', component: ParcelComponent,
    children: [
      { path: '', component: ParcelOverview, title: 'Parcel Courier | Kenkeen Seva' },
      { path: 'book', component: ParcelBooking, title: 'Book a Pickup | Kenkeen Seva' },
      { path: 'rates', component: ParcelRates, title: 'Parcel Rates | Kenkeen Seva' },
      { path: 'track', component: ParcelTracking, title: 'Track a Parcel | Kenkeen Seva' },
      { path: 'delivery-options', component: ParcelDelivery, title: 'Delivery Options | Kenkeen Seva' },
      { path: 'packaging', component: ParcelPackaging, title: 'Packing Guide | Kenkeen Seva' },
      { path: 'categories', component: ParcelCategoryList, title: 'Parcel Categories | Kenkeen Seva' },
      { path: 'categories/:slug', component: ParcelCategoryDetail, title: 'Parcel Category | Kenkeen Seva' },
      { path: 'restricted', component: ParcelRestricted, title: 'Item Checker | Kenkeen Seva' },
      { path: 'addresses', component: ParcelAddresses, title: 'Address Book | Kenkeen Seva' },
      { path: 'help', component: ParcelHelp, title: 'Parcel Help | Kenkeen Seva' },
      { path: '**', component: ParcelNotFound, title: 'Page Not Found | Kenkeen Seva' }
    ]
  }
];