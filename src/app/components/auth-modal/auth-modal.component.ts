import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthModalService } from '../../core/auth-modal.service';

@Component({
    selector: 'app-auth-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './auth-modal.component.html',
    styleUrl: './auth-modal.component.css'
})
export class AuthModalComponent {
    auth = inject(AuthModalService);

    name = '';
    email = '';
    password = '';

    switchMode(mode: 'login' | 'signup') {
        this.auth.mode.set(mode);
    }

    close() {
        this.auth.hide();
    }

    submit() {
        if (!this.email || !this.password) return;
        // yahan apna real login/signup API call wire karna
        this.auth.hide();
        this.name = '';
        this.email = '';
        this.password = '';
    }

    continueWithGoogle() {
        // yahan Google OAuth flow wire karna (Firebase/Auth0/apna backend)
    }

    onBackdrop(event: MouseEvent) {
        if (event.target === event.currentTarget) this.close();
    }
}