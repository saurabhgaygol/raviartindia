import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { RevealDirective } from '../../core/reveal.directive';
import { ScrollService } from '../../core/scroll.service';

interface Review { initial: string; name: string; text: string; }

@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [RevealDirective],
  templateUrl: './reviews.component.html',
  styleUrl: './reviews.component.css',
})
export class ReviewsComponent implements OnDestroy {
  private readonly scroll = inject(ScrollService);

  readonly all: Review[] = [
    { initial: 'P', name: 'Priya Sharma',   text: '“Amazing quality and divine presence. Highly recommended!”' },
    { initial: 'R', name: 'Rohit Mehta',    text: '“Beautiful idol, perfect for home temple.”' },
    { initial: 'N', name: 'Neha Patel',     text: '“Packaging was excellent. Very satisfied!”' },
    { initial: 'A', name: 'Ankit Verma',    text: '“Finish and detailing is just outstanding.”' },
    { initial: 'S', name: 'Sneha Kulkarni', text: '“Delivery was quick and the idol looks premium.”' },
    { initial: 'M', name: 'Manish Gupta',   text: '“Bought as a gift — everyone loved it.”' },
  ];

  readonly start = signal(0);
  /** ek waqt par teen reviews dikhte hain */
  readonly visible = computed(() =>
    [0, 1, 2].map((offset) => this.all[(this.start() + offset) % this.all.length]),
  );

  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    this.startAutoPlay();
  }

  go(stepBy: number): void {
    const n = this.all.length;
    this.start.update((i) => (i + stepBy + n) % n);
    this.startAutoPlay();
  }

  private startAutoPlay(): void {
    clearInterval(this.timer);
    if (this.scroll.reduced) return;
    this.timer = setInterval(() => {
      this.start.update((i) => (i + 1) % this.all.length);
    }, 5200);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }
}
