import { AfterViewInit, Directive, ElementRef, Input, OnDestroy, inject } from '@angular/core';

export type RevealStyle = '' | 'zoom' | 'left' | 'right';

/**
 * Scroll par fade-up reveal. revealIndex se ek ke baad ek (stagger) aata hai.
 * prefers-reduced-motion on ho to turant dikha deta hai.
 */
@Directive({
  selector: '[appReveal]',
  standalone: true,
})
export class RevealDirective implements AfterViewInit, OnDestroy {
  @Input() appReveal: RevealStyle = '';
  @Input() revealIndex = 0;

  private readonly el = inject(ElementRef<HTMLElement>);
  private io?: IntersectionObserver;

  ngAfterViewInit(): void {
    const node = this.el.nativeElement as HTMLElement;
    node.classList.add('reveal');
    if (this.appReveal) node.classList.add(this.appReveal);

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      node.classList.add('in');
      return;
    }

    this.io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          node.style.transitionDelay = `${this.revealIndex * 90}ms`;
          node.classList.add('in');
          this.io?.unobserve(node);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );
    this.io.observe(node);
  }

  ngOnDestroy(): void {
    this.io?.disconnect();
  }
}
