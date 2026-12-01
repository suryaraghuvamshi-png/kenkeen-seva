import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home.component').then((m) => m.HomeComponent), title: 'Kenkeen Seva | One name. Four ways.' },
  { path: 'adventure', loadComponent: () => import('./pages/adventures.component').then((m) => m.AdventuresComponent), title: 'Adventure Tours | Kenkeen Seva' },
  { path: 'adventures', redirectTo: 'adventure', pathMatch: 'full' },
  { path: 'travel', loadComponent: () => import('./pages/travel.component').then((m) => m.TravelComponent), title: 'Travel with Ease | Kenkeen Seva' },
  { path: 'parcel', loadComponent: () => import('./pages/parcel.component').then((m) => m.ParcelComponent), title: 'Send with Confidence | Kenkeen Seva' },
  { path: 'food', loadComponent: () => import('./pages/food.component').then((m) => m.FoodComponent), title: 'Get Good Food Delivered | Kenkeen Seva' },
  { path: 'orders', loadComponent: () => import('./pages/orders.component').then((m) => m.OrdersComponent), title: 'My Bookings | Kenkeen Seva' },
  { path: '**', redirectTo: '' }
];
