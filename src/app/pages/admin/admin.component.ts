import { Component, OnInit, OnDestroy, computed, inject, signal } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import * as XLSX from 'xlsx';
import { AdminService, AdminProduct, AdminOrder, AdminUser, NewUserPayload } from '../../core/admin.service';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { API_ORIGIN } from '../../core/api-config';

type Tab = 'products' | 'orders' | 'users';

interface ProductForm {
    id: number | null;
    slug: string;
    name: string;
    collection: string;
    price: number | null;
    oldPrice: number | null;
    description: string;
    badge: string;
    stock: number | null;
    isActive: boolean;
}

function emptyForm(): ProductForm {
    return {
        id: null, slug: '', name: '', collection: '', price: null,
        oldPrice: null, description: '', badge: '', stock: 100, isActive: true,
    };
}

interface StagedImage {
    file: File;
    previewUrl: string;
}

interface NewUserForm {
    name: string;
    email: string;
    password: string;
    role: 'customer' | 'admin';
}

function emptyUserForm(): NewUserForm {
    return { name: '', email: '', password: '', role: 'customer' };
}

@Component({
    selector: 'app-admin',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './admin.component.html',
    styleUrl: './admin.component.css',
})
export class AdminComponent implements OnInit, OnDestroy {
    private readonly adminService = inject(AdminService);
    private readonly auth = inject(AuthService);
    private readonly toast = inject(ToastService);
    private readonly router = inject(Router);
    private readonly document = inject(DOCUMENT);

    readonly pageSize = 10;

    readonly tab = signal<Tab>('products');
    readonly tabTitle = computed(() => {
        const t = this.tab();
        return t === 'products' ? 'Products' : t === 'orders' ? 'Orders' : 'Users';
    });

    readonly products = signal<AdminProduct[]>([]);
    readonly orders = signal<AdminOrder[]>([]);
    readonly users = signal<AdminUser[]>([]);

    readonly totalRevenue = computed(() =>
        this.orders()
            .filter((o) => o.status === 'paid')
            .reduce((sum, o) => sum + Number(o.amount), 0),
    );

    readonly loading = signal(true);
    readonly errorMsg = signal('');

    // ---------- Search + pagination: Products ----------
    readonly productSearch = signal('');
    readonly productPage = signal(1);

    readonly filteredProducts = computed(() => {
        const term = this.productSearch().trim().toLowerCase();
        const list = this.products();
        if (!term) return list;
        return list.filter((p) =>
            p.name.toLowerCase().includes(term) ||
            p.collection.toLowerCase().includes(term) ||
            p.slug.toLowerCase().includes(term),
        );
    });

    readonly productTotalPages = computed(() => Math.max(1, Math.ceil(this.filteredProducts().length / this.pageSize)));

    readonly pagedProducts = computed(() => {
        const page = Math.min(this.productPage(), this.productTotalPages());
        const start = (page - 1) * this.pageSize;
        return this.filteredProducts().slice(start, start + this.pageSize);
    });

    onProductSearch(value: string): void {
        this.productSearch.set(value);
        this.productPage.set(1);
    }

    productPrevPage(): void { this.productPage.update((p) => Math.max(1, p - 1)); }
    productNextPage(): void { this.productPage.update((p) => Math.min(this.productTotalPages(), p + 1)); }

    // ---------- Search + pagination: Orders ----------
    readonly orderSearch = signal('');
    readonly orderPage = signal(1);

    readonly filteredOrders = computed(() => {
        const term = this.orderSearch().trim().toLowerCase();
        const list = this.orders();
        if (!term) return list;
        return list.filter((o) =>
            String(o.id).includes(term) ||
            (o.customer_full_name || '').toLowerCase().includes(term) ||
            (o.customer_email || '').toLowerCase().includes(term) ||
            (o.status || '').toLowerCase().includes(term),
        );
    });

    readonly orderTotalPages = computed(() => Math.max(1, Math.ceil(this.filteredOrders().length / this.pageSize)));

    readonly pagedOrders = computed(() => {
        const page = Math.min(this.orderPage(), this.orderTotalPages());
        const start = (page - 1) * this.pageSize;
        return this.filteredOrders().slice(start, start + this.pageSize);
    });

    onOrderSearch(value: string): void {
        this.orderSearch.set(value);
        this.orderPage.set(1);
    }

    orderPrevPage(): void { this.orderPage.update((p) => Math.max(1, p - 1)); }
    orderNextPage(): void { this.orderPage.update((p) => Math.min(this.orderTotalPages(), p + 1)); }

    // ---------- Search + pagination: Users ----------
    readonly userSearch = signal('');
    readonly userPage = signal(1);

    readonly filteredUsers = computed(() => {
        const term = this.userSearch().trim().toLowerCase();
        const list = this.users();
        if (!term) return list;
        return list.filter((u) =>
            u.name.toLowerCase().includes(term) ||
            u.email.toLowerCase().includes(term) ||
            u.role.toLowerCase().includes(term),
        );
    });

