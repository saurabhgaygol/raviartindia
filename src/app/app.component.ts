import { Component, OnInit, inject } from '@angular/core';
import { TopbarComponent } from './components/topbar/topbar.component';
import { SiteHeaderComponent } from './components/site-header/site-header.component';
import { HeroComponent } from './components/hero/hero.component';
import { CollectionsComponent } from './components/collections/collections.component';
import { ProductsComponent } from './components/products/products.component';
import { TrustComponent } from './components/trust/trust.component';
import { AboutComponent } from './components/about/about.component';
import { ReviewsComponent } from './components/reviews/reviews.component';
import { NewsletterComponent } from './components/newsletter/newsletter.component';
import { SiteFooterComponent } from './components/site-footer/site-footer.component';
import { FloatingComponent } from './components/floating/floating.component';
import { AuthModalComponent } from './components/auth-modal/auth-modal.component';
import { ScrollService } from './core/scroll.service';
import { CartDrawerComponent } from './components/cart-drawer/cart-drawer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    TopbarComponent, SiteHeaderComponent, HeroComponent, CollectionsComponent,
    ProductsComponent, TrustComponent, AboutComponent, ReviewsComponent,
    NewsletterComponent, SiteFooterComponent, FloatingComponent, AuthModalComponent, CartDrawerComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  private readonly scroll = inject(ScrollService);

  ngOnInit(): void {
    this.scroll.listen();
  }
}