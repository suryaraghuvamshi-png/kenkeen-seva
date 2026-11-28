import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

type TravelMode = 'Luxury buses' | 'Flights' | 'Outstation cabs';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="service-hero"><div class="container"><span class="eyebrow">THE JOURNEY IS YOURS</span><h1>Travel with <span class="gold-text">Ease.</span></h1><p>Thoughtful travel, from the first search to the final mile. Pick your way to go and we’ll take it from here.</p></div></section>
    <section class="page-section"><div class="container">
      <div class="search-card card">
        <div class="tabs"><button *ngFor="let mode of modes" [class.selected]="activeMode() === mode" (click)="activeMode.set(mode)"><span>{{ mode === 'Luxury buses' ? '▰' : mode === 'Flights' ? '✈' : '⌖' }}</span>{{ mode }}</button></div>
        <div class="search-fields">
          <label class="field">From<select [(ngModel)]="origin"><option *ngFor="let city of cities" [value]="city">{{ city }}</option></select></label>
          <button class="swap" type="button" aria-label="Swap cities" (click)="swapCities()">⇄</button>
          <label class="field">To<select [(ngModel)]="destination"><option *ngFor="let city of cities" [value]="city">{{ city }}</option></select></label>
          <label class="field">Departure<input type="date" [(ngModel)]="travelDate"></label>
          <label class="field">{{ activeMode() === 'Flights' ? 'Travellers' : 'Passengers' }}<select [(ngModel)]="passengers"><option *ngFor="let n of [1,2,3,4,5,6]" [value]="n">{{ n }} {{ n === 1 ? 'person' : 'people' }}</option></select></label>
          <label class="field" *ngIf="activeMode() === 'Flights'">Cabin class<select [(ngModel)]="cabin"><option>Economy</option><option>Premium economy</option><option>Business</option></select></label>
        </div>
        <button class="btn btn-gold search-btn" (click)="search()">Find {{ activeMode() === 'Luxury buses' ? 'a bus' : activeMode() === 'Flights' ? 'flights' : 'a cab' }} <span>→</span></button>
      </div>
      <div class="results" *ngIf="searched()">
        <div class="result-head"><div><span class="eyebrow">HANDPICKED OPTIONS</span><h2 class="section-title">{{ origin }} <span class="muted">→</span> {{ destination }}</h2></div><p>{{ travelDate || 'Choose a travel date' }} · {{ passengers }} passenger(s)</p></div>
        <ng-container *ngIf="activeMode() === 'Luxury buses'; else otherResults">
          <div class="bus card" *ngFor="let bus of buses">
            <div class="bus-info"><span class="bus-icon">▰</span><div><h3>{{ bus.name }}</h3><p>{{ bus.type }} · {{ bus.amenities }}</p></div></div>
            <div class="time"><b>{{ bus.depart }}</b><small>{{ origin }}</small></div><div class="duration"><span>────────</span><small>{{ bus.duration }}</small></div><div class="time"><b>{{ bus.arrive }}</b><small>{{ destination }}</small></div>
            <div class="bus-price"><b>₹{{ bus.price | number }}</b><small>per seat</small><button class="text-btn" (click)="chooseBus(bus)">Select seats →</button></div>
          </div>
        </ng-container>
        <ng-template #otherResults><div class="bus card" *ngFor="let option of alternateResults"><div class="bus-info"><span class="bus-icon">{{ activeMode() === 'Flights' ? '✈' : '⌖' }}</span><div><h3>{{ option.name }}</h3><p>{{ option.description }}</p></div></div><div class="bus-price"><b>₹{{ option.price | number }}</b><small>per person / trip</small><button class="text-btn" (click)="book(option.name, option.price)">{{ activeMode() === 'Flights' ? 'Select flight' : 'Choose cab' }} →</button></div></div></ng-template>
      </div>
      <div class="promise"><div><span>✦</span><b>Carefully chosen partners</b><small>Quality you can count on.</small></div><div><span>◷</span><b>Flexible travel</b><small>Plans change. We understand.</small></div><div><span>♡</span><b>Here to help</b><small>Friendly support, all the way.</small></div></div>
    </div></section>
    <div class="overlay" *ngIf="selectedBus() as bus" (click)="selectedBus.set(null)"><section class="seat-modal card" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
      <button class="close" (click)="selectedBus.set(null)" aria-label="Close">×</button><span class="eyebrow">KENKEEN LUXURY COACH</span><h2>Choose your seats</h2><p>{{ bus.name }} · {{ origin }} to {{ destination }}</p>
      <div class="seat-layout"><div class="driver">◉ DRIVER</div><button *ngFor="let seat of seats" [disabled]="seat.booked" [class.chosen]="chosenSeats().includes(seat.id)" [class.booked]="seat.booked" (click)="toggleSeat(seat.id)">{{ seat.id }}</button></div>
      <div class="seat-legend"><span>Available</span><span class="chosen-key">Selected</span><span class="booked-key">Unavailable</span></div><div class="modal-total"><b>{{ chosenSeats().length }} seats · ₹{{ chosenSeats().length * bus.price | number }}</b><button class="btn btn-gold" [disabled]="!chosenSeats().length" (click)="confirmBus(bus)">Confirm seats</button></div>
    </section></div><div class="toast" *ngIf="notice()">{{ notice() }}</div>
  `,
  styles: [`
    .search-card{padding:25px}.tabs{display:flex;gap:8px;border-bottom:1px solid var(--line);margin-bottom:20px}.tabs button{border:0;border-bottom:2px solid transparent;background:none;padding:0 14px 14px;color:#778293;font-size:12px;font-weight:700}.tabs button span{margin-right:8px;color:#a98719}.tabs button.selected{border-color:var(--gold);color:var(--navy)}
    .search-fields{display:grid;grid-template-columns:1fr 35px 1fr 1fr .8fr;align-items:end;gap:10px}.field{font-size:11px}.field select,.field input{font-size:12px}.swap{height:42px;border:1px solid #e2e5eb;border-radius:50%;background:#fff;color:#a98719;font-size:18px}.search-btn{margin-top:22px}
    .result-head{display:flex;align-items:end;justify-content:space-between;margin:38px 0 15px}.result-head .section-title{font-size:26px}.result-head p{color:var(--muted);font-size:11px}.bus{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-top:12px;padding:20px}.bus-info{display:flex;align-items:center;gap:12px;min-width:180px}.bus-icon{color:#b6942a;font-size:24px}.bus h3{margin:0;color:var(--navy);font:600 14px var(--serif)}.bus p{margin:5px 0 0;color:var(--muted);font-size:10px}.time{display:grid;gap:4px;text-align:center}.time b{color:var(--navy);font-size:15px}.time small,.bus-price small{color:var(--muted);font-size:9px}.duration{display:grid;gap:4px;text-align:center;color:#c3a23d;font-size:11px}.duration small{color:var(--muted);font-size:9px}.bus-price{display:grid;gap:4px;text-align:right}.bus-price b{color:var(--navy);font-size:17px}.text-btn{border:0;background:none;color:#a98719;font-size:10px;font-weight:700}.promise{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:45px;padding:23px;border:1px solid var(--line);border-radius:8px}.promise div{display:grid;grid-template-columns:30px 1fr;align-items:center}.promise span{grid-row:span 2;color:#b6942a;font-size:18px}.promise b{color:var(--navy);font-size:11px}.promise small{margin-top:4px;color:var(--muted);font-size:10px}
    .overlay{position:fixed;z-index:30;inset:0;display:grid;place-items:center;background:#071323a8;padding:18px}.seat-modal{position:relative;width:min(440px,100%);padding:28px}.seat-modal h2{margin:8px 0;color:var(--navy);font:600 23px var(--serif)}.seat-modal>p{color:var(--muted);font-size:11px}.close{position:absolute;top:10px;right:12px;border:0;background:none;font-size:24px}.seat-layout{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:210px;margin:25px auto}.seat-layout button{height:39px;border:1px solid #cfd6df;border-radius:5px 5px 12px 12px;background:white;color:var(--navy);font-size:10px}.seat-layout button:nth-child(3n){grid-column-start:3}.seat-layout .driver{grid-column:1/-1;margin-bottom:8px;color:var(--muted);font-size:9px;text-align:right}.seat-layout button.chosen{border-color:var(--gold);background:#fbf2d3}.seat-layout button.booked{background:#e8ebef;color:#aeb6c1;text-decoration:line-through}.seat-layout button:disabled{cursor:not-allowed}.seat-legend{display:flex;justify-content:center;gap:18px;color:var(--muted);font-size:9px}.seat-legend span:before{display:inline-block;width:8px;height:8px;margin-right:5px;border:1px solid #cfd6df;content:''}.seat-legend .chosen-key:before{border-color:var(--gold);background:#fbf2d3}.seat-legend .booked-key:before{background:#e8ebef}.modal-total{display:flex;justify-content:space-between;align-items:center;margin-top:22px;color:var(--navy);font-size:12px}.btn:disabled{opacity:.5;cursor:not-allowed}
    @media(max-width:820px){.search-fields{grid-template-columns:1fr 30px 1fr}.search-fields .field:nth-of-type(3){grid-column:1}.search-fields .field:nth-of-type(4){grid-column:2/4}.search-fields .field:nth-of-type(5){grid-column:1}.search-fields .field:nth-of-type(6){grid-column:2/4}.bus{flex-wrap:wrap}.bus-info{flex:1 1 100%}}
    @media(max-width:550px){.search-card{padding:17px}.tabs{justify-content:space-between}.tabs button{padding-left:4px;padding-right:4px;font-size:10px}.search-fields{grid-template-columns:1fr 30px 1fr}.result-head{align-items:start;flex-direction:column;gap:0}.bus{justify-content:space-around;padding:15px 10px}.duration{display:none}.promise{grid-template-columns:1fr;gap:15px}.modal-total{align-items:start;flex-direction:column;gap:12px}}
  `]
})
export class TravelComponent {
  private readonly platform = inject(KenkeenPlatformService);
  readonly modes: TravelMode[] = ['Luxury buses', 'Flights', 'Outstation cabs'];
  readonly activeMode = signal<TravelMode>('Luxury buses');
  readonly searched = signal(false);
  readonly selectedBus = signal<{ name: string; price: number } | null>(null);
  readonly chosenSeats = signal<string[]>([]);
  readonly notice = signal('');
  cities = ['Bengaluru', 'Mysuru', 'Chennai', 'Hyderabad', 'Mumbai', 'Goa'];
  origin = 'Bengaluru';
  destination = 'Mysuru';
  travelDate = '';
  passengers = 1;
  cabin = 'Economy';
  readonly seats = Array.from({ length: 16 }, (_, i) => ({ id: `${Math.floor(i / 4) + 1}${String.fromCharCode(65 + i % 4)}`, booked: [2, 8, 13].includes(i) }));
  readonly buses = [
    { name: 'Kenkeen Royale', type: 'Volvo AC Sleeper', amenities: 'Blanket · Wi-Fi · Charging', depart: '10:30 PM', arrive: '05:45 AM', duration: '7h 15m', price: 1299 },
    { name: 'Kenkeen Comfort', type: 'Premium AC Seater', amenities: 'Water · Charging · Lounge', depart: '09:15 PM', arrive: '04:50 AM', duration: '7h 35m', price: 899 }
  ];
  readonly alternateResults = [
    { name: 'IndiGo · direct', description: 'Non-stop · 1h 10m · Cabin: Economy', price: 4899 },
    { name: 'Kenkeen City Cab', description: 'Comfortable sedan · up to 4 passengers', price: 3699 }
  ];

  search(): void {
    if (this.origin === this.destination) {
      this.showNotice('Choose two different cities to see options.');
      return;
    }
    this.platform.setBookingDraft({ service: this.activeMode(), details: { origin: this.origin, destination: this.destination, travelDate: this.travelDate, passengers: Number(this.passengers), cabin: this.cabin } });
    this.searched.set(true);
    this.chosenSeats.set([]);
  }
  swapCities(): void { [this.origin, this.destination] = [this.destination, this.origin]; }
  chooseBus(bus: { name: string; price: number }): void { this.chosenSeats.set([]); this.selectedBus.set(bus); }
  toggleSeat(id: string): void { this.chosenSeats.update((current) => current.includes(id) ? current.filter((seat) => seat !== id) : [...current, id]); }
  confirmBus(bus: { name: string; price: number }): void {
    const seats = this.chosenSeats();
    this.platform.addOrder({ type: 'Travel', title: bus.name, detail: `${this.origin} → ${this.destination} · Seats ${seats.join(', ')}`, amount: bus.price * seats.length, status: 'Confirmed' });
    this.selectedBus.set(null);
    this.showNotice('Seats confirmed. Your booking is in My Bookings.');
  }
  book(title: string, price: number): void {
    this.platform.addOrder({ type: this.activeMode(), title, detail: `${this.origin} → ${this.destination} · ${this.travelDate || 'Date flexible'}`, amount: price * Number(this.passengers), status: 'Confirmed' });
    this.showNotice('Your booking is confirmed. Find it in My Bookings.');
  }
  private showNotice(message: string): void { this.notice.set(message); setTimeout(() => this.notice.set(''), 3500); }
}