    readonly userTotalPages = computed(() => Math.max(1, Math.ceil(this.filteredUsers().length / this.pageSize)));

    readonly pagedUsers = computed(() => {
        const page = Math.min(this.userPage(), this.userTotalPages());
        const start = (page - 1) * this.pageSize;
        return this.filteredUsers().slice(start, start + this.pageSize);
    });

    onUserSearch(value: string): void {
        this.userSearch.set(value);
        this.userPage.set(1);
    }

    userPrevPage(): void { this.userPage.update((p) => Math.max(1, p - 1)); }
    userNextPage(): void { this.userPage.update((p) => Math.min(this.userTotalPages(), p + 1)); }

    // ---------- Excel export ----------

    exportProducts(): void {
        const data = this.filteredProducts().map((p) => ({
            ID: p.id,
            Name: p.name,
            Collection: p.collection,
            Price: p.price,
            'Old Price': p.old_price,
            Stock: p.stock,
            Status: p.is_active ? 'Active' : 'Hidden',
            Description: p.description || '',
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Products');
        XLSX.writeFile(wb, `products_${Date.now()}.xlsx`);
    }

    exportOrders(): void {
        const data = this.filteredOrders().map((o) => ({
            'Order ID': o.id,
            Customer: o.customer_full_name,
            Email: o.customer_email,
            Amount: o.amount,
            Status: o.status,
            Date: o.created_at,
            Address: `${o.address_line || ''}, ${o.city || ''}, ${o.state || ''} - ${o.pincode || ''}`,
            Phone: o.customer_phone || '',
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Orders');
        XLSX.writeFile(wb, `orders_${Date.now()}.xlsx`);
    }

    exportUsers(): void {
        const data = this.filteredUsers().map((u) => ({
            ID: u.id,
            Name: u.name,
            Email: u.email,
            Role: u.role,
            City: u.city || '',
            State: u.state || '',
            Joined: u.created_at,
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Users');
        XLSX.writeFile(wb, `users_${Date.now()}.xlsx`);
    }

    // ---------- Core ----------

    readonly showForm = signal(false);
    readonly saving = signal(false);
    form: ProductForm = emptyForm();
    existingImages: { id: number; image_path: string }[] = [];
    stagedImages: StagedImage[] = [];

    readonly expandedOrderId = signal<number | null>(null);

    readonly showUserForm = signal(false);
    readonly savingUser = signal(false);
    userForm: NewUserForm = emptyUserForm();

    ngOnInit(): void {
        this.document.body.classList.add('admin-no-scrollbar');
        this.loadProducts();
        this.loadOrders();
        this.loadUsers();
    }

    ngOnDestroy(): void {
        this.document.body.classList.remove('admin-no-scrollbar');
    }

    setTab(tab: Tab): void {
        this.tab.set(tab);
        this.errorMsg.set('');
    }

    goHome(): void {
        this.router.navigateByUrl('/');
    }

    imageUrl(path: string): string {
        if (!path) return '';
        if (path.startsWith('http') || path.startsWith('assets/')) return path;
        return `${API_ORIGIN}${path}`;
    }

    private handleUnauthorized(err: any): boolean {
        if (err?.status === 401) {
            this.toast.show('Session expired, please login again');
            this.auth.logout();
            this.router.navigateByUrl('/');
            return true;
        }
        return false;
    }

    loadProducts(): void {
        this.adminService.listProducts().subscribe({
            next: (res) => { this.products.set(res.products); this.loading.set(false); },
            error: (err) => {
                this.loading.set(false);
                if (!this.handleUnauthorized(err)) this.errorMsg.set(err?.error?.message || 'Products load nahi ho paaye');
            },
        });
    }

    loadOrders(): void {
        this.adminService.listOrders().subscribe({
            next: (res) => this.orders.set(res.orders),
            error: (err) => { if (!this.handleUnauthorized(err)) this.errorMsg.set(err?.error?.message || 'Orders load nahi ho paaye'); },
        });
    }

    loadUsers(): void {
        this.adminService.listUsers().subscribe({
            next: (res) => this.users.set(res.users),
            error: (err) => { if (!this.handleUnauthorized(err)) this.errorMsg.set(err?.error?.message || 'Users load nahi ho paaye'); },
        });
    }

    toggleOrder(id: number): void {
        this.expandedOrderId.set(this.expandedOrderId() === id ? null : id);
    }

    openAddForm(): void {
        this.form = emptyForm();
        this.existingImages = [];
        this.stagedImages = [];
        this.showForm.set(true);
        this.errorMsg.set('');
    }

    openEditForm(p: AdminProduct): void {
        this.form = {
            id: p.id,
            slug: p.slug,
            name: p.name,
            collection: p.collection,
            price: p.price,
            oldPrice: p.old_price,
            description: p.description || '',
            badge: p.badge || '',
            stock: p.stock,
            isActive: !!p.is_active,
        };
        this.existingImages = p.images ? [...p.images] : [];
        this.stagedImages = [];
        this.showForm.set(true);
        this.errorMsg.set('');
    }

    closeForm(): void {
        this.stagedImages.forEach((s) => URL.revokeObjectURL(s.previewUrl));
        this.showForm.set(false);
    }

    onImagesSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        const files = Array.from(input.files || []);
        const totalCount = this.existingImages.length + this.stagedImages.length + files.length;

        if (totalCount > 6) {
            this.errorMsg.set('Ek product me zyada se zyada 6 images rakh sakte ho');
            input.value = '';
            return;
        }

        files.forEach((file) => {
            this.stagedImages.push({ file, previewUrl: URL.createObjectURL(file) });
        });
        input.value = '';
    }

    removeStagedImage(index: number): void {
        URL.revokeObjectURL(this.stagedImages[index].previewUrl);
        this.stagedImages.splice(index, 1);
    }

    removeExistingImage(imageId: number): void {
        if (!confirm('Ye image hata de?')) return;
        this.adminService.deleteProductImage(imageId).subscribe({
            next: () => { this.existingImages = this.existingImages.filter((img) => img.id !== imageId); },
            error: (err) => { if (!this.handleUnauthorized(err)) this.errorMsg.set(err?.error?.message || 'Image delete nahi hui'); },
        });
    }

    saveProduct(): void {
        if (!this.form.slug || !this.form.name || !this.form.collection || !this.form.price) {
            this.errorMsg.set('Slug, Name, Collection aur Price zaroori hai');
            return;
        }
        if (!this.form.id && this.stagedImages.length === 0) {
            this.errorMsg.set('Kam se kam ek image upload karo');
            return;
        }

        this.saving.set(true);
        this.errorMsg.set('');

        const fd = new FormData();
        fd.append('slug', this.form.slug);
        fd.append('name', this.form.name);
        fd.append('collection', this.form.collection);
        fd.append('price', String(this.form.price));
        if (this.form.oldPrice) fd.append('oldPrice', String(this.form.oldPrice));
        fd.append('description', this.form.description || '');
        fd.append('badge', this.form.badge || '');
        fd.append('stock', String(this.form.stock ?? 0));
        fd.append('isActive', String(this.form.isActive));
        this.stagedImages.forEach((s) => fd.append('images', s.file));

        const request = this.form.id
            ? this.adminService.updateProduct(this.form.id, fd)
            : this.adminService.createProduct(fd);

        request.subscribe({
            next: () => {
                this.saving.set(false);
                this.closeForm();
                this.loadProducts();
            },
            error: (err) => {
                this.saving.set(false);
                if (!this.handleUnauthorized(err)) this.errorMsg.set(err?.error?.message || 'Product save nahi hua');
            },
        });
    }

    deleteProduct(p: AdminProduct): void {
        if (!confirm(`"${p.name}" ko remove karna hai?`)) return;
        this.adminService.deleteProduct(p.id).subscribe({
            next: () => this.loadProducts(),
            error: (err) => { if (!this.handleUnauthorized(err)) this.errorMsg.set(err?.error?.message || 'Delete nahi hua'); },
        });
    }

    openAddUserForm(): void {
        this.userForm = emptyUserForm();
        this.showUserForm.set(true);
        this.errorMsg.set('');
    }

    closeUserForm(): void {
        this.showUserForm.set(false);
    }

    saveUser(): void {
        if (!this.userForm.name || !this.userForm.email || this.userForm.password.length < 8) {
            this.errorMsg.set('Name, Email zaroori hai aur Password kam se kam 8 characters ka ho');
            return;
        }

        this.savingUser.set(true);
        this.errorMsg.set('');

        this.adminService.createUser(this.userForm).subscribe({
            next: () => {
                this.savingUser.set(false);
                this.showUserForm.set(false);
                this.loadUsers();
                this.toast.show('User ban gaya');
            },
            error: (err) => {
                this.savingUser.set(false);
                if (!this.handleUnauthorized(err)) this.errorMsg.set(err?.error?.message || 'User add nahi hua');
            },
        });
    }

    toggleAdmin(u: AdminUser): void {
        const newRole = u.role === 'admin' ? 'customer' : 'admin';
        const label = newRole === 'admin' ? 'Admin banana hai' : 'Customer banana hai (admin access hata denge)';
        if (!confirm(`${u.name} ko ${label}?`)) return;

        this.adminService.setUserRole(u.id, newRole).subscribe({
            next: () => this.loadUsers(),
            error: (err) => { if (!this.handleUnauthorized(err)) this.errorMsg.set(err?.error?.message || 'Role update nahi hua'); },
        });
    }
}