import { Component, inject } from '@angular/core';
import { ScrollService } from '../../core/scroll.service';
import { ToastService } from '../../core/toast.service';

/** Page ke upar tairne wale elements: progress bar, back-to-top, WhatsApp, toast. */
@Component({
  selector: 'app-floating',
  standalone: true,
  templateUrl: './floating.component.html',
  styleUrl: './floating.component.css',
})
export class FloatingComponent {
  readonly scroll = inject(ScrollService);
  readonly toast = inject(ToastService);
  readonly whatsapp = 'https://wa.me/919876543210';
}
