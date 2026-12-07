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

export const RECOMMENDATION_INTERESTS = ['Adventure', 'Heritage', 'Wildlife', 'Coastal', 'Mountains', 'Family'] as const;
export type RecommendationInterest = typeof RECOMMENDATION_INTERESTS[number];

export interface DemoUser {
  name: string;
  email: string;
}

interface DemoAccount extends DemoUser {
  passwordSalt?: string;
  passwordHash?: string;
}

export type DemoRegistrationResult = 'created' | 'already-exists' | 'storage-error' | 'crypto-error';
export type DemoLoginResult = 'signed-in' | 'not-found' | 'invalid-password' | 'password-not-set' | 'storage-error' | 'crypto-error';

const DEMO_PASSWORD_ITERATIONS = 120_000;

async function deriveDemoPassword(password: string, salt: Uint8Array): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: DEMO_PASSWORD_ITERATIONS },
    key,
    256
  );
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function decodeHex(value: string): Uint8Array | null {
  if (!/^(?:[0-9a-f]{2})+$/i.test(value)) return null;
  return new Uint8Array(value.match(/.{2}/g)!.map((byte) => Number.parseInt(byte, 16)));
}

function hashesMatch(left: string, right: string): boolean {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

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
  readonly recommendationPreferences = signal<RecommendationInterest[]>(this.readRecommendationPreferences());
  readonly cart = signal<FoodCartItem[]>(this.readFoodCart());
  readonly bookingDraft = signal<BookingDraft | null>(null);
  private readonly demoAccounts = signal<DemoAccount[]>(this.readDemoAccounts());
  readonly currentUser = signal<DemoUser | null>(this.readDemoUser());
  readonly pendingCheckout = signal<PendingCheckout | null>(null);

  setCity(city: string): void {
    if (!this.cities.includes(city)) return;
    this.selectedCity.set(city);
    if (this.storageAvailable) localStorage.setItem('kenkeen_city', city);
  }

  setRecommendationPreferences(preferences: readonly RecommendationInterest[]): boolean {
    const allowed = new Set<string>(RECOMMENDATION_INTERESTS);
    const updated = [...new Set(preferences.filter((preference) => allowed.has(preference)))];
    this.recommendationPreferences.set(updated);
    if (!this.storageAvailable) return false;
    try {
      localStorage.setItem('kenkeen_recommendation_preferences', JSON.stringify(updated));
    } catch {
      return false;
    }
    return true;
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

  async registerDemoUser(user: DemoUser, password: string): Promise<DemoRegistrationResult> {
    const email = user.email.trim().toLowerCase();
    const existing = this.demoAccounts().find((account) => account.email === email);
    if (existing?.passwordSalt && existing.passwordHash) return 'already-exists';

    if (!globalThis.crypto?.subtle) return 'crypto-error';
    const saltBytes = new Uint8Array(16);
    let passwordHash: string;
    try {
      globalThis.crypto.getRandomValues(saltBytes);
      passwordHash = await deriveDemoPassword(password, saltBytes);
    } catch {
      return 'crypto-error';
    }

    const account: DemoAccount = {
      name: existing?.name ?? user.name.trim(),
      email,
      passwordSalt: Array.from(saltBytes, (byte) => byte.toString(16).padStart(2, '0')).join(''),
      passwordHash
    };
    const updated = existing
      ? this.demoAccounts().map((saved) => saved.email === email ? account : saved)
      : [...this.demoAccounts(), account];
    if (this.storageAvailable) {
      try {
        localStorage.setItem('kenkeen_demo_accounts', JSON.stringify(updated));
      } catch {
        return 'storage-error';
      }
    }
    this.demoAccounts.set(updated);
    if (!this.setCurrentDemoUser({ name: account.name, email: account.email })) return 'storage-error';
    return 'created';
  }

  async loginDemoUser(email: string, password: string): Promise<DemoLoginResult> {
    const account = this.demoAccounts().find((user) => user.email === email.trim().toLowerCase());
    if (!account) return 'not-found';
    if (!account.passwordSalt || !account.passwordHash) return 'password-not-set';
    if (!globalThis.crypto?.subtle) return 'crypto-error';

    const salt = decodeHex(account.passwordSalt);
    if (!salt) return 'crypto-error';
    let passwordHash: string;
    try {
      passwordHash = await deriveDemoPassword(password, salt);
    } catch {
      return 'crypto-error';
    }
    if (!hashesMatch(passwordHash, account.passwordHash)) return 'invalid-password';
    if (!this.setCurrentDemoUser({ name: account.name, email: account.email })) return 'storage-error';
    return 'signed-in';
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

  private readRecommendationPreferences(): RecommendationInterest[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const value: unknown = JSON.parse(localStorage.getItem('kenkeen_recommendation_preferences') ?? '[]');
      if (!Array.isArray(value)) return [];
      const allowed = new Set<string>(RECOMMENDATION_INTERESTS);
      return value.filter((preference): preference is RecommendationInterest => typeof preference === 'string' && allowed.has(preference));
    } catch {
      return [];
    }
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
      return this.demoAccounts().find((account) =>
        account.email === user.email && !!account.passwordSalt && !!account.passwordHash
      ) ?? null;
    } catch {
      return null;
    }
  }

  private readDemoAccounts(): DemoAccount[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const value: unknown = JSON.parse(localStorage.getItem('kenkeen_demo_accounts') ?? '[]');
      if (!Array.isArray(value)) return [];
      return value.filter((item): item is DemoAccount => {
        if (typeof item !== 'object' || item === null || !('name' in item) || !('email' in item)) return false;
        if (typeof item.name !== 'string' || typeof item.email !== 'string') return false;
        const hasSalt = 'passwordSalt' in item;
        const hasHash = 'passwordHash' in item;
        if (!hasSalt && !hasHash) return true;
        return hasSalt && hasHash &&
          typeof item.passwordSalt === 'string' && /^[0-9a-f]{32}$/i.test(item.passwordSalt) &&
          typeof item.passwordHash === 'string' && /^[0-9a-f]{64}$/i.test(item.passwordHash);
      });
    } catch {
      return [];
    }
  }

  private setCurrentDemoUser(user: DemoUser): boolean {
    if (this.storageAvailable) {
      try {
        localStorage.setItem('kenkeen_demo_user', JSON.stringify(user));
      } catch {
        return false;
      }
    }
    this.currentUser.set(user);
    return true;
  }
}
