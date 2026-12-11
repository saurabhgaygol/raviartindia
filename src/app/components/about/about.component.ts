import { Component } from '@angular/core';
import { ImgSrcDirective } from '../../core/img-src.directive';
import { RevealDirective } from '../../core/reveal.directive';

interface Value { icon: string; lotus?: boolean; label: string; }

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [ImgSrcDirective, RevealDirective],
  templateUrl: './about.component.html',
  styleUrl: './about.component.css',
})
export class AboutComponent {
  readonly values: Value[] = [
    { icon: '', lotus: true,       label: 'Tradition & Devotion' },
    { icon: 'ti ti-diamond',       label: 'Premium Craftsmanship' },
    { icon: 'ti ti-sparkles',      label: 'Positive Energy' },
  ];
}
