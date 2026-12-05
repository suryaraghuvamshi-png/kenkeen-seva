import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, RouterLink, Routes } from '@angular/router';
import { map } from 'rxjs';
import { KenkeenOrder, KenkeenPlatformService } from '../shared/kenkeen-platform.service';
import {
  FOOD_CATEGORIES,
  FoodCategory,
  FoodMenuItem,
  FoodOrderingService,
  FoodRestaurant,
  FoodComponent,
  foodSlug
} from './food.component';

function restaurantsForCategory(category: FoodCategory): FoodRestaurant[] {
  return FoodComponent.restaurantData.filter((restaurant) => {
    const cuisine = restaurant.cuisine.toLowerCase();
    return category.terms.some((term) => cuisine.includes(term));
  });
}

function restaurantForSlug(slug: string): FoodRestaurant | undefined {
  return FoodComponent.restaurantData.find((restaurant) => foodSlug(restaurant.name) === slug);
}

function dishForSlug(restaurant: FoodRestaurant | undefined, slug: string): FoodMenuItem | undefined {
  return restaurant?.menu.find((item) => foodSlug(item.name) === slug);
}

function dishPhoto(item: FoodMenuItem, restaurant: FoodRestaurant): string {
  const name = item.name.toLowerCase();
  const photos: { terms: string[]; src: string }[] = [
    { terms: ['dosa', 'idli', 'appam'], src: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=1200&q=90' },
    { terms: ['biryani'], src: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=90' },
    { terms: ['burger', 'fries'], src: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=90' },
    { terms: ['pizza', 'pasta'], src: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=90' },
    { terms: ['noodle', 'ramen', 'momo', 'dumpling', 'sushi'], src: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1200&q=90' },
    { terms: ['salad', 'quinoa', 'bowl'], src: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=90' },
    { terms: ['taco', 'nacho', 'burrito'], src: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=1200&q=90' },
    { terms: ['shawarma', 'hummus', 'falafel', 'mezze'], src: 'https://images.unsplash.com/photo-1529006557810-274b9b2fc783?auto=format&fit=crop&w=1200&q=90' },
    { terms: ['dessert', 'waffle', 'gelato', 'cheesecake', 'brownie', 'sundae', 'tiramisu'], src: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=1200&q=90' },
    { terms: ['seafood', 'fish', 'kingfish'], src: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=1200&q=90' },
    { terms: ['chai', 'tea', 'coffee'], src: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=1200&q=90' }
  ];
  return photos.find((photo) => photo.terms.some((term) => name.includes(term)))?.src ?? restaurant.image;
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <main class="food-page">
      <section class="food-page-hero">
        <div class="food-page-wrap">
          <a class="food-back" routerLink="/food">← Kenkeen Table</a>
          <span class="food-eyebrow">PICK A CRAVING</span>
          <h1>Find a flavour<br><em>to fall for.</em></h1>
          <p>From regional comfort food to a sweet finish, explore every sample menu category in one place.</p>
        </div>
      </section>
      <section class="food-page-wrap food-content">
        <div class="food-page-heading"><div><span class="food-eyebrow">THE MENU, YOUR WAY</span><h2>Explore all categories</h2></div><a class="food-text-link" routerLink="/food/restaurants">Browse restaurants →</a></div>
        <div class="food-category-page-grid">
          <a class="food-category-page-card" *ngFor="let category of categories" [routerLink]="['/food/category', category.slug]">
            <img [src]="category.image" [alt]="category.imageAlt" loading="lazy">
            <div><span>{{ restaurantsFor(category).length }} sample menus</span><h3>{{ category.name }}</h3><p>{{ category.description }}</p><b>Explore category <span aria-hidden="true">→</span></b></div>
          </a>
        </div>
        <p class="food-demo-note">Menus, restaurant names, ratings and availability are illustrative previews, not live listings.</p>
      </section>
    </main>
  `,
  styles: [`
    .food-page{--food-ink:#17231d;--food-muted:#66746c;--food-accent:#bb702f;--food-line:#e9e6df;background:#fcfbf8;color:var(--food-ink);min-height:60vh}
    .food-page-wrap{width:min(1160px,calc(100% - 40px));margin-inline:auto}
    .food-page-hero{background:radial-gradient(circle at 82% 18%,#465e4d 0,transparent 35%),linear-gradient(115deg,#11251f,#19352c 65%,#253b31);color:#fff;padding:44px 0 56px}
    .food-back{display:inline-block;margin-bottom:26px;color:#e5e9e4;font-size:12px;font-weight:700;text-decoration:none}
    .food-eyebrow{display:block;color:#a3662b;font-size:10px;font-weight:800;letter-spacing:.15em;text-transform:uppercase}
    .food-page-hero .food-eyebrow{color:#e6c46c}
    .food-page-hero h1{margin:13px 0;color:#fff;font:600 clamp(38px,5vw,62px)/1.07 var(--serif,Georgia,serif);letter-spacing:-.03em}
    .food-page-hero h1 em{color:#e6c46c;font-style:normal}
    .food-page-hero p{max-width:560px;color:#d4ddd6;font-size:14px;line-height:1.75}
    .food-content{padding-block:52px 80px}
    .food-page-heading{display:flex;align-items:end;justify-content:space-between;gap:20px;margin-bottom:22px}
    .food-page-heading h2{margin:7px 0 0;font:600 clamp(25px,3vw,34px)/1.2 var(--serif,Georgia,serif)}
    .food-text-link{color:#9e6128;font-size:12px;font-weight:800;text-decoration:none}
    .food-category-page-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
    .food-category-page-card{overflow:hidden;border:1px solid var(--food-line);border-radius:12px;background:#fff;color:inherit;text-decoration:none;box-shadow:0 6px 22px #17231d08;transition:transform .2s,box-shadow .2s}
    .food-category-page-card:hover{transform:translateY(-4px);box-shadow:0 15px 32px #17231d15}
    .food-category-page-card img{width:100%;height:185px;object-fit:cover;transition:transform .35s}
    .food-category-page-card:hover img{transform:scale(1.035)}
    .food-category-page-card>div{padding:17px}
    .food-category-page-card>div>span{color:#997945;font-size:9px;font-weight:800;letter-spacing:.08em;text-transform:uppercase}
    .food-category-page-card h3{margin:7px 0;color:#1b2b21;font:600 19px var(--serif,Georgia,serif)}
    .food-category-page-card p{min-height:38px;margin:0;color:var(--food-muted);font-size:11px;line-height:1.65}
    .food-category-page-card b{display:block;margin-top:14px;color:#a96125;font-size:10px}
    .food-demo-note{margin-top:22px;border-radius:7px;background:#f5f0e5;padding:12px 14px;color:#74694e;font-size:10px;line-height:1.6}
    @media(max-width:850px){.food-category-page-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:540px){.food-page-wrap{width:calc(100% - 30px)}.food-content{padding-block:38px 55px}.food-page-heading{align-items:flex-start;flex-direction:column}.food-category-page-grid{grid-template-columns:1fr}.food-category-page-card img{height:200px}}
  `]
})
export class FoodCategoriesPageComponent {
  readonly categories = FOOD_CATEGORIES;
  restaurantsFor(category: FoodCategory): FoodRestaurant[] {
    return restaurantsForCategory(category);
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <main class="food-page" *ngIf="category() as category; else missingCategory">
      <section class="food-category-hero" [style.background-image]="'linear-gradient(90deg,#11251fe8,#11251f75),url(' + category.image + ')'">
        <div class="food-page-wrap">
          <a class="food-back" routerLink="/food/categories">← All categories</a>
          <span class="food-eyebrow">KENKEEN TABLE · FOOD CATEGORY</span>
          <h1>{{ category.name }}<br><em>made memorable.</em></h1>
          <p>{{ category.description }}</p>
        </div>
      </section>
      <section class="food-page-wrap food-content">
        <div class="food-page-heading"><div><span class="food-eyebrow">GOOD THINGS NEAR YOU</span><h2>{{ restaurants().length }} sample menus to explore</h2></div><a class="food-text-link" routerLink="/food/categories">All categories →</a></div>
        <div class="food-restaurant-grid" *ngIf="restaurants().length; else noCategoryRestaurants">
          <a class="food-restaurant-card" *ngFor="let restaurant of restaurants()" [routerLink]="['/food/restaurants', slug(restaurant.name)]">
            <img [src]="restaurant.image" [alt]="restaurant.name + ' menu and dishes'" loading="lazy">
            <div class="food-restaurant-info"><span class="food-rating">★ {{ restaurant.rating }}</span><h3>{{ restaurant.name }}</h3><p>{{ restaurant.cuisine }}</p><div><span>{{ restaurant.eta }}</span><span>Delivery ₹{{ restaurant.fee }}</span></div></div>
          </a>
        </div>
        <ng-template #noCategoryRestaurants><p class="food-empty">No sample restaurants are listed for this category yet.</p></ng-template>
        <p class="food-demo-note">These restaurant names, menus, delivery estimates and prices are sample content only.</p>
      </section>
    </main>
    <ng-template #missingCategory><main class="food-page"><section class="food-empty-page"><h1>We couldn't find that category.</h1><a routerLink="/food/categories">Browse every category →</a></section></main></ng-template>
  `,
  styles: [`
    .food-page{--food-ink:#17231d;--food-muted:#66746c;--food-accent:#bb702f;--food-line:#e9e6df;background:#fcfbf8;color:var(--food-ink);min-height:60vh}
    .food-page-wrap{width:min(1160px,calc(100% - 40px));margin-inline:auto}
    .food-category-hero{min-height:350px;display:flex;align-items:center;background-position:center;background-size:cover;color:#fff;padding:50px 0}
    .food-back{display:inline-block;margin-bottom:26px;color:#e5e9e4;font-size:12px;font-weight:700;text-decoration:none}
    .food-eyebrow{display:block;color:#a3662b;font-size:10px;font-weight:800;letter-spacing:.15em;text-transform:uppercase}
    .food-category-hero .food-eyebrow{color:#e6c46c}
    .food-category-hero h1{margin:13px 0;color:#fff;font:600 clamp(38px,5vw,62px)/1.07 var(--serif,Georgia,serif)}
    .food-category-hero h1 em{color:#e6c46c;font-style:normal}
    .food-category-hero p{max-width:540px;color:#edf0eb;font-size:14px;line-height:1.75}
    .food-content{padding-block:48px 75px}
    .food-page-heading{display:flex;align-items:end;justify-content:space-between;gap:20px;margin-bottom:22px}
    .food-page-heading h2{margin:7px 0 0;font:600 clamp(23px,3vw,32px)/1.2 var(--serif,Georgia,serif)}
    .food-text-link{color:#9e6128;font-size:12px;font-weight:800;text-decoration:none}
    .food-restaurant-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
    .food-restaurant-card{overflow:hidden;border:1px solid var(--food-line);border-radius:12px;background:#fff;color:inherit;text-decoration:none;box-shadow:0 6px 22px #17231d08;transition:transform .2s,box-shadow .2s}
    .food-restaurant-card:hover{transform:translateY(-4px);box-shadow:0 15px 32px #17231d15}
    .food-restaurant-card img{width:100%;height:190px;object-fit:cover;transition:transform .35s}
    .food-restaurant-card:hover img{transform:scale(1.035)}
    .food-restaurant-info{position:relative;padding:16px}
    .food-rating{position:absolute;top:15px;right:15px;border-radius:20px;background:#fbf4df;padding:5px 8px;color:#866a1d;font-size:10px;font-weight:800}
    .food-restaurant-info h3{margin:0 85px 5px 0;color:#1b2b21;font:600 18px var(--serif,Georgia,serif)}
    .food-restaurant-info p{margin:0;color:var(--food-muted);font-size:11px}
    .food-restaurant-info>div{display:flex;justify-content:space-between;gap:8px;margin-top:15px;border-top:1px solid var(--food-line);padding-top:11px;color:#66746c;font-size:10px}
    .food-demo-note{margin-top:22px;border-radius:7px;background:#f5f0e5;padding:12px 14px;color:#74694e;font-size:10px;line-height:1.6}
    .food-empty{border:1px dashed #d9d4c8;border-radius:10px;padding:35px;text-align:center;color:#66746c}
    .food-empty-page{width:min(700px,calc(100% - 36px));margin:0 auto;padding:100px 0;text-align:center}
    .food-empty-page h1{font:600 34px var(--serif,Georgia,serif)}
    .food-empty-page a{color:#a96125;font-weight:800;text-decoration:none}
    @media(max-width:850px){.food-restaurant-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:560px){.food-page-wrap{width:calc(100% - 30px)}.food-category-hero{min-height:300px}.food-content{padding-block:36px 55px}.food-page-heading{align-items:flex-start;flex-direction:column}.food-restaurant-grid{grid-template-columns:1fr}.food-restaurant-card img{height:215px}}
  `]
})
export class FoodCategoryPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly slugValue = toSignal(this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')), {
    initialValue: this.route.snapshot.paramMap.get('slug') ?? ''
  });
  readonly category = computed(() => FOOD_CATEGORIES.find((item) => item.slug === this.slugValue()));
  readonly restaurants = computed(() => this.category() ? restaurantsForCategory(this.category()!) : []);

  slug(name: string): string {
    return foodSlug(name);
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <main class="food-page">
      <section class="food-page-hero">
        <div class="food-page-wrap">
          <a class="food-back" routerLink="/food">← Kenkeen Table</a>
          <span class="food-eyebrow">SAMPLE RESTAURANTS · {{ platform.selectedCity() }}</span>
          <h1>Good places<br><em>to start.</em></h1>
          <p>Browse sample restaurant menus, explore the dishes and build a cart from one kitchen at a time.</p>
        </div>
      </section>
      <section class="food-page-wrap food-content">
        <div class="food-page-heading"><div><span class="food-eyebrow">THE NEIGHBOURHOOD TABLE</span><h2>All sample restaurants</h2></div><a class="food-text-link" routerLink="/food/categories">Browse categories →</a></div>
        <div class="food-restaurant-grid">
          <a class="food-restaurant-card" *ngFor="let restaurant of restaurants" [routerLink]="['/food/restaurants', slug(restaurant.name)]">
            <img [src]="restaurant.image" [alt]="restaurant.name + ' menu and dishes'" loading="lazy">
            <div class="food-restaurant-info"><span class="food-rating">★ {{ restaurant.rating }}</span><h3>{{ restaurant.name }}</h3><p>{{ restaurant.cuisine }}</p><div><span>{{ restaurant.eta }}</span><span>Delivery ₹{{ restaurant.fee }}</span></div></div>
          </a>
        </div>
        <p class="food-demo-note">Names, ratings, delivery estimates, menus and prices are examples for preview only.</p>
      </section>
    </main>
  `,
  styles: [`
    .food-page{--food-muted:#66746c;--food-line:#e9e6df;background:#fcfbf8;color:#17231d;min-height:60vh}
    .food-page-wrap{width:min(1160px,calc(100% - 40px));margin-inline:auto}
    .food-page-hero{background:linear-gradient(115deg,#11251f,#19352c 65%,#253b31);color:#fff;padding:44px 0 56px}
    .food-back{display:inline-block;margin-bottom:26px;color:#e5e9e4;font-size:12px;font-weight:700;text-decoration:none}
    .food-eyebrow{display:block;color:#a3662b;font-size:10px;font-weight:800;letter-spacing:.15em;text-transform:uppercase}
    .food-page-hero .food-eyebrow{color:#e6c46c}
    .food-page-hero h1{margin:13px 0;color:#fff;font:600 clamp(38px,5vw,62px)/1.07 var(--serif,Georgia,serif)}
    .food-page-hero h1 em{color:#e6c46c;font-style:normal}
    .food-page-hero p{max-width:560px;color:#d4ddd6;font-size:14px;line-height:1.75}
    .food-content{padding-block:48px 75px}
    .food-page-heading{display:flex;align-items:end;justify-content:space-between;gap:20px;margin-bottom:22px}
    .food-page-heading h2{margin:7px 0 0;font:600 clamp(23px,3vw,32px)/1.2 var(--serif,Georgia,serif)}
    .food-text-link{color:#9e6128;font-size:12px;font-weight:800;text-decoration:none}
    .food-restaurant-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
    .food-restaurant-card{overflow:hidden;border:1px solid var(--food-line);border-radius:12px;background:#fff;color:inherit;text-decoration:none;box-shadow:0 6px 22px #17231d08;transition:transform .2s,box-shadow .2s}
    .food-restaurant-card:hover{transform:translateY(-4px);box-shadow:0 15px 32px #17231d15}
    .food-restaurant-card img{width:100%;height:190px;object-fit:cover;transition:transform .35s}
    .food-restaurant-card:hover img{transform:scale(1.035)}
    .food-restaurant-info{position:relative;padding:16px}
    .food-rating{position:absolute;top:15px;right:15px;border-radius:20px;background:#fbf4df;padding:5px 8px;color:#866a1d;font-size:10px;font-weight:800}
    .food-restaurant-info h3{margin:0 85px 5px 0;font:600 18px var(--serif,Georgia,serif)}
    .food-restaurant-info p{margin:0;color:var(--food-muted);font-size:11px}
    .food-restaurant-info>div{display:flex;justify-content:space-between;gap:8px;margin-top:15px;border-top:1px solid var(--food-line);padding-top:11px;color:var(--food-muted);font-size:10px}
    .food-demo-note{margin-top:22px;border-radius:7px;background:#f5f0e5;padding:12px 14px;color:#74694e;font-size:10px;line-height:1.6}
    @media(max-width:850px){.food-restaurant-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:560px){.food-page-wrap{width:calc(100% - 30px)}.food-content{padding-block:36px 55px}.food-page-heading{align-items:flex-start;flex-direction:column}.food-restaurant-grid{grid-template-columns:1fr}.food-restaurant-card img{height:215px}}
  `]
})
export class FoodRestaurantsPageComponent {
  readonly platform = inject(KenkeenPlatformService);
  readonly restaurants = FoodComponent.restaurantData;

  slug(name: string): string {
    return foodSlug(name);
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <main class="food-page" *ngIf="restaurant() as restaurant; else missingRestaurant">
      <section class="food-restaurant-hero">
        <img [src]="restaurant.image" [alt]="restaurant.name + ' restaurant menu'" fetchpriority="high">
        <div class="food-restaurant-overlay"></div>
        <div class="food-page-wrap food-restaurant-hero-copy">
          <a class="food-back" routerLink="/food/restaurants">← All restaurants</a>
          <span class="food-eyebrow">KENKEEN TABLE · SAMPLE MENU</span>
          <h1>{{ restaurant.name }}</h1>
          <p>{{ restaurant.cuisine }}</p>
          <div class="food-restaurant-meta"><span>★ {{ restaurant.rating }} sample rating</span><span>{{ restaurant.eta }}</span><span>Delivery ₹{{ restaurant.fee }}</span></div>
        </div>
      </section>
      <section class="food-page-wrap food-content">
        <div class="food-restaurant-summary"><div><span class="food-eyebrow">FROM THIS KITCHEN</span><h2>A menu made to enjoy.</h2><p>{{ restaurant.name }} brings {{ restaurant.cuisine.toLowerCase() }} favourites to your table. Browse the sample dishes below; ask the restaurant about ingredients and allergens before ordering.</p></div><a class="food-text-link" routerLink="/food/cart">Cart · {{ ordering.count() }} items →</a></div>
        <div class="food-menu-list">
          <article class="food-menu-card" *ngFor="let item of restaurant.menu">
            <div class="food-menu-text"><span class="food-veg-mark" [class.nonveg]="!item.veg" [attr.aria-label]="item.veg ? 'Vegetarian' : 'Non-vegetarian'"></span><span class="food-menu-type">{{ item.veg ? 'VEGETARIAN' : 'NON-VEGETARIAN' }}</span><h3><a [routerLink]="['/food/dishes', slug(restaurant.name), slug(item.name)]">{{ item.name }}</a></h3><p>{{ item.description }}</p><strong>₹{{ item.price }}</strong></div>
            <div class="food-menu-actions"><img [src]="dishPhoto(item, restaurant)" [alt]="item.name" loading="lazy"><button type="button" class="food-add-button" (click)="add(item, restaurant)">Add <span aria-hidden="true">+</span></button></div>
          </article>
        </div>
        <p class="food-notice" *ngIf="notice()" role="status" aria-live="polite">{{ notice() }}</p>
        <p class="food-demo-note">This sample restaurant menu is for preview only. Availability, ingredients, allergens, prices and preparation times are not live-confirmed.</p>
      </section>
      <a class="food-floating-cart" *ngIf="ordering.count()" routerLink="/food/cart">Review cart · {{ ordering.count() }} items · ₹{{ ordering.subtotal() + ordering.deliveryFee() + ordering.taxes() }}</a>
    </main>
    <ng-template #missingRestaurant><main class="food-page"><section class="food-empty-page"><h1>We couldn't find that restaurant.</h1><a routerLink="/food/restaurants">Browse restaurants →</a></section></main></ng-template>
  `,
  styles: [`
    .food-page{--food-muted:#66746c;--food-line:#e9e6df;background:#fcfbf8;color:#17231d;min-height:60vh}
    .food-page-wrap{width:min(1020px,calc(100% - 40px));margin-inline:auto}
    .food-restaurant-hero{position:relative;min-height:390px;display:flex;align-items:end;overflow:hidden;background:#1a2c20;color:#fff}
    .food-restaurant-hero>img,.food-restaurant-overlay{position:absolute;inset:0;width:100%;height:100%}
    .food-restaurant-hero>img{object-fit:cover}
    .food-restaurant-overlay{background:linear-gradient(90deg,#0e1e17e8,#0e1e1785 70%,#0e1e1745)}
    .food-restaurant-hero-copy{position:relative;padding-block:42px}
    .food-back{display:inline-block;margin-bottom:25px;color:#f0f1eb;font-size:12px;font-weight:700;text-decoration:none}
    .food-eyebrow{display:block;color:#a3662b;font-size:10px;font-weight:800;letter-spacing:.15em;text-transform:uppercase}
    .food-restaurant-hero .food-eyebrow{color:#e6c46c}
    .food-restaurant-hero h1{margin:11px 0 4px;color:#fff;font:600 clamp(34px,5vw,57px)/1.1 var(--serif,Georgia,serif)}
    .food-restaurant-hero-copy>p{margin:0;color:#e8ece8;font-size:14px}
    .food-restaurant-meta{display:flex;flex-wrap:wrap;gap:8px;margin-top:19px}
    .food-restaurant-meta span{border:1px solid #ffffff60;border-radius:20px;background:#10201975;padding:7px 11px;color:#fff;font-size:10px;font-weight:700}
    .food-content{padding-block:46px 80px}
    .food-restaurant-summary{display:flex;align-items:end;justify-content:space-between;gap:22px;margin-bottom:23px}
    .food-restaurant-summary h2{margin:7px 0;color:#17231d;font:600 29px var(--serif,Georgia,serif)}
    .food-restaurant-summary p{max-width:670px;margin:0;color:var(--food-muted);font-size:12px;line-height:1.75}
    .food-text-link{color:#9e6128;font-size:11px;font-weight:800;text-decoration:none;white-space:nowrap}
    .food-menu-list{display:grid;gap:11px}
    .food-menu-card{display:flex;align-items:center;justify-content:space-between;gap:22px;border:1px solid var(--food-line);border-radius:10px;background:#fff;padding:16px 18px;transition:border-color .2s,box-shadow .2s}
    .food-menu-card:hover{border-color:#d5c28a;box-shadow:0 8px 24px #17231d0d}
    .food-menu-text{min-width:0}
    .food-veg-mark{display:inline-block;width:11px;height:11px;margin-right:5px;border:1px solid #348352;vertical-align:-1px}
    .food-veg-mark:after{display:block;width:5px;height:5px;margin:2px;border-radius:50%;background:#348352;content:''}
    .food-veg-mark.nonveg{border-color:#b5433e}
    .food-veg-mark.nonveg:after{background:#b5433e}
    .food-menu-type{color:#78847c;font-size:8px;font-weight:800;letter-spacing:.1em}
    .food-menu-card h3{margin:7px 0 4px;font:600 17px var(--serif,Georgia,serif)}
    .food-menu-card h3 a{color:#17231d;text-decoration:none}
    .food-menu-card h3 a:hover{color:#a96125}
    .food-menu-card p{margin:0 0 8px;color:var(--food-muted);font-size:10px;line-height:1.6}
    .food-menu-card strong{color:#243429;font-size:12px}
    .food-menu-actions{position:relative;flex:0 0 116px}
    .food-menu-actions img{width:116px;height:92px;border-radius:8px;object-fit:cover}
    .food-add-button{position:absolute;right:8px;bottom:-9px;min-width:66px;border:1px solid #d5bd79;border-radius:5px;background:#fff;padding:7px 10px;color:#96691e;font-size:10px;font-weight:800;box-shadow:0 3px 8px #17231d15}
    .food-add-button span{margin-left:4px;font-size:14px}
    .food-demo-note{margin-top:20px;border-radius:7px;background:#f5f0e5;padding:12px 14px;color:#74694e;font-size:10px;line-height:1.6}
    .food-notice{border-radius:7px;background:#eef5e9;padding:12px;color:#426b47;font-size:11px}
    .food-floating-cart{position:fixed;z-index:8;right:20px;bottom:20px;border-radius:28px;background:#17352a;padding:14px 19px;color:#fff;font-size:11px;font-weight:800;text-decoration:none;box-shadow:0 8px 24px #10251c45}
    .food-empty-page{width:min(700px,calc(100% - 36px));margin:0 auto;padding:100px 0;text-align:center}
    .food-empty-page h1{font:600 34px var(--serif,Georgia,serif)}
    .food-empty-page a{color:#a96125;font-weight:800;text-decoration:none}
    @media(max-width:600px){.food-page-wrap{width:calc(100% - 30px)}.food-restaurant-hero{min-height:340px}.food-content{padding-block:35px 58px}.food-restaurant-summary{align-items:flex-start;flex-direction:column}.food-menu-card{align-items:flex-start;padding:13px}.food-menu-actions{flex-basis:90px}.food-menu-actions img{width:90px;height:78px}.food-menu-card h3{font-size:15px}.food-menu-card p{max-width:390px}}
  `]
})
export class FoodRestaurantPageComponent {
  private readonly route = inject(ActivatedRoute);
  readonly ordering = inject(FoodOrderingService);
  readonly notice = signal('');
  private readonly slugParam = toSignal(this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')), {
    initialValue: this.route.snapshot.paramMap.get('slug') ?? ''
  });
  readonly restaurant = computed(() => restaurantForSlug(this.slugParam()));

  slug(value: string): string {
    return foodSlug(value);
  }

  dishPhoto(item: FoodMenuItem, restaurant: FoodRestaurant): string {
    return dishPhoto(item, restaurant);
  }

  add(item: FoodMenuItem, restaurant: FoodRestaurant): void {
    this.notice.set(this.ordering.addItem(item, restaurant)
      ? `${item.name} added to your cart.`
      : `Your cart has items from ${this.ordering.cartItems()[0].restaurantName}. Finish or clear that order before choosing another restaurant.`);
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <main class="food-page" *ngIf="restaurant() as restaurant; else missingRestaurant">
      <section class="food-detail-grid food-page-wrap" *ngIf="item() as item; else missingDish">
        <div class="food-detail-photo"><img [src]="photo()" [alt]="item.name + ' prepared food'" fetchpriority="high"><span class="food-detail-badge">{{ item.veg ? 'VEGETARIAN' : 'NON-VEGETARIAN' }}</span></div>
        <article class="food-detail-copy">
          <a class="food-back" [routerLink]="['/food/restaurants', slug(restaurant.name)]">← {{ restaurant.name }}</a>
          <span class="food-eyebrow">{{ restaurant.cuisine }} · SAMPLE DISH</span>
          <h1>{{ item.name }}</h1>
          <p class="food-detail-description">{{ item.description }} Prepared by {{ restaurant.name }} and offered here as a sample menu item. Please ask the restaurant about allergens and dietary needs.</p>
          <div class="food-detail-meta"><span>★ {{ restaurant.rating }} sample rating</span><span>{{ restaurant.eta }}</span></div>
          <div class="food-detail-price">₹{{ item.price }} <small>sample price</small></div>
          <button type="button" class="food-primary-button" (click)="add(item, restaurant)">Add to cart <span aria-hidden="true">+</span></button>
          <p class="food-notice" *ngIf="notice()" role="status" aria-live="polite">{{ notice() }}</p>
          <a class="food-text-link" routerLink="/food/cart">View cart · {{ ordering.count() }} items →</a>
        </article>
      </section>
    </main>
    <ng-template #missingDish><main class="food-page"><section class="food-empty-page"><h1>That dish isn't on this sample menu.</h1><a [routerLink]="['/food/restaurants', slugParam()]">Back to restaurant →</a></section></main></ng-template>
    <ng-template #missingRestaurant><main class="food-page"><section class="food-empty-page"><h1>We couldn't find that restaurant.</h1><a routerLink="/food/restaurants">Browse restaurants →</a></section></main></ng-template>
  `,
  styles: [`
    .food-page{--food-muted:#66746c;background:#fcfbf8;color:#17231d;min-height:65vh;padding-block:60px}
    .food-page-wrap{width:min(1100px,calc(100% - 40px));margin-inline:auto}
    .food-detail-grid{display:grid;grid-template-columns:1.05fr .95fr;align-items:center;gap:clamp(35px,6vw,80px)}
    .food-detail-photo{position:relative;min-height:430px;overflow:hidden;border-radius:18px;background:#e8e4d9}
    .food-detail-photo img{width:100%;height:100%;min-height:430px;object-fit:cover}
    .food-detail-badge{position:absolute;left:16px;bottom:16px;border-radius:20px;background:#fff;padding:8px 11px;color:#56714f;font-size:9px;font-weight:800;letter-spacing:.08em}
    .food-back{display:inline-block;margin-bottom:25px;color:#88602f;font-size:11px;font-weight:800;text-decoration:none}
    .food-eyebrow{display:block;color:#a3662b;font-size:10px;font-weight:800;letter-spacing:.15em;text-transform:uppercase}
    .food-detail-copy h1{margin:12px 0;color:#17231d;font:600 clamp(34px,4vw,48px)/1.13 var(--serif,Georgia,serif)}
    .food-detail-description{color:var(--food-muted);font-size:13px;line-height:1.85}
    .food-detail-meta{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}
    .food-detail-meta span{border-radius:20px;background:#f1eee5;padding:8px 11px;color:#5f685d;font-size:10px;font-weight:700}
    .food-detail-price{margin-top:23px;color:#243429;font-size:24px;font-weight:800}
    .food-detail-price small{color:#90988e;font-size:10px;font-weight:500}
    .food-primary-button{display:flex;width:100%;max-width:280px;min-height:48px;align-items:center;justify-content:space-between;margin-top:16px;border:0;border-radius:6px;background:#a85c28;padding:0 16px;color:#fff;font-size:12px;font-weight:800;cursor:pointer}
    .food-primary-button:hover{background:#87451d}
    .food-primary-button span{font-size:18px}
    .food-text-link{display:inline-block;margin-top:16px;color:#9e6128;font-size:11px;font-weight:800;text-decoration:none}
    .food-notice{border-radius:7px;background:#eef5e9;padding:11px;color:#426b47;font-size:11px}
    .food-empty-page{width:min(700px,calc(100% - 36px));margin:0 auto;padding:100px 0;text-align:center}
    .food-empty-page h1{font:600 34px var(--serif,Georgia,serif)}
    .food-empty-page a{color:#a96125;font-weight:800;text-decoration:none}
    @media(max-width:760px){.food-page{padding-block:38px}.food-detail-grid{grid-template-columns:1fr;gap:27px}.food-detail-photo,.food-detail-photo img{min-height:300px}.food-detail-photo img{max-height:430px}}
    @media(max-width:520px){.food-page-wrap{width:calc(100% - 30px)}.food-detail-photo,.food-detail-photo img{min-height:245px}}
  `]
})
export class FoodDishPageComponent {
  private readonly route = inject(ActivatedRoute);
  readonly ordering = inject(FoodOrderingService);
  readonly notice = signal('');
  private readonly params = toSignal(this.route.paramMap.pipe(map((value) => ({
    restaurant: value.get('restaurantSlug') ?? '',
    dish: value.get('dishSlug') ?? ''
  }))), {
    initialValue: {
      restaurant: this.route.snapshot.paramMap.get('restaurantSlug') ?? '',
      dish: this.route.snapshot.paramMap.get('dishSlug') ?? ''
    }
  });
  readonly restaurant = computed(() => restaurantForSlug(this.params().restaurant));
  readonly item = computed(() => dishForSlug(this.restaurant(), this.params().dish));
  readonly photo = computed(() => {
    const item = this.item();
    const restaurant = this.restaurant();
    return item && restaurant ? dishPhoto(item, restaurant) : '';
  });

  slug(value: string): string {
    return foodSlug(value);
  }

  slugParam(): string {
    return this.params().restaurant;
  }

  add(item: FoodMenuItem, restaurant: FoodRestaurant): void {
    this.notice.set(this.ordering.addItem(item, restaurant)
      ? `${item.name} added to your cart.`
      : `Your cart has items from ${this.ordering.cartItems()[0].restaurantName}. Finish or clear that order before choosing another restaurant.`);
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <main class="food-page">
      <section class="food-page-wrap food-cart-layout">
        <div class="food-cart-main">
          <a class="food-back" routerLink="/food/restaurants">← Keep browsing</a>
          <span class="food-eyebrow">KENKEEN TABLE · YOUR CART</span>
          <h1>Your order, <em>your way.</em></h1>
          <ng-container *ngIf="ordering.cartItems().length; else emptyCart">
            <div class="food-cart-restaurant"><img [src]="ordering.cartItems()[0].restaurantImage" [alt]="ordering.cartItems()[0].restaurantName" loading="lazy"><div><span>ONE KITCHEN PER ORDER</span><h2>{{ ordering.cartItems()[0].restaurantName }}</h2><p>Delivery fee ₹{{ ordering.deliveryFee() }} · {{ platform.selectedCity() }}</p></div><button type="button" (click)="clearCart()">Clear cart</button></div>
            <article class="food-cart-line" *ngFor="let item of ordering.cartItems()">
              <img [src]="dishPhotoFor(item.name, item.restaurantImage)" [alt]="item.name" loading="lazy">
              <div class="food-cart-item-copy"><a [routerLink]="['/food/dishes', item.restaurantSlug, item.dishSlug]">{{ item.name }}</a><small>₹{{ item.price }} each</small></div>
              <div class="food-quantity" aria-label="Quantity controls"><button type="button" (click)="ordering.changeQuantity(item.id, -1)" [attr.aria-label]="'Remove one ' + item.name">−</button><span>{{ item.quantity }}</span><button type="button" (click)="ordering.changeQuantity(item.id, 1)" [attr.aria-label]="'Add one ' + item.name">+</button></div>
              <strong>₹{{ item.price * item.quantity }}</strong>
            </article>
            <p class="food-cart-warning" *ngIf="ordering.cartItems().length">Cart items must come from the same restaurant. To order from another kitchen, complete this demo order or clear the cart first.</p>
          </ng-container>
          <ng-template #emptyCart><div class="food-empty-cart"><span aria-hidden="true">+</span><h2>Your cart is waiting for something good.</h2><p>Explore sample categories and menus, then add a dish to get started.</p><a class="food-primary-button" routerLink="/food/categories">Explore food categories <span aria-hidden="true">→</span></a></div></ng-template>
        </div>
        <aside class="food-checkout-card" *ngIf="ordering.cartItems().length">
          <span class="food-eyebrow">DELIVERY &amp; DEMO CHECKOUT</span><h2>Almost at the table.</h2>
          <form #deliveryForm="ngForm" (ngSubmit)="checkout(deliveryForm)">
            <label>Recipient name<input name="recipient" [(ngModel)]="recipient" autocomplete="name" maxlength="80" required></label>
            <label>Phone number<input name="phone" type="tel" [(ngModel)]="phone" autocomplete="tel" pattern="[0-9+() -]{7,20}" required></label>
            <label>Delivery address<textarea name="address" [(ngModel)]="address" rows="3" maxlength="220" required></textarea></label>
            <p class="food-form-error" *ngIf="deliveryForm.submitted && deliveryForm.invalid" role="alert">Add a name, valid phone number and delivery address to continue.</p>
            <div class="food-bill"><div><span>Subtotal</span><b>₹{{ ordering.subtotal() }}</b></div><div><span>Delivery fee</span><b>₹{{ ordering.deliveryFee() }}</b></div><div><span>Sample taxes &amp; packaging</span><b>₹{{ ordering.taxes() }}</b></div><div class="food-bill-total"><span>Total</span><b>₹{{ ordering.total() }}</b></div></div>
            <button type="submit" class="food-checkout-button" [disabled]="!deliveryForm.valid">Continue to demo checkout · ₹{{ ordering.total() }}</button>
          </form>
          <p class="food-checkout-disclaimer">Demo only: no restaurant receives this order and no payment is taken. Your entered details are stored with this demo order in this browser.</p>
          <p class="food-form-error" *ngIf="message()" role="status">{{ message() }}</p>
        </aside>
      </section>
    </main>
  `,
  styles: [`
    .food-page{--food-muted:#66746c;--food-line:#e9e6df;background:#fcfbf8;color:#17231d;min-height:70vh;padding-block:44px 80px}
    .food-page-wrap{width:min(1160px,calc(100% - 40px));margin-inline:auto}
    .food-cart-layout{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(300px,.65fr);align-items:start;gap:28px}
    .food-back{display:inline-block;margin-bottom:22px;color:#88602f;font-size:11px;font-weight:800;text-decoration:none}
    .food-eyebrow{display:block;color:#a3662b;font-size:10px;font-weight:800;letter-spacing:.15em;text-transform:uppercase}
    .food-cart-main h1{margin:10px 0 24px;color:#17231d;font:600 clamp(32px,4vw,46px)/1.12 var(--serif,Georgia,serif)}
    .food-cart-main h1 em{color:#a85c28;font-style:normal}
    .food-cart-restaurant{display:flex;align-items:center;gap:13px;border:1px solid var(--food-line);border-radius:10px;background:#fff;padding:12px}
    .food-cart-restaurant img{width:62px;height:56px;border-radius:7px;object-fit:cover}
    .food-cart-restaurant>div{min-width:0;flex:1}
    .food-cart-restaurant span{color:#9a7844;font-size:8px;font-weight:800;letter-spacing:.1em}
    .food-cart-restaurant h2{margin:4px 0;color:#1c2d22;font:600 15px var(--serif,Georgia,serif)}
    .food-cart-restaurant p{margin:0;color:var(--food-muted);font-size:9px}
    .food-cart-restaurant button{border:0;background:transparent;color:#a85c28;font-size:10px;font-weight:800}
    .food-cart-line{display:grid;grid-template-columns:64px minmax(0,1fr) auto auto;align-items:center;gap:13px;border-bottom:1px solid var(--food-line);padding:17px 5px}
    .food-cart-line>img{width:64px;height:58px;border-radius:7px;object-fit:cover}
    .food-cart-item-copy{display:grid;gap:5px}
    .food-cart-item-copy a{color:#1d2c22;font:600 14px var(--serif,Georgia,serif);text-decoration:none}
    .food-cart-item-copy small{color:var(--food-muted);font-size:10px}
    .food-quantity{display:flex;align-items:center;gap:10px;color:#243429;font-size:11px}
    .food-quantity button{width:27px;height:27px;border:1px solid #ded9cc;border-radius:50%;background:#fff;color:#8f5d2a;font-weight:800}
    .food-cart-line>strong{min-width:55px;text-align:right;font-size:12px}
    .food-cart-warning{margin-top:15px;border-radius:7px;background:#f5f0e5;padding:12px;color:#766849;font-size:10px;line-height:1.6}
    .food-checkout-card{position:sticky;top:95px;border:1px solid var(--food-line);border-radius:12px;background:#fff;padding:22px;box-shadow:0 10px 28px #17231d0b}
    .food-checkout-card h2{margin:8px 0 18px;color:#1b2b21;font:600 22px var(--serif,Georgia,serif)}
    .food-checkout-card form{display:grid;gap:12px}
    .food-checkout-card label{display:grid;gap:6px;color:#425147;font-size:10px;font-weight:800}
    .food-checkout-card input,.food-checkout-card textarea{width:100%;border:1px solid #dedfd8;border-radius:6px;background:#fff;padding:10px;color:#1b2b21;font:400 12px var(--sans,Arial,sans-serif)}
    .food-checkout-card input{min-height:42px}
    .food-checkout-card input:focus,.food-checkout-card textarea:focus{border-color:#c99550;outline:3px solid #c9955026}
    .food-bill{margin-top:8px;border-top:1px solid var(--food-line);padding-top:10px}
    .food-bill>div{display:flex;justify-content:space-between;gap:10px;padding:7px 0;color:var(--food-muted);font-size:10px}
    .food-bill b{color:#25362b}
    .food-bill .food-bill-total{margin-top:5px;border-top:1px solid var(--food-line);padding-top:13px;color:#1b2b21;font-size:13px;font-weight:800}
    .food-bill-total b{font-size:18px}
    .food-checkout-button,.food-primary-button{display:flex;min-height:46px;align-items:center;justify-content:space-between;border:0;border-radius:6px;background:#a85c28;padding:0 14px;color:#fff;font-size:11px;font-weight:800;text-decoration:none;cursor:pointer}
    .food-checkout-button:disabled{opacity:.5;cursor:not-allowed}
    .food-checkout-disclaimer{margin:12px 0 0;color:#7a796f;font-size:9px;line-height:1.6}
    .food-form-error{color:#a44232;font-size:10px;line-height:1.5}
    .food-empty-cart{border:1px dashed #d9d4c8;border-radius:12px;background:#fff;padding:40px 24px;text-align:center}
    .food-empty-cart>span{display:grid;width:44px;height:44px;place-items:center;margin:auto;border-radius:50%;background:#f8f0df;color:#9f6729;font-size:22px}
    .food-empty-cart h2{margin:14px 0 7px;font:600 22px var(--serif,Georgia,serif)}
    .food-empty-cart p{color:var(--food-muted);font-size:11px;line-height:1.7}
    .food-empty-cart .food-primary-button{width:min(280px,100%);margin:18px auto 0}
    @media(max-width:850px){.food-cart-layout{grid-template-columns:1fr}.food-checkout-card{position:static}}
    @media(max-width:540px){.food-page-wrap{width:calc(100% - 30px)}.food-page{padding-block:30px 55px}.food-cart-layout{gap:20px}.food-cart-line{grid-template-columns:52px minmax(0,1fr) auto;gap:9px;padding:14px 2px}.food-cart-line>img{width:52px;height:52px}.food-cart-line>strong{grid-column:2;grid-row:2;text-align:left}.food-quantity{grid-column:3;grid-row:1/3;gap:7px}.food-cart-restaurant{gap:9px;padding:9px}.food-cart-restaurant img{width:48px;height:48px}.food-cart-restaurant button{padding:5px}}
  `]
})
export class FoodCartPageComponent {
  readonly ordering = inject(FoodOrderingService);
  readonly platform = inject(KenkeenPlatformService);
  readonly message = signal('');
  recipient = '';
  phone = '';
  address = '';

  dishPhotoFor(name: string, restaurantImage: string): string {
    const item = { name, description: '', price: 0, veg: true };
    const restaurant = FoodComponent.restaurantData.find((entry) => entry.image === restaurantImage);
    return restaurant ? dishPhoto(item, restaurant) : restaurantImage;
  }

  clearCart(): void {
    this.ordering.clear();
  }

  checkout(form: NgForm): void {
    if (!form.valid || !this.ordering.cartItems().length) {
      this.message.set('Complete delivery details before continuing.');
      return;
    }
    if (!this.ordering.checkout(this.recipient, this.phone, this.address)) {
      this.message.set('Your cart is empty. Add a dish before checkout.');
    }
  }
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <main class="food-page">
      <section class="food-page-hero food-orders-hero"><div class="food-page-wrap"><a class="food-back" routerLink="/food">← Kenkeen Table</a><span class="food-eyebrow">YOUR KENKEEN ACCOUNT</span><h1>Your food orders,<br><em>all together.</em></h1><p>Review demo orders placed from this browser and open their order progress.</p></div></section>
      <section class="food-page-wrap food-content">
        <div class="food-page-heading"><div><span class="food-eyebrow">ORDER HISTORY</span><h2>{{ orders().length }} {{ orders().length === 1 ? 'food order' : 'food orders' }}</h2></div><a class="food-text-link" routerLink="/orders">View all bookings →</a></div>
        <div class="food-order-list" *ngIf="orders().length; else noFoodOrders">
          <article class="food-order-card" *ngFor="let order of orders()">
            <div class="food-order-symbol" aria-hidden="true">F</div>
            <div class="food-order-copy"><span>FOOD · {{ order.id }}</span><h3>{{ order.title }}</h3><p>{{ order.detail }}</p><small>{{ order.createdAt | date:'medium' }}</small></div>
            <div class="food-order-status"><b>{{ order.status }}</b><strong>₹{{ order.amount | number }}</strong><a [routerLink]="['/food/track', order.id]">Track order →</a></div>
          </article>
        </div>
        <ng-template #noFoodOrders><div class="food-empty-cart"><span aria-hidden="true">F</span><h2>No food orders yet.</h2><p>Your completed demo orders will appear here with their sample status timeline.</p><a class="food-primary-button" routerLink="/food">Explore the food menu →</a></div></ng-template>
        <p class="food-demo-note">These are local demo orders. Restaurant acceptance and live courier updates are not connected.</p>
      </section>
    </main>
  `,
  styles: [`
    .food-page{--food-muted:#66746c;--food-line:#e9e6df;background:#fcfbf8;color:#17231d;min-height:60vh}
    .food-page-wrap{width:min(1050px,calc(100% - 40px));margin-inline:auto}
    .food-page-hero{background:linear-gradient(115deg,#11251f,#19352c 65%,#253b31);color:#fff;padding:40px 0 48px}
    .food-back{display:inline-block;margin-bottom:23px;color:#e5e9e4;font-size:12px;font-weight:700;text-decoration:none}
    .food-eyebrow{display:block;color:#e6c46c;font-size:10px;font-weight:800;letter-spacing:.15em;text-transform:uppercase}
    .food-page-hero h1{margin:12px 0;color:#fff;font:600 clamp(34px,4.7vw,55px)/1.1 var(--serif,Georgia,serif)}
    .food-page-hero h1 em{color:#e6c46c;font-style:normal}
    .food-page-hero p{max-width:560px;color:#d4ddd6;font-size:13px;line-height:1.7}
    .food-content{padding-block:42px 75px}
    .food-page-heading{display:flex;align-items:end;justify-content:space-between;gap:20px;margin-bottom:20px}
    .food-page-heading h2{margin:7px 0 0;font:600 28px var(--serif,Georgia,serif)}
    .food-page-heading .food-eyebrow,.food-order-copy>span{color:#a3662b;font-size:9px;font-weight:800;letter-spacing:.13em}
    .food-text-link{color:#9e6128;font-size:11px;font-weight:800;text-decoration:none}
    .food-order-list{display:grid;gap:12px}
    .food-order-card{display:grid;grid-template-columns:46px minmax(0,1fr) auto;align-items:center;gap:15px;border:1px solid var(--food-line);border-radius:11px;background:#fff;padding:17px}
    .food-order-symbol{display:grid;width:42px;height:42px;place-items:center;border-radius:50%;background:#f8efdc;color:#a3662b;font:700 15px var(--serif,Georgia,serif)}
    .food-order-copy h3{margin:5px 0;color:#1b2b21;font:600 16px var(--serif,Georgia,serif)}
    .food-order-copy p{margin:0;color:var(--food-muted);font-size:10px;line-height:1.55}
    .food-order-copy small{display:block;margin-top:6px;color:#92988f;font-size:9px}
    .food-order-status{display:grid;justify-items:end;gap:6px}
    .food-order-status b{border-radius:20px;background:#f7f1df;padding:6px 9px;color:#8f701d;font-size:9px}
    .food-order-status strong{color:#243429;font-size:13px}
    .food-order-status a{color:#a96125;font-size:10px;font-weight:800;text-decoration:none}
    .food-demo-note{margin-top:20px;border-radius:7px;background:#f5f0e5;padding:12px 14px;color:#74694e;font-size:10px;line-height:1.6}
    .food-empty-cart{border:1px dashed #d9d4c8;border-radius:12px;background:#fff;padding:40px 24px;text-align:center}
    .food-empty-cart>span{display:grid;width:44px;height:44px;place-items:center;margin:auto;border-radius:50%;background:#f8f0df;color:#9f6729}
    .food-empty-cart h2{margin:14px 0 7px;font:600 22px var(--serif,Georgia,serif)}
    .food-empty-cart p{color:var(--food-muted);font-size:11px;line-height:1.7}
    .food-primary-button{display:flex;width:min(280px,100%);min-height:44px;align-items:center;justify-content:center;margin:18px auto 0;border-radius:6px;background:#a85c28;color:#fff;font-size:11px;font-weight:800;text-decoration:none}
    @media(max-width:650px){.food-page-wrap{width:calc(100% - 30px)}.food-content{padding-block:34px 55px}.food-page-heading{align-items:flex-start;flex-direction:column}.food-order-card{grid-template-columns:38px 1fr;gap:10px;padding:13px}.food-order-symbol{width:36px;height:36px}.food-order-status{grid-column:2;display:flex;justify-content:space-between;align-items:center;width:100%;padding-top:8px;border-top:1px solid var(--food-line)}.food-order-copy h3{font-size:14px}}
  `]
})
export class FoodOrdersPageComponent {
  readonly platform = inject(KenkeenPlatformService);
  readonly orders = computed(() => this.platform.orders().filter((order) => order.type === 'Food'));
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <main class="food-page" *ngIf="order() as order; else missingOrder">
      <section class="food-page-hero"><div class="food-page-wrap"><a class="food-back" routerLink="/food/orders">← Food orders</a><span class="food-eyebrow">DEMO ORDER · {{ order.id }}</span><h1>Order progress,<br><em>at a glance.</em></h1><p>{{ order.title }} · {{ order.detail }}</p></div></section>
      <section class="food-page-wrap food-content">
        <article class="food-tracking-card">
          <div class="food-tracking-head"><div><span class="food-eyebrow">CURRENT SAMPLE STATUS</span><h2>{{ order.status }}</h2></div><strong>₹{{ order.amount | number }}</strong></div>
          <ol class="food-tracking-steps">
            <li *ngFor="let step of steps()" [class.complete]="step.state === 'complete'" [class.current]="step.state === 'current'"><span>{{ step.state === 'complete' ? '✓' : '' }}</span><div><b>{{ step.label }}</b><small>{{ step.copy }}</small></div></li>
          </ol>
          <p class="food-demo-note">Tracking is a local demo timeline based on this browser's saved order. Restaurant acceptance and live courier location are not connected.</p>
        </article>
        <div class="food-tracking-actions"><a class="food-primary-button" routerLink="/food">Order something else →</a><a class="food-text-link" routerLink="/food/orders">Back to food orders</a></div>
      </section>
    </main>
    <ng-template #missingOrder><main class="food-page"><section class="food-empty-page"><h1>We couldn't find that demo order.</h1><p>It may have been cleared from this browser.</p><a routerLink="/food/orders">Go to food orders →</a></section></main></ng-template>
  `,
  styles: [`
    .food-page{--food-muted:#66746c;--food-line:#e9e6df;background:#fcfbf8;color:#17231d;min-height:60vh}
    .food-page-wrap{width:min(920px,calc(100% - 40px));margin-inline:auto}
    .food-page-hero{background:linear-gradient(115deg,#11251f,#19352c 65%,#253b31);color:#fff;padding:40px 0 48px}
    .food-back{display:inline-block;margin-bottom:23px;color:#e5e9e4;font-size:12px;font-weight:700;text-decoration:none}
    .food-eyebrow{display:block;color:#e6c46c;font-size:10px;font-weight:800;letter-spacing:.15em;text-transform:uppercase}
    .food-page-hero h1{margin:12px 0;color:#fff;font:600 clamp(34px,4.7vw,55px)/1.1 var(--serif,Georgia,serif)}
    .food-page-hero h1 em{color:#e6c46c;font-style:normal}
    .food-page-hero p{color:#d4ddd6;font-size:12px;line-height:1.7;overflow-wrap:anywhere}
    .food-content{padding-block:42px 75px}
    .food-tracking-card{border:1px solid var(--food-line);border-radius:13px;background:#fff;padding:24px;box-shadow:0 10px 28px #17231d0a}
    .food-tracking-head{display:flex;justify-content:space-between;gap:15px;border-bottom:1px solid var(--food-line);padding-bottom:18px}
    .food-tracking-head h2{margin:7px 0 0;font:600 24px var(--serif,Georgia,serif)}
    .food-tracking-head>strong{color:#25362b;font-size:17px}
    .food-tracking-steps{display:grid;gap:0;margin:20px 0;padding:0;list-style:none}
    .food-tracking-steps li{position:relative;display:grid;grid-template-columns:34px 1fr;gap:12px;padding:0 0 21px;color:#939a91}
    .food-tracking-steps li:not(:last-child):before{position:absolute;top:30px;bottom:0;left:15px;width:2px;background:#e4e6df;content:''}
    .food-tracking-steps li>span{z-index:1;display:grid;width:32px;height:32px;place-items:center;border:1px solid #d9ded6;border-radius:50%;background:#fff;font-size:12px}
    .food-tracking-steps li.complete{color:#4d8056}
    .food-tracking-steps li.complete>span{border-color:#6b9b75;background:#6b9b75;color:#fff}
    .food-tracking-steps li.current{color:#223529}
    .food-tracking-steps li.current>span{border:5px solid #e8d8a2;background:#a85c28}
    .food-tracking-steps b,.food-tracking-steps small{display:block}
    .food-tracking-steps b{padding-top:2px;font-size:12px}
    .food-tracking-steps small{margin-top:4px;color:#7d877f;font-size:10px}
    .food-demo-note{border-radius:7px;background:#f5f0e5;padding:12px 14px;color:#74694e;font-size:10px;line-height:1.6}
    .food-tracking-actions{display:flex;align-items:center;gap:17px;margin-top:18px}
    .food-primary-button{display:inline-flex;min-height:44px;align-items:center;justify-content:center;border-radius:6px;background:#a85c28;padding:0 16px;color:#fff;font-size:11px;font-weight:800;text-decoration:none}
    .food-text-link{color:#9e6128;font-size:11px;font-weight:800;text-decoration:none}
    .food-empty-page{width:min(700px,calc(100% - 36px));margin:0 auto;padding:100px 0;text-align:center}
    .food-empty-page h1{font:600 34px var(--serif,Georgia,serif)}
    .food-empty-page a{color:#a96125;font-weight:800;text-decoration:none}
    @media(max-width:560px){.food-page-wrap{width:calc(100% - 30px)}.food-content{padding-block:34px 55px}.food-tracking-card{padding:17px}.food-tracking-actions{align-items:flex-start;flex-direction:column}}
  `]
})
export class FoodOrderTrackingPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly platform = inject(KenkeenPlatformService);
  private readonly orderId = toSignal(this.route.paramMap.pipe(map((params) => params.get('orderId') ?? '')), {
    initialValue: this.route.snapshot.paramMap.get('orderId') ?? ''
  });
  readonly order = computed(() => this.platform.orders().find((order) => order.id === this.orderId() && order.type === 'Food'));
  readonly steps = computed(() => {
    const order = this.order();
    const labels = [
      { label: 'Order received', copy: 'Your demo order has been saved in this browser.' },
      { label: 'Kitchen preparing', copy: 'A sample step; no restaurant has received this order.' },
      { label: 'Out for delivery', copy: 'A sample status; live courier tracking is not connected.' },
      { label: 'Delivered', copy: 'The final step in the sample order timeline.' }
    ];
    const current = Math.max(0, labels.findIndex((step) => step.label.toLowerCase() === order?.status.toLowerCase()));
    return labels.map((step, index) => ({
      ...step,
      state: index < current ? 'complete' as const : index === current ? 'current' as const : 'upcoming' as const
    }));
  });
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <main class="food-page">
      <section class="food-page-hero"><div class="food-page-wrap"><a class="food-back" routerLink="/food">← Kenkeen Table</a><span class="food-eyebrow">FROM MENU TO DOORSTEP</span><h1>Good food,<br><em>made easy.</em></h1><p>See how the sample ordering journey works, from choosing a restaurant to reviewing your order progress.</p></div></section>
      <section class="food-page-wrap food-content">
        <div class="food-delivery-steps">
          <article *ngFor="let step of steps"><span>{{ step.number }}</span><h2>{{ step.title }}</h2><p>{{ step.copy }}</p></article>
        </div>
        <p class="food-demo-note">This is a demo ordering flow only. No restaurant receives an order, no payment is taken, and tracking does not connect to a live courier.</p>
        <div class="food-tracking-actions"><a class="food-primary-button" routerLink="/food/categories">Explore categories →</a><a class="food-text-link" routerLink="/food/orders">Manage food orders</a></div>
      </section>
    </main>
  `,
  styles: [`
    .food-page{--food-muted:#66746c;background:#fcfbf8;color:#17231d;min-height:60vh}
    .food-page-wrap{width:min(1000px,calc(100% - 40px));margin-inline:auto}
    .food-page-hero{background:linear-gradient(115deg,#11251f,#19352c 65%,#253b31);color:#fff;padding:40px 0 48px}
    .food-back{display:inline-block;margin-bottom:23px;color:#e5e9e4;font-size:12px;font-weight:700;text-decoration:none}
    .food-eyebrow{display:block;color:#e6c46c;font-size:10px;font-weight:800;letter-spacing:.15em;text-transform:uppercase}
    .food-page-hero h1{margin:12px 0;color:#fff;font:600 clamp(34px,4.7vw,55px)/1.1 var(--serif,Georgia,serif)}
    .food-page-hero h1 em{color:#e6c46c;font-style:normal}
    .food-page-hero p{max-width:550px;color:#d4ddd6;font-size:13px;line-height:1.7}
    .food-content{padding-block:45px 75px}
    .food-delivery-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
    .food-delivery-steps article{min-height:190px;border-top:3px solid #d3a54b;border-radius:0 0 10px 10px;background:#fff;padding:19px;box-shadow:0 6px 20px #17231d08}
    .food-delivery-steps article>span{color:#a3662b;font:700 12px var(--serif,Georgia,serif)}
    .food-delivery-steps h2{margin:25px 0 8px;font:600 17px var(--serif,Georgia,serif)}
    .food-delivery-steps p{margin:0;color:var(--food-muted);font-size:10px;line-height:1.65}
    .food-demo-note{margin-top:22px;border-radius:7px;background:#f5f0e5;padding:12px 14px;color:#74694e;font-size:10px;line-height:1.6}
    .food-tracking-actions{display:flex;align-items:center;gap:17px;margin-top:18px}
    .food-primary-button{display:inline-flex;min-height:44px;align-items:center;justify-content:center;border-radius:6px;background:#a85c28;padding:0 16px;color:#fff;font-size:11px;font-weight:800;text-decoration:none}
    .food-text-link{color:#9e6128;font-size:11px;font-weight:800;text-decoration:none}
    @media(max-width:760px){.food-delivery-steps{grid-template-columns:repeat(2,minmax(0,1fr))}}
    @media(max-width:540px){.food-page-wrap{width:calc(100% - 30px)}.food-content{padding-block:34px 55px}.food-delivery-steps{grid-template-columns:1fr}.food-delivery-steps article{min-height:145px}.food-delivery-steps h2{margin-top:15px}.food-tracking-actions{align-items:flex-start;flex-direction:column}}
  `]
})
export class FoodDeliveryGuidePageComponent {
  readonly steps = [
    { number: '01', title: 'Choose a category', copy: 'Find a cuisine or food style that suits your appetite.' },
    { number: '02', title: 'Explore a restaurant', copy: 'Review sample menus, dish descriptions and example prices.' },
    { number: '03', title: 'Review your cart', copy: 'Choose items from one kitchen and add demo delivery details.' },
    { number: '04', title: 'Follow the demo status', copy: 'See the order appear in food order management after checkout.' }
  ];
}

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `<main class="food-page"><section class="food-empty-page"><span class="food-eyebrow">KENKEEN TABLE</span><h1>That food page isn't on the menu.</h1><a routerLink="/food">Return to food delivery →</a></section></main>`,
  styles: [`
    .food-page{background:#fcfbf8;color:#17231d;min-height:60vh}
    .food-empty-page{width:min(700px,calc(100% - 36px));margin:0 auto;padding:100px 0;text-align:center}
    .food-eyebrow{color:#a3662b;font-size:10px;font-weight:800;letter-spacing:.15em}
    .food-empty-page h1{font:600 34px var(--serif,Georgia,serif)}
    .food-empty-page a{color:#a96125;font-weight:800;text-decoration:none}
  `]
})
export class FoodNotFoundPageComponent {}

export const FOOD_ROUTES: Routes = [
  { path: '', component: FoodComponent, title: 'Food Delivery | Kenkeen Seva' },
  { path: 'categories', component: FoodCategoriesPageComponent, title: 'Food Categories | Kenkeen Seva' },
  { path: 'category/:slug', component: FoodCategoryPageComponent, title: 'Food Category | Kenkeen Seva' },
  { path: 'restaurants', component: FoodRestaurantsPageComponent, title: 'Restaurants | Kenkeen Seva' },
  { path: 'restaurants/:slug', component: FoodRestaurantPageComponent, title: 'Restaurant Menu | Kenkeen Seva' },
  { path: 'dishes/:restaurantSlug/:dishSlug', component: FoodDishPageComponent, title: 'Food Details | Kenkeen Seva' },
  { path: 'cart', component: FoodCartPageComponent, title: 'Your Cart | Kenkeen Seva' },
  { path: 'checkout', redirectTo: '/checkout', pathMatch: 'full' },
  { path: 'orders', component: FoodOrdersPageComponent, title: 'Food Orders | Kenkeen Seva' },
  { path: 'orders/:orderId', component: FoodOrderTrackingPageComponent, title: 'Track Food Order | Kenkeen Seva' },
  { path: 'track/:orderId', component: FoodOrderTrackingPageComponent, title: 'Track Food Order | Kenkeen Seva' },
  { path: 'menus', redirectTo: 'categories', pathMatch: 'full' },
  { path: 'delivery', component: FoodDeliveryGuidePageComponent, title: 'How Food Delivery Works | Kenkeen Seva' },
  { path: '**', component: FoodNotFoundPageComponent, title: 'Food Page Not Found | Kenkeen Seva' }
];
