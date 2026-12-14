import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { API_BASE_URL } from './api-config';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';
import { AuthModalService } from './auth-modal.service';

export interface CartItem {
  id: number;
  productId: number;
  name: string;
  image: string;
  price: number;
  qty: number;
}

export interface AddToCartInput {
  productId: number;
  name: string;
  image: string;
  price: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly authModal = inject(AuthModalService);

  readonly items = signal<CartItem[]>([]);
  readonly isOpen = signal(false);
  readonly bump = signal(false);

  readonly count = computed(() => this.items().reduce((sum, i) => sum + i.qty, 0));
  readonly subtotal = computed(() => this.items().reduce((sum, i) => sum + i.qty * i.price, 0));

  constructor() {
    if (this.auth.token()) this.refresh();
  }

  private headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.auth.token()}` });
  }

  refresh(): void {
    if (!this.auth.token()) {
      this.items.set([]);
      return;
    }
    this.http.get<{ items: any[] }>(`${API_BASE_URL}/cart`, { headers: this.headers() }).subscribe({
      next: (res) => {
        this.items.set(
          res.items.map((i) => ({
            id: i.id,
            productId: i.product_id,
            name: i.name,
            image: i.image,
            price: Number(i.price),
            qty: i.qty,
          })),
        );
      },
      error: () => { },
    });
  }

  add(product: AddToCartInput, qty = 1): void {
    if (!this.auth.token()) {
      this.toast.show('Please login to add items to your cart');
      this.authModal.show('login');
      return;
    }

    this.http
      .post(`${API_BASE_URL}/cart`, { productId: product.productId, qty }, { headers: this.headers() })
      .subscribe({
        next: () => {
          this.refresh();
          this.pulse();
          this.toast.show(`${product.name} added to cart`);
        },
        error: (err) => this.toast.show(err?.error?.message || 'Could not add to cart'),
      });
  }

  increase(id: number): void {
    const item = this.items().find((i) => i.id === id);
    if (item) this.updateQty(id, item.qty + 1);
  }

  decrease(id: number): void {
    const item = this.items().find((i) => i.id === id);
    if (!item) return;
    if (item.qty <= 1) {
      this.remove(id);
      return;
    }
    this.updateQty(id, item.qty - 1);
  }

  private updateQty(id: number, qty: number): void {
    this.http.patch(`${API_BASE_URL}/cart/${id}`, { qty }, { headers: this.headers() }).subscribe({
      next: () => this.refresh(),
    });
  }

  remove(id: number): void {
    this.http.delete(`${API_BASE_URL}/cart/${id}`, { headers: this.headers() }).subscribe({
      next: () => this.refresh(),
    });
  }

  clear(): void {
    this.http.delete(`${API_BASE_URL}/cart`, { headers: this.headers() }).subscribe({
      next: () => this.items.set([]),
    });
  }

  open(): void {
    if (!this.auth.token()) {
      this.toast.show('Please login to view your cart');
      this.authModal.show('login');
      return;
    }
    this.refresh();
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  announce(): void {
    this.open();
  }

  private pulse(): void {
    this.bump.set(true);
    setTimeout(() => this.bump.set(false), 300);
  }
}