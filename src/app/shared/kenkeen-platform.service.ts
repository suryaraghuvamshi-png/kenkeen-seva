import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

export interface KenkeenOrder {
  id: string;
  type: string;
  title: string;
  detail: string;
  amount: number;
  status: string;
  createdAt: string;
  paymentMethod?: string;
  paymentStatus?: string;
}

export interface DemoUser {
  name: string;
  email: string;
}

export type DemoRegistrationResult = 'created' | 'already-exists' | 'storage-error';

export type PendingCheckout = Omit<KenkeenOrder, 'id' | 'createdAt' | 'paymentMethod' | 'paymentStatus'> & { id?: string };

export interface EarlyAccessLead {
  email: string;
  createdAt: string;
}

export interface BookingDraft {
  service: string;
  details: Record<string, string | number>;
}

export interface FoodCartItem {
  id: string;
  dishSlug: string;
  name: string;
  price: number;
  quantity: number;
  restaurantSlug: string;
  restaurantName: string;
  restaurantImage: string;
  deliveryFee: number;
}

@Injectable({ providedIn: 'root' })
export class KenkeenPlatformService {
  private readonly router = inject(Router);
  private readonly storageAvailable = typeof localStorage !== 'undefined';
  readonly cities = ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune', 'Kochi'];
  readonly selectedCity = signal(this.readCity());
  readonly orders = signal<KenkeenOrder[]>(this.readOrders());
  readonly orderCount = computed(() => this.orders().length);
  readonly cart = signal<FoodCartItem[]>(this.readFoodCart());
  readonly bookingDraft = signal<BookingDraft | null>(null);
  private readonly demoAccounts = signal<DemoUser[]>(this.readDemoAccounts());
  readonly currentUser = signal<DemoUser | null>(this.readDemoUser());
  readonly pendingCheckout = signal<PendingCheckout | null>(null);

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

  updateFoodCart(update: (items: FoodCartItem[]) => FoodCartItem[]): void {
    const updated = update(this.cart());
    if (this.storageAvailable) localStorage.setItem('kenkeen_food_cart', JSON.stringify(updated));
    this.cart.set(updated);
  }

  setFoodCart(items: FoodCartItem[]): void {
    if (this.storageAvailable) localStorage.setItem('kenkeen_food_cart', JSON.stringify(items));
    this.cart.set(items);
  }

  addOrder(order: Omit<KenkeenOrder, 'id' | 'createdAt'> & { id?: string }): KenkeenOrder {
    const saved: KenkeenOrder = { ...order, id: order.id ?? `KS-${Date.now().toString().slice(-8)}`, createdAt: new Date().toISOString() };
    const updated = [saved, ...this.orders()];
    this.orders.set(updated);
    this.bookingDraft.set(null);
    if (this.storageAvailable) localStorage.setItem('kenkeen_orders', JSON.stringify(updated));
    return saved;
  }

  registerDemoUser(user: DemoUser): DemoRegistrationResult {
    const email = user.email.trim().toLowerCase();
    if (this.demoAccounts().some((account) => account.email === email)) return 'already-exists';
    const account = { name: user.name.trim(), email };
    const updated = [...this.demoAccounts(), account];
    if (this.storageAvailable) {
      try {
        localStorage.setItem('kenkeen_demo_accounts', JSON.stringify(updated));
      } catch {
        return 'storage-error';
      }
    }
    this.demoAccounts.set(updated);
    this.setCurrentDemoUser(account);
    return 'created';
  }

  loginDemoUser(email: string): boolean {
    const account = this.demoAccounts().find((user) => user.email === email.trim().toLowerCase());
    if (!account) return false;
    this.setCurrentDemoUser(account);
    return true;
  }

  signOut(): void {
    this.currentUser.set(null);
    if (this.storageAvailable) localStorage.removeItem('kenkeen_demo_user');
  }

  startCheckout(order: PendingCheckout): void {
    this.pendingCheckout.set(order);
    void this.router.navigateByUrl(this.currentUser() ? '/checkout' : '/account');
  }

  completeDemoPayment(paymentMethod: string): KenkeenOrder | null {
    const checkout = this.pendingCheckout();
    if (!checkout) return null;
    const order = this.addOrder({
      ...checkout,
      paymentMethod,
      paymentStatus: 'Demo only - not charged'
    });
    if (order.type === 'Food') this.setFoodCart([]);
    this.pendingCheckout.set(null);
    return order;
  }

  cancelCheckout(): void {
    this.pendingCheckout.set(null);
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

  private readFoodCart(): FoodCartItem[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const value: unknown = JSON.parse(localStorage.getItem('kenkeen_food_cart') ?? '[]');
      if (!Array.isArray(value)) return [];
      return value.filter((item): item is FoodCartItem =>
        typeof item === 'object' && item !== null &&
        'id' in item && typeof item.id === 'string' &&
        'dishSlug' in item && typeof item.dishSlug === 'string' &&
        'name' in item && typeof item.name === 'string' &&
        'price' in item && typeof item.price === 'number' && Number.isFinite(item.price) &&
        'quantity' in item && typeof item.quantity === 'number' && Number.isInteger(item.quantity) && item.quantity > 0 &&
        'restaurantSlug' in item && typeof item.restaurantSlug === 'string' &&
        'restaurantName' in item && typeof item.restaurantName === 'string' &&
        'restaurantImage' in item && typeof item.restaurantImage === 'string' &&
        'deliveryFee' in item && typeof item.deliveryFee === 'number' && Number.isFinite(item.deliveryFee)
      );
    } catch {
      return [];
    }
  }

  private readDemoUser(): DemoUser | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const value: unknown = JSON.parse(localStorage.getItem('kenkeen_demo_user') ?? 'null');
      if (typeof value !== 'object' || value === null || !('name' in value) || !('email' in value)) return null;
      const user = value as DemoUser;
      if (typeof user.name !== 'string' || typeof user.email !== 'string') return null;
      return this.demoAccounts().find((account) => account.email === user.email) ?? null;
    } catch {
      return null;
    }
  }

  private readDemoAccounts(): DemoUser[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const value: unknown = JSON.parse(localStorage.getItem('kenkeen_demo_accounts') ?? '[]');
      if (!Array.isArray(value)) return [];
      return value.filter((item): item is DemoUser =>
        typeof item === 'object' && item !== null &&
        'name' in item && typeof item.name === 'string' &&
        'email' in item && typeof item.email === 'string'
      );
    } catch {
      return [];
    }
  }

  private setCurrentDemoUser(user: DemoUser): void {
    this.currentUser.set(user);
    if (this.storageAvailable) localStorage.setItem('kenkeen_demo_user', JSON.stringify(user));
  }
}
