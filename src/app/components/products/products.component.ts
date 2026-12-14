import { Component, inject } from '@angular/core';
import { ImgSrcDirective } from '../../core/img-src.directive';
import { RevealDirective } from '../../core/reveal.directive';
import { ImageKey, IMAGES } from '../../core/images';
import { CartService } from '../../core/cart.service';
import { ToastService } from '../../core/toast.service';

interface Product {
  id: number;      // database ka product id (schema.sql ke seed order se match karta hai)
  key: ImageKey;
  name: string;
  price: string;
  oldPrice: string;
  badge?: string;
  wished?: boolean;
}

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [ImgSrcDirective, RevealDirective],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css',
})
export class ProductsComponent {
  readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  readonly products: Product[] = [
    { id: 1, key: 'ganesha', name: 'Brass Lord Ganesha Idol', price: '₹2,499', oldPrice: '₹3,499', badge: 'Best Seller' },
    { id: 2, key: 'krishna', name: 'Lord Krishna Murti', price: '₹2,999', oldPrice: '₹3,999' },
    { id: 3, key: 'mata', name: 'Mata Rani Murti', price: '₹3,499', oldPrice: '₹4,499' },
    { id: 4, key: 'shiv', name: 'Lord Shiva Statue', price: '₹2,799', oldPrice: '₹3,499' },
    { id: 5, key: 'hanuman', name: 'Lord Hanuman Idol', price: '₹2,199', oldPrice: '₹2,999' },
  ];

  toggleWish(product: Product): void {
    product.wished = !product.wished;
    this.toast.show(product.wished ? 'Added to wishlist' : 'Removed from wishlist');
  }

  addToCart(product: Product): void {
    this.cart.add({
      productId: product.id,
      name: product.name,
      image: IMAGES[product.key][0],
      price: Number(product.price.replace(/[^0-9.]/g, '')),
    });
  }
}