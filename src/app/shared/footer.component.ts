import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'ks-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      <div class="gold-wave"></div>
      <div class="container footer-inner">
        <div class="footer-brand">
          <div class="footer-logo">♛ <span>KENKEEN SEVA</span></div>
          <p>One name. Four ways to make life easier.</p>
          <small>KENKEEN SEVA (OPC) PRIVATE LIMITED<br>Made for the journeys that matter.</small>
        </div>
        <div class="service-list">
          <a routerLink="/adventures"><span>⌁</span><b>Explore the Extraordinary</b><small>Adventure Tours</small></a>
          <a routerLink="/travel"><span>✈</span><b>Travel with Ease</b><small>Travel Booking</small></a>
          <a routerLink="/parcel"><span>▣</span><b>Send with Confidence</b><small>Parcel Courier</small></a>
          <a routerLink="/food"><span>♨</span><b>Get Good Food Delivered</b><small>Food Delivery</small></a>
        </div>
        <div class="contact">
          <h3>Stay connected</h3>
          <p>Questions or just saying hello?</p>
          <a href="mailto:hello@kenkeen.com">hello&#64;kenkeen.com</a>
          <a routerLink="/orders">Manage your bookings →</a>
        </div>
      </div>
      <div class="container copyright"><span>© {{ year }} Kenkeen Seva (OPC) Private Limited</span><span>Thoughtfully made for India <i>✦</i></span></div>
    </footer>
  `,
  styles: [`
    .footer { position: relative; overflow: hidden; background: var(--navy); color: #fff; padding: 72px 0 20px; }
    .gold-wave { position: absolute; top: -50px; left: -5%; width: 110%; height: 80px; border-bottom: 1px solid var(--gold); border-radius: 50%; transform: rotate(1deg); }
    .footer-inner { display: grid; grid-template-columns: 1.15fr 1.8fr .9fr; gap: 40px; }
    // .footer-logo { display: flex; align-items: center; gap: 9px; color: var(--gold); font: 600 16px var(--serif); }
    .footer-brand p { color: #d7dce4; font-size: 13px; }
    .footer-brand small { display: block; margin-top: 30px; color: #a8b2c0; font-size: 10px; line-height: 1.8; letter-spacing: .07em; }
    .service-list { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
    .service-list a { display: grid; grid-template-columns: 29px 1fr; column-gap: 9px; align-items: center; }
    .service-list a > span { grid-row: span 2; color: var(--gold); font-size: 21px; }
    .service-list b { color: #f1f3f6; font-size: 11px; }
    .service-list small { margin-top: 4px; color: #9da9b8; font-size: 10px; }
    .contact h3 { margin: 0 0 11px; font: 500 17px var(--serif); }
    .contact p, .contact a { display: block; color: #aeb8c6; font-size: 11px; line-height: 1.8; }
    .contact a { color: var(--gold-light); }
    .copyright { display: flex; justify-content: space-between; margin-top: 45px; border-top: 1px solid #ffffff20; padding-top: 17px; color: #8996a7; font-size: 10px; }
    .copyright i { color: var(--gold); font-style: normal; }
    @media (max-width: 780px) { .footer-inner { grid-template-columns: 1fr 1.5fr; gap: 30px; } .contact { grid-column: 1/-1; } }
    @media (max-width: 560px) { .footer { padding-top: 60px; } .footer-inner { grid-template-columns: 1fr; gap: 25px; } .service-list { gap: 18px 10px; } .contact { grid-column: auto; } .copyright { gap: 10px; flex-direction: column; margin-top: 28px; } }
  `]
})
export class FooterComponent {
  readonly year = new Date().getFullYear();
}
