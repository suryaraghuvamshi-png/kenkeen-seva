import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

type TravelMode = 'Luxury buses' | 'Flights' | 'Outstation cabs' | 'Bus';

interface FeaturedPlace {
  name: string;
  city: string;
  region: string;
  type: string;
  mode: TravelMode;
  duration: string;
  price: number;
  image: string;
  description: string;
  highlights: string[];
  planningNotes: string[];
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="service-hero travel-hero"><div class="container"><span class="eyebrow">THE JOURNEY IS YOURS</span><h1>Travel with <span class="gold-text">Ease.</span></h1><p>Compare sample bus, flight and outstation cab options, explore popular routes and destination guides, and keep your trip details together. Availability and fares shown here are demo booking data.</p></div></section>
    <section class="division-overview"><div class="container">
      <article class="definition-card card"><span class="eyebrow">WHAT IS KENKEEN TRAVEL?</span><h2>One place for the whole journey.</h2><p>Travel brings your transport choices and trip planning together, helping you compare routes, book buses, flights or cabs, and keep the details close at hand.</p></article>
      <div class="division-gallery" aria-label="Travel photo gallery"><figure *ngFor="let photo of gallery"><img [src]="photo.src" [alt]="photo.alt" loading="lazy"><figcaption>{{ photo.caption }}</figcaption></figure></div>
      <!-- <section class="tier-section" aria-labelledby="travel-tiers"><div class="tier-heading"><span class="eyebrow">COMFORT, YOUR WAY</span><h2 id="travel-tiers" class="section-title">Hospitality &amp; facilities</h2><p>Compare the onboard comforts and support included with each travel tier.</p></div><div class="tier-grid"><article class="tier-card card" *ngFor="let tier of hospitalityTiers"><span class="tier-level">{{ tier.level }}</span><h3>{{ tier.name }}</h3><dl><div><dt>Seat &amp; space</dt><dd>{{ tier.seat }}</dd></div><div><dt>Amenities</dt><dd>{{ tier.amenities }}</dd></div><div><dt>Flexibility &amp; help</dt><dd>{{ tier.support }}</dd></div></dl></article></div></section> -->
    </div></section>
    <section class="container division-paths" aria-label="Travel guides">
      <a routerLink="/travel/transport"><span>BUSES, FLIGHTS &amp; CABS</span><strong>Compare ways to reach your destination.</strong><b aria-hidden="true">→</b></a>
      <a routerLink="/travel/pilgrimage"><span>PILGRIMAGE &amp; HERITAGE</span><strong>Plan meaningful visits and local travel.</strong><b aria-hidden="true">→</b></a>
    </section>
    <section class="page-section"><div class="container">
      <div class="search-card card">
        <div class="tabs"><button *ngFor="let mode of modes" [class.selected]="activeMode() === mode" (click)="activeMode.set(mode)"><span>{{ mode === 'Luxury buses' ? '▰' : mode === 'Flights' ? '✈' : '⌖' }}</span>{{ mode }}</button></div>
        <div class="trip-options" *ngIf="activeMode() === 'Flights'"><div class="trip-type" role="group" aria-label="Trip type"><button type="button" [class.active]="tripType === 'One-way'" (click)="setTripType('One-way')">One-way</button><button type="button" [class.active]="tripType === 'Round trip'" (click)="setTripType('Round trip')">Round trip</button></div><div class="quick-dates"><button type="button" *ngFor="let date of suggestedDates" (click)="setSuggestedDate(date.value)" [class.active]="travelDate === date.value">{{ date.label }}</button></div></div>
        <div class="search-fields">
          <label class="field">From<select [(ngModel)]="origin"><option *ngFor="let city of cities" [value]="city">{{ city }}</option></select></label>
          <button class="swap" type="button" aria-label="Swap cities" (click)="swapCities()">⇄</button>
          <label class="field">To<select [(ngModel)]="destination"><option *ngFor="let city of cities" [value]="city">{{ city }}</option></select></label>
          <label class="field">Departure<input type="date" [(ngModel)]="travelDate" [min]="minDate"></label>
          <label class="field" *ngIf="activeMode() === 'Flights' && tripType === 'Round trip'">Return<input type="date" [(ngModel)]="returnDate" [min]="travelDate || minDate"></label>
          <label class="field">{{ activeMode() === 'Flights' ? 'Travellers' : 'Passengers' }}<select [(ngModel)]="passengers"><option *ngFor="let n of [1,2,3,4,5,6]" [value]="n">{{ n }} {{ n === 1 ? 'person' : 'people' }}</option></select></label>
          <label class="field" *ngIf="activeMode() === 'Flights'">Cabin class<select [(ngModel)]="cabin"><option>Economy</option><option>Premium economy</option><option>Business</option></select></label>
        </div>
        <button class="btn btn-gold search-btn" (click)="search()">Find {{ activeMode() === 'Luxury buses' ? 'a bus' : activeMode() === 'Flights' ? 'flights' : 'a cab' }} <span>→</span></button>
      </div>
      <div class="results" *ngIf="searched()">
        <div class="result-head"><div><span class="eyebrow">HANDPICKED OPTIONS</span><h2 class="section-title">{{ origin }} <span class="muted">→</span> {{ destination }}</h2></div><div class="result-tools"><p>{{ travelDate || 'Choose a travel date' }} · {{ passengers }} passenger(s)</p><label>Sort<select [(ngModel)]="resultSort"><option value="recommended">Recommended</option><option value="price">Lowest price</option><option value="fastest">Fastest</option></select></label></div></div>
        <ng-container *ngIf="activeMode() === 'Luxury buses'; else otherResults">
          <div class="bus card" *ngFor="let bus of sortedBuses()">
            <div class="bus-info"><span class="bus-icon">▰</span><div><h3>{{ bus.name }}</h3><p>{{ bus.type }} · {{ bus.amenities }}</p></div></div>
            <div class="time"><b>{{ bus.depart }}</b><small>{{ origin }}</small></div><div class="duration"><span>────────</span><small>{{ bus.duration }}</small></div><div class="time"><b>{{ bus.arrive }}</b><small>{{ destination }}</small></div>
            <div class="bus-price"><b>₹{{ bus.price | number }}</b><small>per seat</small><button class="text-btn" (click)="chooseBus(bus)">Select seats →</button></div>
          </div>
        </ng-container>
        <ng-template #otherResults><div class="bus card" *ngFor="let option of sortedAlternates()"><div class="bus-info"><span class="bus-icon">{{ activeMode() === 'Flights' ? '✈' : '⌖' }}</span><div><h3>{{ option.name }}</h3><p>{{ activeMode() === 'Flights' ? 'Non-stop · 1h 10m · Cabin: ' + cabin : option.description }}</p></div></div><div class="alternate-fare"><b>₹{{ option.price * (activeMode() === 'Flights' && tripType === 'Round trip' ? 2 : 1) * passengers | number }}</b><small>{{ passengers }} traveller(s){{ activeMode() === 'Flights' && tripType === 'Round trip' ? ' · return included' : '' }}</small><button class="text-btn" (click)="book(option.name, option.price)">{{ activeMode() === 'Flights' ? 'Select flight' : 'Choose cab' }} →</button></div></div></ng-template>
      </div>
      <section class="pilgrimage-section">
        <div class="section-heading"><div><span class="eyebrow">SACRED & SCENIC</span><h2 class="section-title">Temple routes and great places to visit</h2><p>Plan a peaceful pilgrimage or explore remarkable destinations with comfortable travel and trusted local support.</p></div><div class="travel-location-filter"><label class="field">Filter by location<select class="control" [(ngModel)]="locationFilter"><option value="All">All locations</option><option *ngFor="let location of travelLocations" [value]="location">{{ location }}</option></select></label><small>Filters destinations and popular routes.</small></div></div>
        <div class="destination-grid">
          <article class="destination-card" *ngFor="let place of filteredPlaces()">
            <div class="destination-image">
              <img [src]="place.image" [alt]="place.name" (error)="place.image = fallbackImage">
              <span>{{ place.type }}</span>
              <div class="destination-actions"><button type="button" [class.saved]="isDestinationSaved(place)" (click)="toggleDestination(place)" [attr.aria-label]="(isDestinationSaved(place) ? 'Remove ' : 'Save ') + place.name">{{ isDestinationSaved(place) ? '♥' : '♡' }}</button><button type="button" (click)="shareDestination(place)" [attr.aria-label]="'Share ' + place.name">↗</button></div>
            </div>
            <div class="destination-copy">
              <small>{{ place.region }}</small><h3>{{ place.name }}</h3><p>{{ place.description }}</p>
              <div class="destination-meta"><strong>{{ place.duration }}</strong><button class="text-btn" (click)="selectedPlace.set(place)">Explore route →</button></div>
            </div>
          </article>
          <p class="location-empty" *ngIf="filteredPlaces().length === 0">No featured places match this location.</p>
        </div>
      </section>
      <section class="routes-section">
        <div class="section-heading"><div><span class="eyebrow">POPULAR THIS WEEK</span><h2 class="section-title">Travel routes people love</h2></div><p>Explore frequently travelled connections with trusted operators and comfortable timings.</p></div>
        <div class="route-grid">
          <button class="route-card" *ngFor="let route of filteredPopularRoutes()" (click)="chooseRoute(route)">
            <div class="route-top"><span>{{ route.icon }}</span><small>{{ route.type }}</small></div>
            <h3>{{ route.origin }} <b>→</b> {{ route.destination }}</h3>
            <p>{{ route.detail }}</p><strong>From ₹{{ route.price | number }}</strong>
          </button>
          <p class="location-empty" *ngIf="filteredPopularRoutes().length === 0">No popular routes match this location.</p>
        </div>
      </section>
      <section class="travel-guide">
        <div class="section-heading"><div><span class="eyebrow">BEFORE YOU LEAVE</span><h2 class="section-title">Plan with confidence</h2></div><p>Useful information for a smoother, more comfortable journey.</p></div>
        <div class="guide-grid">
          <article><span>01</span><h3>Arrive prepared</h3><p>Keep your ticket, valid ID and any operator or airline documents ready before departure.</p></article>
          <article><span>02</span><h3>Check baggage</h3><p>Review luggage, cabin bag, seat and cancellation rules before confirming your booking.</p></article>
          <article><span>03</span><h3>Plan for delays</h3><p>Allow extra time for traffic, airport checks and weather-related schedule changes.</p></article>
          <article><span>04</span><h3>Stay supported</h3><p>Our travel team can help with journey changes, seat needs and important booking details.</p></article>
        </div>
      </section>
      <div class="promise"><div><span>✦</span><b>Carefully chosen partners</b><small>Quality you can count on.</small></div><div><span>◷</span><b>Flexible travel</b><small>Plans change. We understand.</small></div><div><span>♡</span><b>Here to help</b><small>Friendly support, all the way.</small></div></div>
    </div></section>
    <div class="overlay place-overlay" *ngIf="selectedPlace() as place" (click)="selectedPlace.set(null)">
      <section class="place-modal card" role="dialog" aria-modal="true" [attr.aria-labelledby]="'place-title-' + place.city" (click)="$event.stopPropagation()">
        <button class="close" (click)="selectedPlace.set(null)" [attr.aria-label]="'Close ' + place.name + ' details'">×</button>
        <div class="place-modal-image"><img [src]="place.image" [alt]="place.name"></div>
        <div class="place-modal-body">
          <span class="eyebrow">{{ place.type }} · {{ place.region }}</span>
          <h2 [id]="'place-title-' + place.city">{{ place.name }}</h2>
          <p class="place-description">{{ place.description }}</p>
          <div class="place-facts"><span><b>Suggested trip</b>{{ place.duration }}</span><span><b>Example fare</b>From ₹{{ place.price | number }} / traveller</span><span><b>Travel option</b>{{ place.mode }}</span></div>
          <div class="place-details-grid">
            <article><h3>Highlights</h3><ul><li *ngFor="let highlight of place.highlights">{{ highlight }}</li></ul></article>
            <article><h3>Before you go</h3><ul><li *ngFor="let note of place.planningNotes">{{ note }}</li></ul></article>
          </div>
          <button class="btn btn-gold place-plan-btn" (click)="choosePlace(place)">Plan this route <span aria-hidden="true">→</span></button>
          <p class="place-disclaimer">Schedules, access rules and prices can change. Confirm current details with official local sources before travelling.</p>
        </div>
      </section>
    </div>
    <div class="overlay" *ngIf="selectedBus() as bus" (click)="selectedBus.set(null)"><section class="seat-modal card" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
      <button class="close" (click)="selectedBus.set(null)" aria-label="Close">×</button><span class="eyebrow">KENKEEN LUXURY COACH</span><h2>Choose your seats</h2><p>{{ bus.name }} · {{ origin }} to {{ destination }}</p>
      <div class="seat-layout"><div class="driver">◉ DRIVER</div><button *ngFor="let seat of seats" [disabled]="seat.booked" [class.chosen]="chosenSeats().includes(seat.id)" [class.booked]="seat.booked" (click)="toggleSeat(seat.id)">{{ seat.id }}</button></div>
      <div class="seat-legend"><span>Available</span><span class="chosen-key">Selected</span><span class="booked-key">Unavailable</span></div><div class="seat-selection-summary"><span>{{ chosenSeats().length }} of {{ passengers }} traveller{{ passengers === 1 ? '' : 's' }} seated</span><span *ngIf="chosenSeats().length !== passengers">Select {{ passengers - chosenSeats().length }} more seat(s)</span></div><div class="modal-total"><b>{{ chosenSeats().length }} seats · ₹{{ chosenSeats().length * bus.price | number }}</b><button class="btn btn-gold" [disabled]="chosenSeats().length !== passengers" (click)="confirmBus(bus)">Confirm seats</button></div>
    </section></div><div class="toast" *ngIf="notice()">{{ notice() }}</div>
  `,
  styles: [`
    .travel-hero{background:linear-gradient(90deg,#0a192fe8 0%,#0a192fc2 48%,#0a192f20 100%),url('/assets/travel-hero.png') center / cover no-repeat}
    .division-overview{padding:42px 0 0}.definition-card{border-left:4px solid var(--gold);padding:22px 26px}.definition-card h2{margin:8px 0;color:var(--navy);font:600 24px var(--serif)}.definition-card p{max-width:780px;margin:0;color:var(--muted);font-size:13px;line-height:1.75}
    .division-gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:13px;margin:22px 0 42px}.division-gallery figure{position:relative;height:205px;overflow:hidden;margin:0;border-radius:8px;background:#e8edf0}.division-gallery img{width:100%;height:100%;object-fit:cover}.division-gallery figcaption{position:absolute;right:0;bottom:0;left:0;background:linear-gradient(transparent,#071323c9);padding:25px 14px 12px;color:#fff;font-size:11px;font-weight:700}
    .tier-section{padding-bottom:10px}.tier-heading{margin-bottom:18px}.tier-heading .section-title{margin-bottom:5px}.tier-heading p{margin:0;color:var(--muted);font-size:12px}.tier-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:13px}.tier-card{padding:18px}.tier-level{color:#9a7a12;font-size:9px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}.tier-card h3{margin:7px 0 14px;color:var(--navy);font:600 17px var(--serif)}.tier-card dl{margin:0}.tier-card dl div{display:grid;grid-template-columns:115px 1fr;gap:8px;border-top:1px solid var(--line);padding:9px 0}.tier-card dt{color:#8791a0;font-size:10px}.tier-card dd{margin:0;color:var(--slate);font-size:10px;line-height:1.5}
    .pilgrimage-section{margin:48px 0 8px}.destination-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.destination-card{overflow:hidden;border:1px solid var(--line);border-radius:9px;background:#fff}.destination-image{position:relative;height:190px;overflow:hidden;background:var(--navy)}.destination-image img{width:100%;height:100%;object-fit:cover}.destination-image:after{position:absolute;inset:45% 0 0;background:linear-gradient(transparent,#071323aa);content:''}.destination-image>span{position:absolute;z-index:1;right:12px;bottom:12px;border-radius:20px;background:#fff;padding:6px 9px;color:#8d6f16;font-size:9px;font-weight:700}.destination-copy{padding:17px}.destination-copy>small{color:#a98719;font-size:9px;font-weight:700;text-transform:uppercase}.destination-copy h3{margin:6px 0 8px;color:var(--navy);font:600 16px var(--serif)}.destination-copy p{min-height:50px;margin:0;color:var(--muted);font-size:10px;line-height:1.7}.destination-meta{display:flex;align-items:center;justify-content:space-between;border-top:1px solid var(--line);margin-top:13px;padding-top:12px}.destination-meta strong{color:var(--navy);font-size:10px}
    .section-heading{display:flex;align-items:end;justify-content:space-between;gap:30px;margin-bottom:22px}.section-heading p{max-width:420px;color:var(--muted);font-size:12px;line-height:1.7}.travel-location-filter{width:min(230px,100%);flex:0 0 auto}.travel-location-filter .field{gap:6px}.travel-location-filter small{display:block;margin-top:5px;color:var(--muted);font-size:9px}.location-empty{grid-column:1/-1;margin:0;padding:24px;text-align:center;color:var(--muted);font-size:12px}.routes-section{padding-top:46px}.route-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.route-card{border:1px solid var(--line);border-radius:8px;background:#fff;padding:17px;text-align:left;transition:.2s}.route-card:hover{border-color:var(--gold);transform:translateY(-2px);box-shadow:0 10px 24px #0a192f10}.route-top{display:flex;align-items:center;justify-content:space-between}.route-top span{color:#b6942a;font-size:18px}.route-top small{color:#8a94a3;font-size:8px;text-transform:uppercase}.route-card h3{margin:12px 0 7px;color:var(--navy);font:600 13px var(--serif)}.route-card h3 b{color:var(--gold)}.route-card p{min-height:34px;margin:0;color:var(--muted);font-size:9px;line-height:1.6}.route-card strong{display:block;margin-top:10px;color:#a98719;font-size:11px}.travel-guide{margin-top:48px;padding:32px;border-radius:10px;background:#f7f8fa}.guide-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.guide-grid article{border:1px solid var(--line);border-radius:8px;background:#fff;padding:16px}.guide-grid article>span{color:#b6942a;font-size:10px;font-weight:700}.guide-grid h3{margin:10px 0 7px;color:var(--navy);font:600 13px var(--serif)}.guide-grid p{margin:0;color:var(--muted);font-size:10px;line-height:1.7}
    .search-card{padding:25px}.tabs{display:flex;gap:8px;border-bottom:1px solid var(--line);margin-bottom:20px}.tabs button{border:0;border-bottom:2px solid transparent;background:none;padding:0 14px 14px;color:#778293;font-size:12px;font-weight:700}.tabs button span{margin-right:8px;color:#a98719}.tabs button.selected{border-color:var(--gold);color:var(--navy)}
    .trip-options{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:-4px 0 14px}.trip-type{display:flex;border:1px solid var(--line);border-radius:20px;padding:3px}.trip-type button,.quick-dates button{border:0;border-radius:16px;background:transparent;padding:7px 10px;color:var(--muted);font-size:10px;font-weight:700}.trip-type button.active,.quick-dates button.active{background:#f8f1d8;color:#806318}.quick-dates{display:flex;gap:5px}
    .search-fields{display:grid;grid-template-columns:1fr 35px 1fr 1fr .8fr;align-items:end;gap:10px}.field{font-size:11px}.field select,.field input{font-size:12px}.swap{height:42px;border:1px solid #e2e5eb;border-radius:50%;background:#fff;color:#a98719;font-size:18px}.search-btn{margin-top:22px}
    .result-head{display:flex;align-items:end;justify-content:space-between;margin:38px 0 15px}.result-head .section-title{font-size:26px}.result-head p{color:var(--muted);font-size:11px}.bus{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-top:12px;padding:20px}.bus-info{display:flex;align-items:center;gap:12px;min-width:180px}.bus-icon{color:#b6942a;font-size:24px}.bus h3{margin:0;color:var(--navy);font:600 14px var(--serif)}.bus p{margin:5px 0 0;color:var(--muted);font-size:10px}.time{display:grid;gap:4px;text-align:center}.time b{color:var(--navy);font-size:15px}.time small,.bus-price small{color:var(--muted);font-size:9px}.duration{display:grid;gap:4px;text-align:center;color:#c3a23d;font-size:11px}.duration small{color:var(--muted);font-size:9px}.bus-price{display:grid;gap:4px;text-align:right}.bus-price b{color:var(--navy);font-size:17px}.text-btn{border:0;background:none;color:#a98719;font-size:10px;font-weight:700}.promise{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:45px;padding:23px;border:1px solid var(--line);border-radius:8px}.promise div{display:grid;grid-template-columns:30px 1fr;align-items:center}.promise span{grid-row:span 2;color:#b6942a;font-size:18px}.promise b{color:var(--navy);font-size:11px}.promise small{margin-top:4px;color:var(--muted);font-size:10px}
    .overlay{position:fixed;z-index:30;inset:0;display:grid;place-items:center;background:#071323a8;padding:18px}.place-modal{position:relative;width:min(760px,100%);max-height:92vh;overflow:auto}.place-modal-image{height:225px;background:#e8edf0}.place-modal-image img{width:100%;height:100%;object-fit:cover}.place-modal .close{z-index:1;top:12px;right:12px;width:34px;height:34px;border-radius:50%;background:#fff}.place-modal-body{padding:24px}.place-modal-body h2{margin:7px 0;color:var(--navy);font:600 27px var(--serif)}.place-description{margin:0;color:var(--muted);font-size:12px;line-height:1.7}.place-facts{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:18px 0;padding:13px;border-radius:7px;background:#f7f8fa}.place-facts span{display:grid;gap:4px;color:var(--slate);font-size:11px}.place-facts b{color:#8791a0;font-size:9px;text-transform:uppercase;letter-spacing:.06em}.place-details-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}.place-details-grid article{border:1px solid var(--line);border-radius:7px;padding:14px}.place-details-grid h3{margin:0 0 8px;color:var(--navy);font:600 14px var(--serif)}.place-details-grid ul{display:grid;gap:7px;margin:0;padding-left:17px;color:var(--muted);font-size:10px;line-height:1.6}.place-plan-btn{margin-top:18px}.place-disclaimer{margin:10px 0 0;color:var(--muted);font-size:9px;line-height:1.5}.seat-modal{position:relative;width:min(440px,100%);padding:28px}.seat-modal h2{margin:8px 0;color:var(--navy);font:600 23px var(--serif)}.seat-modal>p{color:var(--muted);font-size:11px}.close{position:absolute;top:10px;right:12px;border:0;background:none;font-size:24px}.seat-layout{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:210px;margin:25px auto}.seat-layout button{height:39px;border:1px solid #cfd6df;border-radius:5px 5px 12px 12px;background:white;color:var(--navy);font-size:10px}.seat-layout button:nth-child(3n){grid-column-start:3}.seat-layout .driver{grid-column:1/-1;margin-bottom:8px;color:var(--muted);font-size:9px;text-align:right}.seat-layout button.chosen{border-color:var(--gold);background:#fbf2d3}.seat-layout button.booked{background:#e8ebef;color:#aeb6c1;text-decoration:line-through}.seat-layout button:disabled{cursor:not-allowed}.seat-legend{display:flex;justify-content:center;gap:18px;color:var(--muted);font-size:9px}.seat-legend span:before{display:inline-block;width:8px;height:8px;margin-right:5px;border:1px solid #cfd6df;content:''}.seat-legend .chosen-key:before{border-color:var(--gold);background:#fbf2d3}.seat-legend .booked-key:before{background:#e8ebef}.modal-total{display:flex;justify-content:space-between;align-items:center;margin-top:22px;color:var(--navy);font-size:12px}.btn:disabled{opacity:.5;cursor:not-allowed}
    .result-tools{display:flex;align-items:center;gap:12px}.result-tools p{margin:0}.result-tools label{display:flex;align-items:center;gap:6px;color:var(--muted);font-size:10px}.result-tools select{min-height:34px;border:1px solid var(--line);border-radius:5px;background:#fff;padding:0 8px;color:var(--navy);font-size:10px}.alternate-fare{display:grid;justify-items:end;gap:4px}.alternate-fare>b{color:var(--navy);font-size:17px}.alternate-fare small{color:var(--muted);font-size:9px}.destination-actions{position:absolute;z-index:2;top:10px;right:10px;display:flex;gap:6px}.destination-actions button{display:grid;width:34px;height:34px;place-items:center;border:1px solid #ffffffbb;border-radius:50%;background:#ffffffed;color:var(--navy);font-size:16px}.destination-actions button.saved{color:#a54835}.seat-selection-summary{display:flex;justify-content:center;gap:12px;margin-top:14px;color:var(--muted);font-size:9px}
    @media(max-width:820px){.search-fields{grid-template-columns:1fr 30px 1fr}.search-fields .field:nth-of-type(3){grid-column:1}.search-fields .field:nth-of-type(4){grid-column:2/4}.search-fields .field:nth-of-type(5){grid-column:1}.search-fields .field:nth-of-type(6){grid-column:2/4}.bus{flex-wrap:wrap}.bus-info{flex:1 1 100%}}
    @media(max-width:820px){.route-grid{grid-template-columns:repeat(2,1fr)}.guide-grid{grid-template-columns:repeat(2,1fr)}}
    @media(max-width:820px){.destination-grid{grid-template-columns:repeat(2,1fr)}}
    @media(max-width:700px){.division-gallery figure{height:165px}.tier-grid{grid-template-columns:1fr}}
    @media(max-width:550px){.search-card{padding:17px}.tabs{justify-content:space-between}.tabs button{padding-left:4px;padding-right:4px;font-size:10px}.trip-options{align-items:flex-start;flex-direction:column}.quick-dates{width:100%;justify-content:space-between}.search-fields{grid-template-columns:1fr 30px 1fr}.result-head{align-items:start;flex-direction:column;gap:8px}.result-tools{width:100%;justify-content:space-between}.bus{justify-content:space-around;padding:15px 10px}.duration{display:none}.promise{grid-template-columns:1fr;gap:15px}.modal-total{align-items:start;flex-direction:column;gap:12px}.place-modal-image{height:170px}.place-modal-body{padding:18px}.place-facts{grid-template-columns:1fr;gap:10px}.place-details-grid{grid-template-columns:1fr}}
    @media(max-width:550px){.section-heading{align-items:start;flex-direction:column}.route-grid{grid-template-columns:1fr}.guide-grid{grid-template-columns:1fr}.travel-guide{padding:20px}}
    @media(max-width:550px){.destination-grid{grid-template-columns:1fr}.destination-image{height:205px}}
    @media(max-width:520px){.division-overview{padding-top:28px}.division-gallery{grid-template-columns:1fr 1fr;gap:8px;margin-bottom:32px}.division-gallery figure{height:135px}.division-gallery figure:first-child{grid-column:1/-1;height:180px}.definition-card{padding:18px}.tier-card dl div{grid-template-columns:105px 1fr}}
  `]
})
export class TravelComponent {
  private readonly platform = inject(KenkeenPlatformService);
  readonly modes: TravelMode[] = ['Luxury buses', 'Flights', 'Outstation cabs','Bus'];
  readonly activeMode = signal<TravelMode>('Luxury buses');
  readonly searched = signal(false);
  readonly selectedBus = signal<{ name: string; price: number } | null>(null);
  readonly chosenSeats = signal<string[]>([]);
  readonly notice = signal('');
  readonly selectedPlace = signal<FeaturedPlace | null>(null);
  readonly savedDestinations = signal<string[]>(this.readStringArray('kenkeen_saved_travel'));
  readonly recentRoutes = signal<{ origin: string; destination: string; mode: TravelMode }[]>(this.readRecentRoutes());
  readonly gallery: { src: string; alt: string; caption: string }[] = [
    { src: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1000&q=85', alt: 'Open road winding through a mountain landscape', caption: 'Take the scenic route' },
    { src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=85', alt: 'Mountain lake and distant peaks', caption: 'Find a new destination' },
    { src: 'https://plantamilnadu.com/storage/blog/2026/07/kumbakonam-temples-list-route-map-1784562459-peQtDh.webp', alt: 'A road leading into an open landscape', caption: 'Explore the Kumbakonam temples.' }
  ];
  readonly hospitalityTiers: { name: string; level: string; seat: string; amenities: string; support: string }[] = [
    { name: 'Budget', level: 'Low comfort', seat: 'Standard seat and shared space', amenities: 'Essential onboard facilities', support: 'Fixed fares and basic booking help' },
    { name: 'Standard', level: 'Mid comfort', seat: 'Reserved seat with extra legroom', amenities: 'Refreshments and charging where available', support: 'Flexible options and trip assistance' },
    { name: 'Luxury', level: 'High comfort', seat: 'Premium seat or private vehicle', amenities: 'Enhanced cabin comforts and service', support: 'Priority assistance and flexible changes' }
  ];
  locationFilter = 'All';
  tripType: 'One-way' | 'Round trip' = 'One-way';
  resultSort: 'recommended' | 'price' | 'fastest' = 'recommended';
  readonly minDate = this.today();
  cities = ['Bengaluru', 'Mysuru', 'Chennai', 'Hyderabad', 'Mumbai', 'Goa', 'Tirupati', 'Madurai', 'Varanasi', 'Udupi', 'Kedarnath', 'Hampi'];
  origin = 'Bengaluru';
  destination = 'Mysuru';
  travelDate = '';
  returnDate = '';
  passengers = 1;
  cabin = 'Economy';
  readonly suggestedDates = [1, 2, 7].map((days, index) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return { value: this.toDateString(date), label: index === 0 ? 'Tomorrow' : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) };
  });
  readonly fallbackImage = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85';
  readonly seats = Array.from({ length: 16 }, (_, i) => ({ id: `${Math.floor(i / 4) + 1}${String.fromCharCode(65 + i % 4)}`, booked: [2, 8, 13].includes(i) }));
  readonly buses = [
    { name: 'Kenkeen Royale', type: 'Volvo AC Sleeper', amenities: 'Blanket · Wi-Fi · Charging', depart: '10:30 PM', arrive: '05:45 AM', duration: '7h 15m', price: 1299 },
    { name: 'Kenkeen Comfort', type: 'Premium AC Seater', amenities: 'Water · Charging · Lounge', depart: '09:15 PM', arrive: '04:50 AM', duration: '7h 35m', price: 899 }
  ];
  readonly alternateResults = [
    { name: 'IndiGo · direct', description: 'Non-stop · 1h 10m · Cabin: Economy', price: 4899 },
    { name: 'Kenkeen City Cab', description: 'Comfortable sedan · up to 4 passengers', price: 3699 }
  ];
  readonly popularRoutes = [
    { origin: 'Bengaluru', destination: 'Mysuru', type: 'Luxury bus', detail: 'Night service · AC sleeper · Wi-Fi', price: 899, icon: '▰' },
    { origin: 'Bengaluru', destination: 'Goa', type: 'Flight', detail: 'Direct options · flexible cabin choices', price: 4899, icon: '✈' },
    { origin: 'Chennai', destination: 'Hyderabad', type: 'Outstation cab', detail: 'Sedan or SUV · door-to-door transfer', price: 5499, icon: '⌖' },
    { origin: 'Mumbai', destination: 'Goa', type: 'Luxury bus', detail: 'Comfortable overnight coach · charging', price: 1799, icon: '▰' }
  ];
  readonly featuredPlaces: FeaturedPlace[] = [
    { name: 'Tirupati Balaji', city: 'Tirupati', region: 'Andhra Pradesh', type: 'Temple pilgrimage', mode: 'Luxury buses', duration: '2–3 days', price: 1499, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSKqA7FaHocMWy7KiTT9v9XNfg7-cEpLqrZlo8Ow73FIQ&s=10', description: 'Tirumala is home to Sri Venkateswara Temple, a major pilgrimage destination. Plan time for the hilltop visit, local transfers and darshan arrangements.', highlights: ['Visit the hilltop Sri Venkateswara Temple', 'Plan local transfers and an overnight stay', 'Explore Tirupati town and nearby sights'], planningNotes: ['Check current darshan booking and entry guidance through official TTD sources.', 'Allow extra time for hill-road traffic, security checks and queues.'] },
    { name: 'Kashi Vishwanath', city: 'Varanasi', region: 'Uttar Pradesh', type: 'Sacred city', mode: 'Flights', duration: '3–4 days', price: 4899, image: 'https://images.unsplash.com/photo-1561361058-c24cecae35ca?auto=format&fit=crop&w=900&q=85', description: 'Kashi Vishwanath is a historic Shiva temple in Varanasi’s old city, close to the Ganga ghats and the city’s celebrated spiritual traditions.', highlights: ['Visit Kashi Vishwanath Temple and its surrounding lanes', 'Explore the Ganga ghats and riverfront', 'Plan time for local markets and heritage walks'], planningNotes: ['Review temple entry, security and local traffic guidance before arrival.', 'Aarti schedules can vary; confirm current timings locally.'] },
    { name: 'Virupaksha Temple', city: 'Hampi', region: 'Karnataka', type: 'Temple & heritage', mode: 'Outstation cabs', duration: '2–3 days', price: 3999, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS-4Aih3ENn78mXYRMuPxzPAGNi9dyPVz_ErDOcIOG22g&s=10', description: 'Visit the active Virupaksha Temple and discover Hampi’s wider heritage landscape, known for its Vijayanagara-era monuments and dramatic boulder scenery.', highlights: ['Explore Virupaksha Temple and the historic bazaar area', 'See nearby Vijayanagara-era monuments', 'Allow time to walk between Hampi sites'], planningNotes: ['Check temple opening hours and visitor rules before travelling.', 'Carry water and sun protection for exposed walking routes.'] },
    { name: 'Meenakshi Amman', city: 'Madurai', region: 'Tamil Nadu', type: 'Temple & heritage', mode: 'Flights', duration: '2 days', price: 4299, image: 'https://t4.ftcdn.net/jpg/00/77/16/29/360_F_77162906_340SK0WwATrqWXAY6RDnYcEOL6bhpiZi.jpg', description: 'Madurai’s Meenakshi Amman Temple is known for its sculpted towers and active worship. Pair a temple visit with time to discover the city’s heritage and food.', highlights: ['Admire the temple’s sculpted gopurams', 'Explore the historic streets around the temple', 'Discover Madurai’s local food and heritage'], planningNotes: ['Check current temple timings, dress guidance and security rules.', 'Plan for busy periods and allow time for queues.'] },
    { name: 'Udupi Krishna Temple', city: 'Udupi', region: 'Karnataka', type: 'Temple pilgrimage', mode: 'Luxury buses', duration: '1–2 days', price: 1299, image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVphGPpHyaRRr7ArDmCZbLn7LBhTtkmYu2UxRvk0LT4A&s=10', description: 'Udupi is a coastal pilgrimage town centred around Sri Krishna Matha. Make time for the temple visit and explore the town’s coastal character.', highlights: ['Visit Sri Krishna Matha and the temple area', 'Discover Udupi’s local cuisine', 'Add nearby coastal sights to your stay'], planningNotes: ['Confirm current darshan timings and visitor guidance before arrival.', 'Temple services and local transport schedules may vary by day.'] },
    { name: 'Kedarnath', city: 'Kedarnath', region: 'Uttarakhand', type: 'Mountain pilgrimage', mode: 'Flights', duration: '4–5 days', price: 7999, image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=85', description: 'Kedarnath Temple is a high-altitude Himalayan pilgrimage site reached by a mountain journey from Gaurikund. Plan carefully for elevation, weather and seasonal access.', highlights: ['Visit the Himalayan temple dedicated to Shiva', 'Plan the mountain route and overnight stages', 'Keep time for changing weather and local conditions'], planningNotes: ['Check official registration, opening dates, weather and route advisories before travel.', 'Consider altitude and physical readiness; seek medical advice if needed.'] },
    {
    name: 'Munnar & Alleppey',
    city: 'Munnar',
    region: 'Kerala',
    type: 'Hill station & backwaters',
    mode: 'Flights',
    duration: '4–5 days',
    price: 9499,
    image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=85',
    description: 'Munnar and Alleppey combine misty Western Ghats tea estates with serene palm-lined backwater cruises. Ideal for relaxed sightseeing, nature walks, and houseboat stays.',
    highlights: [
      'Walk through emerald tea plantations and Eravikulam viewpoints',
      'Enjoy an overnight houseboat cruise through Vembanad canals',
      'Experience spice garden tours and local Kerala cuisine'
    ],
    planningNotes: [
      'Carry light rainwear and layered clothing for cool hill mornings.',
      'Book houseboat check-in slots in advance during peak winter months.'
    ]
  },
  {
    name: 'Kumbakonam Temples',
    city: 'Kumbakonam',
    region: 'Tamil Nadu',
    type: 'Temple pilgrimage',
    mode: 'Luxury buses',
    duration: '2–3 days',
    price: 1899,
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=85',
    description:
      'Known as the Temple Town of Tamil Nadu, Kumbakonam sits between the Cauvery and Arasalar rivers and houses centuries-old Chola and Nayak shrines, sacred tanks, and surrounding Navagraha temples.',
    highlights: [
      'Visit Adi Kumbeswarar, Sarangapani, Ramaswamy, and Chakrapani temples in town',
      'Explore UNESCO-listed Airavatesvara Temple at Darasuram and Swamimalai Murugan Temple',
      'Walk around the historic Mahamaham Tank and plan optional Navagraha shrine circuits'
    ],
    planningNotes: [
      'Most temples open from 6:00 AM–12:30 PM and 4:00 PM–9:00 PM, closing during afternoon hours.',
      'Wear modest traditional attire (dhoti/trousers or saree/salwar) and leave footwear outside.'
    ]
  },
  {
    name: 'Leh & Pangong Valley',
    city: 'Leh',
    region: 'Ladakh',
    type: 'High-altitude expedition',
    mode: 'Flights',
    duration: '6–7 days',
    price: 16999,
    image: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=900&q=85',
    description: 'Leh and Ladakh feature dramatic mountain passes, ancient cliffside monasteries, and turquoise high-altitude lakes. Designed for scenic road journeys and Himalayan exploration.',
    highlights: [
      'Witness changing blue hues at Pangong Tso and Nubra Valley',
      'Visit Thiksey and Hemis monasteries overlooking the Indus valley',
      'Drive across high mountain passes with dedicated local support'
    ],
    planningNotes: [
      'Keep the first 48 hours light in Leh for proper altitude acclimatization.',
      'Carry valid government ID for Inner Line Permits and warm windproof layers.'
    ]
  },
  {
    name: 'Hampi Heritage Circuit',
    city: 'Hampi',
    region: 'Karnataka',
    type: 'UNESCO ruins & bouldering',
    mode: 'Bus',
    duration: '3–4 days',
    price: 5499,
    image: 'https://images.unsplash.com/photo-1600100397608-f010f423b971?auto=format&fit=crop&w=900&q=85',
    description: 'Set amidst surreal boulder-strewn hills along the Tungabhadra River, Hampi preserves the grand temples and royal enclosures of the Vijayanagara Empire.',
    highlights: [
      'Explore Vittala Temple, Stone Chariot, and Virupaksha Bazaar',
      'Catch panoramic sunrise views from Matanga Hill',
      'Take a traditional coracle ride across the Tungabhadra River'
    ],
    planningNotes: [
      'Wear sturdy walking footwear and sun protection for open monument trails.',
      'Hire an accredited local guide to uncover the history behind major ruins.'
    ]
  },
  
  {
    name: 'South Goa Coastal Escape',
    city: 'Palolem',
    region: 'Goa',
    type: 'Beach & Portuguese heritage',
    mode: 'Flights',
    duration: '4–5 days',
    price: 8999,
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=85',
    description: 'Unwind along quiet crescent beaches, palm-fringed coves, and historic Latin Quarter streets in Goa. Balances coastal relaxation with vibrant coastal cuisine.',
    highlights: [
      'Relax at Palolem and Agonda beaches with sunset kayaking',
      'Walk through Old Goa churches and Fontainhas heritage lanes',
      'Savor fresh coastal seafood and beachside shack dining'
    ],
    planningNotes: [
      'Book airport transfers or self-drive rentals early during November–February.',
      'Observe beach safety flags and lifeguard advisories when swimming.'
    ]
  },
  
  {
    name: 'Coorg & Chikmagalur',
    city: 'Madikeri',
    region: 'Karnataka',
    type: 'Coffee estate retreat',
    mode: 'Bus',
    duration: '3–4 days',
    price: 5999,
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=900&q=85',
    description: 'Retreat into lush coffee estates, misty Western Ghats peaks, and cascading waterfalls across Coorg and Chikmagalur. Perfect for weekend road trips and plantation stays.',
    highlights: [
      'Tour aromatic Arabica coffee estates with guided tasting sessions',
      'Watch sunset from Raja’s Seat and visit Abbey Falls',
      'Drive up to Mullayanagiri peak for panoramic valley views'
    ],
    planningNotes: [
      'Check monsoon road conditions between July and September before driving.',
      'Reserve estate homestays early on long weekends.'
    ]
  }
  ];
  readonly travelLocations = [...new Set([
    ...this.featuredPlaces.flatMap((place) => [place.city, place.region]),
    ...this.popularRoutes.flatMap((route) => [route.origin, route.destination])
  ])].sort();

  filteredPlaces() {
    return this.featuredPlaces.filter((place) =>
      this.locationFilter === 'All' || place.city === this.locationFilter || place.region === this.locationFilter
    );
  }

  filteredPopularRoutes() {
    return this.popularRoutes.filter((route) =>
      this.locationFilter === 'All' || route.origin === this.locationFilter || route.destination === this.locationFilter
    );
  }

  sortedBuses(): typeof this.buses {
    if (this.resultSort === 'price') return [...this.buses].sort((a, b) => a.price - b.price);
    if (this.resultSort === 'fastest') return [...this.buses].sort((a, b) => this.durationMinutes(a.duration) - this.durationMinutes(b.duration));
    return this.buses;
  }

  sortedAlternates(): typeof this.alternateResults {
    if (this.resultSort === 'price') return [...this.alternateResults].sort((a, b) => a.price - b.price);
    return this.alternateResults;
  }

  setTripType(tripType: 'One-way' | 'Round trip'): void {
    this.tripType = tripType;
    if (tripType === 'One-way') this.returnDate = '';
  }

  setSuggestedDate(value: string): void {
    this.travelDate = value;
    if (this.returnDate && this.returnDate < value) this.returnDate = '';
  }

  isDestinationSaved(place: FeaturedPlace): boolean {
    return this.savedDestinations().includes(place.name);
  }

  toggleDestination(place: FeaturedPlace): void {
    const updated = this.isDestinationSaved(place)
      ? this.savedDestinations().filter((name) => name !== place.name)
      : [place.name, ...this.savedDestinations()];
    this.savedDestinations.set(updated);
    this.writeLocal('kenkeen_saved_travel', updated);
  }

  async shareDestination(place: FeaturedPlace): Promise<void> {
    const shareData = { title: place.name, text: `${place.name} — ${place.duration} · From ₹${place.price.toLocaleString('en-IN')}`, url: window.location.href };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        this.showNotice('Destination shared.');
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
      this.showNotice('Destination details copied. Paste them into a message to share.');
    } catch {
      const copiedText = window.prompt('Copy these destination details to share:', text);
      this.showNotice(copiedText === null ? 'Sharing was cancelled.' : 'Destination details are ready to copy and share.');
    }
  }

  search(): void {
    if (this.origin === this.destination) {
      this.showNotice('Choose two different cities to see options.');
      return;
    }
    if (this.travelDate && this.travelDate < this.minDate) {
      this.showNotice('Choose a departure date from today onward.');
      return;
    }
    if (this.activeMode() === 'Flights' && this.tripType === 'Round trip' && (!this.returnDate || this.returnDate < this.travelDate)) {
      this.showNotice('Choose a valid return date.');
      return;
    }
    this.platform.setBookingDraft({ service: this.activeMode(), details: { origin: this.origin, destination: this.destination, travelDate: this.travelDate, returnDate: this.returnDate, passengers: Number(this.passengers), cabin: this.cabin } });
    this.saveRecentRoute();
    this.searched.set(true);
    this.chosenSeats.set([]);
  }
  chooseRoute(route: { origin: string; destination: string; type: string }): void {
    this.origin = route.origin;
    this.destination = route.destination;
    if (route.type === 'Flight') this.activeMode.set('Flights');
    else if (route.type === 'Outstation cab') this.activeMode.set('Outstation cabs');
    else this.activeMode.set('Luxury buses');
    this.saveRecentRoute();
    this.searched.set(true);
  }
  choosePlace(place: FeaturedPlace): void {
    this.selectedPlace.set(null);
    if (this.origin === place.city) {
      this.origin = this.cities.find((city) => city !== place.city) || 'Bengaluru';
    }
    this.destination = place.city;
    this.activeMode.set(place.mode);
    this.searched.set(true);
    this.chosenSeats.set([]);
    this.platform.setBookingDraft({ service: place.mode, details: { origin: this.origin, destination: place.name, city: place.city, travelDate: this.travelDate, passengers: Number(this.passengers), estimatedPrice: place.price } });
    setTimeout(() => document.querySelector('.results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
    this.showNotice(`Route selected: ${this.origin} to ${place.name}.`);
  }
  swapCities(): void { [this.origin, this.destination] = [this.destination, this.origin]; }
  chooseBus(bus: { name: string; price: number }): void { this.chosenSeats.set([]); this.selectedBus.set(bus); }
  toggleSeat(id: string): void {
    this.chosenSeats.update((current) => current.includes(id)
      ? current.filter((seat) => seat !== id)
      : current.length < Number(this.passengers) ? [...current, id] : current);
  }
  confirmBus(bus: { name: string; price: number }): void {
    const seats = this.chosenSeats();
    this.platform.startCheckout({ type: 'Travel', title: bus.name, detail: `${this.origin} → ${this.destination} · ${this.travelDate || 'Date flexible'} · Seats ${seats.join(', ')}`, amount: bus.price * seats.length, status: 'Confirmed' });
    this.selectedBus.set(null);
    this.showNotice('Continue to checkout to confirm your seats.');
  }
  book(title: string, price: number): void {
    const returnDetails = this.activeMode() === 'Flights' && this.tripType === 'Round trip' && this.returnDate ? ` · Return ${this.returnDate}` : '';
    const tripMultiplier = this.activeMode() === 'Flights' && this.tripType === 'Round trip' ? 2 : 1;
    this.platform.startCheckout({ type: this.activeMode(), title, detail: `${this.origin} → ${this.destination} · ${this.travelDate || 'Date flexible'}${returnDetails} · ${this.cabin} · ${this.tripType}`, amount: price * Number(this.passengers) * tripMultiplier, status: 'Confirmed' });
    this.showNotice('Continue to checkout to confirm your travel booking.');
  }
  private saveRecentRoute(): void {
    const recent = [{ origin: this.origin, destination: this.destination, mode: this.activeMode() }, ...this.recentRoutes()]
      .filter((route, index, routes) => routes.findIndex((item) => item.origin === route.origin && item.destination === route.destination && item.mode === route.mode) === index)
      .slice(0, 5);
    this.recentRoutes.set(recent);
    this.writeLocal('kenkeen_recent_travel', recent);
  }

  private durationMinutes(duration: string): number {
    const hours = Number(duration.match(/(\d+)h/)?.[1] || 0);
    const minutes = Number(duration.match(/(\d+)m/)?.[1] || 0);
    return hours * 60 + minutes;
  }

  private today(): string {
    const date = new Date();
    return this.toDateString(date);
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

  private readRecentRoutes(): { origin: string; destination: string; mode: TravelMode }[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const value = JSON.parse(localStorage.getItem('kenkeen_recent_travel') || '[]');
      return Array.isArray(value) ? value as { origin: string; destination: string; mode: TravelMode }[] : [];
    } catch {
      return [];
    }
  }

  private writeLocal(key: string, value: unknown): void {
    if (typeof localStorage !== 'undefined') {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Keep the current in-memory state. */ }
    }
  }

  private showNotice(message: string): void { this.notice.set(message); setTimeout(() => this.notice.set(''), 3500); }
}
