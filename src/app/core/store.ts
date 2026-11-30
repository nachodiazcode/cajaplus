import { Injectable, computed, effect, signal } from '@angular/core';
import { CartLine, Db, PayMethod, Product, ProductInput, Sale, SettleMethod, Shift } from './models';
import { canAddQty, expectedDrawer, paymentAfterEdit, shiftCashSales, shiftFiadoCash, sumLines } from './pos-math';
import { seedProducts } from './seed';

const STORAGE_KEY = 'cajaplus.v1';

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function openShift(openingCash: number): Shift {
  return {
    id: crypto.randomUUID(),
    openedAt: new Date().toISOString(),
    closedAt: null,
    openingCash,
    closingCash: null,
    expectedAtClose: null,
  };
}

function freshDb(): Db {
  return {
    products: seedProducts(),
    sales: [],
    shift: openShift(20000),
    cart: [],
  };
}

function loadDb(): Db {
  const raw = storage()?.getItem(STORAGE_KEY);
  if (!raw) return freshDb();
  try {
    const parsed = JSON.parse(raw) as Partial<Db>;
    if (!Array.isArray(parsed.products) || parsed.products.length === 0) return freshDb();
    return {
      products: parsed.products,
      sales: Array.isArray(parsed.sales) ? parsed.sales : [],
      shift: parsed.shift ?? null,
      cart: Array.isArray(parsed.cart) ? parsed.cart : [],
    };
  } catch {
    return freshDb();
  }
}

@Injectable({ providedIn: 'root' })
export class Store {
  private readonly db = signal<Db>(loadDb());

  readonly products = computed(() => this.db().products);
  readonly sales = computed(() => this.db().sales);
  readonly shift = computed(() => this.db().shift);
  readonly cart = computed(() => this.db().cart);
  readonly shiftOpen = computed(() => {
    const shift = this.db().shift;
    return !!shift && !shift.closedAt;
  });
  readonly cartCount = computed(() => this.db().cart.reduce((total, line) => total + line.qty, 0));
  readonly cartTotal = computed(() => sumLines(this.db().cart));
  readonly expectedCash = computed(() => {
    const shift = this.db().shift;
    if (!shift || shift.closedAt) return 0;
    const sales = this.db().sales;
    return expectedDrawer(shift.openingCash, shiftCashSales(sales, shift.id), shiftFiadoCash(sales, shift.id));
  });

  constructor() {
    effect(() => {
      storage()?.setItem(STORAGE_KEY, JSON.stringify(this.db()));
    });
  }

  qtyOf(productId: string): number {
    return this.db().cart.find((line) => line.productId === productId)?.qty ?? 0;
  }

  addToCart(productId: string, qty = 1): 'ok' | 'stock' {
    const amount = Math.max(1, Math.floor(qty));
    let result: 'ok' | 'stock' = 'stock';
    this.db.update((db) => {
      const product = db.products.find((item) => item.id === productId);
      if (!product) return db;
      const current = db.cart.find((line) => line.productId === productId);
      const have = current?.qty ?? 0;
      if (!canAddQty(have, amount, product.stock)) return db;
      result = 'ok';
      const cart: CartLine[] = current
        ? db.cart.map((line) =>
            line.productId === productId
              ? { ...line, qty: have + amount, name: product.name, unitPrice: product.price }
              : line,
          )
        : [...db.cart, { productId, name: product.name, unitPrice: product.price, qty: amount }];
      return { ...db, cart };
    });
    return result;
  }

  removeFromCart(productId: string): void {
    this.db.update((db) => ({
      ...db,
      cart: db.cart.filter((line) => line.productId !== productId),
    }));
  }

  changeQty(productId: string, delta: number): 'ok' | 'stock' {
    if (delta > 0) return this.addToCart(productId);
    this.db.update((db) => {
      const current = db.cart.find((line) => line.productId === productId);
      if (!current) return db;
      const qty = current.qty + delta;
      const cart = qty <= 0 ? db.cart.filter((line) => line.productId !== productId) : db.cart.map((line) => (line.productId === productId ? { ...line, qty } : line));
      return { ...db, cart };
    });
    return 'ok';
  }

  clearCart(): void {
    this.db.update((db) => ({ ...db, cart: [] }));
  }

  checkout(method: PayMethod, paid: number, customerName: string): Sale | null {
    let sale: Sale | null = null;
    this.db.update((db) => {
      const shift = db.shift;
      if (!shift || shift.closedAt || db.cart.length === 0) return db;
      const total = sumLines(db.cart);
      const name = customerName.trim();
      if (method === 'fiado' && !name) return db;
      if (method === 'efectivo' && paid < total) return db;
      const received = method === 'efectivo' ? paid : total;
      const number = db.sales.reduce((max, item) => Math.max(max, item.number), 100) + 1;
      sale = {
        id: crypto.randomUUID(),
        number,
        at: new Date().toISOString(),
        lines: db.cart.map((line) => ({ ...line })),
        method,
        total,
        paid: received,
        change: method === 'efectivo' ? received - total : 0,
        customerName: name,
        voided: false,
        fiadoSettled: false,
        shiftId: shift.id,
      };
      const products = db.products.map((product) => {
        const line = db.cart.find((item) => item.productId === product.id);
        return line ? { ...product, stock: Math.max(0, product.stock - line.qty) } : product;
      });
      return { ...db, products, sales: [sale, ...db.sales], cart: [] };
    });
    return sale;
  }

