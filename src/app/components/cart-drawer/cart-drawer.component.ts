import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../core/cart.service';

@Component({
    selector: 'app-cart-drawer',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './cart-drawer.component.html',
    styleUrl: './cart-drawer.component.css',
})
export class CartDrawerComponent {
    readonly cart = inject(CartService);

    checkout(): void {
        // real checkout flow baad mein wire karenge
        this.cart.close();
    }
}