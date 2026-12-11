import { Directive, ElementRef, Input, OnInit, inject } from '@angular/core';
import { IMAGES, ImageKey } from './images';

/**
 * <img appImgSrc="ganesha"> — local file try karta hai, fail hone par
 * backup URLs, aur sab fail ho to parent par .noimg laga deta hai
 * taki broken icon ki jagah premium gold panel dikhe.
 */
@Directive({
  selector: 'img[appImgSrc]',
  standalone: true,
})
export class ImgSrcDirective implements OnInit {
  @Input({ required: true }) appImgSrc!: ImageKey;
  /** hero jaisi jagah par placeholder nahi chahiye */
  @Input() noPlaceholder = false;

  private readonly el = inject(ElementRef<HTMLImageElement>);
  private step = 0;

  ngOnInit(): void {
    const img = this.el.nativeElement as HTMLImageElement;
    const chain = IMAGES[this.appImgSrc] ?? [];
    if (!chain.length) return;

    img.addEventListener('error', () => {
      this.step++;
      if (this.step < chain.length) {
        img.src = chain[this.step];
        return;
      }
      if (this.noPlaceholder) return;
      img.parentElement?.classList.add('noimg');
    });

    img.src = chain[0];
  }

  /** hero component apni uploaded photo set karne ke liye use karta hai */
  setSrc(src: string): void {
    const img = this.el.nativeElement as HTMLImageElement;
    this.step = Number.MAX_SAFE_INTEGER;
    img.src = src;
  }
}
