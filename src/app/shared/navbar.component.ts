import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { KenkeenPlatformService } from './kenkeen-platform.service';

@Component({
  selector: 'ks-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <div class="container nav-inner">
        <a class="brand" routerLink="/" aria-label="Kenkeen Seva home">
          <img class="brand-mark" src="https://static.wixstatic.com/media/042ffa_f8296612db064bc4baf4d35b56b6a29b~mv2.png/v1/crop/x_0,y_0,w_2000,h_1967/fill/w_980,h_964,al_c,q_90,usm_0.66_1.00_0.01,enc_avif,quality_auto/logo.png" alt="Kenkeen Seva logo" referrerpolicy="no-referrer">
          <span><strong>KENKEEN SEVA</strong><small>(OPC) PRIVATE LIMITED</small></span>
        </a>
        <div class="nav-controls">
         
          <button class="menu-toggle" type="button" (click)="menuOpen.set(!menuOpen())" [attr.aria-expanded]="menuOpen()" aria-controls="main-navigation" [attr.aria-label]="menuOpen() ? 'Close menu' : 'Open menu'">
            <span aria-hidden="true">{{ menuOpen() ? '✕' : '☰' }}</span>
            <span class="sr-only">Toggle menu</span>
          </button>
        </div>
        <nav id="main-navigation" class="nav-links" [class.open]="menuOpen()">
          <a routerLink="/" routerLinkActive="active" (click)="menuOpen.set(false)">Home</a>
          <!-- <a routerLink="/adventure" routerLinkActive="active" (click)="menuOpen.set(false)">Adventure</a>
          <a routerLink="/travel" routerLinkActive="active" (click)="menuOpen.set(false)">Tours &amp; Travels</a>
          <a routerLink="/parcel" routerLinkActive="active" (click)="menuOpen.set(false)">Parcel &amp; Courier</a>
          <a routerLink="/food" routerLinkActive="active" (click)="menuOpen.set(false)">Food Delivery</a> -->
          <a routerLink="/" fragment="about" (click)="menuOpen.set(false)">About Us</a>
          <a routerLink="/" fragment="contact" (click)="menuOpen.set(false)">Contact Us</a>
          <a routerLink="/reviews" routerLinkActive="active" (click)="menuOpen.set(false)">Reviews</a>
          <!-- <a class="bookings-link" routerLink="/orders" (click)="menuOpen.set(false)">My Bookings <span *ngIf="platform.orderCount()">{{ platform.orderCount() }}</span></a> -->
          <a class="account-link" routerLink="/account" (click)="menuOpen.set(false)">{{ platform.currentUser()?.name || 'Log in / Sign up' }}</a>
          <a class="explore-nav" routerLink="/" fragment="services" (click)="menuOpen.set(false)">Explore Services</a>

        </nav>
      </div>
      <!-- <div class="launch-strip"><span>✦</span> A new experience is on the way <span class="strip-dot"></span> Join us at launch</div> -->
    </header>
  `,
  styles: [`
    .topbar { position: sticky; top: 0; z-index: 10; background: #fff; border-bottom: 1px solid #eef0f3; }
    .nav-inner { min-height: 78px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
    .brand { display: flex; flex: 0 0 auto; align-items: center; gap: 9px; color: var(--navy); }
    .brand-mark { width: 48px; height: 48px; flex: 0 0 48px; object-fit: contain; }
    .brand strong { display: block; font: 700 15px/1.1 var(--serif); letter-spacing: .04em; }
    .brand small { display: block; margin-top: 4px; font-size: 8px; font-weight: 700; letter-spacing: .16em; }
    .nav-links { display: flex; align-items: center; gap: clamp(8px, 1.15vw, 15px); }
    .nav-links a { color: #536071; font-size: 12px; font-weight: 700; white-space: nowrap; transition: color .2s; }
    .nav-links a:hover, .nav-links .active { color: #a98719; }
    .nav-links .explore-nav { border-radius: 5px; background: var(--navy); padding: 11px 12px; color: #fff; }
    .nav-links .explore-nav:hover { background: #1b3c5a; color: #fff; }
    .nav-links .bookings-link { color: var(--navy); }
    .bookings-link span { display: inline-grid; place-items: center; min-width: 17px; height: 17px; margin-left: 3px; border-radius: 50%; background: var(--gold); color: var(--navy); font-size: 10px; }
    .nav-controls { display: flex; align-items: center; gap: 12px; }
    .city-select { display: flex; align-items: center; gap: 4px; color: #a98719; }
    .city-select select { min-height: 40px; max-width: 126px; border: 1px solid #e7eaf0; border-radius: 5px; background: #fff; padding: 0 7px; color: var(--navy); font-size: 12px; font-weight: 700; cursor: pointer; }
    .city-select select:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
    .menu-toggle { display: none; width: 44px; height: 44px; align-items: center; justify-content: center; border: 0; background: transparent; color: var(--navy); font-size: 22px; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }
    .launch-strip { display: flex; min-height: 30px; align-items: center; justify-content: center; gap: 9px; background: var(--navy); color: #e4e9ef; font-size: 10px; letter-spacing: .04em; }
    .launch-strip span:first-child { color: var(--gold); }
    .strip-dot { width: 3px; height: 3px; border-radius: 50%; background: var(--gold); }
    @media (max-width: 1050px) {
      .nav-inner { min-height: 70px; flex-wrap: wrap; gap: 8px; padding-top: 8px; padding-bottom: 8px; }
      .nav-controls { margin-left: auto; gap: 4px; }
      .menu-toggle { display: inline-flex; }
      .nav-links { display: none; flex: 1 0 100%; align-items: stretch; flex-direction: column; gap: 0; border-top: 1px solid #eef0f3; padding: 6px 0; }
      .nav-links.open { display: flex; }
      .nav-links a { min-height: 44px; display: flex; align-items: center; border-radius: 4px; padding: 0 10px; font-size: 14px; }
      .nav-links .explore-nav { justify-content: center; margin: 7px 10px; }
    }
    @media (max-width: 450px) {
      .brand { gap: 6px; min-width: 0; }
      .brand-mark { width: 44px; height: 44px; flex-basis: 44px; }
      .brand strong { font-size: 12px; }
      .brand small { margin-top: 3px; font-size: 6.5px; }
      .city-select select { max-width: 100px; font-size: 11px; }
      .launch-strip { min-height: 28px; padding: 5px 8px; text-align: center; font-size: 8.5px; }
    }
    @media (max-width: 360px) {
      .brand-mark { width: 40px; height: 40px; flex-basis: 40px; }
      .brand strong { font-size: 11px; }
      .brand small { display: none; }
      .city-select > span { display: none; }
      .city-select select { max-width: 82px; }
    }
  `]
})
export class NavbarComponent {
  readonly platform = inject(KenkeenPlatformService);
  readonly menuOpen = signal(false);

  changeCity(city: string): void {
    this.platform.setCity(city);
  }
}
