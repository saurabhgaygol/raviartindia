import { Component, inject, signal } from '@angular/core';
import { CartService } from '../../core/cart.service';
import { ToastService } from '../../core/toast.service';
import { ScrollService } from '../../core/scroll.service';
import { AuthModalService } from '../../core/auth-modal.service';

interface NavLink { label: string; href: string; caret?: boolean; active?: boolean; }

@Component({
  selector: 'app-site-header',
  standalone: true,
  templateUrl: './site-header.component.html',
  styleUrl: './site-header.component.css',
})
export class SiteHeaderComponent {
  readonly cart = inject(CartService);
  readonly scroll = inject(ScrollService);
  private readonly toast = inject(ToastService);
  private readonly authModal = inject(AuthModalService);

  readonly menuOpen = signal(false);

  readonly links: NavLink[] = [
    { label: 'Home', href: '#', active: true },
    { label: 'Shop', href: '#products', caret: true },
    { label: 'Collections', href: '#categories', caret: true },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ];

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  wishlist(): void {
    this.toast.show('Your wishlist is ready');
  }

  openLogin(): void {
    this.authModal.show('login');
  }
}