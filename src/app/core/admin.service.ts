import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from './auth.service';
import { API_BASE_URL } from './api-config';

export interface ProductImage {
    id: number;
    product_id: number;
    image_path: string;
    sort_order: number;
}

export interface AdminProduct {
    id: number;
    slug: string;
    name: string;
    collection: string;
    price: number;
    old_price: number | null;
    image: string;
    description: string | null;
    badge: string | null;
    stock: number;
    is_active: number;
    images: ProductImage[];
}

export interface AdminOrderItem {
    id: number;
    order_id: number;
    product_id: number;
    name: string;
    price: number;
    qty: number;
}

export interface AdminOrder {
    id: number;
    user_id: number;
    razorpay_order_id: string;
    razorpay_payment_id: string | null;
    amount: number;
    status: string;
    customer_name: string | null;
    customer_phone: string | null;
    address_line: string | null;
    city: string | null;
    state: string | null;
    pincode: string | null;
    created_at: string;
    customer_full_name: string;
    customer_email: string;
    items: AdminOrderItem[];
}

export interface AdminUser {
    id: number;
    name: string;
    email: string;
    role: string;
    city: string | null;
    state: string | null;
    pincode: string | null;
    created_at: string;
}

export interface NewUserPayload {
    name: string;
    email: string;
    password: string;
    role: 'customer' | 'admin';
}

@Injectable({ providedIn: 'root' })
export class AdminService {
    private readonly http = inject(HttpClient);
    private readonly auth = inject(AuthService);

    private authHeaders() {
        return { headers: { Authorization: `Bearer ${this.auth.token()}` } };
    }

    listProducts() {
        return this.http.get<{ products: AdminProduct[] }>(`${API_BASE_URL}/admin/products`, this.authHeaders());
    }

    createProduct(formData: FormData) {
        return this.http.post<{ product: AdminProduct }>(`${API_BASE_URL}/admin/products`, formData, this.authHeaders());
    }

    updateProduct(id: number, formData: FormData) {
        return this.http.put<{ product: AdminProduct }>(`${API_BASE_URL}/admin/products/${id}`, formData, this.authHeaders());
    }

    deleteProduct(id: number) {
        return this.http.delete<{ message: string }>(`${API_BASE_URL}/admin/products/${id}`, this.authHeaders());
    }

    deleteProductImage(imageId: number) {
        return this.http.delete<{ message: string }>(`${API_BASE_URL}/admin/products/images/${imageId}`, this.authHeaders());
    }

    listOrders() {
        return this.http.get<{ orders: AdminOrder[] }>(`${API_BASE_URL}/admin/orders`, this.authHeaders());
    }

    listUsers() {
        return this.http.get<{ users: AdminUser[] }>(`${API_BASE_URL}/admin/users`, this.authHeaders());
    }

    createUser(data: NewUserPayload) {
        return this.http.post<{ user: AdminUser }>(`${API_BASE_URL}/admin/users`, data, this.authHeaders());
    }

    setUserRole(id: number, role: 'customer' | 'admin') {
        return this.http.patch<{ user: AdminUser }>(`${API_BASE_URL}/admin/users/${id}/role`, { role }, this.authHeaders());
    }
}