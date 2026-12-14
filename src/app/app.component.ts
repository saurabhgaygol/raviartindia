import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthModalComponent } from './components/auth-modal/auth-modal.component';
import { CartDrawerComponent } from './components/cart-drawer/cart-drawer.component';
import { ProfileModalComponent } from './components/profile-modal/profile-modal.component';
import { ScrollService } from './core/scroll.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, AuthModalComponent, CartDrawerComponent, ProfileModalComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  private readonly scroll = inject(ScrollService);

  ngOnInit(): void {
    this.scroll.listen();
  }
}