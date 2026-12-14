import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as L from 'leaflet';
import { AuthService } from '../../core/auth.service';
import { ProfileModalService } from '../../core/profile-modal.service';
import { API_ORIGIN } from '../../core/api-config';

@Component({
    selector: 'app-profile-modal',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './profile-modal.component.html',
    styleUrl: './profile-modal.component.css',
})
export class ProfileModalComponent implements AfterViewInit, OnDestroy {
    private readonly auth = inject(AuthService);
    readonly modal = inject(ProfileModalService);

    @ViewChild('mapEl') mapElRef?: ElementRef<HTMLDivElement>;

    readonly name = signal('');
    readonly loading = signal(false);
    readonly uploading = signal(false);
    readonly errorMsg = signal('');

    readonly addressLine = signal('');
    readonly city = signal('');
    readonly state = signal('');
    readonly pincode = signal('');
    readonly latitude = signal<number | null>(null);
    readonly longitude = signal<number | null>(null);
    readonly savingAddress = signal(false);
    readonly addressError = signal('');
    readonly addressSaved = signal(false);

    private map: L.Map | null = null;
    private marker: L.Marker | null = null;
    private resizeObserver?: ResizeObserver;
    private resizeTimer: ReturnType<typeof setTimeout> | null = null;

    get user() {
        return this.auth.currentUser();
    }

    get avatarUrl(): string | null {
        const avatar = this.user?.avatar;
        if (!avatar) return null;
        return avatar.startsWith('http') ? avatar : `${API_ORIGIN}${avatar}`;
    }

    constructor() {
        effect(() => {
            if (this.modal.isOpen()) {
                const u = this.auth.currentUser();
                if (u) {
                    this.name.set(u.name);
                    this.addressLine.set(u.addressLine || '');
                    this.city.set(u.city || '');
                    this.state.set(u.state || '');
                    this.pincode.set(u.pincode || '');
                    this.latitude.set(u.latitude ?? null);
                    this.longitude.set(u.longitude ?? null);
                }
                this.errorMsg.set('');
                this.addressError.set('');
                this.addressSaved.set(false);

                setTimeout(() => this.initMap(), 350);
            } else {
                this.destroyMap();
            }
        }, { allowSignalWrites: true });
    }

    ngAfterViewInit(): void { }

    ngOnDestroy(): void {
        this.destroyMap();
    }

    private initMap(): void {
        if (!this.mapElRef || this.map) return;

        const lat = this.latitude() ?? 20.5937;
        const lng = this.longitude() ?? 78.9629;
        const zoom = this.latitude() ? 15 : 5;

        const el = this.mapElRef.nativeElement;

        this.map = L.map(el, {
            scrollWheelZoom: false,
            zoomAnimation: false,
            fadeAnimation: false,
            preferCanvas: true,
        }).setView([lat, lng], zoom);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19,
        }).addTo(this.map);

        const icon = L.divIcon({
            className: 'da-marker',
            html: '<div class="da-marker-dot"></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10],
        });

        this.marker = L.marker([lat, lng], { draggable: true, icon }).addTo(this.map);

        this.marker.on('dragend', () => {
            const pos = this.marker!.getLatLng();
            this.latitude.set(pos.lat);
            this.longitude.set(pos.lng);
        });

        this.map.on('click', (e: L.LeafletMouseEvent) => {
            this.marker!.setLatLng(e.latlng);
            this.latitude.set(e.latlng.lat);
            this.longitude.set(e.latlng.lng);
        });

        this.resizeObserver = new ResizeObserver(() => {
            if (this.resizeTimer) clearTimeout(this.resizeTimer);
            this.resizeTimer = setTimeout(() => this.refreshMap(), 100);
        });
        this.resizeObserver.observe(el);

        setTimeout(() => this.refreshMap(), 50);
    }

    private refreshMap(): void {
        if (!this.map) return;
        const center = this.map.getCenter();
        const zoom = this.map.getZoom();
        this.map.invalidateSize({ animate: false, pan: false } as any);
        this.map.setView(center, zoom, { animate: false });
    }

    private destroyMap(): void {
        this.resizeObserver?.disconnect();
        this.resizeObserver = undefined;
        if (this.resizeTimer) {
            clearTimeout(this.resizeTimer);
            this.resizeTimer = null;
        }

        if (this.map) {
            this.map.remove();
            this.map = null;
            this.marker = null;
        }
    }

    useMyLocation(): void {
        if (!navigator.geolocation) {
            this.addressError.set('Location is not supported in this browser');
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                this.latitude.set(latitude);
                this.longitude.set(longitude);
                if (this.map && this.marker) {
                    this.map.setView([latitude, longitude], 16);
                    this.marker.setLatLng([latitude, longitude]);
                }
            },
            () => {
                this.addressError.set('Could not get your location. Please allow location access or pick manually on the map.');
            },
        );
    }

    close(): void {
        this.modal.hide();
    }

    onFileSelected(event: Event): void {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        if (!file) return;

        this.uploading.set(true);
        this.errorMsg.set('');
        this.auth.uploadAvatar(file).subscribe({
            next: (res) => {
                this.auth.updateUser(res.user);
                this.uploading.set(false);
            },
            error: (err) => {
                this.uploading.set(false);
                this.errorMsg.set(err?.error?.message || 'Could not upload image');
            },
        });
    }

    saveName(): void {
        const trimmed = this.name().trim();
        if (!trimmed) {
            this.errorMsg.set('Name cannot be empty');
            return;
        }
        this.loading.set(true);
        this.errorMsg.set('');
        this.auth.updateProfile(trimmed).subscribe({
            next: (res) => {
                this.auth.updateUser(res.user);
                this.loading.set(false);
            },
            error: (err) => {
                this.loading.set(false);
                this.errorMsg.set(err?.error?.message || 'Could not save changes');
            },
        });
    }

    saveAddress(): void {
        this.savingAddress.set(true);
        this.addressError.set('');
        this.addressSaved.set(false);

        this.auth.updateAddress({
            addressLine: this.addressLine().trim(),
            city: this.city().trim(),
            state: this.state().trim(),
            pincode: this.pincode().trim(),
            latitude: this.latitude(),
            longitude: this.longitude(),
        }).subscribe({
            next: (res) => {
                this.auth.updateUser(res.user);
                this.savingAddress.set(false);
                this.addressSaved.set(true);
            },
            error: (err) => {
                this.savingAddress.set(false);
                this.addressError.set(err?.error?.message || 'Could not save address');
            },
        });
    }
}