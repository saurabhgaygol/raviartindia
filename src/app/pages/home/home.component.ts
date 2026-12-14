import { Component } from '@angular/core';
import { TopbarComponent } from '../../components/topbar/topbar.component';
import { SiteHeaderComponent } from '../../components/site-header/site-header.component';
import { HeroComponent } from '../../components/hero/hero.component';
import { CollectionsComponent } from '../../components/collections/collections.component';
import { ProductsComponent } from '../../components/products/products.component';
import { TrustComponent } from '../../components/trust/trust.component';
import { AboutComponent } from '../../components/about/about.component';
import { ReviewsComponent } from '../../components/reviews/reviews.component';
import { NewsletterComponent } from '../../components/newsletter/newsletter.component';
import { SiteFooterComponent } from '../../components/site-footer/site-footer.component';
import { FloatingComponent } from '../../components/floating/floating.component';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [
        TopbarComponent, SiteHeaderComponent, HeroComponent, CollectionsComponent,
        ProductsComponent, TrustComponent, AboutComponent, ReviewsComponent,
        NewsletterComponent, SiteFooterComponent, FloatingComponent,
    ],
    templateUrl: './home.component.html',
})
export class HomeComponent { }