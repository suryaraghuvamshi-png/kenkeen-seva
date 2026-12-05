import { CommonModule } from '@angular/common';
import { Component, computed, inject, Injectable, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { KenkeenPlatformService } from '../shared/kenkeen-platform.service';

export interface FoodMenuItem { name: string; description: string; price: number; veg: boolean; }
export interface FoodRestaurant { name: string; cuisine: string; rating: number; eta: string; fee: number; image: string; popular: string[]; menu: FoodMenuItem[]; }
export interface FoodCategory { name: string; slug: string; description: string; image: string; imageAlt: string; terms: string[]; }

export function foodSlug(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const FOOD_CATEGORIES: FoodCategory[] = [
  { name: 'South Indian', slug: 'south-indian', description: 'Crisp dosas, soft idlis and comforting meals rooted in southern kitchens.', image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=800&q=85', imageAlt: 'Golden dosa served with chutney', terms: ['south indian', 'karnataka', 'kerala', 'mangalorean'] },
  { name: 'North Indian', slug: 'north-indian', description: 'Slow-cooked curries, tandoor favourites and generous breads for sharing.', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=85', imageAlt: 'North Indian curry and accompaniments', terms: ['north indian', 'mughlai', 'punjabi', 'rajasthani', 'gujarati', 'tandoor'] },
  { name: 'Biryani', slug: 'biryani', description: 'Fragrant rice layered with aromatic spices and vegetables or tender meat.', image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=85', imageAlt: 'Aromatic biryani with herbs', terms: ['biryani'] },
  { name: 'Street Food', slug: 'street-food', description: 'Bright, tangy snacks and chaat-inspired bites made for a quick craving.', image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=85', imageAlt: 'Crisp Indian street food snacks', terms: ['street food', 'chaat', 'snacks'] },
  { name: 'Seafood', slug: 'seafood', description: 'Coastal flavours, fresh spices and seafood classics from the shore.', image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=85', imageAlt: 'A richly spiced coastal seafood meal', terms: ['seafood', 'mangalorean'] },
  { name: 'Chinese', slug: 'chinese', description: 'Wok-tossed noodles, dumplings and savoury dishes with bold, lively flavour.', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=85', imageAlt: 'A bowl of noodles ready to serve', terms: ['chinese'] },
  { name: 'Italian', slug: 'italian', description: 'Wood-fired pizzas, pasta and familiar Italian comfort food.', image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=85', imageAlt: 'Freshly baked Italian pizza', terms: ['italian', 'pizza'] },
  { name: 'Asian', slug: 'asian', description: 'Explore ramen, sushi and Southeast Asian favourites with fresh ingredients.', image: 'https://images.unsplash.com/photo-1557872943-16a5ac26437e?auto=format&fit=crop&w=800&q=85', imageAlt: 'A steaming bowl of ramen', terms: ['asian', 'japanese', 'thai', 'chinese'] },
  { name: 'Mexican', slug: 'mexican', description: 'Colourful tacos, bowls and layered flavours with a little kick.', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=85', imageAlt: 'Freshly prepared tacos with colourful toppings', terms: ['mexican', 'tex-mex'] },
  { name: 'Lebanese', slug: 'lebanese', description: 'Grilled wraps, mezze and herb-rich dishes inspired by Levantine tables.', image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=800&q=85', imageAlt: 'A freshly rolled shawarma wrap', terms: ['lebanese', 'arabian'] },
  { name: 'Fast Food', slug: 'fast-food', description: 'Burgers, fries and easy favourites for a satisfying, casual meal.', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=85', imageAlt: 'A stacked burger with fresh toppings', terms: ['fast food', 'american', 'burger'] },
  { name: 'Healthy', slug: 'healthy', description: 'Fresh bowls, crisp greens and balanced dishes for lighter eating.', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=85', imageAlt: 'A fresh salad bowl with colourful vegetables', terms: ['healthy', 'salads'] },
  { name: 'Cafe', slug: 'cafe', description: 'Coffee-break treats, toast and relaxed cafe-style plates.', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=85', imageAlt: 'A warm cafe meal served on a wooden table', terms: ['cafe', 'continental'] },
  { name: 'Desserts', slug: 'desserts', description: 'Waffles, gelato and sweet finishes for a little everyday celebration.', image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=800&q=85', imageAlt: 'Freshly glazed pastries and desserts', terms: ['desserts', 'ice cream'] },
  { name: 'Beverages', slug: 'beverages', description: 'Chai, coolers and comforting sips to go with your meal.', image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=800&q=85', imageAlt: 'A freshly brewed cup of tea', terms: ['beverages', 'drinks'] }
];

@Injectable({ providedIn: 'root' })
export class FoodOrderingService {
  readonly platform = inject(KenkeenPlatformService);
  readonly cartItems = this.platform.cart;
  readonly count = computed(() => this.cartItems().reduce((sum, item) => sum + item.quantity, 0));
  readonly subtotal = computed(() => this.cartItems().reduce((sum, item) => sum + item.price * item.quantity, 0));
  readonly deliveryFee = computed(() => this.cartItems()[0]?.deliveryFee ?? 0);
  readonly taxes = computed(() => Math.round(this.subtotal() * 0.05));
  readonly total = computed(() => this.subtotal() + this.deliveryFee() + this.taxes());

  addItem(item: FoodMenuItem, restaurant: FoodRestaurant): boolean {
    const restaurantSlug = foodSlug(restaurant.name);
    if (this.cartItems().length && this.cartItems()[0].restaurantSlug !== restaurantSlug) return false;
    const id = `${restaurantSlug}-${foodSlug(item.name)}`;
    this.platform.updateFoodCart((items) => {
      const current = items.find((entry) => entry.id === id);
      return current
        ? items.map((entry) => entry.id === id ? { ...entry, quantity: entry.quantity + 1 } : entry)
        : [...items, {
            id,
            dishSlug: foodSlug(item.name),
            name: item.name,
            price: item.price,
            quantity: 1,
            restaurantSlug,
            restaurantName: restaurant.name,
            restaurantImage: restaurant.image,
            deliveryFee: restaurant.fee
          }];
    });
    return true;
  }

  changeQuantity(id: string, delta: number): void {
    this.platform.updateFoodCart((items) => items.map((item) => item.id === id ? { ...item, quantity: item.quantity + delta } : item).filter((item) => item.quantity > 0));
  }

  removeItem(id: string): void {
    this.platform.updateFoodCart((items) => items.filter((item) => item.id !== id));
  }

  clear(): void {
    this.platform.setFoodCart([]);
  }

  checkout(recipient: string, phone: string, address: string): boolean {
    const items = this.cartItems();
    if (!items.length) return false;
    const restaurant = items[0].restaurantName;
    const detail = `${items.map((item) => `${item.quantity} × ${item.name}`).join(', ')} · ${restaurant} · ${recipient.trim()} · ${phone.trim()} · ${address.trim()} · ${this.platform.selectedCity()}`;
    this.platform.startCheckout({ type: 'Food', title: `${restaurant} order`, detail, amount: this.total(), status: 'Order placed' });
    return true;
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="food-hero">
      <div class="container food-hero-layout">
        <div class="food-hero-copy">
          <span class="food-kicker"><span></span> KENKEEN TABLE · A TASTE OF INDIA</span>
          <h1>Get Good Food <span>Delivered.</span></h1>
          <p>Enjoy delicious meals from your favourite restaurants, delivered fresh to your doorstep. Explore a variety of cuisines, discover new flavours, and experience convenient, quick, and reliable food delivery anytime you crave something special.</p>
          <div class="hero-actions">
            <a class="hero-cta" href="#restaurants">Explore the menu <span aria-hidden="true">↓</span></a>
            <a class="hero-cart-link" routerLink="/food/categories">Browse categories <span aria-hidden="true">→</span></a>
            <span class="hero-location"><span aria-hidden="true">⌖</span> Browsing from {{ platform.selectedCity() }}</span>
          </div>
          <div class="food-promises" aria-label="Food selection highlights">
            <span><b>01</b> Regional favourites</span>
            <span><b>02</b> Veg &amp; non-veg choices</span>
            <span><b>03</b> Menus in rupees</span>
          </div>
        </div>
        <div class="food-hero-art">
          <img src="https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&amp;fit=crop&amp;w=1100&amp;q=90" alt="Golden Mysore masala dosa served with chutney" fetchpriority="high">
          <div class="hero-photo-caption"><span>FROM KARNATAKA</span><strong>Mysore masala dosa</strong><small>A local classic, made for slow mornings.</small></div>
          <span class="hero-art-stamp" aria-hidden="true">GOOD<br>FOOD<br>SHARED</span>
        </div>
      </div>
    </section>
    <section class="division-overview"><div class="container">
      <article class="definition-card card"><span class="eyebrow">WHAT IS FOOD DELIVERY?</span><h2>Good meals, brought to you.</h2><p>Food delivery connects you with local restaurants so you can discover dishes, place an order and enjoy a prepared meal at home or work.</p></article>
      <div class="division-gallery" aria-label="Food delivery photo gallery"><figure *ngFor="let photo of gallery"><img [src]="photo.src" [alt]="photo.alt" loading="lazy"><figcaption>{{ photo.caption }}</figcaption></figure></div>
      <nav class="food-service-nav" aria-label="Food ordering">
        <a routerLink="/food/categories">Browse all categories <span aria-hidden="true">→</span></a>
        <a routerLink="/food/cart">Your cart <b *ngIf="cartCount()">{{ cartCount() }}</b></a>
        <a routerLink="/food/orders">Your food orders</a>
      </nav>
      <section class="food-category-preview" aria-labelledby="food-category-title">
        <div class="food-category-heading"><div><span class="eyebrow">PICK A CRAVING</span><h2 id="food-category-title">Something for every appetite.</h2></div><a routerLink="/food/categories">See all categories <span aria-hidden="true">→</span></a></div>
        <div class="food-category-grid">
          <a *ngFor="let category of categories.slice(0, 8)" class="food-category-card" [routerLink]="['/food/category', category.slug]">
            <img [src]="category.image" [alt]="category.imageAlt" loading="lazy"><span>{{ category.name }}</span>
          </a>
        </div>
      </section>
      <section class="india-table" aria-labelledby="india-table-heading">
        <div class="india-table-heading"><div><span class="eyebrow">A LITTLE TASTE OF INDIA</span><h2 id="india-table-heading">Every region brings its own favourite.</h2></div><p>Explore familiar dishes inspired by kitchens and food traditions across India.</p></div>
        <div class="region-grid">
          <article class="region-card" *ngFor="let region of regionalFavourites">
            <span class="region-origin">{{ region.origin }}</span>
            <h3>{{ region.dish }}</h3>
            <p>{{ region.description }}</p>
          </article>
        </div>
      </section>
      <!-- <section class="tier-section" aria-labelledby="food-tiers"><div class="tier-heading"><span class="eyebrow">A SERVICE TO SUIT YOUR TABLE</span><h2 id="food-tiers" class="section-title">Hospitality &amp; facilities</h2><p>Compare the ingredients, presentation and delivery care of each tier.</p></div><div class="tier-grid"><article class="tier-card card" *ngFor="let tier of hospitalityTiers"><span class="tier-level">{{ tier.level }}</span><h3>{{ tier.name }}</h3><dl><div><dt>Meal selection</dt><dd>{{ tier.meal }}</dd></div><div><dt>Preparation &amp; packaging</dt><dd>{{ tier.preparation }}</dd></div><div><dt>Delivery &amp; support</dt><dd>{{ tier.support }}</dd></div></dl></article></div></section> -->
    </div></section>
    <!-- <section class="container division-paths food-paths" aria-label="Food ordering guides">
      <a routerLink="/food/menus"><span>LOCAL MENUS</span><strong>Explore dishes, cuisines and dietary choices.</strong><b aria-hidden="true">→</b></a>
      <a routerLink="/food/delivery"><span>ORDER &amp; DELIVERY</span><strong>See how an order moves from menu to meal.</strong><b aria-hidden="true">→</b></a>
    </section> -->
    <section class="page-section menu-section" id="restaurants"><div class="container">
      <div class="food-tools"><div class="menu-intro"><span class="eyebrow">GOOD THINGS NEAR YOU</span><h2 class="section-title">A table of favourites</h2><p class="muted"><span aria-hidden="true">⌖</span> {{ platform.selectedCity() }} <i></i> {{ filteredRestaurants().length }} sample menus to explore</p></div><div class="search-tools"><label class="search-field"><span aria-hidden="true">⌕</span><input class="control search-box" [(ngModel)]="searchText" placeholder="Search restaurants or dishes" aria-label="Search restaurants"></label><div class="diet-filter" role="group" aria-label="Dietary preference"><button *ngFor="let option of foodPreferences" [class.active]="foodPreference === option" (click)="foodPreference = option">{{ option === 'all' ? 'All' : option === 'veg' ? 'Veg' : 'Non-veg' }}</button></div><select class="control rating-filter" [(ngModel)]="minRating" aria-label="Filter by rating"><option [ngValue]="0">Any rating</option><option [ngValue]="4.5">4.5+ rating</option><option [ngValue]="4.7">4.7+ rating</option></select></div></div>
      <p class="listing-note"><span aria-hidden="true">ⓘ</span> Sample restaurant names, menus, ratings and delivery estimates are for preview only; live availability and prices may differ.</p>
      <div class="cuisines"><button *ngFor="let cuisine of cuisines" [class.active]="activeCuisine() === cuisine" (click)="activeCuisine.set(cuisine)">{{ cuisine }}</button></div>
      <div class="restaurant-grid">
        <article class="restaurant card" *ngFor="let restaurant of filteredRestaurants()">
          <a class="restaurant-image" [routerLink]="['/food/restaurants', slug(restaurant.name)]" [attr.aria-label]="'View ' + restaurant.name + ' restaurant details'" [style.background-image]="'url(' + restaurant.image + ')'"><span class="rating">★ {{ restaurant.rating }}</span></a>
          <div class="restaurant-body"><div class="restaurant-title"><div><h3><a [routerLink]="['/food/restaurants', slug(restaurant.name)]">{{ restaurant.name }}</a></h3><p>{{ restaurant.cuisine }}</p></div><span class="eta">{{ restaurant.eta }}</span></div><div class="dish-line"><span>Popular</span>{{ restaurant.popular.join(' · ') }}</div><div class="restaurant-bottom"><span>Delivery ₹{{ restaurant.fee }}</span><button class="btn btn-outline" (click)="openRestaurant(restaurant)">Quick menu</button></div></div>
        </article>
        <p class="empty" *ngIf="filteredRestaurants().length === 0">No matches just yet. Try another dish or cuisine.</p>
      </div>
    </div></section>
    <div class="overlay" *ngIf="selectedRestaurant() as restaurant" (click)="selectedRestaurant.set(null)"><section class="menu-modal card" role="dialog" aria-modal="true" [attr.aria-label]="restaurant.name + ' menu'" (click)="$event.stopPropagation()">
      <button class="close" (click)="selectedRestaurant.set(null)" aria-label="Close">×</button><div class="menu-head" [style.background-image]="'linear-gradient(90deg,#0a192fcc,#0a192f50),url(' + restaurant.image + ')'"><span class="eyebrow">KENKEEN TABLE</span><h2>{{ restaurant.name }}</h2><p>★ {{ restaurant.rating }} · {{ restaurant.cuisine }} · {{ restaurant.eta }}</p></div>
      <div class="menu-items"><article *ngFor="let item of restaurant.menu" class="menu-item"><div><span class="food-dot" [class.nonveg]="!item.veg"></span><a class="menu-item-link" [routerLink]="['/food/dishes', slug(restaurant.name), slug(item.name)]" (click)="selectedRestaurant.set(null)"><b>{{ item.name }}</b></a><p>{{ item.description }}</p><strong>₹{{ item.price }}</strong></div><button (click)="addToCart(item, restaurant)">Add <span>+</span></button></article></div>
      <div class="cart-bar" *ngIf="cartItems().length"><span>{{ cartCount() }} item(s) · ₹{{ subtotal() }}</span><button class="btn btn-gold" (click)="placeFoodOrder(restaurant)">Review cart →</button></div>
    </section></div>
    <a class="floating-cart" *ngIf="cartCount() && !selectedRestaurant()" routerLink="/food/cart">Cart · {{ cartCount() }} items · ₹{{ subtotal() }}</a>
    <div class="overlay" *ngIf="cartOpen()" (click)="cartOpen.set(false)"><aside class="cart-drawer card" (click)="$event.stopPropagation()"><button class="close" (click)="cartOpen.set(false)" aria-label="Close cart">×</button><span class="eyebrow">YOUR ORDER</span><h2>Your Kenkeen cart</h2><p class="muted">From {{ cartItems().length ? cartItems()[0].restaurantName : 'your chosen restaurant' }} · A little happiness is on its way.</p><div class="cart-line" *ngFor="let item of cartItems()"><div><b>{{ item.name }}</b><small>₹{{ item.price }} each</small></div><div class="quantity"><button (click)="changeQuantity(item.id,-1)" [attr.aria-label]="'Remove one ' + item.name">−</button>{{ item.quantity }}<button (click)="changeQuantity(item.id,1)" [attr.aria-label]="'Add one ' + item.name">+</button></div></div><div class="bill"><div><span>Subtotal</span><b>₹{{ subtotal() }}</b></div><div><span>Delivery fee</span><b>₹{{ deliveryFee() }}</b></div><div><span>Sample taxes &amp; packaging</span><b>₹{{ taxes() }}</b></div><div class="bill-total"><span>Total</span><b>₹{{ cartTotal() }}</b></div></div><a class="cart-page-link" routerLink="/food/cart" (click)="cartOpen.set(false)">Review cart &amp; delivery details · ₹{{ cartTotal() }}</a></aside></div>
    <div class="toast" *ngIf="notice()">{{ notice() }}</div>
  `,
  styles: [`
    .food-hero{position:relative;overflow:hidden;background:radial-gradient(ellipse at 82% 18%,#486053 0,transparent 36%),linear-gradient(115deg,#11251f,#19352c 58%,#253b31);color:#fff}
    .food-hero::before{position:absolute;right:-110px;bottom:-260px;width:520px;height:520px;border:1px solid #d1ad5a35;border-radius:50%;content:''}
    .food-hero-layout{position:relative;display:grid;grid-template-columns:1.04fr .96fr;align-items:center;gap:54px;padding-top:54px;padding-bottom:58px}
    .food-hero-copy{padding:10px 0}
    .food-kicker{display:inline-flex;align-items:center;gap:9px;color:#e3c36f;font-size:10px;font-weight:700;letter-spacing:.16em}
    .food-kicker>span{width:7px;height:7px;border-radius:50%;background:#dfaa4c;box-shadow:0 0 0 4px #dfaa4c20}
    .food-hero h1{max-width:620px;margin:22px 0 15px;color:#fff;font:600 clamp(38px,5vw,62px)/1.08 var(--serif);letter-spacing:-.03em}
    .food-hero h1 span{color:#e6c46c}
    .food-hero-copy>p{max-width:560px;margin:0;color:#d0d8d2;font-size:14px;line-height:1.85}
    .hero-actions{display:flex;align-items:center;gap:20px;margin-top:27px}
    .hero-cta{display:inline-flex;min-height:48px;align-items:center;gap:22px;border-radius:4px;background:#e1b64e;padding:0 18px;color:#18271f;font-size:12px;font-weight:700;transition:transform .2s,background .2s}
    .hero-cta:hover{transform:translateY(-2px);background:#edca70}
    .hero-location{color:#e3e7e2;font-size:11px}.hero-location span{margin-right:5px;color:#e3c36f}
    .food-promises{display:flex;flex-wrap:wrap;gap:13px 22px;margin-top:32px;border-top:1px solid #ffffff24;padding-top:17px}
    .food-promises span{display:inline-flex;align-items:center;gap:7px;color:#d7ded9;font-size:10px}
    .food-promises b{color:#e4c36e;font:600 10px var(--serif)}
    .food-hero-art{position:relative;height:360px;overflow:visible}
    .food-hero-art>img{width:100%;height:100%;border:5px solid #ffffff1b;border-radius:48% 48% 8px 8px;object-fit:cover;box-shadow:0 24px 60px #07130d66}
    .hero-photo-caption{position:absolute;right:-18px;bottom:20px;display:grid;gap:4px;min-width:210px;border:1px solid #ffffff42;border-radius:7px;background:#fff;padding:14px 17px;color:var(--navy);box-shadow:0 14px 34px #07130d30}
    .hero-photo-caption span{color:#9a761a;font-size:8px;font-weight:700;letter-spacing:.14em}
    .hero-photo-caption strong{font:600 15px var(--serif)}
    .hero-photo-caption small{color:#718091;font-size:9px}
    .hero-art-stamp{position:absolute;top:7px;right:-22px;display:grid;width:80px;height:80px;place-content:center;border:1px solid #e4c36e;border-radius:50%;background:#1a352c;color:#e4c36e;text-align:center;font-size:9px;font-weight:700;letter-spacing:.12em;line-height:1.35;transform:rotate(9deg)}
    .menu-section{background:#fcfbf8}
    .food-tools{align-items:flex-end}
    .menu-intro .section-title{margin-bottom:5px}
    .menu-intro .muted{display:flex;align-items:center;gap:8px;font-size:11px}
    .menu-intro .muted span{color:#a98719;font-size:15px}
    .menu-intro .muted i{width:3px;height:3px;border-radius:50%;background:#b9a563}
    .search-field{position:relative;display:flex;align-items:center}
    .search-field>span{position:absolute;left:12px;color:#9a761a;font-size:18px;line-height:1}
    .search-field .search-box{width:240px;padding-left:34px}
    .region-card{position:relative;overflow:hidden;transition:transform .2s,border-color .2s,box-shadow .2s}
    .region-card::after{position:absolute;right:-18px;bottom:-35px;width:74px;height:74px;border:1px solid #c69a332b;border-radius:50%;content:'';transition:transform .25s}
    .region-card:hover{transform:translateY(-3px);border-color:#d6c18a;box-shadow:0 10px 24px #17291a0b}
    .region-card:hover::after{transform:scale(1.3)}
    .restaurant{transition:transform .22s,border-color .22s,box-shadow .22s}
    .restaurant:hover{transform:translateY(-4px);border-color:#ddc887;box-shadow:0 16px 35px #0a192f12}
    .restaurant-image{transition:background-size .3s}
    .restaurant-image::after{position:absolute;inset:45% 0 0;background:linear-gradient(transparent,#07132355);content:''}
    .rating{z-index:1;display:inline-flex;align-items:center;gap:4px;box-shadow:0 3px 12px #07132318}
    .cuisines button{transition:border-color .2s,background .2s,color .2s}
    .cuisines button:hover{border-color:#d7bf78;color:#826817}
    .hero-cta:focus-visible,.cuisines button:focus-visible,.diet-filter button:focus-visible{outline:2px solid #c69727;outline-offset:3px}
    .division-overview{padding:42px 0 0}.definition-card{border-left:4px solid var(--gold);padding:22px 26px}.definition-card h2{margin:8px 0;color:var(--navy);font:600 24px var(--serif)}.definition-card p{max-width:780px;margin:0;color:var(--muted);font-size:13px;line-height:1.75}
    .division-gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:13px;margin:22px 0 42px}.division-gallery figure{position:relative;height:205px;overflow:hidden;margin:0;border-radius:8px;background:#e8edf0}.division-gallery img{width:100%;height:100%;object-fit:cover}.division-gallery figcaption{position:absolute;right:0;bottom:0;left:0;background:linear-gradient(transparent,#071323c9);padding:25px 14px 12px;color:#fff;font-size:11px;font-weight:700}
    .india-table{margin:0 0 42px;border-radius:12px;background:#f8f6f0;padding:25px}.india-table-heading{display:flex;align-items:end;justify-content:space-between;gap:24px;margin-bottom:17px}.india-table-heading h2{margin:7px 0 0;color:var(--navy);font:600 clamp(21px,2.7vw,29px)/1.2 var(--serif)}.india-table-heading>p{max-width:320px;margin:0 0 2px;color:var(--muted);font-size:11px;line-height:1.7}.region-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.region-card{min-height:130px;border:1px solid #e8e4d9;border-radius:8px;background:#fff;padding:15px}.region-origin{color:#957418;font-size:9px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}.region-card h3{margin:8px 0 5px;color:var(--navy);font:600 15px var(--serif)}.region-card p{margin:0;color:#697586;font-size:10px;line-height:1.6}
    .listing-note{display:flex;align-items:flex-start;gap:8px;margin:18px 0 0;border:1px solid #eee6d0;border-radius:6px;background:#fdfbf5;padding:10px 12px;color:#6b6250;font-size:10px;line-height:1.6}.listing-note span{color:#a98719;font-size:13px}
    .tier-section{padding-bottom:10px}.tier-heading{margin-bottom:18px}.tier-heading .section-title{margin-bottom:5px}.tier-heading p{margin:0;color:var(--muted);font-size:12px}.tier-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:13px}.tier-card{padding:18px}.tier-level{color:#9a7a12;font-size:9px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}.tier-card h3{margin:7px 0 14px;color:var(--navy);font:600 17px var(--serif)}.tier-card dl{margin:0}.tier-card dl div{display:grid;grid-template-columns:135px 1fr;gap:8px;border-top:1px solid var(--line);padding:9px 0}.tier-card dt{color:#8791a0;font-size:10px}.tier-card dd{margin:0;color:var(--slate);font-size:10px;line-height:1.5}
    .food-tools{display:flex;align-items:end;justify-content:space-between;gap:20px}.food-tools .muted{margin:0;font-size:11px}.search-tools{display:flex;align-items:center;gap:9px}.search-box{width:210px;font-size:11px}.rating-filter{width:auto;font-size:11px}.diet-filter{display:flex;border:1px solid var(--line);border-radius:5px;padding:2px}.diet-filter button{border:0;border-radius:3px;background:transparent;padding:7px 8px;color:#667385;font-size:9px;font-weight:700;white-space:nowrap}.diet-filter button.active{background:#f8f2de;color:#8d701b}
    .cuisines{display:flex;gap:8px;overflow:auto;margin:22px 0;padding-bottom:5px}.cuisines button{flex:0 0 auto;border:1px solid var(--line);border-radius:20px;background:#fff;padding:8px 15px;color:#667385;font-size:10px;font-weight:700}.cuisines button.active{border-color:var(--gold);background:#fbf5df;color:#856914}.restaurant-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.restaurant{overflow:hidden}.restaurant-image{position:relative;height:165px;background-position:center;background-size:cover}.rating{position:absolute;top:12px;right:12px;border-radius:15px;background:#fff;padding:5px 8px;color:#8b6d18;font-size:10px;font-weight:700}.restaurant-body{padding:15px}.restaurant-title{display:flex;justify-content:space-between;gap:8px}.restaurant-title h3{margin:0;color:var(--navy);font:600 15px var(--serif)}.restaurant-title p{margin:5px 0;color:var(--muted);font-size:10px}.eta{align-self:start;border-radius:4px;background:#f1f3f5;padding:5px 7px;color:#526174;font-size:9px;white-space:nowrap}.dish-line{margin:12px 0;border-top:1px solid var(--line);padding-top:10px;color:#778293;font-size:9px}.dish-line span{margin-right:5px;color:#a98719;font-weight:700}.restaurant-bottom{display:flex;align-items:center;justify-content:space-between;color:#697586;font-size:10px}.restaurant-bottom .btn{min-height:32px;padding:0 11px;font-size:9px}.empty{grid-column:1/-1;padding:35px;text-align:center;color:var(--muted)}
    .overlay{position:fixed;z-index:30;inset:0;display:grid;place-items:center;background:#071323a8;padding:18px}.menu-modal{position:relative;width:min(570px,100%);max-height:90vh;overflow:auto}.menu-head{min-height:150px;background-position:center;background-size:cover;padding:24px;color:white}.menu-head h2{margin:9px 0 4px;font:600 24px var(--serif)}.menu-head p{margin:0;color:#e3e7ed;font-size:10px}.close{position:absolute;z-index:2;top:12px;right:12px;width:32px;height:32px;border:0;border-radius:50%;background:#fff;font-size:22px}.menu-items{padding:5px 22px}.menu-item{display:flex;align-items:center;justify-content:space-between;gap:15px;border-bottom:1px solid var(--line);padding:15px 0}.food-dot{display:inline-block;width:10px;height:10px;margin-right:8px;border:1px solid #338857;vertical-align:1px}.food-dot:not(.nonveg):after{display:block;width:4px;height:4px;margin:2px;border-radius:50%;background:#338857;content:''}.food-dot.nonveg{border-color:#ad4242}.food-dot.nonveg:after{display:block;width:4px;height:4px;margin:2px;border-radius:50%;background:#ad4242;content:''}.menu-item b{color:var(--navy);font-size:12px}.menu-item p{margin:5px 0;color:var(--muted);font-size:10px}.menu-item strong{color:var(--slate);font-size:11px}.menu-item button{border:1px solid #d4af37;border-radius:4px;background:white;padding:7px 13px;color:#8e7018;font-size:10px;font-weight:700}.menu-item button span{margin-left:5px;font-size:14px}.cart-bar{position:sticky;bottom:0;display:flex;justify-content:space-between;align-items:center;background:var(--navy);padding:12px 20px;color:#fff;font-size:11px}
    .floating-cart{position:fixed;z-index:8;right:22px;bottom:23px;border:0;border-radius:26px;background:var(--navy);padding:14px 20px;color:white;box-shadow:0 8px 25px #0a192f38;font-size:12px;font-weight:700}.cart-drawer{position:absolute;top:0;right:0;width:min(400px,100%);height:100%;overflow:auto;border-radius:12px 0 0 12px;padding:32px 25px}.cart-drawer h2{margin:8px 0;color:var(--navy);font:600 24px var(--serif)}.cart-drawer>.muted{font-size:11px}.cart-line{display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);padding:15px 0}.cart-line>div:first-child{display:grid;gap:5px}.cart-line b{color:var(--navy);font-size:11px}.cart-line small{color:var(--muted);font-size:9px}.quantity{display:flex;align-items:center;gap:10px;color:var(--navy);font-size:11px}.quantity button{width:24px;height:24px;border:1px solid var(--line);border-radius:50%;background:white;color:#967619}.bill{margin-top:24px}.bill div{display:flex;justify-content:space-between;padding:8px 0;color:var(--muted);font-size:11px}.bill b{color:var(--slate)}.bill .bill-total{margin-top:7px;border-top:1px solid var(--line);padding-top:15px;color:var(--navy);font-size:14px;font-weight:700}.bill-total b{color:var(--navy);font-size:18px}.checkout{width:100%;margin-top:18px}
    @media(max-width:880px){.food-hero-layout{grid-template-columns:1fr 0.8fr;gap:30px}.food-hero-art{height:320px}.restaurant-grid{grid-template-columns:repeat(2,1fr)}.food-tools{align-items:flex-start;flex-direction:column}.search-tools{width:100%}.search-box{flex:1}}
    @media(max-width:700px){.food-hero-layout{grid-template-columns:1fr;gap:28px;padding-top:42px;padding-bottom:48px}.food-hero-copy{padding:0}.food-hero h1{max-width:520px}.food-hero-copy>p{max-width:600px}.food-hero-art{width:min(100%,520px);height:300px;margin:0 auto}.hero-photo-caption{right:8px}.hero-art-stamp{right:0}.division-gallery figure{height:165px}.tier-grid{grid-template-columns:1fr}.india-table-heading{align-items:flex-start;flex-direction:column;gap:8px}.india-table-heading>p{max-width:unset}.region-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:580px){.food-hero-layout{gap:24px;padding-top:34px;padding-bottom:38px}.food-hero h1{font-size:clamp(36px,10vw,48px)}.food-hero-copy>p{font-size:12px}.food-promises{gap:10px 15px;margin-top:24px}.food-promises span{font-size:9px}.food-hero-art{height:250px}.hero-photo-caption{right:4px;bottom:11px;min-width:185px;padding:11px 13px}.hero-art-stamp{top:-7px;right:-4px;width:68px;height:68px;font-size:8px}.hero-actions{align-items:flex-start;flex-direction:column;gap:12px}.restaurant-grid{grid-template-columns:1fr}.search-tools{flex-wrap:wrap}.search-field{flex:1 1 100%}.search-field .search-box{width:100%}.rating-filter{flex:1}.restaurant-image{height:190px}.menu-items{padding:4px 15px}.menu-head{min-height:130px}}
    @media(max-width:520px){.division-overview{padding-top:28px}.division-gallery{grid-template-columns:1fr 1fr;gap:8px;margin-bottom:32px}.division-gallery figure{height:135px}.division-gallery figure:first-child{grid-column:1/-1;height:180px}.definition-card{padding:18px}.tier-card dl div{grid-template-columns:120px 1fr}.india-table{padding:18px 14px}.region-grid{grid-template-columns:1fr 1fr;gap:8px}.region-card{min-height:145px;padding:12px}}
  `]
})
export class FoodComponent {
  readonly platform = inject(KenkeenPlatformService);
  readonly ordering = inject(FoodOrderingService);
  readonly categories = FOOD_CATEGORIES;
  readonly activeCuisine = signal('All');
  readonly selectedRestaurant = signal<FoodRestaurant | null>(null);
  readonly cartOpen = signal(false);
  foodPreference: 'all' | 'veg' | 'nonveg' = 'all';
  searchText = '';
  minRating = 0;
  readonly notice = signal('');
  readonly gallery: { src: string; alt: string; caption: string }[] = [
    { src: 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85', alt: 'A colourful freshly prepared meal', caption: 'Freshly prepared' },
    { src: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=85', alt: 'A generous spread of food on a table', caption: 'Made for sharing' },
    { src: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=900&q=85', alt: 'A vibrant salad made with fresh ingredients', caption: 'Discover something new' }
  ];
  readonly regionalFavourites = [
    { origin: 'Karnataka', dish: 'Mysore masala dosa', description: 'A crisp fermented-rice crepe with a spiced potato filling, commonly served with chutney and sambar.' },
    { origin: 'Hyderabad, Telangana', dish: 'Hyderabadi dum biryani', description: 'Fragrant basmati rice and seasoned ingredients cooked together in the dum style.' },
    { origin: 'Kerala', dish: 'Appam & vegetable stew', description: 'Soft, lacy rice-and-coconut pancakes paired with a gently spiced coconut-milk stew.' },
    { origin: 'Mumbai, Maharashtra', dish: 'Pav bhaji', description: 'A well-loved street-food plate of spiced mashed vegetables served with buttered bread rolls.' },
    { origin: 'Amritsar, Punjab', dish: 'Chole kulche', description: 'Tangy chickpea curry served with soft leavened flatbread, often finished with onion and pickle.' },
    { origin: 'Rajasthan', dish: 'Dal baati churma', description: 'A classic combination of baked wheat baati, lentil dal and sweet, crumbly churma.' }
  ];
  readonly hospitalityTiers: { name: string; level: string; meal: string; preparation: string; support: string }[] = [
    { name: 'Budget', level: 'Low comfort', meal: 'Everyday favourites and value meals', preparation: 'Standard preparation and packaging', support: 'Regular delivery and order updates' },
    { name: 'Standard', level: 'Mid comfort', meal: 'Wider menus and freshly prepared choices', preparation: 'Careful packing to help keep food fresh', support: 'Reliable delivery with order assistance' },
    { name: 'Luxury', level: 'High comfort', meal: 'Premium menus and chef-led specials', preparation: 'Restaurant-grade presentation and insulated packing', support: 'Priority delivery and attentive support' }
  ];
  // readonly cuisines = ['All', 'South Indian', 'North Indian', 'Biryani', 'Cafe', 'Chinese', 'Desserts'];
  readonly cuisines = [
  'All',
  'South Indian',
  'North Indian',
  'Biryani',
  'Street Food',
  'Seafood',
  'Chinese',
  'Italian',
  'Asian',
  'Mexican',
  'Lebanese',
  'Fast Food',
  'Healthy',
  'Cafe',
  'Desserts',
  'Beverages'
];
  readonly foodPreferences: ('all' | 'veg' | 'nonveg')[] = ['all', 'veg', 'nonveg'];
  // readonly restaurants: Restaurant[] = [
  //   { name: 'Namma Oota', cuisine: 'South Indian · Karnataka', rating: 4.8, eta: '25–30 min', fee: 29, image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=85', popular: ['Masala dosa', 'Filter coffee'], menu: [{ name: 'Mysore masala dosa', description: 'Crisp dosa · house potato palya · chutney', price: 180, veg: true }, { name: 'Ghee podi idli', description: 'Soft idlis · warm ghee · house podi', price: 145, veg: true }, { name: 'Mini thatte idli', description: 'Steamed rice cakes · coconut chutney', price: 120, veg: true }] },
  //   { name: 'The Biryani Room', cuisine: 'Biryani · North Indian', rating: 4.7, eta: '30–35 min', fee: 35, image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=900&q=85', popular: ['Dum biryani', 'Kebabs'], menu: [{ name: 'Hyderabadi chicken dum', description: 'Long grain basmati · slow cooked · raita', price: 289, veg: false }, { name: 'Paneer tikka biryani', description: 'Smoky paneer · saffron rice · salan', price: 249, veg: true }, { name: 'Gulab jamun', description: 'Two warm khoya dumplings', price: 99, veg: true }] },
  //   { name: 'Olive & Oak Cafe', cuisine: 'Cafe · Continental', rating: 4.6, eta: '20–25 min', fee: 25, image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=85', popular: ['Sourdough toast', 'Cold brew'], menu: [{ name: 'Truffle mushroom toast', description: 'Sourdough · mushrooms · parmesan', price: 245, veg: true }, { name: 'Classic chicken burger', description: 'Grilled chicken · house sauce · fries', price: 295, veg: false }, { name: 'Cold brew', description: '18-hour steep · served chilled', price: 145, veg: true }] },
  //   { name: 'Wok This Way', cuisine: 'Chinese · Asian', rating: 4.5, eta: '35–40 min', fee: 39, image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=85', popular: ['Hakka noodles', 'Dumplings'], menu: [{ name: 'Chilli garlic noodles', description: 'Wok tossed · greens · chilli oil', price: 210, veg: true }, { name: 'Chicken momos', description: 'Steamed · house chilli dip', price: 225, veg: false }, { name: 'Crispy lotus stem', description: 'Honey chilli glaze · sesame', price: 195, veg: true }] },
  //   { name: 'Saffron Table', cuisine: 'North Indian · Mughlai', rating: 4.9, eta: '35–40 min', fee: 29, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85', popular: ['Dal makhani', 'Butter chicken'], menu: [{ name: 'Dal makhani', description: 'Slow simmered overnight · cream', price: 260, veg: true }, { name: 'Butter chicken', description: 'Tandoor roasted · rich makhani sauce', price: 345, veg: false }, { name: 'Garlic naan', description: 'Tandoor baked · garlic butter', price: 75, veg: true }] },
  //   { name: 'Sugar & Soul', cuisine: 'Desserts · Cafe', rating: 4.7, eta: '20–25 min', fee: 25, image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=900&q=85', popular: ['Cheesecake', 'Brownies'], menu: [{ name: 'Baked cheesecake', description: 'New York style · berry compote', price: 220, veg: true }, { name: 'Double chocolate brownie', description: 'Fudgy centre · walnut · sea salt', price: 160, veg: true }, { name: 'Tiramisu cup', description: 'Espresso · mascarpone · cocoa', price: 195, veg: true }] }
  // ];
  static readonly restaurantData: FoodRestaurant[] = [
  {
    name: 'Namma Oota',
    cuisine: 'South Indian · Karnataka',
    rating: 4.8,
    eta: '25–30 min',
    fee: 29,
    image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=85',
    popular: ['Masala dosa', 'Filter coffee'],
    menu: [
      { name: 'Mysore masala dosa', description: 'Crisp dosa · house potato palya · chutney', price: 180, veg: true },
      { name: 'Ghee podi idli', description: 'Soft idlis · warm ghee · house podi', price: 145, veg: true },
      { name: 'Mini thatte idli', description: 'Steamed rice cakes · coconut chutney', price: 120, veg: true }
    ]
  },
  {
    name: 'The Biryani Room',
    cuisine: 'Biryani · North Indian',
    rating: 4.7,
    eta: '30–35 min',
    fee: 35,
    image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=900&q=85',
    popular: ['Dum biryani', 'Kebabs'],
    menu: [
      { name: 'Hyderabadi chicken dum', description: 'Long grain basmati · slow cooked · raita', price: 289, veg: false },
      { name: 'Paneer tikka biryani', description: 'Smoky paneer · saffron rice · salan', price: 249, veg: true },
      { name: 'Gulab jamun', description: 'Two warm khoya dumplings', price: 99, veg: true }
    ]
  },
  {
    name: 'Olive & Oak Cafe',
    cuisine: 'Cafe · Continental',
    rating: 4.6,
    eta: '20–25 min',
    fee: 25,
    image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=85',
    popular: ['Sourdough toast', 'Cold brew'],
    menu: [
      { name: 'Truffle mushroom toast', description: 'Sourdough · mushrooms · parmesan', price: 245, veg: true },
      { name: 'Classic chicken burger', description: 'Grilled chicken · house sauce · fries', price: 295, veg: false },
      { name: 'Cold brew', description: '18-hour steep · served chilled', price: 145, veg: true }
    ]
  },
  {
    name: 'Wok This Way',
    cuisine: 'Chinese · Asian',
    rating: 4.5,
    eta: '35–40 min',
    fee: 39,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=85',
    popular: ['Hakka noodles', 'Dumplings'],
    menu: [
      { name: 'Chilli garlic noodles', description: 'Wok tossed · greens · chilli oil', price: 210, veg: true },
      { name: 'Chicken momos', description: 'Steamed · house chilli dip', price: 225, veg: false },
      { name: 'Crispy lotus stem', description: 'Honey chilli glaze · sesame', price: 195, veg: true }
    ]
  },
  {
    name: 'Saffron Table',
    cuisine: 'North Indian · Mughlai',
    rating: 4.9,
    eta: '35–40 min',
    fee: 29,
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85',
    popular: ['Dal makhani', 'Butter chicken'],
    menu: [
      { name: 'Dal makhani', description: 'Slow simmered overnight · cream', price: 260, veg: true },
      { name: 'Butter chicken', description: 'Tandoor roasted · rich makhani sauce', price: 345, veg: false },
      { name: 'Garlic naan', description: 'Tandoor baked · garlic butter', price: 75, veg: true }
    ]
  },
  {
    name: 'Sugar & Soul',
    cuisine: 'Desserts · Cafe',
    rating: 4.7,
    eta: '20–25 min',
    fee: 25,
    image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=900&q=85',
    popular: ['Cheesecake', 'Brownies'],
    menu: [
      { name: 'Baked cheesecake', description: 'New York style · berry compote', price: 220, veg: true },
      { name: 'Double chocolate brownie', description: 'Fudgy centre · walnut · sea salt', price: 160, veg: true },
      { name: 'Tiramisu cup', description: 'Espresso · mascarpone · cocoa', price: 195, veg: true }
    ]
  },
  {
    name: 'Coastal Spice',
    cuisine: 'Seafood · Mangalorean',
    rating: 4.8,
    eta: '35–45 min',
    fee: 39,
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=85',
    popular: ['Chicken ghee roast', 'Neer dosa'],
    menu: [
      { name: 'Chicken ghee roast', description: 'Kundapur spices · roasted in pure ghee', price: 325, veg: false },
      { name: 'Neer dosa (4 pcs)', description: 'Lacy rice crepes · coconut milk chutney', price: 110, veg: true },
      { name: 'Anjal tawa fry', description: 'Kingfish slice · red chilli masala · lemon', price: 410, veg: false }
    ]
  },
  {
    name: 'Bombay Chaat House',
    cuisine: 'Street Food · Chaat',
    rating: 4.6,
    eta: '20–25 min',
    fee: 19,
    image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85',
    popular: ['Pani puri', 'Pav bhaji'],
    menu: [
      { name: 'Butter pav bhaji', description: 'Spiced mashed veggies · toasted ladi pav', price: 165, veg: true },
      { name: 'Dahi puri platter', description: 'Crisp puris · chilled yogurt · tamarind chutney', price: 120, veg: true },
      { name: 'Vada pav duo', description: 'Spiced potato fritter · dry garlic chutney', price: 95, veg: true }
    ]
  },
  {
    name: 'La Piazza Woodfire',
    cuisine: 'Italian · Pizza',
    rating: 4.7,
    eta: '30–40 min',
    fee: 35,
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=85',
    popular: ['Margherita pizza', 'Pesto pasta'],
    menu: [
      { name: 'Classic margherita (11")', description: 'San Marzano tomato · fresh mozzarella · basil', price: 340, veg: true },
      { name: 'Smoked chicken pepperoni', description: 'Woodfired crust · mozzarella · jalapeños', price: 420, veg: false },
      { name: 'Penne basil pesto', description: 'Creamy pine nut pesto · cherry tomatoes · parmesan', price: 310, veg: true }
    ]
  },
  {
    name: 'Taco Fiesta',
    cuisine: 'Mexican · Tex-Mex',
    rating: 4.5,
    eta: '25–35 min',
    fee: 29,
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=900&q=85',
    popular: ['Burrito bowl', 'Loaded nachos'],
    menu: [
      { name: 'Chipotle paneer burrito bowl', description: 'Cilantro rice · black beans · salsa · sour cream', price: 275, veg: true },
      { name: 'Grilled chicken soft tacos', description: 'Three corn tortillas · pico de gallo · guacamole', price: 295, veg: false },
      { name: 'Loaded cheese nachos', description: 'Tortilla chips · warm queso · olives · jalapeños', price: 225, veg: true }
    ]
  },
  {
    name: 'Green Bowl Kitchen',
    cuisine: 'Healthy · Salads',
    rating: 4.8,
    eta: '20–30 min',
    fee: 25,
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85',
    popular: ['Quinoa salad', 'Avocado toast'],
    menu: [
      { name: 'Mediterranean quinoa bowl', description: 'Tri-color quinoa · feta · olives · lemon herb dressing', price: 265, veg: true },
      { name: 'Herb grilled chicken salad', description: 'Baby spinach · avocado · roasted seeds · vinaigrette', price: 310, veg: false },
      { name: 'Cold-pressed green detox', description: 'Kale · cucumber · green apple · ginger', price: 155, veg: true }
    ]
  },
  {
    name: 'Malabar Express',
    cuisine: 'Kerala · South Indian',
    rating: 4.7,
    eta: '30–40 min',
    fee: 35,
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=85',
    popular: ['Malabar parotta', 'Appam & stew'],
    menu: [
      { name: 'Appam with veg stew', description: 'Two fluffy hoppers · coconut milk vegetable stew', price: 195, veg: true },
      { name: 'Malabar chicken curry & parotta', description: 'Flaky layered parottas · roasted coconut gravy', price: 285, veg: false },
      { name: 'Avial & matta rice meal', description: 'Red rice · mixed veggies in coconut · papadam', price: 220, veg: true }
    ]
  },
  {
    name: 'Pind Da Swad',
    cuisine: 'Punjabi · Tandoor',
    rating: 4.6,
    eta: '30–40 min',
    fee: 29,
    image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=85',
    popular: ['Chole bhature', 'Paneer tikka'],
    menu: [
      { name: 'Amritsari chole bhature', description: 'Spiced chickpea curry · two fluffy bhature · pickle', price: 190, veg: true },
      { name: 'Tandoori soya chaap', description: 'Chargrilled · mint chutney · pickled onions', price: 235, veg: true },
      { name: 'Patiala lassi', description: 'Thick churned sweet yogurt · malai topping', price: 115, veg: true }
    ]
  },
  {
    name: 'Tokyo Bento & Ramen',
    cuisine: 'Japanese · Asian',
    rating: 4.8,
    eta: '35–45 min',
    fee: 45,
    image: 'https://images.unsplash.com/photo-1557872943-16a5ac26437e?auto=format&fit=crop&w=900&q=85',
    popular: ['Miso ramen', 'Sushi rolls'],
    menu: [
      { name: 'Spicy chicken tonkotsu ramen', description: 'Rich broth · handmade noodles · soft egg · nori', price: 395, veg: false },
      { name: 'Crispy avocado uramaki (8 pcs)', description: 'Sushi rice · avocado · cucumber · toasted sesame', price: 345, veg: true },
      { name: 'Pan-seared veg gyoza', description: 'Six dumplings · soy ginger dipping sauce', price: 240, veg: true }
    ]
  },
  {
    name: 'Royal Thali Ghar',
    cuisine: 'Rajasthani · Gujarati',
    rating: 4.7,
    eta: '30–35 min',
    fee: 29,
    image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=900&q=85',
    popular: ['Maharaja thali', 'Dal baati churma'],
    menu: [
      { name: 'Dal baati churma', description: 'Baked wheat baatis · panchmel dal · sweet churma', price: 275, veg: true },
      { name: 'Gatte ki sabzi & phulka', description: 'Gram flour dumplings in yogurt gravy · 4 rotis', price: 215, veg: true },
      { name: 'Kesar chaas', description: 'Chilled spiced buttermilk · roasted cumin · saffron', price: 85, veg: true }
    ]
  },
  {
    name: 'Smash & Stack Burgers',
    cuisine: 'American · Fast Food',
    rating: 4.5,
    eta: '25–30 min',
    fee: 25,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85',
    popular: ['Double smash burger', 'Peri-peri fries'],
    menu: [
      { name: 'Double chicken smash burger', description: 'Seared patties · cheddar · caramelized onions · brioche', price: 285, veg: false },
      { name: 'Crispy paneer crunch burger', description: 'Spiced paneer patty · chipotle mayo · lettuce', price: 235, veg: true },
      { name: 'Peri-peri crinkle fries', description: 'Crispy fries · house peri-peri seasoning · cheese dip', price: 135, veg: true }
    ]
  },
  {
    name: 'Al-Baik Shawarma & Grill',
    cuisine: 'Lebanese · Arabian',
    rating: 4.6,
    eta: '25–35 min',
    fee: 29,
    image: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=900&q=85',
    popular: ['Chicken shawarma', 'Hummus platter'],
    menu: [
      { name: 'Classic chicken shawarma roll', description: 'Spit-roasted chicken · toum garlic sauce · kuboos', price: 175, veg: false },
      { name: 'Falafel & hummus pita wrap', description: 'Crispy chickpea falafel · tahini · pickled turnips', price: 165, veg: true },
      { name: 'Mezze platter', description: 'Hummus · baba ganoush · falafel · warm pita', price: 280, veg: true }
    ]
  },
  {
    name: 'Donne Biryani Mane',
    cuisine: 'Karnataka · Biryani',
    rating: 4.8,
    eta: '25–35 min',
    fee: 29,
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=85',
    popular: ['Nati chicken biryani', 'Kshatriya kabab'],
    menu: [
      { name: 'Nati style chicken donne biryani', description: 'Jeera samba rice · fresh coriander masala · raita', price: 255, veg: false },
      { name: 'Mutton donne biryani', description: 'Tender mutton · aromatic seeraga samba · sherva', price: 335, veg: false },
      { name: 'Mushroom pepper dry', description: 'Button mushrooms · crushed black pepper · curry leaves', price: 195, veg: true }
    ]
  },
  {
    name: 'Bangkok Street Wok',
    cuisine: 'Thai · Southeast Asian',
    rating: 4.7,
    eta: '35–45 min',
    fee: 39,
    image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?auto=format&fit=crop&w=900&q=85',
    popular: ['Pad Thai', 'Thai green curry'],
    menu: [
      { name: 'Veg Pad Thai noodles', description: 'Flat rice noodles · tamarind glaze · crushed peanuts', price: 265, veg: true },
      { name: 'Thai green curry with jasmine rice', description: 'Coconut milk · Thai basil · chicken · steamed rice', price: 325, veg: false },
      { name: 'Mango sticky rice', description: 'Sweet coconut sticky rice · fresh Alphonso slices', price: 210, veg: true }
    ]
  },
  {
    name: 'Chai & Samosa Co.',
    cuisine: 'Beverages · Snacks',
    rating: 4.6,
    eta: '15–25 min',
    fee: 15,
    image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=900&q=85',
    popular: ['Adrak chai flask', 'Punjabi samosa'],
    menu: [
      { name: 'Adrak elaichi chai (Serves 2)', description: 'Fresh ginger & cardamom tea in insulated flask', price: 125, veg: true },
      { name: 'Aloo matar samosa (2 pcs)', description: 'Flaky pastry · spiced potato filling · tamarind chutney', price: 80, veg: true },
      { name: 'Bun maska', description: 'Soft sweet bun · generous whipped white butter', price: 75, veg: true }
    ]
  },
  {
    name: 'Gelato & Waffle Bar',
    cuisine: 'Ice Cream · Desserts',
    rating: 4.8,
    eta: '20–30 min',
    fee: 25,
    image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=900&q=85',
    popular: ['Belgian waffle', 'Hazelnut gelato'],
    menu: [
      { name: 'Belgian dark chocolate waffle', description: 'Crisp waffle · melted couverture chocolate · vanilla scoop', price: 210, veg: true },
      { name: 'Roasted hazelnut gelato tub', description: 'Artisanal Italian gelato · roasted Piedmont hazelnuts', price: 245, veg: true },
      { name: 'Biscoff lotus sundae', description: 'Vanilla bean gelato · Biscoff spread · biscuit crumble', price: 230, veg: true }
    ]
  }
];

  readonly restaurants = FoodComponent.restaurantData;
  readonly cartItems = this.ordering.cartItems;
  readonly cartCount = this.ordering.count;
  readonly subtotal = this.ordering.subtotal;
  readonly deliveryFee = this.ordering.deliveryFee;
  readonly taxes = this.ordering.taxes;
  readonly cartTotal = this.ordering.total;

  filteredRestaurants(): FoodRestaurant[] {
    const term = this.searchText.toLowerCase().trim();
    return this.restaurants.filter((restaurant) => (this.activeCuisine() === 'All' || restaurant.cuisine.toLowerCase().includes(this.activeCuisine().toLowerCase())) &&
      restaurant.rating >= Number(this.minRating) && (!term || `${restaurant.name} ${restaurant.cuisine} ${restaurant.popular.join(' ')} ${restaurant.menu.map((item) => item.name).join(' ')}`.toLowerCase().includes(term)) &&
      (this.foodPreference === 'all' || restaurant.menu.some((item) => this.foodPreference === 'veg' ? item.veg : !item.veg)));
  }
  openRestaurant(restaurant: FoodRestaurant): void { this.selectedRestaurant.set(restaurant); }
  slug(value: string): string { return foodSlug(value); }
  addToCart(item: FoodMenuItem, restaurant: FoodRestaurant): void {
    if (!this.ordering.addItem(item, restaurant)) {
      this.notice.set(`Your cart has items from ${this.cartItems()[0].restaurantName}. Finish or clear that order before choosing another restaurant.`);
      window.setTimeout(() => this.notice.set(''), 3500);
      return;
    }
    this.notice.set(`${item.name} added to your cart.`);
    window.setTimeout(() => this.notice.set(''), 2000);
  }
  changeQuantity(id: string, delta: number): void {
    this.ordering.changeQuantity(id, delta);
  }
  placeFoodOrder(restaurant: FoodRestaurant): void { this.selectedRestaurant.set(null); this.cartOpen.set(true); this.notice.set(`${restaurant.name} cart ready to review.`); window.setTimeout(() => this.notice.set(''), 2500); }
}
