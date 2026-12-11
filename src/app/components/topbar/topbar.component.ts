import { Component } from '@angular/core';

@Component({
  selector: 'app-topbar',
  standalone: true,
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.css',
})
export class TopbarComponent {
  readonly phone = '+91 91467 52685';
  readonly whatsapp = 'https://wa.me/919146752685';
}
