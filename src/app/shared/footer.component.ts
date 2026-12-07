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
          <div class="footer-logo">          <img class="brand-mark" src="https://static.wixstatic.com/media/042ffa_f8296612db064bc4baf4d35b56b6a29b~mv2.png/v1/crop/x_0,y_0,w_2000,h_1967/fill/w_980,h_964,al_c,q_90,usm_0.66_1.00_0.01,enc_avif,quality_auto/logo.png" alt="Kenkeen Seva logo" referrerpolicy="no-referrer">
 <span>KENKEEN SEVA</span></div>
          <p>Explore more. Experience more. Live more.</p>
          <small>KENKEEN SEVA (OPC) PRIVATE LIMITED<br>Made for the journeys that matter.</small>
        </div>
        <!-- <div class="service-list">
          <a routerLink="/adventure"><span>01</span><b>Adventure</b><small>Explore outdoor experiences</small></a>
          <a routerLink="/travel"><span>02</span><b>Tours &amp; Travels</b><small>Find your next destination</small></a>
          <a routerLink="/parcel"><span>03</span><b>Parcel &amp; Courier</b><small>Send with confidence</small></a>
          <a routerLink="/food"><span>04</span><b>Food Delivery</b><small>Good food, delivered fresh</small></a>
        </div> -->
        <div class="service-list">
  <a routerLink="/adventure">
    <b>Adventure</b>
    <small>Explore outdoor experiences</small>
  </a>
  <a routerLink="/travel">
    <b>Tours &amp; Travels</b>
    <small>Find your next destination</small>
  </a>
  <a routerLink="/parcel">
    <b>Parcel &amp; Courier</b>
    <small>Send with confidence</small>
  </a>
  <a routerLink="/food">
    <b>Food Delivery</b>
    <small>Good food, delivered fresh</small>
  </a>
</div>

        <div class="contact">
          <h3>Let’s stay in touch</h3>
          <p>Questions or just saying hello?</p>
          <a href="mailto:hello@kenkeen.com">hello&#64;kenkeen.com</a>
          <a routerLink="/orders">Manage your bookings →</a>
          <a routerLink="/" fragment="about">About Kenkeen Seva</a>
          <a routerLink="/" fragment="contact">Contact us</a>
          <div class="footer-links">
            <a routerLink="/" fragment="privacy-policy">Privacy Policy</a>
            <a routerLink="/" fragment="terms-and-conditions">Terms &amp; Conditions</a>
          </div>
          <small class="social-note">Social profile links will be added when official accounts are confirmed.</small>
        </div>
      </div>
      <div class="container copyright"><span>© {{ year }} Kenkeen Seva (OPC) Private Limited</span><span>Thoughtfully made for India <i>✦</i></span></div>
    </footer>
  `,
  styles: [`
      .brand-mark { width: 48px; height: 48px; flex: 0 0 48px; object-fit: contain; }

    .footer { position: relative; overflow: hidden; background: var(--navy); color: #fff; padding: 72px 0 20px; }
    .gold-wave { position: absolute; top: -50px; left: -5%; width: 110%; height: 80px; border-bottom: 1px solid var(--gold); border-radius: 50%; transform: rotate(1deg); }
    .footer-inner { display: grid; grid-template-columns: 1.15fr 1.8fr .9fr; gap: 40px; }
    // .footer-logo { display: flex; align-items: center; gap: 9px; color: var(--gold); font: 600 16px var(--serif); }
    .footer-brand p { color: #d7dce4; font-size: 13px; }
    .footer-brand small { display: block; margin-top: 30px; color: #a8b2c0; font-size: 10px; line-height: 1.8; letter-spacing: .07em; }
    // .service-list { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
    // .service-list a { display: grid; grid-template-columns: 29px 1fr; column-gap: 9px; align-items: center; }
    // .service-list a > span { grid-row: span 2; color: var(--gold); font-size: 21px; }
    // .service-list b { color: #f1f3f6; font-size: 11px; }
    // .service-list small { margin-top: 4px; color: #9da9b8; font-size: 10px; }
    .service-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px 32px;
  align-content: start; /* Prevents the grid from stretching vertically */
}

.service-list a {
  display: flex;
  flex-direction: column;
  gap: 4px; /* Controls the exact space between the title and subtitle */
  text-decoration: none;
}

.service-list b {
  color: #f1f3f6;
  font-size: 13px;
  font-weight: 600;
}

.service-list small {
  color: #9da9b8;
  font-size: 11px;
  line-height: 1.4;
}

    .contact h3 { margin: 0 0 11px; font: 500 17px var(--serif); }
    .contact p, .contact a { display: block; color: #aeb8c6; font-size: 11px; line-height: 1.8; }
    .contact a { color: var(--gold-light); }
    .contact .footer-links { display: grid; gap: 2px; margin-top: 10px; border-top: 1px solid #ffffff20; padding-top: 9px; }
    .contact .social-note { display: block; margin-top: 10px; color: #8996a7; font-size: 9px; line-height: 1.5; }
    .copyright { display: flex; justify-content: space-between; margin-top: 45px; border-top: 1px solid #ffffff20; padding-top: 17px; color: #8996a7; font-size: 10px; }
    .copyright i { color: var(--gold); font-style: normal; }
    @media (max-width: 780px) { .footer-inner { grid-template-columns: 1fr 1.5fr; gap: 30px; } .contact { grid-column: 1/-1; } }
    @media (max-width: 560px) { .footer { padding-top: 60px; } .footer-inner { grid-template-columns: 1fr; gap: 25px; } .service-list { gap: 18px 10px; } .contact { grid-column: auto; } .copyright { gap: 10px; flex-direction: column; margin-top: 28px; } }
  `]
})
export class FooterComponent {
  readonly year = new Date().getFullYear();
}
