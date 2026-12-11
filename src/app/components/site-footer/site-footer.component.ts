import { Component } from '@angular/core';
import { RevealDirective } from '../../core/reveal.directive';

interface LinkColumn { title: string; links: { label: string; href: string }[]; }

@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [RevealDirective],
  templateUrl: './site-footer.component.html',
  styleUrl: './site-footer.component.css',
})
export class SiteFooterComponent {
  readonly year = new Date().getFullYear();

  readonly columns: LinkColumn[] = [
    {
      title: 'Quick Links',
      links: [
        { label: 'Home', href: '#' },
        { label: 'Shop', href: '#products' },
        { label: 'About', href: '#about' },
        { label: 'Contact', href: '#contact' },
      ],
    },
    {
      title: 'Collections',
      links: [
        { label: 'Ganesha Collection', href: '#categories' },
        { label: 'Krishna Collection', href: '#categories' },
        { label: 'Mata Rani Collection', href: '#categories' },
        { label: 'Shiv Collection', href: '#categories' },
      ],
    },
    {
      title: 'Customer Care',
      links: [
        { label: 'FAQs', href: '#' },
        { label: 'Shipping Policy', href: '#' },
        { label: 'Return Policy', href: '#' },
        { label: 'Terms & Conditions', href: '#' },
      ],
    },
  ];

  readonly socials = [
    { label: 'Instagram', icon: 'ti ti-brand-instagram', href: 'https://instagram.com/yourhandle' },
    { label: 'Facebook', icon: 'ti ti-brand-facebook', href: 'https://www.facebook.com/share/1HGXDSoV6P/' },
    { label: 'WhatsApp', icon: 'ti ti-brand-whatsapp', href: 'https://wa.me/919146752685' },
    { label: 'YouTube', icon: 'ti ti-brand-youtube', href: 'https://youtube.com/@yourchannel' },
  ];

  readonly badges = [
    { icon: 'ti ti-shield-check', label: 'Secure Payments' },
    { icon: 'ti ti-refresh', label: 'Easy Returns' },
    { icon: 'ti ti-rosette-discount-check', label: '100% Satisfaction' },
  ];
}
