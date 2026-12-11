import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AuthModalService {
    readonly isOpen = signal(false);
    readonly mode = signal<'login' | 'signup'>('login');

    show(mode: 'login' | 'signup' = 'login') {
        this.mode.set(mode);
        this.isOpen.set(true);
    }

    hide() {
        this.isOpen.set(false);
    }
}