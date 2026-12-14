import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthModalService } from '../../core/auth-modal.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { CartService } from '../../core/cart.service';

@Component({
    selector: 'app-auth-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './auth-modal.component.html',
    styleUrl: './auth-modal.component.css',
})
export class AuthModalComponent {
    auth = inject(AuthModalService);
    private readonly authService = inject(AuthService);
    private readonly toast = inject(ToastService);
    private readonly cartService = inject(CartService);
    private readonly router = inject(Router);

    name = '';
    email = '';
    password = '';
    loading = signal(false);
    errorMsg = signal('');

    switchMode(mode: 'login' | 'signup') {
        this.auth.mode.set(mode);
        this.errorMsg.set('');
    }

    close() {
        this.auth.hide();
    }

    submit() {
        if (!this.email || !this.password) return;
        this.errorMsg.set('');
        this.loading.set(true);

        const isSignup = this.auth.mode() === 'signup';
        const request = isSignup
            ? this.authService.register(this.name, this.email, this.password)
            : this.authService.login(this.email, this.password);

        request.subscribe({
            next: (res) => {
                this.authService.setSession(res.token, res.user);
                this.toast.show(`Welcome, ${res.user.name}!`);
                this.cartService.refresh();
                this.loading.set(false);
                this.resetForm();
                this.auth.hide();

                if (res.user.role === 'admin') {
                    this.router.navigateByUrl('/admin');
                }
            },
            error: (err) => {
                this.loading.set(false);
                this.errorMsg.set(err?.error?.message || 'Something went wrong, please try again');
            },
        });
    }

    private resetForm() {
        this.name = '';
        this.email = '';
        this.password = '';
    }

    continueWithGoogle() {
        window.location.href = 'https://api.raviartindia.in/api/auth/google';
    }

    onBackdrop(event: MouseEvent) {
        if (event.target === event.currentTarget) this.close();
    }
}