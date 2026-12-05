import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home.component').then((m) => m.HomeComponent), title: 'Kenkeen Seva | One name. Four ways.' },
  { path: 'adventure', loadChildren: () => import('./pages/adventures.component').then((m) => m.ADVENTURE_ROUTES), title: 'Adventure Tours | Kenkeen Seva' },
  { path: 'adventure/treks', loadComponent: () => import('./pages/division-inner-page.component').then((m) => m.DivisionInnerPageComponent), data: { page: 'adventure-treks' }, title: 'Guided Treks | Kenkeen Seva' },
  { path: 'adventure/water-wildlife', loadComponent: () => import('./pages/division-inner-page.component').then((m) => m.DivisionInnerPageComponent), data: { page: 'adventure-water-wildlife' }, title: 'Water & Wildlife | Kenkeen Seva' },
  { path: 'adventures', redirectTo: 'adventure', pathMatch: 'full' },
  { path: 'travel', loadChildren: () => import('./pages/travel.component').then((m) => m.TRAVEL_ROUTES), title: 'Travel with Ease | Kenkeen Seva' },
  { path: 'travel/transport', loadComponent: () => import('./pages/division-inner-page.component').then((m) => m.DivisionInnerPageComponent), data: { page: 'travel-transport' }, title: 'Buses, Flights & Cabs | Kenkeen Seva' },
  { path: 'travel/pilgrimage', loadComponent: () => import('./pages/division-inner-page.component').then((m) => m.DivisionInnerPageComponent), data: { page: 'travel-pilgrimage' }, title: 'Pilgrimage & Heritage | Kenkeen Seva' },
  { path: 'parcel', loadChildren: () => import('./pages/parcel.component').then((m) => m.PARCEL_ROUTES), title: 'Send with Confidence | Kenkeen Seva' },
  { path: 'courier', redirectTo: 'parcel', pathMatch: 'full' },
  { path: 'parcel/delivery-options', loadComponent: () => import('./pages/division-inner-page.component').then((m) => m.DivisionInnerPageComponent), data: { page: 'parcel-delivery-options' }, title: 'Parcel Pickup & Delivery | Kenkeen Seva' },
  { path: 'parcel/packaging', loadComponent: () => import('./pages/division-inner-page.component').then((m) => m.DivisionInnerPageComponent), data: { page: 'parcel-packaging' }, title: 'Parcel Packaging Guide | Kenkeen Seva' },
  { path: 'food', loadChildren: () => import('./pages/food-pages.component').then((m) => m.FOOD_ROUTES), title: 'Get Good Food Delivered | Kenkeen Seva' },
  { path: 'reviews', loadComponent: () => import('./pages/reviews.component').then((m) => m.ReviewsComponent), title: 'Customer Reviews | Kenkeen Seva' },
  { path: 'orders', loadComponent: () => import('./pages/orders.component').then((m) => m.OrdersComponent), title: 'My Bookings | Kenkeen Seva' },
  { path: 'account', loadComponent: () => import('./pages/account.component').then((m) => m.AccountComponent), title: 'Account | Kenkeen Seva' },
  { path: 'checkout', loadComponent: () => import('./pages/checkout.component').then((m) => m.CheckoutComponent), title: 'Checkout | Kenkeen Seva' },
  { path: '**', redirectTo: '' }
];
