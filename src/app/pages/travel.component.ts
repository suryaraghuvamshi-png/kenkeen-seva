import { CommonModule } from '@angular/common';
import { Component, DestroyRef, Injectable, Input, ViewEncapsulation, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet, Routes } from '@angular/router';
import { filter } from 'rxjs';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

/*
 * Kenkeen Travel — single-file, multi-page version.
 * Sections: models · data · store · theme · shared bits · shell · pages · routes.
 *
 * Mount in your app routes (this takes over /travel/transport; remove or move the old pages):
 *   { path: 'travel', loadChildren: () => TRAVEL_ROUTES }
 */

// ============================================================
// MODELS
// ============================================================
export type TravelMode = 'Luxury buses' | 'Flights' | 'Outstation cabs' | 'Bus';

export interface FeaturedPlace {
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

export interface PopularRoute { origin: string; destination: string; type: string; detail: string; price: number; icon: string; }
export interface RecentRoute { origin: string; destination: string; mode: TravelMode; }
export interface BusOption { name: string; type: string; amenities: string; depart: string; arrive: string; duration: string; price: number; }

export const MODES: TravelMode[] = ['Luxury buses', 'Flights', 'Outstation cabs', 'Bus'];

export function slugify(name: string): string {
  return name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// ============================================================
// DATA
// ============================================================
export const FEATURED_PLACES: FeaturedPlace[] = [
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
export const travelStates = [
    { name: 'Karnataka', description: 'Ancient ruins, coffee hills and a relaxed coastline.' },
    { name: 'Kerala', description: 'Tea-covered highlands, backwaters and spice-country stays.' },
    { name: 'Tamil Nadu', description: 'Temple towns, living traditions and celebrated local food.' },
    { name: 'Uttarakhand', description: 'Himalayan landscapes and high-altitude pilgrimage routes.' }
];
export const travelStyles = [
    { name: 'The Explorer', description: 'Historic places, local stories and a slower look around.', icon: '⌖', search: 'heritage' },
    { name: 'The Adventure Seeker', description: 'Big landscapes, active days and a little more effort.', icon: '△', search: 'mountain' },
    { name: 'The Spiritual Traveler', description: 'Temples, pilgrimage routes and meaningful traditions.', icon: '✦', search: 'temple' },
    { name: 'The Nature Lover', description: 'Green hills, waterways and time outdoors.', icon: '♧', search: 'Kerala' },
    { name: 'The Beach Seeker', description: 'Coastal escapes, sea air and an easy-going pace.', icon: '≈', search: 'Goa' },
    { name: 'The Mountain Soul', description: 'High passes, cool mornings and long-range views.', icon: '⌃', search: 'Kedarnath' }
];
export const gallery: { src: string; alt: string; caption: string }[] = [
    { src: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1000&q=85', alt: 'Open road winding through a mountain landscape', caption: 'Take the scenic route' },
    { src: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=85', alt: 'Mountain lake and distant peaks', caption: 'Find a new destination' },
    { src: 'https://plantamilnadu.com/storage/blog/2026/07/kumbakonam-temples-list-route-map-1784562459-peQtDh.webp', alt: 'A road leading into an open landscape', caption: 'Explore the Kumbakonam temples.' }
];
export const hospitalityTiers: { name: string; level: string; seat: string; amenities: string; support: string }[] = [
    { name: 'Budget', level: 'Low comfort', seat: 'Standard seat and shared space', amenities: 'Essential onboard facilities', support: 'Fixed fares and basic booking help' },
    { name: 'Standard', level: 'Mid comfort', seat: 'Reserved seat with extra legroom', amenities: 'Refreshments and charging where available', support: 'Flexible options and trip assistance' },
    { name: 'Luxury', level: 'High comfort', seat: 'Premium seat or private vehicle', amenities: 'Enhanced cabin comforts and service', support: 'Priority assistance and flexible changes' }
];
export const cities = ['Bengaluru', 'Mysuru', 'Chennai', 'Hyderabad', 'Mumbai', 'Goa', 'Tirupati', 'Madurai', 'Varanasi', 'Udupi', 'Kedarnath', 'Hampi'];
export const fallbackImage = 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=85';
export const seats = Array.from({ length: 16 }, (_, i) => ({ id: `${Math.floor(i / 4) + 1}${String.fromCharCode(65 + i % 4)}`, booked: [2, 8, 13].includes(i) }));
export const buses = [
    { name: 'Kenkeen Royale', type: 'Volvo AC Sleeper', amenities: 'Blanket · Wi-Fi · Charging', depart: '10:30 PM', arrive: '05:45 AM', duration: '7h 15m', price: 1299 },
    { name: 'Kenkeen Comfort', type: 'Premium AC Seater', amenities: 'Water · Charging · Lounge', depart: '09:15 PM', arrive: '04:50 AM', duration: '7h 35m', price: 899 }
];
export const alternateResults = [
    { name: 'IndiGo · direct', description: 'Non-stop · 1h 10m · Cabin: Economy', price: 4899 },
    { name: 'Kenkeen City Cab', description: 'Comfortable sedan · up to 4 passengers', price: 3699 }
];
export const popularRoutes = [
    { origin: 'Bengaluru', destination: 'Mysuru', type: 'Luxury bus', detail: 'Night service · AC sleeper · Wi-Fi', price: 899, icon: '▰' },
    { origin: 'Bengaluru', destination: 'Goa', type: 'Flight', detail: 'Direct options · flexible cabin choices', price: 4899, icon: '✈' },
    { origin: 'Chennai', destination: 'Hyderabad', type: 'Outstation cab', detail: 'Sedan or SUV · door-to-door transfer', price: 5499, icon: '⌖' },
    { origin: 'Mumbai', destination: 'Goa', type: 'Luxury bus', detail: 'Comfortable overnight coach · charging', price: 1799, icon: '▰' }
];

// ============================================================
// STORE (shared state for every page)
// ============================================================
@Injectable({ providedIn: 'root' })
export class TravelStore {
  private readonly platform = inject(KenkeenPlatformService);
  private readonly router = inject(Router);

  readonly modes = MODES;
  readonly places = FEATURED_PLACES;
  readonly minDate = this.today();

  readonly activeMode = signal<TravelMode>('Luxury buses');
  readonly searched = signal(false);
  readonly selectedBus = signal<{ name: string; price: number } | null>(null);
  readonly chosenSeats = signal<string[]>([]);
  readonly notice = signal('');
  readonly savedDestinations = signal<string[]>(this.readStringArray('kenkeen_saved_travel'));
  readonly recentRoutes = signal<RecentRoute[]>(this.readRecentRoutes());

  destinationQuery = '';
  locationFilter = 'All';
  tripType: 'One-way' | 'Round trip' = 'One-way';
  resultSort: 'recommended' | 'price' | 'fastest' = 'recommended';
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

  readonly travelLocations = [...new Set([
    ...this.places.flatMap((place) => [place.city, place.region]),
    ...popularRoutes.flatMap((route) => [route.origin, route.destination])
  ])].sort();

  // ---------- Routing helpers ----------
  slugOf(place: FeaturedPlace): string { return slugify(place.name); }
  bySlug(slug: string | null | undefined): FeaturedPlace | undefined {
    return slug ? this.places.find((place) => slugify(place.name) === slug) : undefined;
  }
  placeLink(place: FeaturedPlace): string[] { return ['/travel', 'places', this.slugOf(place)]; }
  relatedTo(place: FeaturedPlace, limit = 3): FeaturedPlace[] {
    const others = this.places.filter((p) => p !== place);
    return [...others.filter((p) => p.region === place.region), ...others.filter((p) => p.region !== place.region)].slice(0, limit);
  }

  // ---------- Destinations ----------
  filteredPlaces(): FeaturedPlace[] {
    const query = this.destinationQuery.trim().toLowerCase();
    return this.places.filter((place) => {
      const matchesLocation = this.locationFilter === 'All' || place.city === this.locationFilter || place.region === this.locationFilter;
      const text = [place.name, place.city, place.region, place.type, place.description, ...place.highlights, ...place.planningNotes].join(' ').toLowerCase();
      return matchesLocation && (!query || text.includes(query));
    });
  }

  hasPlaceFilters(): boolean { return this.locationFilter !== 'All' || !!this.destinationQuery.trim(); }

  resetPlaceFilters(): void { this.locationFilter = 'All'; this.destinationQuery = ''; }

  browseState(state: string): void {
    this.locationFilter = state;
    this.destinationQuery = '';
    this.router.navigate(['/travel/places']);
  }

  browseStyle(search: string): void {
    this.locationFilter = 'All';
    this.destinationQuery = search;
    this.router.navigate(['/travel/places']);
  }

  isDestinationSaved(place: FeaturedPlace): boolean { return this.savedDestinations().includes(place.name); }

  savedPlaces(): FeaturedPlace[] { return this.places.filter((place) => this.isDestinationSaved(place)); }

  toggleDestination(place: FeaturedPlace): void {
    const updated = this.isDestinationSaved(place)
      ? this.savedDestinations().filter((name) => name !== place.name)
      : [place.name, ...this.savedDestinations()];
    this.savedDestinations.set(updated);
    this.writeLocal('kenkeen_saved_travel', updated);
  }

  async shareDestination(place: FeaturedPlace): Promise<void> {
    const path = this.router.serializeUrl(this.router.createUrlTree(this.placeLink(place)));
    const shareData = { title: place.name, text: `${place.name} — ${place.duration} · From ₹${place.price.toLocaleString('en-IN')}`, url: `${window.location.origin}${path}` };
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
      const copied = window.prompt('Copy these destination details to share:', text);
      this.showNotice(copied === null ? 'Sharing was cancelled.' : 'Destination details are ready to copy and share.');
    }
  }

  // ---------- Transport ----------
  filteredPopularRoutes(): PopularRoute[] {
    return popularRoutes.filter((route) => this.locationFilter === 'All' || route.origin === this.locationFilter || route.destination === this.locationFilter);
  }

  sortedBuses(): BusOption[] {
    if (this.resultSort === 'price') return [...buses].sort((a, b) => a.price - b.price);
    if (this.resultSort === 'fastest') return [...buses].sort((a, b) => this.durationMinutes(a.duration) - this.durationMinutes(b.duration));
    return buses;
  }

  sortedAlternates() {
    if (this.resultSort === 'price') return [...alternateResults].sort((a, b) => a.price - b.price);
    return alternateResults;
  }

  setTripType(tripType: 'One-way' | 'Round trip'): void {
    this.tripType = tripType;
    if (tripType === 'One-way') this.returnDate = '';
  }

  setSuggestedDate(value: string): void {
    this.travelDate = value;
    if (this.returnDate && this.returnDate < value) this.returnDate = '';
  }

  swapCities(): void { [this.origin, this.destination] = [this.destination, this.origin]; }

  search(): void {
    if (this.origin === this.destination) { this.showNotice('Choose two different cities to see options.'); return; }
    if (this.travelDate && this.travelDate < this.minDate) { this.showNotice('Choose a departure date from today onward.'); return; }
    if (this.activeMode() === 'Flights' && this.tripType === 'Round trip' && (!this.returnDate || this.returnDate < this.travelDate)) { this.showNotice('Choose a valid return date.'); return; }
    this.platform.setBookingDraft({ service: this.activeMode(), details: { origin: this.origin, destination: this.destination, travelDate: this.travelDate, returnDate: this.returnDate, passengers: Number(this.passengers), cabin: this.cabin } });
    this.saveRecentRoute();
    this.searched.set(true);
    this.chosenSeats.set([]);
  }

  /** Jump to the transport page with a popular route pre-selected. */
  chooseRoute(route: { origin: string; destination: string; type: string }): void {
    this.origin = route.origin;
    this.destination = route.destination;
    if (route.type === 'Flight') this.activeMode.set('Flights');
    else if (route.type === 'Outstation cab') this.activeMode.set('Outstation cabs');
    else this.activeMode.set('Luxury buses');
    this.saveRecentRoute();
    this.searched.set(true);
    this.router.navigate(['/travel/transport']);
  }

  chooseRecent(route: RecentRoute): void {
    this.origin = route.origin;
    this.destination = route.destination;
    this.activeMode.set(route.mode);
    this.searched.set(true);
  }

  /** Plan a route to a featured place: lands on the transport page with results showing. */
  choosePlace(place: FeaturedPlace): void {
    if (this.origin === place.city) this.origin = cities.find((city) => city !== place.city) || 'Bengaluru';
    this.destination = place.city;
    this.activeMode.set(place.mode);
    this.searched.set(true);
    this.chosenSeats.set([]);
    this.platform.setBookingDraft({ service: place.mode, details: { origin: this.origin, destination: place.name, city: place.city, travelDate: this.travelDate, passengers: Number(this.passengers), estimatedPrice: place.price } });
    this.showNotice(`Route selected: ${this.origin} to ${place.name}.`);
    this.router.navigate(['/travel/transport']);
  }

  chooseBus(bus: { name: string; price: number }): void {
    this.chosenSeats.set([]);
    this.selectedBus.set(bus);
    this.router.navigate(['/travel/transport/seats']);
  }

  toggleSeat(id: string): void {
    this.chosenSeats.update((current) => current.includes(id)
      ? current.filter((seat) => seat !== id)
      : current.length < Number(this.passengers) ? [...current, id] : current);
  }

  confirmBus(bus: { name: string; price: number }): void {
    const chosen = this.chosenSeats();
    this.platform.startCheckout({ type: 'Travel', title: bus.name, detail: `${this.origin} → ${this.destination} · ${this.travelDate || 'Date flexible'} · Seats ${chosen.join(', ')}`, amount: bus.price * chosen.length, status: 'Confirmed' });
    this.selectedBus.set(null);
    this.showNotice('Continue to checkout to confirm your seats.');
    this.router.navigate(['/travel/transport']);
  }

  book(title: string, price: number): void {
    const roundTrip = this.activeMode() === 'Flights' && this.tripType === 'Round trip';
    const returnDetails = roundTrip && this.returnDate ? ` · Return ${this.returnDate}` : '';
    this.platform.startCheckout({ type: this.activeMode(), title, detail: `${this.origin} → ${this.destination} · ${this.travelDate || 'Date flexible'}${returnDetails} · ${this.cabin} · ${this.tripType}`, amount: price * Number(this.passengers) * (roundTrip ? 2 : 1), status: 'Confirmed' });
    this.showNotice('Continue to checkout to confirm your travel booking.');
  }

  modeIcon(mode: TravelMode): string { return mode === 'Flights' ? '✈' : mode === 'Outstation cabs' ? '⌖' : '▰'; }

  showNotice(message: string): void {
    this.notice.set(message);
    setTimeout(() => this.notice.set(''), 3500);
  }

  // ---------- Internals ----------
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

  private today(): string { return this.toDateString(new Date()); }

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
    } catch { return []; }
  }

  private readRecentRoutes(): RecentRoute[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const value = JSON.parse(localStorage.getItem('kenkeen_recent_travel') || '[]');
      return Array.isArray(value) ? value as RecentRoute[] : [];
    } catch { return []; }
  }

  private writeLocal(key: string, value: unknown): void {
    if (typeof localStorage === 'undefined') return;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* keep in-memory state */ }
  }
}

