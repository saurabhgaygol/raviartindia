import { Component, inject, signal } from '@angular/core';
import { CartService } from '../../core/cart.service';
import { ToastService } from '../../core/toast.service';
import { ScrollService } from '../../core/scroll.service';
import { AuthModalService } from '../../core/auth-modal.service';
import { AuthService } from '../../core/auth.service';
import { ProfileModalService } from '../../core/profile-modal.service';
import { API_ORIGIN } from '../../core/api-config';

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
  readonly auth = inject(AuthService);
  readonly profileModal = inject(ProfileModalService);
  private readonly toast = inject(ToastService);
  private readonly authModal = inject(AuthModalService);

  readonly menuOpen = signal(false);
  readonly userMenuOpen = signal(false);

  readonly links: NavLink[] = [
    { label: 'Home', href: '#', active: true },
    { label: 'Shop', href: '#products', caret: true },
    { label: 'Collections', href: '#categories', caret: true },
    { label: 'About', href: '#about' },
    { label: 'Contact', href: '#contact' },
  ];

  get avatarUrl(): string | null {
    const avatar = this.auth.currentUser()?.avatar;
    if (!avatar) return null;
    return avatar.startsWith('http') ? avatar : `${API_ORIGIN}${avatar}`;
  }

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

  toggleUserMenu(): void {
    this.userMenuOpen.update((open) => !open);
  }

  openProfile(): void {
    this.userMenuOpen.set(false);
    this.profileModal.show();
  }

  logout(): void {
    this.auth.logout();
    this.userMenuOpen.set(false);
    this.toast.show('Logged out');
  }
}