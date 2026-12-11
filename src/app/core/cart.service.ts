import { Injectable, computed, inject, signal } from '@angular/core';
import { ToastService } from './toast.service';

export interface CartItem {
  id: string;
  name: string;
  image: string;
  price: number;
  qty: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly toast = inject(ToastService);

  readonly items = signal<CartItem[]>([]);
  readonly isOpen = signal(false);
  readonly bump = signal(false);

  readonly count = computed(() => this.items().reduce((sum, i) => sum + i.qty, 0));
  readonly subtotal = computed(() => this.items().reduce((sum, i) => sum + i.qty * i.price, 0));

  add(item: Omit<CartItem, 'qty'>, qty = 1): void {
    const list = this.items();
    const existing = list.find((i) => i.id === item.id);
    if (existing) {
      this.items.set(list.map((i) => (i.id === item.id ? { ...i, qty: i.qty + qty } : i)));
    } else {
      this.items.set([...list, { ...item, qty }]);
    }
    this.pulse();
    this.toast.show(`${item.name} added to cart`);
  }

  increase(id: string): void {
    this.items.set(this.items().map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i)));
  }

  decrease(id: string): void {
    this.items.set(
      this.items()
        .map((i) => (i.id === id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0),
    );
  }

  remove(id: string): void {
    this.items.set(this.items().filter((i) => i.id !== id));
  }

  clear(): void {
    this.items.set([]);
  }

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  /** header ke cart button se call hota hai */
  announce(): void {
    this.open();
  }

  private pulse(): void {
    this.bump.set(true);
    setTimeout(() => this.bump.set(false), 300);
  }
}