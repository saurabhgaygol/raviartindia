import { Component } from '@angular/core';
import { RevealDirective } from '../../core/reveal.directive';

interface TrustItem { icon: string; lotus?: boolean; line1: string; line2: string; }

@Component({
  selector: 'app-trust',
  standalone: true,
  imports: [RevealDirective],
  templateUrl: './trust.component.html',
  styleUrl: './trust.component.css',
})
export class TrustComponent {
  readonly items: TrustItem[] = [
    { icon: '', lotus: true,              line1: '100% Authentic',   line2: '& Premium Quality' },
    { icon: 'ti ti-shield-check',         line1: 'Secure Payments',  line2: '& Trusted Checkout' },
    { icon: 'ti ti-truck-delivery',       line1: 'Fast & Safe',      line2: 'Delivery' },
    { icon: 'ti ti-headset',              line1: 'Dedicated Support',line2: 'Always Here' },
  ];
}
