import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from './api-config';

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: string;
    avatar: string | null;
    addressLine: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    latitude: number | null;
    longitude: number | null;
}

export interface AddressInput {
    addressLine: string;
    city: string;
    state: string;
    pincode: string;
    latitude: number | null;
    longitude: number | null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly http = inject(HttpClient);

    readonly currentUser = signal<AuthUser | null>(null);
    readonly token = signal<string | null>(localStorage.getItem('da_token'));

    constructor() {
        const saved = localStorage.getItem('da_user');
        if (saved) this.currentUser.set(JSON.parse(saved));
    }

    register(name: string, email: string, password: string) {
        return this.http.post<{ token: string; user: AuthUser }>(`${API_BASE_URL}/auth/register`, {
            name,
            email,
            password,
        });
    }

    login(email: string, password: string) {
        return this.http.post<{ token: string; user: AuthUser }>(`${API_BASE_URL}/auth/login`, {
            email,
            password,
        });
    }

    updateProfile(name: string) {
        return this.http.patch<{ user: AuthUser }>(
            `${API_BASE_URL}/auth/me`,
            { name },
            { headers: { Authorization: `Bearer ${this.token()}` } },
        );
    }

    updateAddress(address: AddressInput) {
        return this.http.patch<{ user: AuthUser }>(
            `${API_BASE_URL}/auth/me/address`,
            address,
            { headers: { Authorization: `Bearer ${this.token()}` } },
        );
    }

    uploadAvatar(file: File) {
        const formData = new FormData();
        formData.append('avatar', file);
        return this.http.post<{ user: AuthUser }>(`${API_BASE_URL}/auth/me/avatar`, formData, {
            headers: { Authorization: `Bearer ${this.token()}` },
        });
    }

    setSession(token: string, user: AuthUser) {
        this.token.set(token);
        this.currentUser.set(user);
        localStorage.setItem('da_token', token);
        localStorage.setItem('da_user', JSON.stringify(user));
    }

    updateUser(user: AuthUser) {
        this.currentUser.set(user);
        localStorage.setItem('da_user', JSON.stringify(user));
    }

    logout() {
        this.token.set(null);
        this.currentUser.set(null);
        localStorage.removeItem('da_token');
        localStorage.removeItem('da_user');
    }
}