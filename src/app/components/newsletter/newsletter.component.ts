import { Component, inject } from '@angular/core';
import { ToastService } from '../../core/toast.service';

@Component({
  selector: 'app-newsletter',
  standalone: true,
  templateUrl: './newsletter.component.html',
  styleUrl: './newsletter.component.css',
})
export class NewsletterComponent {
  private readonly toast = inject(ToastService);

  subscribe(event: Event, form: HTMLFormElement): void {
    event.preventDefault();
    form.reset();
    this.toast.show('Thank you for subscribing!');
  }
}
