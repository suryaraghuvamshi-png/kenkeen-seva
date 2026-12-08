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
          <span><strong>KENKEEN SEVA</strong><small>PRIVATE LIMITED</small></span>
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
    .topbar { position: sticky; top: 0; z-index: 20; background: #fbfaf7ed; border-bottom: 1px solid #e9e9e6; box-shadow: 0 5px 22px #17283c08; backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); }
    .nav-inner { min-height: 82px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
    .brand { display: flex; flex: 0 0 auto; align-items: center; gap: 11px; color: var(--navy); }
    .brand-mark { width: 50px; height: 50px; flex: 0 0 50px; object-fit: contain; }
    .brand strong { display: block; font: 700 15px/1.1 var(--serif); letter-spacing: .07em; }
    .brand small { display: block; margin-top: 4px; color: #7d8792; font-size: 8px; font-weight: 700; letter-spacing: .2em; }
    .nav-links { display: flex; align-items: center; gap: clamp(15px, 2vw, 27px); }
    .nav-links a { position: relative; color: #4a596a; font-size: 14px; font-weight: 700; white-space: nowrap; transition: color .2s ease, background .2s ease, transform .2s ease; }
    .nav-links a:not(.explore-nav)::after { position: absolute; right: 0; bottom: -7px; left: 0; height: 1px; background: var(--gold); content: ''; transform: scaleX(0); transform-origin: left; transition: transform .22s ease; }
    .nav-links a:not(.explore-nav):hover::after, .nav-links a:not(.explore-nav).active::after { transform: scaleX(1); }
    .nav-links a:hover, .nav-links .active { color: #947333; }
    .nav-links .explore-nav { border-radius: 8px; background: var(--navy); padding: 12px 17px; color: #fff; box-shadow: 0 7px 18px #10243b1c; }
    .nav-links .explore-nav:hover { transform: translateY(-2px); background: #1d3e5b; color: #fff; }
    .nav-links .bookings-link { color: var(--navy); }
    .bookings-link span { display: inline-grid; place-items: center; min-width: 17px; height: 17px; margin-left: 3px; border-radius: 50%; background: var(--gold); color: var(--navy); font-size: 10px; }
    .nav-controls { display: flex; align-items: center; gap: 12px; }
    .city-select { display: flex; align-items: center; gap: 4px; color: #a98719; }
    .city-select select { min-height: 40px; max-width: 126px; border: 1px solid #e7eaf0; border-radius: 5px; background: #fff; padding: 0 7px; color: var(--navy); font-size: 12px; font-weight: 700; cursor: pointer; }
    .city-select select:focus-visible { outline: 2px solid var(--gold); outline-offset: 2px; }
    .menu-toggle { display: none; width: 44px; height: 44px; align-items: center; justify-content: center; border: 0; border-radius: 10px; background: transparent; color: var(--navy); font-size: 22px; transition: background .2s ease, color .2s ease; }
    .menu-toggle:hover { background: #f0eee8; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }
    .launch-strip { display: flex; min-height: 30px; align-items: center; justify-content: center; gap: 9px; background: var(--navy); color: #e4e9ef; font-size: 10px; letter-spacing: .04em; }
    .launch-strip span:first-child { color: var(--gold); }
    .strip-dot { width: 3px; height: 3px; border-radius: 50%; background: var(--gold); }
    @media (max-width: 1050px) {
      .nav-inner { min-height: 70px; flex-wrap: wrap; gap: 8px; padding-top: 8px; padding-bottom: 8px; }
      .nav-controls { margin-left: auto; gap: 4px; }
      .menu-toggle { display: inline-flex; }
      .nav-links { display: flex; max-height: 0; flex: 1 0 100%; align-items: stretch; flex-direction: column; gap: 0; overflow: hidden; border-top: 1px solid transparent; padding: 0; opacity: 0; transform: translateY(-8px); visibility: hidden; transition: max-height .3s ease, opacity .2s ease, transform .2s ease, visibility .2s ease; }
      .nav-links.open { max-height: 420px; border-top-color: #e9e9e6; padding: 6px 0; opacity: 1; transform: translateY(0); visibility: visible; transition: max-height .35s ease, opacity .25s ease, transform .25s ease, visibility .25s ease; }
      .nav-links a { min-height: 48px; display: flex; align-items: center; border-radius: 7px; padding: 0 12px; font-size: 14px; }
      .nav-links .explore-nav { justify-content: center; margin: 8px 10px 10px; }
    }
    @media (max-width: 450px) {
      .brand { gap: 6px; min-width: 0; }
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
