import { Injectable, signal } from '@angular/core';

/** Poore page ka scroll state ek jagah — header shrink, progress bar, back-to-top, hero parallax. */
@Injectable({ providedIn: 'root' })
export class ScrollService {
  readonly compactHeader = signal(false);
  readonly showBackToTop = signal(false);
  readonly progress = signal(0);
  readonly heroShift = signal(0);
  readonly reduced = typeof window !== 'undefined'
    ? !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    : false;

  private ticking = false;

  listen(): void {
    window.addEventListener('scroll', () => {
      if (this.ticking) return;
      this.ticking = true;
      requestAnimationFrame(() => this.update());
    }, { passive: true });
    this.update();
  }

  private update(): void {
    const y = window.pageYOffset || document.documentElement.scrollTop;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    this.compactHeader.set(y > 60);
    this.showBackToTop.set(y > 520);
    this.progress.set(max > 0 ? (y / max) * 100 : 0);
    this.heroShift.set(!this.reduced && window.innerWidth > 820 ? -y * 0.06 : 0);
    this.ticking = false;
  }

  toTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
