import { AfterViewInit, Component, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { IMAGES } from '../../core/images';
import { ScrollService } from '../../core/scroll.service';
import { ToastService } from '../../core/toast.service';

interface Slide { eyebrow: string; titleTop: string; titleGold: string; sub: string; }
interface Spark { size: string; left: string; opacity: string; duration: string; delay: string; }

@Component({
  selector: 'app-hero',
  standalone: true,
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
})
export class HeroComponent implements AfterViewInit {
  @ViewChild('heroImg') heroImg!: ElementRef<HTMLImageElement>;
  @ViewChild('heroFile') heroFile!: ElementRef<HTMLInputElement>;

  private readonly scroll = inject(ScrollService);
  private readonly toast = inject(ToastService);
  private readonly storageKey = 'da_hero_v2';

  readonly slides: Slide[] = [
    { eyebrow: 'A sacred touch to your home', titleTop: 'Bring Home',      titleGold: 'Divine Blessings',  sub: 'Premium God Idols for a Peaceful & Positive Life' },
    { eyebrow: 'Handcrafted with devotion',   titleTop: 'Artistry That',   titleGold: 'Feels Divine',      sub: 'Every Murti Finished by Skilled Indian Craftsmen' },
    { eyebrow: 'Perfect for your mandir',     titleTop: 'Fill Every Corner', titleGold: 'With Positivity', sub: 'Gift-Ready Packing, Safe Delivery Across India' },
  ];

  readonly index = signal(0);
  readonly slide = computed(() => this.slides[this.index()]);
  readonly slideNumber = computed(() => String(this.index() + 1).padStart(2, '0'));
  readonly total = computed(() => String(this.slides.length).padStart(2, '0'));

  readonly sparks: Spark[] = [];
  readonly showHint = signal(false);
  readonly dragging = signal(false);

  private readonly mouseX = signal(0);
  private readonly mouseY = signal(0);
  /** mouse parallax + scroll parallax, dono ek saath */
  readonly artShift = computed(
    () => `${this.mouseX().toFixed(1)}px ${(this.mouseY() + this.scroll.heroShift()).toFixed(1)}px`,
  );

  private step = 0;
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    if (!this.scroll.reduced) {
      for (let i = 0; i < 18; i++) {
        this.sparks.push({
          size: `${(3 + Math.random() * 6).toFixed(1)}px`,
          left: `${(Math.random() * 100).toFixed(2)}%`,
          opacity: (0.35 + Math.random() * 0.5).toFixed(2),
          duration: `${(9 + Math.random() * 11).toFixed(1)}s`,
          delay: `-${(Math.random() * 14).toFixed(1)}s`,
        });
      }
      this.startAutoPlay();
    }
  }

  ngAfterViewInit(): void {
    const img = this.heroImg.nativeElement;
    const saved = this.readSaved();
    if (saved) { img.src = saved; return; }

    const chain = IMAGES.hero;
    img.addEventListener('error', () => {
      this.step++;
      if (this.step < chain.length) { img.src = chain[this.step]; return; }
      this.showHint.set(true);
    });
    img.src = chain[0];
  }

  // ---------- slider ----------
  go(stepBy: number): void {
    const n = this.slides.length;
    this.index.update((i) => (i + stepBy + n) % n);
    this.startAutoPlay();
  }

  private startAutoPlay(): void {
    clearInterval(this.timer);
    if (this.scroll.reduced) return;
    this.timer = setInterval(() => {
      this.index.update((i) => (i + 1) % this.slides.length);
    }, 6500);
  }

  // ---------- apni photo lagana: Ctrl+V, file chuno, ya drag-drop ----------
  onPaste(event: ClipboardEvent): void {
    const items = event.clipboardData?.items ?? [];
    for (const item of Array.from(items)) {
      if (item.type.startsWith('image')) { this.setHero(item.getAsFile()); break; }
    }
  }

  onDragOver(event: DragEvent): void { event.preventDefault(); this.dragging.set(true); }
  onDragLeave(): void { this.dragging.set(false); }
  onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    this.setHero(event.dataTransfer?.files?.[0] ?? null);
  }

  pickFile(): void { this.heroFile.nativeElement.click(); }
  onFileChosen(): void { this.setHero(this.heroFile.nativeElement.files?.[0] ?? null); }

  private setHero(file: File | null): void {
    if (!file || !file.type.startsWith('image')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const data = String(reader.result);
      this.step = Number.MAX_SAFE_INTEGER;
      this.heroImg.nativeElement.src = data;
      this.showHint.set(false);
      try { localStorage.setItem(this.storageKey, data); } catch { /* storage band hai */ }
      this.toast.show('Hero photo lag gayi ✓');
    };
    reader.readAsDataURL(file);
  }

  private readSaved(): string | null {
    try { return localStorage.getItem(this.storageKey); } catch { return null; }
  }

  // ---------- mouse parallax ----------
  onMouseMove(event: MouseEvent, host: HTMLElement): void {
    if (this.scroll.reduced || !window.matchMedia('(pointer:fine)').matches) return;
    const rect = host.getBoundingClientRect();
    this.mouseX.set(((event.clientX - rect.left) / rect.width - 0.5) * -18);
    this.mouseY.set(((event.clientY - rect.top) / rect.height - 0.5) * -12);
  }

  onMouseLeave(): void { this.mouseX.set(0); this.mouseY.set(0); }
}