  removeSaleLine(saleId: string, productId: string): boolean {
    let done = false;
    this.db.update((db) => {
      const shift = db.shift;
      if (!shift || shift.closedAt) return db;
      const sale = db.sales.find((item) => item.id === saleId);
      if (!sale || sale.voided || sale.shiftId !== shift.id) return db;
      const line = sale.lines.find((item) => item.productId === productId);
      if (!line) return db;
      done = true;
      const products = db.products.map((product) =>
        product.id === productId ? { ...product, stock: product.stock + line.qty } : product,
      );
      const lines = sale.lines.filter((item) => item.productId !== productId);
      const sales = db.sales.map((item) => {
        if (item.id !== saleId) return item;
        if (lines.length === 0) return { ...item, lines, total: 0, paid: 0, change: 0, voided: true };
        const total = sumLines(lines);
        const payment = paymentAfterEdit(item.method, item.paid, total);
        return { ...item, lines, total, ...payment };
      });
      return { ...db, products, sales };
    });
    return done;
  }

  voidSale(saleId: string): boolean {
    let done = false;
    this.db.update((db) => {
      const shift = db.shift;
      if (!shift || shift.closedAt) return db;
      const sale = db.sales.find((item) => item.id === saleId);
      if (!sale || sale.voided || sale.shiftId !== shift.id) return db;
      done = true;
      const products = db.products.map((product) => {
        const line = sale.lines.find((item) => item.productId === product.id);
        return line ? { ...product, stock: product.stock + line.qty } : product;
      });
      const sales = db.sales.map((item) => (item.id === saleId ? { ...item, voided: true } : item));
      return { ...db, products, sales };
    });
    return done;
  }

  settleFiado(saleId: string, method: SettleMethod): boolean {
    let done = false;
    this.db.update((db) => {
      const shift = db.shift;
      if (!shift || shift.closedAt) return db;
      const sale = db.sales.find((item) => item.id === saleId);
      if (!sale || sale.voided || sale.method !== 'fiado' || sale.fiadoSettled) return db;
      done = true;
      const sales = db.sales.map((item) =>
        item.id === saleId
          ? {
              ...item,
              fiadoSettled: true,
              fiadoSettledMethod: method,
              fiadoSettledAt: new Date().toISOString(),
              fiadoShiftId: shift.id,
            }
          : item,
      );
      return { ...db, sales };
    });
    return done;
  }

  openDrawer(openingCash: number): void {
    this.db.update((db) => {
      if (db.shift && !db.shift.closedAt) return db;
      return { ...db, shift: openShift(Math.max(0, Math.round(openingCash))) };
    });
  }

  closeDrawer(counted: number): void {
    this.db.update((db) => {
      const shift = db.shift;
      if (!shift || shift.closedAt) return db;
      const expected = expectedDrawer(shift.openingCash, shiftCashSales(db.sales, shift.id), shiftFiadoCash(db.sales, shift.id));
      return {
        ...db,
        shift: {
          ...shift,
          closedAt: new Date().toISOString(),
          closingCash: Math.max(0, Math.round(counted)),
          expectedAtClose: expected,
        },
      };
    });
  }

  upsertProduct(input: ProductInput): string | null {
    let error: string | null = null;
    this.db.update((db) => {
      const name = input.name.trim();
      const sku = (input.sku.trim() || `P-${Date.now().toString().slice(-6)}`).toUpperCase();
      if (!name) {
        error = 'Ponle un nombre.';
        return db;
      }
      if (!Number.isFinite(input.price) || input.price <= 0) {
        error = 'El precio tiene que ser mayor a cero.';
        return db;
      }
      if (db.products.some((product) => product.sku === sku && product.id !== input.id)) {
        error = 'Ese código ya existe.';
        return db;
      }
      const product: Product = {
        id: input.id ?? crypto.randomUUID(),
        sku,
        name,
        price: Math.round(input.price),
        stock: Math.max(0, Math.round(input.stock)),
        category: input.category,
        favorite: input.favorite,
      };
      const products = input.id
        ? db.products.map((item) => (item.id === input.id ? product : item))
        : [product, ...db.products];
      const cart = db.cart.map((line) =>
        line.productId === product.id ? { ...line, name: product.name, unitPrice: product.price } : line,
      );
      return { ...db, products, cart };
    });
    return error;
  }

  deleteProduct(id: string): void {
    this.db.update((db) => ({
      ...db,
      products: db.products.filter((product) => product.id !== id),
      cart: db.cart.filter((line) => line.productId !== id),
    }));
  }

  toggleFavorite(id: string): void {
    this.db.update((db) => ({
      ...db,
      products: db.products.map((product) => (product.id === id ? { ...product, favorite: !product.favorite } : product)),
    }));
  }

  restoreCatalog(): void {
    this.db.update((db) => ({ ...db, products: seedProducts(), cart: [] }));
  }
}
