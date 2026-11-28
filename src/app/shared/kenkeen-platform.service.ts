import { computed, Injectable, signal } from '@angular/core';

export interface KenkeenOrder {
  id: string;
  type: string;
  title: string;
  detail: string;
  amount: number;
  status: string;
  createdAt: string;
}

export interface EarlyAccessLead {
  email: string;
  createdAt: string;
}

export interface BookingDraft {
  service: string;
  details: Record<string, string | number>;
}

@Injectable({ providedIn: 'root' })
export class KenkeenPlatformService {
  private readonly storageAvailable = typeof localStorage !== 'undefined';
  readonly cities = ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune', 'Kochi'];
  readonly selectedCity = signal(this.readCity());
  readonly orders = signal<KenkeenOrder[]>(this.readOrders());
  readonly orderCount = computed(() => this.orders().length);
  readonly cart = signal<{ name: string; quantity: number; price: number }[]>([]);
  readonly bookingDraft = signal<BookingDraft | null>(null);

  setCity(city: string): void {
    if (!this.cities.includes(city)) return;
    this.selectedCity.set(city);
    if (this.storageAvailable) localStorage.setItem('kenkeen_city', city);
  }

  addLead(email: string): boolean {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) return false;
    const leads = this.readLeads();
    if (!leads.some((lead) => lead.email === normalizedEmail)) {
      leads.push({ email: normalizedEmail, createdAt: new Date().toISOString() });
      if (this.storageAvailable) localStorage.setItem('kenkeen_early_access_leads', JSON.stringify(leads));
    }
    return true;
  }

  addOrder(order: Omit<KenkeenOrder, 'id' | 'createdAt'>): KenkeenOrder {
    const saved: KenkeenOrder = { ...order, id: `KS-${Date.now().toString().slice(-8)}`, createdAt: new Date().toISOString() };
    const updated = [saved, ...this.orders()];
    this.orders.set(updated);
    this.bookingDraft.set(null);
    if (this.storageAvailable) localStorage.setItem('kenkeen_orders', JSON.stringify(updated));
    return saved;
  }

  setBookingDraft(draft: BookingDraft): void {
    this.bookingDraft.set(draft);
  }

  private readCity(): string {
    if (typeof localStorage === 'undefined') return 'Bengaluru';
    const city = localStorage.getItem('kenkeen_city');
    return city && ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune', 'Kochi'].includes(city) ? city : 'Bengaluru';
  }

  private readOrders(): KenkeenOrder[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const value: unknown = JSON.parse(localStorage.getItem('kenkeen_orders') ?? '[]');
      return Array.isArray(value) ? value as KenkeenOrder[] : [];
    } catch {
      return [];
    }
  }

  private readLeads(): EarlyAccessLead[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const value: unknown = JSON.parse(localStorage.getItem('kenkeen_early_access_leads') ?? '[]');
      return Array.isArray(value) ? value as EarlyAccessLead[] : [];
    } catch {
      return [];
    }
  }
}