// ============================================================
// THEME — "Golden hour": deep navy, warm gold, teal accents on sand
// All rules are scoped under .tv so nothing leaks into the host app.
// ============================================================
export const TV_STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
.tv{--navy:#0e2238;--navy2:#17375a;--gold:#e0a82e;--goldd:#a97a0c;--goldl:#fbf0d2;--teal:#1d7f7a;--teall:#e3f2f0;--sand:#f7f3ea;--paper:#fff;--line:#e8e1d2;--muted:#5b6978;--ink:#12202f;--red:#b4412f;
  --serif:'Fraunces',Georgia,'Times New Roman',serif;--sans:'Plus Jakarta Sans','Segoe UI',system-ui,sans-serif;--r:18px;--shadow:0 14px 34px -16px #0e223855;--shadow-s:0 4px 14px -6px #0e223833;
  min-height:100vh;background:var(--sand);color:var(--ink);font-family:var(--sans);font-size:15px;line-height:1.6;-webkit-font-smoothing:antialiased}
.tv *,.tv *:before,.tv *:after{box-sizing:border-box}
.tv h1,.tv h2,.tv h3,.tv h4{margin:0;font-family:var(--serif);font-weight:700;letter-spacing:-.01em;line-height:1.15;color:var(--navy)}
.tv p{margin:0}
.tv img{display:block;max-width:100%}
.tv a{color:inherit}
.tv button,.tv select,.tv input{font-family:inherit}
.tv button{cursor:pointer}
.tv button:disabled{cursor:not-allowed;opacity:.5}
.tv :is(a,button,input,select):focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.tv .wrap{width:min(1180px,100% - 40px);margin-inline:auto}
.tv .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.tv .gold{color:var(--gold)}
.tv .eyebrow{display:inline-block;color:var(--goldd);font-size:11px;font-weight:800;letter-spacing:.16em;text-transform:uppercase}
.tv .on-dark .eyebrow,.tv .hero .eyebrow,.tv .phead .eyebrow{color:var(--gold)}
.tv .title{font-size:clamp(26px,3.4vw,38px)}

