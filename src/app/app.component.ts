import { AfterViewInit, Component, ElementRef, OnDestroy, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/navbar.component';
import { FooterComponent } from './shared/footer.component';

@Component({
  selector: 'ks-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, FooterComponent],
  template: `
    <ks-navbar />
    <main><router-outlet /></main>
    <ks-footer />
  `
})
export class AppComponent implements AfterViewInit, OnDestroy {
  private readonly host = inject(ElementRef<HTMLElement>);
  private revealObserver?: IntersectionObserver;
  private mutationObserver?: MutationObserver;

  ngAfterViewInit(): void {
    if (typeof IntersectionObserver === 'undefined') return;

    this.revealObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0, rootMargin: '0px 0px -36px 0px' });

    this.observeSections();
    this.mutationObserver = new MutationObserver(() => this.observeSections());
    this.mutationObserver.observe(this.host.nativeElement, { childList: true, subtree: true });
  }

  ngOnDestroy(): void {
    this.revealObserver?.disconnect();
    this.mutationObserver?.disconnect();
  }

  private observeSections(): void {
    const observer = this.revealObserver;
    if (!observer) return;

    const selector = [
      '.homepage > .home-hero',
      '.homepage > .about-section',
      '.homepage .service-section',
      '.homepage > .experiences-section',
      '.homepage > .why-section',
      '.homepage > .how-section',
      '.homepage > .contact-section',
      '.service-hero',
      '.reviews-hero',
      '.review-directory',
      '.inner-page .inner-hero',
      '.inner-page .inner-content',
      '.food-page-hero',
      '.food-page > .food-page-wrap',
      '.ax .ax-hero',
      '.ax .overview-intro',
      '.ax .ways',
      '.ax .overview-featured',
      '.ax .page-head',
      '.ax .page',
      '.ax .detail-page .detail-hero',
      '.ax .related',
      '.ax .faq',
      '.tv .section',
      '.pc .section'
    ].join(', ');

    const root = this.host.nativeElement as HTMLElement;
    root.querySelectorAll(selector).forEach((section) => {
      if (section.classList.contains('reveal-on-scroll')) return;
      section.classList.add('reveal-on-scroll');
      observer.observe(section);
    });
  }
}
