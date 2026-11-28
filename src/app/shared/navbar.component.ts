import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { KenkeenPlatformService } from './kenkeen-platform.service';

@Component({
  selector: 'ks-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <div class="container nav-inner">
        <a class="brand" routerLink="/" aria-label="Kenkeen Seva home">
          <svg class="brand-mark" viewBox="0 0 52 52" role="img" aria-label="Crowned K">
            <path d="M8 16 15 21l5-12 6 10 7-10 4 12 7-5-3 11H11z" fill="none" stroke="currentColor" stroke-width="2"/>
            <path d="M18 29v15m0-8 15-8m-15 8 15 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
          </svg>
          <span><strong>KENKEEN SEVA</strong><small>(OPC) PRIVATE LIMITED</small></span>
        </a>
        <div class="nav-controls">
          <label class="city-select" aria-label="Select city">
            <span>⌖</span>
            <select [value]="platform.selectedCity()" (change)="changeCity($event)">
              <option *ngFor="let city of platform.cities" [value]="city">{{ city }}</option>
            </select>
          </label>
          <button class="menu-toggle" type="button" (click)="menuOpen.set(!menuOpen())" [attr.aria-expanded]="menuOpen()">☰<span class="sr-only">Toggle menu</span></button>
        </div>
        <nav class="nav-links" [class.open]="menuOpen()">
          <a routerLink="/" routerLinkActive="active" (click)="menuOpen.set(false)">Home</a>
          <a routerLink="/adventures" routerLinkActive="active" (click)="menuOpen.set(false)">Adventures</a>
          <a routerLink="/travel" routerLinkActive="active" (click)="menuOpen.set(false)">Travel</a>
          <a routerLink="/parcel" routerLinkActive="active" (click)="menuOpen.set(false)">Parcel</a>
          <a routerLink="/food" routerLinkActive="active" (click)="menuOpen.set(false)">Food</a>
          <a class="bookings-link" routerLink="/orders" (click)="menuOpen.set(false)">My Bookings <span *ngIf="platform.orderCount()">{{ platform.orderCount() }}</span></a>
        </nav>
      </div>
      <div class="launch-strip"><span>✦</span> A new experience is on the way <span class="strip-dot"></span> Join us at launch</div>
    </header>
  `,
  styles: [`
    .topbar { position: relative; z-index: 10; background: #fff; border-bottom: 1px solid #eef0f3; }
    .nav-inner { min-height: 78px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
    .brand { display: flex; flex: 0 0 auto; align-items: center; gap: 9px; color: var(--navy); }
    .brand-mark { width: 43px; height: 43px; color: var(--gold); }
    .brand strong { display: block; font: 700 15px/1.1 var(--serif); letter-spacing: .04em; }
    .brand small { display: block; margin-top: 4px; font-size: 8px; font-weight: 700; letter-spacing: .16em; }
    .nav-links { display: flex; align-items: center; gap: clamp(14px, 2.2vw, 29px); }
    .nav-links a { color: #536071; font-size: 12px; font-weight: 700; transition: color .2s; }
    .nav-links a:hover, .nav-links .active { color: #a98719; }
    .nav-links .bookings-link { color: var(--navy); }
    .bookings-link span { display: inline-grid; place-items: center; min-width: 17px; height: 17px; margin-left: 3px; border-radius: 50%; background: var(--gold); color: var(--navy); font-size: 10px; }
    .nav-controls { display: flex; align-items: center; gap: 12px; }
    .city-select { display: flex; align-items: center; gap: 4px; color: #a98719; }
    .city-select select { max-width: 112px; border: 0; background: transparent; color: var(--navy); font-size: 12px; font-weight: 700; outline: none; }
    .menu-toggle { display: none; border: 0; background: transparent; color: var(--navy); font-size: 22px; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }
    .launch-strip { display: flex; min-height: 30px; align-items: center; justify-content: center; gap: 9px; background: var(--navy); color: #e4e9ef; font-size: 10px; letter-spacing: .04em; }
    .launch-strip span:first-child { color: var(--gold); }
    .strip-dot { width: 3px; height: 3px; border-radius: 50%; background: var(--gold); }
    @media (max-width: 850px) {
      .nav-inner { min-height: 70px; flex-wrap: wrap; gap: 10px; padding-top: 10px; padding-bottom: 10px; }
      .nav-controls { margin-left: auto; }
      .menu-toggle { display: block; }
      .nav-links { display: none; flex: 1 0 100%; flex-wrap: wrap; justify-content: center; padding: 9px 0 3px; }
      .nav-links.open { display: flex; }
    }
    @media (max-width: 450px) { .brand-mark { width: 36px; } .brand strong { font-size: 13px; } .brand small { font-size: 7px; } .launch-strip { font-size: 9px; } }
  `]
})
export class NavbarComponent {
  readonly platform = inject(KenkeenPlatformService);
  readonly menuOpen = signal(false);

  changeCity(event: Event): void {
    this.platform.setCity((event.target as HTMLSelectElement).value);
  }
}