/* buttons */
.tv .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;border:0;border-radius:999px;padding:0 24px;font-size:14px;font-weight:700;text-decoration:none;transition:transform .15s,box-shadow .15s,background .15s}
.tv .btn:hover:not(:disabled){transform:translateY(-1px)}
.tv .btn-gold{background:linear-gradient(135deg,#f0bd45,var(--gold));color:#2a1c00;box-shadow:0 8px 20px -8px #e0a82ecc}
.tv .btn-gold:hover:not(:disabled){box-shadow:0 12px 24px -8px #e0a82eee}
.tv .btn-navy{background:var(--navy);color:#fff}
.tv .btn-ghost{border:1.5px solid #ffffff80;background:#ffffff14;color:#fff;backdrop-filter:blur(6px)}
.tv .btn-line{border:1.5px solid var(--navy);background:transparent;color:var(--navy)}
.tv .btn-line.on{border-color:var(--red);background:var(--red);color:#fff}
.tv .btn-sm{min-height:38px;padding:0 16px;font-size:13px}
.tv .link{display:inline-flex;align-items:center;gap:6px;border:0;background:none;padding:6px 0;color:var(--teal);font-size:13px;font-weight:700;text-decoration:none}
.tv .link:hover{text-decoration:underline}

/* top nav */
.tv .nav{position:sticky;top:0;z-index:40;border-bottom:1px solid #ffffff1c;background:#0e2238ec;backdrop-filter:blur(12px);color:#fff}
.tv .nav .wrap{display:flex;align-items:center;gap:6px;overflow-x:auto;padding-block:10px;scrollbar-width:none}
.tv .brand{display:flex;align-items:center;gap:9px;margin-right:12px;white-space:nowrap;font:700 18px var(--serif);text-decoration:none;color:#fff}
.tv .brand i{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#f0bd45,var(--gold));color:#2a1c00;font-style:normal;font-size:15px}
.tv .nav a.nl{display:inline-flex;align-items:center;gap:7px;white-space:nowrap;border-radius:999px;padding:8px 15px;color:#c9d6e3;font-size:13.5px;font-weight:600;text-decoration:none;transition:background .15s,color .15s}
.tv .nav a.nl:hover{background:#ffffff1c;color:#fff}
.tv .nav a.nl.active{background:var(--gold);color:#2a1c00}
.tv .nav .count{min-width:20px;border-radius:10px;background:#ffffff2e;padding:0 6px;text-align:center;font-size:11px}
.tv .nav a.active .count{background:#2a1c0020}
.tv .nav .sp{flex:1}

/* hero + page heads */
.tv .hero{position:relative;overflow:hidden;background:linear-gradient(100deg,#0a1a2cf2 0%,#0e2238cc 52%,#0e223840 100%),url('/assets/travel-hero.png') center/cover,linear-gradient(135deg,#0e2238,#1d5a63);padding:96px 0 84px;color:#fff}
.tv .hero:after{content:'';position:absolute;inset:auto 0 0;height:90px;background:linear-gradient(transparent,var(--sand))}
.tv .hero .wrap{position:relative;z-index:1}
.tv .hero h1{max-width:760px;margin-top:14px;color:#fff;font-size:clamp(38px,6vw,68px);line-height:1.04}
.tv .hero p.lead{max-width:600px;margin-top:18px;color:#d3deea;font-size:17px}
.tv .hero-search{display:flex;gap:8px;max-width:640px;margin-top:30px;border-radius:999px;background:#fff;padding:7px;box-shadow:var(--shadow)}
.tv .hero-search input{flex:1;min-width:0;border:0;border-radius:999px;background:transparent;padding:0 18px;color:var(--ink);font-size:15px}
.tv .hero-search input:focus{outline:none}
.tv .hero-links{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.tv .hero small{display:block;margin-top:20px;color:#a9bbcd;font-size:12px}
.tv .phead{background:radial-gradient(900px 300px at 85% -20%,#2a5f7a66,transparent),linear-gradient(180deg,#0e2238,#17375a);padding:44px 0 56px;color:#fff}
.tv .phead h1{margin-top:10px;color:#fff;font-size:clamp(32px,4.6vw,52px)}
.tv .phead p.lead{max-width:620px;margin-top:12px;color:#cddae8;font-size:16px}
.tv .crumbs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 6px;padding:0;list-style:none;color:#9fb3c8;font-size:12.5px}
.tv .crumbs a{color:#d3deea;text-decoration:none}.tv .crumbs a:hover{text-decoration:underline}
.tv .crumbs li+li:before{content:'›';margin-right:8px;opacity:.7}
.tv .section{padding:56px 0 8px}
.tv .section.last{padding-bottom:70px}
.tv .shead{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:16px 36px;margin-bottom:24px}
.tv .shead h2{margin-top:6px;font-size:clamp(26px,3.4vw,38px)}
.tv .shead p{max-width:440px;color:var(--muted);font-size:14px}
.tv .lift{margin-top:-46px;position:relative;z-index:2}

/* cards */
.tv .card{border:1px solid var(--line);border-radius:var(--r);background:var(--paper);box-shadow:var(--shadow-s)}
.tv .define{display:grid;grid-template-columns:1.1fr 1fr;gap:30px;align-items:center;padding:30px;border-left:5px solid var(--gold)}
.tv .define h2{margin:8px 0 10px;font-size:clamp(24px,3vw,32px)}
.tv .define p{color:var(--muted)}
.tv .gal{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:12px;margin-top:20px}
.tv .gal figure{position:relative;height:230px;margin:0;overflow:hidden;border-radius:var(--r);background:#dfe6ea}
.tv .gal img{width:100%;height:100%;object-fit:cover;transition:transform .5s}
.tv .gal figure:hover img{transform:scale(1.05)}
.tv .gal figcaption{position:absolute;inset:auto 0 0;background:linear-gradient(transparent,#071323d9);padding:44px 16px 14px;color:#fff;font:600 18px var(--serif)}
.tv .quick{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:20px}
.tv .quick a{display:grid;gap:6px;border:1px solid var(--line);border-radius:var(--r);background:#fff;padding:20px;text-decoration:none;transition:transform .18s,box-shadow .18s,border-color .18s}
.tv .quick a:hover{transform:translateY(-3px);border-color:var(--gold);box-shadow:var(--shadow)}
.tv .quick span{color:var(--goldd);font-size:10.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase}
.tv .quick strong{font:600 17px/1.3 var(--serif);color:var(--navy)}
.tv .quick b{color:var(--teal);font-size:18px}

/* chips + filters */
.tv .chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
.tv .chip{border:1.5px solid var(--line);border-radius:999px;background:#fff;padding:7px 15px;color:var(--navy);font-size:13px;font-weight:600;transition:all .15s}
.tv .chip:hover{border-color:var(--gold)}
.tv .chip.active{border-color:var(--navy);background:var(--navy);color:#fff}
.tv .filterbar{display:grid;grid-template-columns:2fr 1fr auto;gap:12px;align-items:end;margin-bottom:18px;padding:16px;border:1px solid var(--line);border-radius:var(--r);background:#fff}
.tv .field{display:grid;gap:6px;color:var(--muted);font-size:12px;font-weight:700}
.tv .field :is(input,select){width:100%;min-width:0;min-height:46px;border:1.5px solid var(--line);border-radius:12px;background:#fff;padding:0 13px;color:var(--ink);font-size:14px;font-weight:500}
.tv .field :is(input,select):focus{border-color:var(--gold);outline:none;box-shadow:0 0 0 3px #e0a82e33}
.tv .count-line{display:flex;justify-content:space-between;align-items:center;margin:0 0 14px;color:var(--muted);font-size:13px}

/* destination cards */
.tv .dgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.tv .dcard{display:flex;flex-direction:column;overflow:hidden;border:1px solid var(--line);border-radius:var(--r);background:#fff;transition:transform .2s,box-shadow .2s}
.tv .dcard:hover{transform:translateY(-4px);box-shadow:var(--shadow)}
.tv .dimg{position:relative;height:210px;overflow:hidden;background:var(--navy)}
.tv .dimg>a{display:block;height:100%}
.tv .dimg img{width:100%;height:100%;object-fit:cover;transition:transform .5s}
.tv .dcard:hover .dimg img{transform:scale(1.06)}
.tv .dimg:after{content:'';position:absolute;inset:auto 0 0;height:70px;background:linear-gradient(transparent,#0a1a2c99);pointer-events:none}
.tv .tag{position:absolute;z-index:1;top:12px;left:12px;border-radius:999px;background:#ffffffee;padding:5px 12px;color:var(--navy);font-size:11px;font-weight:800}
.tv .acts{position:absolute;z-index:2;top:10px;right:10px;display:flex;gap:6px}
.tv .acts button{display:grid;place-items:center;width:38px;height:38px;border:0;border-radius:50%;background:#ffffffee;color:var(--navy);font-size:18px;transition:transform .15s}
.tv .acts button:hover{transform:scale(1.1)}
.tv .acts button.saved{color:var(--red)}
.tv .dbody{display:flex;flex:1;flex-direction:column;padding:18px 20px 20px}
.tv .dbody small{color:var(--teal);font-size:12px;font-weight:800;letter-spacing:.04em}
.tv .dbody h3{margin:5px 0 8px;font-size:22px}
.tv .dbody h3 a{text-decoration:none}
.tv .dbody p{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;color:var(--muted);font-size:14px}
.tv .dmeta{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:auto;border-top:1px dashed var(--line);padding-top:14px}
.tv .dmeta .meta{display:grid;line-height:1.25}
.tv .dmeta strong{font:700 17px var(--serif);color:var(--navy)}
.tv .dmeta .meta span{color:var(--muted);font-size:12px}
.tv .empty{grid-column:1/-1;border:2px dashed var(--line);border-radius:var(--r);background:#fff;padding:44px 20px;text-align:center}
.tv .empty p{margin:8px auto 18px;max-width:440px;color:var(--muted)}

/* state + style cards */
.tv .sgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.tv .scard{position:relative;display:flex;flex-direction:column;gap:6px;overflow:hidden;min-height:180px;border:0;border-radius:var(--r);background:linear-gradient(150deg,var(--navy),var(--navy2));padding:22px;color:#fff;text-align:left;transition:transform .2s}
.tv .scard:nth-child(2){background:linear-gradient(150deg,#145b5e,#1d7f7a)}
.tv .scard:nth-child(3){background:linear-gradient(150deg,#7a4a0e,#b98512)}
.tv .scard:nth-child(4){background:linear-gradient(150deg,#27406b,#3c64a0)}
.tv .scard:hover{transform:translateY(-4px)}
.tv .scard small{color:#ffffffb0;font-size:10px;font-weight:800;letter-spacing:.16em}
.tv .scard h3{margin-top:2px;color:#fff;font-size:24px}
.tv .scard p{flex:1;color:#ffffffcc;font-size:13px}
.tv .scard b{font-size:13px}
.tv .scard .arr{position:absolute;top:16px;right:18px;font-size:20px;opacity:.7}
.tv .fgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
.tv .fcard{display:grid;gap:6px;border:1px solid var(--line);border-radius:var(--r);background:#fff;padding:22px;text-align:left;transition:all .18s}
.tv .fcard:hover{border-color:var(--gold);transform:translateY(-3px);box-shadow:var(--shadow)}
.tv .fcard>span{display:grid;place-items:center;width:46px;height:46px;border-radius:14px;background:var(--goldl);color:var(--goldd);font-size:22px}
.tv .fcard h3{margin-top:6px;font-size:19px}
.tv .fcard p{color:var(--muted);font-size:13.5px}
.tv .fcard b{margin-top:4px;color:var(--teal);font-size:13px}

/* routes */
.tv .rgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.tv .rcard{display:flex;flex-direction:column;gap:8px;border:1px solid var(--line);border-radius:var(--r);background:#fff;padding:20px;text-align:left;transition:all .18s}
.tv .rcard:hover{border-color:var(--gold);transform:translateY(-3px);box-shadow:var(--shadow)}
.tv .rtop{display:flex;justify-content:space-between;align-items:center;color:var(--muted);font-size:12px;font-weight:700}
.tv .rtop span{display:grid;place-items:center;width:36px;height:36px;border-radius:11px;background:var(--teall);color:var(--teal);font-size:18px}
.tv .rcard h3{font-size:19px}.tv .rcard h3 b{color:var(--gold)}
.tv .rcard p{flex:1;color:var(--muted);font-size:13px}
.tv .rcard strong{color:var(--goldd);font-size:14px}

/* guide + tiers + promise */
.tv .steps{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.tv .steps article{position:relative;border:1px solid var(--line);border-radius:var(--r);background:#fff;padding:24px 22px}
.tv .steps article>span{display:block;margin-bottom:10px;color:var(--gold);font:700 38px/1 var(--serif)}
.tv .steps h3{font-size:19px}.tv .steps p{margin-top:6px;color:var(--muted);font-size:13.5px}
.tv .tiers{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.tv .tier{padding:24px;border-top:5px solid var(--line)}
.tv .tier:nth-child(2){border-top-color:var(--teal)}.tv .tier:nth-child(3){border-top-color:var(--gold)}
.tv .tier .lv{color:var(--goldd);font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
.tv .tier h3{margin:6px 0 14px;font-size:24px}
.tv .tier dl{margin:0}
.tv .tier dl div{display:grid;grid-template-columns:96px 1fr;gap:10px;border-top:1px solid var(--line);padding:10px 0;font-size:13px}
.tv .tier dt{color:var(--muted);font-weight:700}.tv .tier dd{margin:0;font-weight:600}
.tv .promise{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:40px;border-radius:var(--r);background:linear-gradient(135deg,var(--navy),var(--navy2));padding:26px;color:#fff}
.tv .promise div{display:grid;grid-template-columns:auto 1fr;column-gap:14px;align-items:center}
.tv .promise span{grid-row:span 2;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:#ffffff1c;color:var(--gold);font-size:20px}
.tv .promise b{font-size:15px}.tv .promise small{color:#b9c9da}

/* place detail */
.tv .dhero{position:relative;height:clamp(260px,38vw,430px);overflow:hidden;border-radius:var(--r);box-shadow:var(--shadow)}
.tv .dhero img{width:100%;height:100%;object-fit:cover}
.tv .dhero:after{content:'';position:absolute;inset:0;background:linear-gradient(transparent 45%,#0a1a2caa)}
.tv .dlayout{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:28px;align-items:start;margin-top:26px}
.tv .facts{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;overflow:hidden;border-radius:var(--r);background:var(--line);margin-bottom:22px}
.tv .facts span{display:grid;gap:3px;background:#fff;padding:16px;font:700 15px/1.3 var(--serif);color:var(--navy)}
.tv .facts b{color:var(--muted);font:700 11px var(--sans);letter-spacing:.08em;text-transform:uppercase}
.tv .two{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:20px}
.tv .two article{border:1px solid var(--line);border-radius:var(--r);background:#fff;padding:20px}
.tv .two h3{margin-bottom:10px;font-size:19px}
.tv .two ul{margin:0;padding:0;list-style:none;display:grid;gap:10px}
.tv .two li{position:relative;padding-left:24px;color:var(--ink);font-size:14px}
.tv .two li:before{content:'✦';position:absolute;left:0;top:1px;color:var(--gold)}
.tv .two article:nth-child(2) li:before{content:'➜';color:var(--teal)}
.tv .side{position:sticky;top:76px;padding:22px}
.tv .side .price{margin:6px 0 4px;font:700 30px var(--serif);color:var(--navy)}
.tv .side .price small{color:var(--muted);font:500 13px var(--sans)}
.tv .side .btn{width:100%;margin-top:12px}
.tv .side .row{display:flex;gap:8px;margin-top:10px}.tv .side .row .btn{margin:0}
.tv .note{margin-top:16px;color:var(--muted);font-size:12px}

/* transport */
.tv .tcard{padding:26px}
.tv .tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:20px;border-radius:999px;background:var(--sand);padding:5px}
.tv .tabs button{display:inline-flex;align-items:center;gap:8px;border:0;border-radius:999px;background:transparent;padding:10px 18px;color:var(--muted);font-size:13.5px;font-weight:700;transition:all .15s}
.tv .tabs button.sel{background:var(--navy);color:#fff;box-shadow:var(--shadow-s)}
.tv .tabs button span{color:var(--gold)}
.tv .opts{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}
.tv .seg{display:flex;gap:3px;border:1.5px solid var(--line);border-radius:999px;padding:3px}
.tv .seg button{border:0;border-radius:999px;background:transparent;padding:7px 14px;color:var(--muted);font-size:12px;font-weight:700}
.tv .seg button.active{background:var(--navy);color:#fff}
.tv .sfields{display:grid;grid-template-columns:1fr 44px 1fr 1fr .8fr;align-items:end;gap:12px}
.tv .swap{height:46px;border:1.5px solid var(--line);border-radius:50%;background:#fff;color:var(--goldd);font-size:18px;transition:transform .25s}
.tv .swap:hover{transform:rotate(180deg);border-color:var(--gold)}
.tv .sfields.flight{grid-template-columns:1fr 44px 1fr 1fr 1fr .8fr 1fr}
.tv .go{display:flex;justify-content:flex-end;margin-top:20px}
.tv .recent{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:18px;border-top:1px dashed var(--line);padding-top:16px;color:var(--muted);font-size:12.5px;font-weight:600}
.tv .rhead{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:14px;margin:34px 0 14px}
.tv .rhead h2{margin-top:6px;font-size:clamp(24px,3vw,32px)}
.tv .rhead .muted{color:var(--gold)}
.tv .rtools{display:flex;align-items:center;gap:14px;color:var(--muted);font-size:13px}
.tv .rtools select{min-height:38px;border:1.5px solid var(--line);border-radius:10px;background:#fff;padding:0 10px;color:var(--navy);font-size:13px;font-weight:600}
.tv .ticket{display:flex;align-items:center;gap:22px;position:relative;margin-top:12px;padding:20px 24px;transition:box-shadow .2s,transform .2s}
.tv .ticket:hover{transform:translateY(-2px);box-shadow:var(--shadow)}
.tv .tinfo{display:flex;align-items:center;gap:14px;flex:1.2;min-width:190px}
.tv .ticon{display:grid;place-items:center;flex:none;width:48px;height:48px;border-radius:14px;background:var(--goldl);color:var(--goldd);font-size:22px}
.tv .tinfo h3{font-size:19px}.tv .tinfo p{margin-top:2px;color:var(--muted);font-size:13px}
.tv .time{display:grid;text-align:center}.tv .time b{font:700 20px var(--serif);color:var(--navy)}.tv .time small{color:var(--muted);font-size:12px}
.tv .dur{display:grid;justify-items:center;color:var(--muted);font-size:12px}
.tv .dur i{display:block;width:84px;height:2px;margin-bottom:5px;background:repeating-linear-gradient(90deg,var(--gold) 0 6px,transparent 6px 10px)}
.tv .tprice{display:grid;justify-items:end;gap:3px;min-width:170px;border-left:2px dashed var(--line);padding-left:22px}
.tv .tprice>b{font:700 26px var(--serif);color:var(--navy)}.tv .tprice small{color:var(--muted);font-size:12px}
.tv .hint{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:22px}
.tv .hint div{display:flex;gap:12px;align-items:flex-start;border-radius:var(--r);background:var(--teall);padding:16px;color:#14504d;font-size:13px}
.tv .hint span{font-size:20px}

/* seats */
.tv .seatpage{display:grid;grid-template-columns:minmax(0,420px) minmax(0,1fr);gap:30px;align-items:start}
.tv .coach{position:relative;border:2px solid var(--line);border-radius:44px 44px 22px 22px;background:linear-gradient(#fff,#faf7ef);padding:26px 24px 22px;box-shadow:var(--shadow-s)}
.tv .coach .driver{display:flex;justify-content:flex-end;align-items:center;margin-bottom:18px;border-bottom:2px dashed var(--line);padding-bottom:14px;color:var(--muted);font-size:11px;font-weight:800;letter-spacing:.14em}
.tv .seatgrid{display:grid;grid-template-columns:1fr 1fr 22px 1fr 1fr;gap:10px}
.tv .seatgrid button{display:grid;place-items:center;height:48px;border:1.5px solid #cfd8dd;border-radius:10px 10px 6px 6px;background:#fff;color:var(--navy);font-size:12.5px;font-weight:800;transition:all .12s}
.tv .seatgrid button:hover:not(:disabled){border-color:var(--teal);transform:translateY(-2px)}
.tv .seatgrid button.chosen{border-color:var(--gold);background:var(--gold);color:#2a1c00}
.tv .seatgrid button.booked{border-color:#e4e7ea;background:#eceff1;color:#a6b0b8;text-decoration:line-through}
.tv .legend{display:flex;flex-wrap:wrap;gap:16px;margin-top:18px;color:var(--muted);font-size:12px;font-weight:600}
.tv .legend span:before{content:'';display:inline-block;width:14px;height:14px;margin-right:7px;border:1.5px solid #cfd8dd;border-radius:4px;background:#fff;vertical-align:-2px}
.tv .legend .k1:before{border-color:var(--gold);background:var(--gold)}
.tv .legend .k2:before{border-color:#e4e7ea;background:#eceff1}
.tv .summary{padding:24px}
.tv .summary h2{font-size:26px}
.tv .summary dl{margin:16px 0 0}
.tv .summary dl div{display:flex;justify-content:space-between;gap:12px;border-top:1px solid var(--line);padding:11px 0;font-size:14px}
.tv .summary dt{color:var(--muted)}.tv .summary dd{margin:0;font-weight:700;text-align:right}
.tv .summary .total dd{font:700 24px var(--serif);color:var(--navy)}
.tv .summary .btn{width:100%;margin-top:14px}
.tv .progress{height:8px;margin:14px 0 6px;overflow:hidden;border-radius:6px;background:var(--sand)}
.tv .progress i{display:block;height:100%;background:linear-gradient(90deg,var(--gold),#f0bd45);transition:width .2s}

/* notices */
.tv .state{border:2px dashed var(--line);border-radius:var(--r);background:#fff;padding:54px 22px;text-align:center}
.tv .state p{margin:8px auto 20px;max-width:460px;color:var(--muted)}
.tv .toast{position:fixed;z-index:100;right:20px;bottom:20px;max-width:min(420px,calc(100vw - 40px));border-radius:14px;background:var(--navy);padding:14px 20px;color:#fff;font-size:14px;box-shadow:var(--shadow);animation:tvin .25s ease-out}
@keyframes tvin{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.tv .foot{margin-top:50px;border-top:1px solid var(--line);padding:22px 0 34px;color:var(--muted);font-size:12.5px;text-align:center}
.tv .spaced{margin-top:46px}

@media(max-width:1050px){.tv .dgrid,.tv .fgrid{grid-template-columns:repeat(2,1fr)}.tv .rgrid,.tv .steps,.tv .sgrid,.tv .quick{grid-template-columns:repeat(2,1fr)}.tv .sfields,.tv .sfields.flight{grid-template-columns:1fr 44px 1fr}.tv .define{grid-template-columns:1fr}.tv .dlayout{grid-template-columns:1fr}.tv .side{position:static}.tv .seatpage{grid-template-columns:1fr}.tv .coach{max-width:440px}}
@media(max-width:760px){.tv .ticket{flex-wrap:wrap}.tv .tinfo{flex:1 1 100%}.tv .tprice{width:100%;min-width:0;border-left:0;border-top:2px dashed var(--line);padding:14px 0 0;justify-items:start}.tv .tiers,.tv .promise,.tv .hint{grid-template-columns:1fr}.tv .filterbar{grid-template-columns:1fr}.tv .two,.tv .facts{grid-template-columns:1fr}}
@media(max-width:600px){.tv .hero{padding:64px 0 64px}.tv .hero-search{flex-direction:column;border-radius:20px}.tv .hero-search input{min-height:46px}.tv .dgrid,.tv .fgrid,.tv .rgrid,.tv .steps,.tv .sgrid,.tv .quick{grid-template-columns:1fr}.tv .gal{grid-template-columns:1fr 1fr}.tv .gal figure{height:150px}.tv .gal figure:first-child{grid-column:1/-1;height:200px}.tv .sfields,.tv .sfields.flight{grid-template-columns:1fr}.tv .swap{justify-self:center;transform:rotate(90deg)}.tv .tcard{padding:18px}.tv .tabs{border-radius:18px}.tv .define{padding:20px}}
@media(prefers-reduced-motion:reduce){.tv *{transition:none!important;animation:none!important}}
`;

// ============================================================
// SHARED: destination card
// ============================================================
@Component({
  standalone: true,
  selector: 'tv-place-card',
  imports: [CommonModule, RouterLink],
  template: `
    <article class="dcard">
      <div class="dimg">
        <a [routerLink]="store.placeLink(place)" [attr.aria-label]="'Open ' + place.name"><img [src]="place.image" [alt]="place.name" loading="lazy" (error)="fallback($event)"></a>
        <span class="tag">{{ place.type }}</span>
        <div class="acts">
          <button type="button" [class.saved]="store.isDestinationSaved(place)" (click)="store.toggleDestination(place)" [attr.aria-label]="(store.isDestinationSaved(place) ? 'Remove ' : 'Save ') + place.name">{{ store.isDestinationSaved(place) ? '♥' : '♡' }}</button>
          <button type="button" (click)="store.shareDestination(place)" [attr.aria-label]="'Share ' + place.name">↗</button>
        </div>
      </div>
      <div class="dbody">
        <small>{{ place.region }}</small>
        <h3><a [routerLink]="store.placeLink(place)">{{ place.name }}</a></h3>
        <p>{{ place.description }}</p>
        <div class="dmeta">
          <div class="meta"><strong>{{ place.duration }}</strong><span>from ₹{{ place.price | number }}</span></div>
          <a class="link" [routerLink]="store.placeLink(place)">Explore route →</a>
        </div>
      </div>
    </article>
  `
})
export class TravelPlaceCardComponent {
  readonly store = inject(TravelStore);
  @Input({ required: true }) place!: FeaturedPlace;
  fallback(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.src !== fallbackImage) img.src = fallbackImage;
  }
}

// ============================================================
// SHELL (sticky nav + outlet + toast)
// ============================================================
@Component({
  standalone: true,
  selector: 'app-travel-shell',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="tv">
      <nav class="nav" aria-label="Travel sections">
        <div class="wrap">
          <a class="brand" routerLink="/travel"><i aria-hidden="true">✈</i> Kenkeen Travel</a>
          <a class="nl" routerLink="/travel" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Overview</a>
          <a class="nl" routerLink="/travel/places" routerLinkActive="active">Places</a>
          <a class="nl" routerLink="/travel/transport" routerLinkActive="active">Buses, flights &amp; cabs</a>
          <a class="nl" routerLink="/travel/routes" routerLinkActive="active">Popular routes</a>
          <a class="nl" routerLink="/travel/guide" routerLinkActive="active">Travel guide</a>
          <span class="sp"></span>
          <a class="nl" routerLink="/travel/saved" routerLinkActive="active">♥ Saved <span class="count">{{ store.savedDestinations().length }}</span></a>
        </div>
      </nav>

      <router-outlet></router-outlet>

      <footer class="wrap foot">Sample itineraries and fares are guides, not live availability. Confirm current details with operators and official sources before you travel.</footer>
      <div class="toast" *ngIf="store.notice()" role="status" aria-live="polite">{{ store.notice() }}</div>
    </div>
  `,
  styles: [TV_STYLES]
})
export class TravelShellComponent {
  readonly store = inject(TravelStore);
  private readonly router = inject(Router);
  constructor() {
    // New page → start at the top, like a normal site.
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => window.scrollTo({ top: 0 }));
  }
}

// ============================================================
// PAGE: overview  (/travel)
// ============================================================
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TravelPlaceCardComponent],
  template: `
    <header class="hero">
      <div class="wrap">
        <span class="eyebrow">Kenkeen Travel &amp; Adventure</span>
        <h1>Know the real trip <span class="gold">before you book.</span></h1>
        <p class="lead">See what a day can look like, what might change, and whether a destination fits your pace. Then compare sample buses, flights and cabs.</p>
        <div class="hero-search" role="search">
          <label class="sr" for="tv-q">Search destinations and experiences</label>
          <input id="tv-q" type="search" [(ngModel)]="store.destinationQuery" (keydown.enter)="search()" placeholder="Where do you want to go?">
          <button type="button" class="btn btn-gold" (click)="search()">Search <span aria-hidden="true">→</span></button>
        </div>
        <div class="hero-links">
          <a class="btn btn-ghost btn-sm" routerLink="/travel/places">Explore places ↓</a>
          <a class="btn btn-ghost btn-sm" routerLink="/travel/transport">Compare transport</a>
        </div>
        <small>Sample itineraries and fares are guides, not live availability.</small>
      </div>
    </header>

    <section class="wrap lift">
      <article class="card define">
        <div><span class="eyebrow">What is Kenkeen Travel?</span><h2>One place for the whole journey.</h2></div>
        <p>Travel brings your transport choices and trip planning together, helping you compare ways to get there, understand what each place offers, and plan with fewer surprises.</p>
      </article>
      <div class="gal" aria-label="Travel photo gallery">
        <figure *ngFor="let photo of gallery"><img [src]="photo.src" [alt]="photo.alt" loading="lazy"><figcaption>{{ photo.caption }}</figcaption></figure>
      </div>
      <nav class="quick" aria-label="Travel pages">
        <a routerLink="/travel/places"><span>Places</span><strong>Browse temples, hills, coasts and heritage trails.</strong><b aria-hidden="true">→</b></a>
        <a routerLink="/travel/transport"><span>Buses, flights &amp; cabs</span><strong>Compare ways to reach your destination.</strong><b aria-hidden="true">→</b></a>
        <a routerLink="/travel/routes"><span>Popular routes</span><strong>Frequently travelled connections.</strong><b aria-hidden="true">→</b></a>
        <a routerLink="/travel/guide"><span>Travel guide</span><strong>Plan with confidence before you leave.</strong><b aria-hidden="true">→</b></a>
      </nav>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="shead"><div><span class="eyebrow">Featured places</span><h2>Places to start</h2></div><p>Get a feel for the route, highlights and practical notes before you make a plan.</p></div>
        <div class="dgrid"><tv-place-card *ngFor="let place of store.places.slice(0, 3)" [place]="place"></tv-place-card></div>
        <nav class="quick service-quick" aria-label="Explore Travel and Adventure">
          <a routerLink="/travel"><span>Travel</span><strong>Compare buses, flights and cabs.</strong><b aria-hidden="true">→</b></a>
          <a routerLink="/adventure"><span>Adventure</span><strong>Discover guided trips and outdoor experiences.</strong><b aria-hidden="true">→</b></a>
        </nav>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="shead"><div><span class="eyebrow">Explore India</span><h2>A country of many journeys.</h2></div><p>Choose a region to see the featured places and routes that make it special.</p></div>
        <div class="sgrid">
          <button class="scard" type="button" *ngFor="let state of states" (click)="store.browseState(state.name)">
            <small>STATE GUIDE</small><span class="arr" aria-hidden="true">↗</span>
            <h3>{{ state.name }}</h3><p>{{ state.description }}</p><b>Explore {{ state.name }} →</b>
          </button>
        </div>
      </div>
    </section>

    <section class="section last">
      <div class="wrap">
        <div class="shead"><div><span class="eyebrow">Find your fit</span><h2>What kind of traveler are you?</h2></div><p>Start with the feeling you are looking for. We’ll narrow the featured places to match.</p></div>
        <div class="fgrid">
          <button class="fcard" type="button" *ngFor="let style of styles" (click)="store.browseStyle(style.search)">
            <span aria-hidden="true">{{ style.icon }}</span><h3>{{ style.name }}</h3><p>{{ style.description }}</p><b>Find your places →</b>
          </button>
        </div>
      </div>
    </section>
  `
})
export class TravelOverviewPage {
  readonly store = inject(TravelStore);
  private readonly router = inject(Router);
  readonly gallery = gallery;
  readonly states = travelStates;
  readonly styles = travelStyles;
  search(): void {
    this.store.locationFilter = 'All';
    this.router.navigate(['/travel/places']);
  }
}

// ============================================================
// PAGE: places  (/travel/places)
// ============================================================
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TravelPlaceCardComponent],
  template: `
    <header class="phead">
      <div class="wrap">
        <ol class="crumbs"><li><a routerLink="/travel">Travel</a></li><li aria-current="page">Places</li></ol>
        <span class="eyebrow">Featured places</span>
        <h1>Places to start</h1>
        <p class="lead">Temples, hill stations, coasts and heritage trails — with highlights and practical notes before you plan.</p>
      </div>
    </header>

    <section class="section last">
      <div class="wrap">
        <div class="filterbar">
          <label class="field">Search<input type="search" [(ngModel)]="store.destinationQuery" name="q" placeholder="Temple, mountain, Kerala…"></label>
          <label class="field">Location
            <select [(ngModel)]="store.locationFilter" name="loc"><option value="All">All locations</option><option *ngFor="let l of store.travelLocations" [value]="l">{{ l }}</option></select>
          </label>
          <button type="button" class="btn btn-line btn-sm" *ngIf="store.hasPlaceFilters()" (click)="store.resetPlaceFilters()">Clear</button>
        </div>
        <div class="chips" role="group" aria-label="Quick topics">
          <button type="button" class="chip" *ngFor="let t of topics" [class.active]="store.destinationQuery.toLowerCase() === t.toLowerCase()" (click)="store.destinationQuery = store.destinationQuery.toLowerCase() === t.toLowerCase() ? '' : t">{{ t }}</button>
        </div>
        <p class="count-line" role="status"><span><b>{{ store.filteredPlaces().length }}</b> of {{ store.places.length }} places</span></p>
        <div class="dgrid">
          <tv-place-card *ngFor="let place of store.filteredPlaces()" [place]="place"></tv-place-card>
          <div class="empty" *ngIf="store.filteredPlaces().length === 0">
            <h3>No featured places match</h3><p>Try another location or topic, or clear the filters.</p>
            <button type="button" class="btn btn-gold" (click)="store.resetPlaceFilters()">Clear filters</button>
          </div>
        </div>
      </div>
    </section>
  `
})
export class TravelPlacesPage {
  readonly store = inject(TravelStore);
  readonly topics = ['temple', 'heritage', 'mountain', 'beach', 'Kerala', 'Karnataka'];
}

// ============================================================
// PAGE: place detail  (/travel/places/:slug)
// ============================================================
@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, TravelPlaceCardComponent],
  template: `
    <ng-container *ngIf="place() as p; else missing">
      <header class="phead">
        <div class="wrap">
          <ol class="crumbs"><li><a routerLink="/travel">Travel</a></li><li><a routerLink="/travel/places">Places</a></li><li aria-current="page">{{ p.name }}</li></ol>
          <span class="eyebrow">{{ p.type }} · {{ p.region }}</span>
          <h1>{{ p.name }}</h1>
          <p class="lead">{{ p.description }}</p>
        </div>
      </header>

      <section class="section last" style="padding-top:0">
        <div class="wrap lift">
          <div class="dhero"><img [src]="p.image" [alt]="p.name" (error)="fallback($event)"></div>
          <div class="dlayout">
            <div>
              <div class="facts">
                <span><b>Suggested trip</b>{{ p.duration }}</span>
                <span><b>Example fare</b>From ₹{{ p.price | number }}</span>
                <span><b>Travel option</b>{{ p.mode }}</span>
              </div>
              <div class="two">
                <article><h3>Highlights</h3><ul><li *ngFor="let h of p.highlights">{{ h }}</li></ul></article>
                <article><h3>Before you go</h3><ul><li *ngFor="let n of p.planningNotes">{{ n }}</li></ul></article>
              </div>
              <p class="note">Schedules, access rules and prices can change. Confirm current details with official local sources before travelling.</p>
            </div>
            <aside class="card side">
              <span class="eyebrow">Plan this trip</span>
              <p class="price">₹{{ p.price | number }} <small>/ traveller, example</small></p>
              <p class="note" style="margin:0">Suggested: {{ p.duration }} by {{ p.mode.toLowerCase() }}.</p>
              <button type="button" class="btn btn-gold" (click)="store.choosePlace(p)">Plan this route →</button>
              <div class="row">
                <button type="button" class="btn btn-line btn-sm" [class.on]="store.isDestinationSaved(p)" (click)="store.toggleDestination(p)">{{ store.isDestinationSaved(p) ? '♥ Saved' : '♡ Save' }}</button>
                <button type="button" class="btn btn-line btn-sm" (click)="store.shareDestination(p)">↗ Share</button>
              </div>
            </aside>
          </div>

          <div class="spaced">
            <div class="shead"><div><span class="eyebrow">Keep exploring</span><h2>More places to consider</h2></div></div>
            <div class="dgrid"><tv-place-card *ngFor="let other of store.relatedTo(p)" [place]="other"></tv-place-card></div>
          </div>
        </div>
      </section>
    </ng-container>

    <ng-template #missing>
      <section class="section last"><div class="wrap"><div class="state">
        <h2>We couldn’t find that place</h2><p>The link may be out of date. Browse the full list to find something similar.</p>
        <a class="btn btn-gold" routerLink="/travel/places">Browse places</a>
      </div></div></section>
    </ng-template>
  `
})
export class TravelPlaceDetailPage {
  readonly store = inject(TravelStore);
  private readonly route = inject(ActivatedRoute);
  readonly place = signal<FeaturedPlace | undefined>(undefined);
  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed(inject(DestroyRef))).subscribe((params) => this.place.set(this.store.bySlug(params.get('slug'))));
  }
  fallback(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.src !== fallbackImage) img.src = fallbackImage;
  }
}

// ============================================================
// PAGE: transport  (/travel/transport)
// ============================================================
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <header class="phead">
      <div class="wrap">
        <ol class="crumbs"><li><a routerLink="/travel">Travel</a></li><li aria-current="page">Buses, flights &amp; cabs</li></ol>
        <span class="eyebrow">Compare transport</span>
        <h1>Get there your way</h1>
        <p class="lead">Compare sample luxury buses, flights and outstation cabs. Fares are guides, not live availability.</p>
      </div>
    </header>

    <section class="section last" style="padding-top:0">
      <div class="wrap lift">
        <div class="card tcard">
          <div class="tabs" role="tablist" aria-label="Travel mode">
            <button *ngFor="let mode of store.modes" type="button" role="tab" [attr.aria-selected]="store.activeMode() === mode" [class.sel]="store.activeMode() === mode" (click)="store.activeMode.set(mode)"><span>{{ store.modeIcon(mode) }}</span>{{ mode }}</button>
          </div>

          <div class="opts" *ngIf="store.activeMode() === 'Flights'">
            <div class="seg" role="group" aria-label="Trip type">
              <button type="button" [class.active]="store.tripType === 'One-way'" (click)="store.setTripType('One-way')">One-way</button>
              <button type="button" [class.active]="store.tripType === 'Round trip'" (click)="store.setTripType('Round trip')">Round trip</button>
            </div>
          </div>

          <div class="sfields" [class.flight]="store.activeMode() === 'Flights'">
            <label class="field">From<select [(ngModel)]="store.origin" name="from"><option *ngFor="let city of cities" [value]="city">{{ city }}</option></select></label>
            <button class="swap" type="button" aria-label="Swap cities" (click)="store.swapCities()">⇄</button>
            <label class="field">To<select [(ngModel)]="store.destination" name="to"><option *ngFor="let city of cities" [value]="city">{{ city }}</option></select></label>
            <label class="field">Departure<input type="date" [(ngModel)]="store.travelDate" name="dep" [min]="store.minDate"></label>
            <label class="field" *ngIf="store.activeMode() === 'Flights' && store.tripType === 'Round trip'">Return<input type="date" [(ngModel)]="store.returnDate" name="ret" [min]="store.travelDate || store.minDate"></label>
            <label class="field">{{ store.activeMode() === 'Flights' ? 'Travellers' : 'Passengers' }}
              <select [(ngModel)]="store.passengers" name="pax"><option *ngFor="let n of [1,2,3,4,5,6]" [ngValue]="n">{{ n }} {{ n === 1 ? 'person' : 'people' }}</option></select>
            </label>
            <label class="field" *ngIf="store.activeMode() === 'Flights'">Cabin class
              <select [(ngModel)]="store.cabin" name="cabin"><option>Economy</option><option>Premium economy</option><option>Business</option></select>
            </label>
          </div>

          <div class="chips" style="margin:14px 0 0" role="group" aria-label="Quick dates">
            <button type="button" class="chip" *ngFor="let d of store.suggestedDates" [class.active]="store.travelDate === d.value" (click)="store.setSuggestedDate(d.value)">{{ d.label }}</button>
          </div>

          <div class="go"><button class="btn btn-gold" type="button" (click)="store.search()">Find {{ store.activeMode() === 'Flights' ? 'flights' : store.activeMode() === 'Outstation cabs' ? 'a cab' : 'a bus' }} →</button></div>

          <div class="recent" *ngIf="store.recentRoutes().length">
            <span>Recent:</span>
            <button type="button" class="chip" *ngFor="let r of store.recentRoutes()" (click)="store.chooseRecent(r)">{{ r.origin }} → {{ r.destination }} · {{ r.mode }}</button>
          </div>
        </div>

        <div *ngIf="store.searched()">
          <div class="rhead">
            <div><span class="eyebrow">Handpicked options</span><h2>{{ store.origin }} <span class="muted">→</span> {{ store.destination }}</h2></div>
            <div class="rtools">
              <span>{{ store.travelDate || 'Choose a travel date' }} · {{ store.passengers }} passenger(s)</span>
              <label>Sort <select [(ngModel)]="store.resultSort" name="sort"><option value="recommended">Recommended</option><option value="price">Lowest price</option><option value="fastest">Fastest</option></select></label>
            </div>
          </div>

          <ng-container *ngIf="store.activeMode() === 'Luxury buses'; else otherResults">
            <article class="card ticket" *ngFor="let bus of store.sortedBuses()">
              <div class="tinfo"><span class="ticon">▰</span><div><h3>{{ bus.name }}</h3><p>{{ bus.type }} · {{ bus.amenities }}</p></div></div>
              <div class="time"><b>{{ bus.depart }}</b><small>{{ store.origin }}</small></div>
              <div class="dur"><i></i>{{ bus.duration }}</div>
              <div class="time"><b>{{ bus.arrive }}</b><small>{{ store.destination }}</small></div>
              <div class="tprice"><b>₹{{ bus.price | number }}</b><small>per seat</small><button class="btn btn-gold btn-sm" type="button" (click)="store.chooseBus(bus)">Select seats →</button></div>
            </article>
          </ng-container>
          <ng-template #otherResults>
            <article class="card ticket" *ngFor="let option of store.sortedAlternates()">
              <div class="tinfo"><span class="ticon">{{ store.modeIcon(store.activeMode()) }}</span><div><h3>{{ option.name }}</h3><p>{{ store.activeMode() === 'Flights' ? 'Non-stop · 1h 10m · Cabin: ' + store.cabin : option.description }}</p></div></div>
              <div class="tprice">
                <b>₹{{ option.price * (store.activeMode() === 'Flights' && store.tripType === 'Round trip' ? 2 : 1) * store.passengers | number }}</b>
                <small>{{ store.passengers }} traveller(s){{ store.activeMode() === 'Flights' && store.tripType === 'Round trip' ? ' · return included' : '' }}</small>
                <button class="btn btn-gold btn-sm" type="button" (click)="store.book(option.name, option.price)">{{ store.activeMode() === 'Flights' ? 'Select flight' : 'Choose cab' }} →</button>
              </div>
            </article>
          </ng-template>
        </div>

        <div class="hint" *ngIf="!store.searched()">
          <div><span>⌕</span><p>Pick your cities and date, then press find to see sample options.</p></div>
          <div><span>♡</span><p>Saved a place? Open it and use “Plan this route” to fill this in for you.</p></div>
          <div><span>✦</span><p>Looking for ideas first? <a class="link" routerLink="/travel/routes">See popular routes</a></p></div>
        </div>
      </div>
    </section>
  `
})
export class TravelTransportPage {
  readonly store = inject(TravelStore);
  readonly cities = cities;
}

// ============================================================
// PAGE: seat selection  (/travel/transport/seats)
// ============================================================
@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="phead">
      <div class="wrap">
        <ol class="crumbs"><li><a routerLink="/travel">Travel</a></li><li><a routerLink="/travel/transport">Buses, flights &amp; cabs</a></li><li aria-current="page">Choose seats</li></ol>
        <span class="eyebrow">Kenkeen luxury coach</span>
        <h1>Choose your seats</h1>
        <p class="lead" *ngIf="store.selectedBus() as bus">{{ bus.name }} · {{ store.origin }} to {{ store.destination }}</p>
      </div>
    </header>

    <section class="section last" style="padding-top:34px">
      <div class="wrap">
        <ng-container *ngIf="store.selectedBus() as bus; else none">
          <div class="seatpage">
            <div class="coach" aria-label="Coach seat map">
              <div class="driver">◉ DRIVER</div>
              <div class="seatgrid">
                <ng-container *ngFor="let seat of seats; let i = index">
                  <span *ngIf="i % 4 === 2" aria-hidden="true"></span>
                  <button type="button" [disabled]="seat.booked" [class.chosen]="store.chosenSeats().includes(seat.id)" [class.booked]="seat.booked" [attr.aria-pressed]="store.chosenSeats().includes(seat.id)" [attr.aria-label]="'Seat ' + seat.id + (seat.booked ? ', unavailable' : '')" (click)="store.toggleSeat(seat.id)">{{ seat.id }}</button>
                </ng-container>
              </div>
              <div class="legend"><span>Available</span><span class="k1">Selected</span><span class="k2">Unavailable</span></div>
            </div>

            <aside class="card summary">
              <span class="eyebrow">Your selection</span>
              <h2>{{ store.chosenSeats().length }} of {{ store.passengers }} seat{{ store.passengers === 1 ? '' : 's' }}</h2>
              <div class="progress" aria-hidden="true"><i [style.width.%]="store.chosenSeats().length / store.passengers * 100"></i></div>
              <p class="note" *ngIf="store.chosenSeats().length !== store.passengers" role="status">Select {{ store.passengers - store.chosenSeats().length }} more seat(s) to continue.</p>
              <dl>
                <div><dt>Coach</dt><dd>{{ bus.name }}</dd></div>
                <div><dt>Route</dt><dd>{{ store.origin }} → {{ store.destination }}</dd></div>
                <div><dt>Date</dt><dd>{{ store.travelDate || 'Date flexible' }}</dd></div>
                <div><dt>Seats</dt><dd>{{ store.chosenSeats().join(', ') || '—' }}</dd></div>
                <div class="total"><dt>Total</dt><dd>₹{{ store.chosenSeats().length * bus.price | number }}</dd></div>
              </dl>
              <button class="btn btn-gold" type="button" [disabled]="store.chosenSeats().length !== store.passengers" (click)="store.confirmBus(bus)">Confirm seats</button>
              <a class="link" routerLink="/travel/transport">← Back to results</a>
            </aside>
          </div>
        </ng-container>
        <ng-template #none>
          <div class="state"><h2>No coach selected</h2><p>Search for a bus first, then choose “Select seats”.</p><a class="btn btn-gold" routerLink="/travel/transport">Find a bus</a></div>
        </ng-template>
      </div>
    </section>
  `
})
export class TravelSeatsPage {
  readonly store = inject(TravelStore);
  readonly seats = seats;
}

// ============================================================
// PAGE: popular routes  (/travel/routes)
// ============================================================
@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <header class="phead">
      <div class="wrap">
        <ol class="crumbs"><li><a routerLink="/travel">Travel</a></li><li aria-current="page">Popular routes</li></ol>
        <span class="eyebrow">Popular this week</span>
        <h1>Travel routes people love</h1>
        <p class="lead">Frequently travelled connections with trusted operators and comfortable timings. Pick one to see options.</p>
      </div>
    </header>

    <section class="section last">
      <div class="wrap">
        <div class="filterbar" style="grid-template-columns:1fr auto">
          <label class="field">Filter by location
            <select [(ngModel)]="store.locationFilter" name="loc"><option value="All">All locations</option><option *ngFor="let l of store.travelLocations" [value]="l">{{ l }}</option></select>
          </label>
          <button type="button" class="btn btn-line btn-sm" *ngIf="store.locationFilter !== 'All'" (click)="store.locationFilter = 'All'">Clear</button>
        </div>
        <div class="rgrid">
          <button class="rcard" type="button" *ngFor="let route of store.filteredPopularRoutes()" (click)="store.chooseRoute(route)">
            <div class="rtop"><span>{{ route.icon }}</span><small>{{ route.type }}</small></div>
            <h3>{{ route.origin }} <b>→</b> {{ route.destination }}</h3>
            <p>{{ route.detail }}</p>
            <strong>From ₹{{ route.price | number }}</strong>
          </button>
          <div class="empty" *ngIf="store.filteredPopularRoutes().length === 0">
            <h3>No popular routes match this location</h3><p>Try another location, or search any two cities yourself.</p>
            <a class="btn btn-gold" routerLink="/travel/transport">Search transport</a>
          </div>
        </div>
      </div>
    </section>
  `
})
export class TravelRoutesPage {
  readonly store = inject(TravelStore);
}

// ============================================================
// PAGE: saved  (/travel/saved)
// ============================================================
@Component({
  standalone: true,
  imports: [CommonModule, RouterLink, TravelPlaceCardComponent],
  template: `
    <header class="phead">
      <div class="wrap">
        <ol class="crumbs"><li><a routerLink="/travel">Travel</a></li><li aria-current="page">Saved</li></ol>
        <span class="eyebrow">Your shortlist</span>
        <h1>Saved places</h1>
        <p class="lead">Saved places are stored in this browser, so they will not appear on another device.</p>
      </div>
    </header>
    <section class="section last">
      <div class="wrap">
        <div class="state" *ngIf="store.savedPlaces().length === 0">
          <h2>Nothing saved yet</h2><p>Tap the heart on any place to keep it here.</p>
          <a class="btn btn-gold" routerLink="/travel/places">Browse places</a>
        </div>
        <div class="dgrid" *ngIf="store.savedPlaces().length"><tv-place-card *ngFor="let place of store.savedPlaces()" [place]="place"></tv-place-card></div>
      </div>
    </section>
  `
})
export class TravelSavedPage {
  readonly store = inject(TravelStore);
}

// ============================================================
// PAGE: travel guide  (/travel/guide)
// ============================================================
@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <header class="phead">
      <div class="wrap">
        <ol class="crumbs"><li><a routerLink="/travel">Travel</a></li><li aria-current="page">Travel guide</li></ol>
        <span class="eyebrow">Before you leave</span>
        <h1>Plan with confidence</h1>
        <p class="lead">Useful information for a smoother, more comfortable journey.</p>
      </div>
    </header>

    <section class="section">
      <div class="wrap">
        <div class="steps">
          <article *ngFor="let s of steps"><span>{{ s.n }}</span><h3>{{ s.title }}</h3><p>{{ s.text }}</p></article>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="shead"><div><span class="eyebrow">Comfort, your way</span><h2>Hospitality &amp; facilities</h2></div><p>Choose the level of comfort that suits your trip and budget.</p></div>
        <div class="tiers">
          <article class="card tier" *ngFor="let t of tiers">
            <span class="lv">{{ t.level }}</span><h3>{{ t.name }}</h3>
            <dl><div><dt>Seat</dt><dd>{{ t.seat }}</dd></div><div><dt>Amenities</dt><dd>{{ t.amenities }}</dd></div><div><dt>Support</dt><dd>{{ t.support }}</dd></div></dl>
          </article>
        </div>
      </div>
    </section>

    <section class="section last">
      <div class="wrap">
        <div class="promise">
          <div><span>✦</span><b>Carefully chosen partners</b><small>Quality you can count on.</small></div>
          <div><span>◷</span><b>Flexible travel</b><small>Plans change. We understand.</small></div>
          <div><span>♡</span><b>Here to help</b><small>Friendly support, all the way.</small></div>
        </div>
        <p class="spaced" style="text-align:center"><a class="btn btn-gold" routerLink="/travel/transport">Compare transport →</a></p>
      </div>
    </section>
  `
})
export class TravelGuidePage {
  readonly tiers = hospitalityTiers;
  readonly steps = [
    { n: '01', title: 'Arrive prepared', text: 'Keep your ticket, valid ID and any operator or airline documents ready before departure.' },
    { n: '02', title: 'Check baggage', text: 'Review luggage, cabin bag, seat and cancellation rules before confirming your booking.' },
    { n: '03', title: 'Plan for delays', text: 'Allow extra time for traffic, airport checks and weather-related schedule changes.' },
    { n: '04', title: 'Stay supported', text: 'Our travel team can help with journey changes, seat needs and important booking details.' }
  ];
}

// ============================================================
// ROUTES
// ============================================================
export const TRAVEL_ROUTES: Routes = [
  {
    path: '',
    component: TravelShellComponent,
    children: [
      { path: '', title: 'Kenkeen Travel', component: TravelOverviewPage },
      { path: 'places', title: 'Places to start', component: TravelPlacesPage },
      { path: 'places/:slug', title: 'Place details', component: TravelPlaceDetailPage },
      { path: 'transport', title: 'Buses, flights & cabs', component: TravelTransportPage },
      { path: 'transport/seats', title: 'Choose your seats', component: TravelSeatsPage },
      { path: 'routes', title: 'Popular routes', component: TravelRoutesPage },
      { path: 'saved', title: 'Saved places', component: TravelSavedPage },
      { path: 'guide', title: 'Travel guide', component: TravelGuidePage }
      // Old /travel/pilgrimage link: add { path: 'pilgrimage', redirectTo: 'places', pathMatch: 'full' } if you want it kept alive.
    ]
  }
];