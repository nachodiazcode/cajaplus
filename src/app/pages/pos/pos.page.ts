import { Component, ElementRef, HostListener, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CategoryId, ChipId, PayMethod, Sale } from '../../core/models';
import { ClpPipe } from '../../core/clp.pipe';
import { cashChange, canTakeCash } from '../../core/pos-math';
import { digitsOnly, formatWhen, payLabel, ticketLabel } from '../../core/format';
import { CATEGORIES, categoryLabel } from '../../core/seed';
import { Store } from '../../core/store';
import { Icon } from '../../ui/icon';

@Component({
  selector: 'app-pos',
  imports: [ClpPipe, RouterLink, Icon],
  templateUrl: './pos.page.html',
})
export class PosPage {
  protected readonly store = inject(Store);
  private readonly searchBox = viewChild<ElementRef<HTMLInputElement>>('searchBox');

  protected readonly query = signal('');
  protected readonly chip = signal<ChipId>('todos');
  protected readonly cartOpen = signal(false);
  protected readonly payOpen = signal(false);
  protected readonly method = signal<PayMethod>('efectivo');
  protected readonly qtyRaw = signal('1');
  protected readonly receivedRaw = signal('');
  protected readonly customer = signal('');
  protected readonly receipt = signal<Sale | null>(null);
  protected readonly toast = signal('');
  private toastToken = 0;

  protected readonly chips = [
    { id: 'todos' as const, label: 'Todos' },
    { id: 'favoritos' as const, label: 'Favoritos' },
    ...CATEGORIES,
  ];
  protected readonly methods: { id: PayMethod; label: string; hint: string }[] = [
    { id: 'efectivo', label: 'Efectivo', hint: 'Con vuelto' },
    { id: 'mercadopago', label: 'Mercado Pago', hint: 'Anota la máquina' },
    { id: 'bancochile', label: 'Banco de Chile', hint: 'Anota la máquina' },
    { id: 'getnet', label: 'Getnet', hint: 'Santander' },
    { id: 'transferencia', label: 'Transferencia', hint: 'Al momento' },
    { id: 'fiado', label: 'Fiado', hint: 'Queda debiendo' },
  ];
  protected readonly bills = [1000, 2000, 5000, 10000, 20000];

  protected readonly visible = computed(() => {
    const query = this.normalize(this.query());
    const chip = this.chip();
    return this.store.products().filter((product) => {
      if (chip === 'favoritos' && !product.favorite) return false;
      if (chip !== 'todos' && chip !== 'favoritos' && product.category !== chip) return false;
      if (!query) return true;
      return this.normalize(product.name).includes(query) || product.sku.toLowerCase().includes(query);
    });
  });
  protected readonly saleQty = computed(() => {
    const qty = Number(this.qtyRaw());
    if (!Number.isFinite(qty) || qty < 1) return 1;
    return Math.min(999, Math.floor(qty));
  });
  protected readonly received = computed(() => Number(this.receivedRaw()) || 0);
  protected readonly change = computed(() => cashChange(this.store.cartTotal(), this.received()));
  protected readonly canCharge = computed(() => {
    const total = this.store.cartTotal();
    if (!this.store.shiftOpen() || total <= 0) return false;
    if (this.method() === 'efectivo') return canTakeCash(total, this.received());
    if (this.method() === 'fiado') return this.customer().trim().length > 0;
    return true;
  });
  protected readonly fiadoNames = computed(() => {
    const names = new Set<string>();
    for (const sale of this.store.sales()) {
      if (sale.method === 'fiado' && sale.customerName) names.add(sale.customerName);
    }
    return [...names];
  });

  constructor() {
    afterNextRender(() => {
      if (matchMedia('(min-width: 960px)').matches) this.searchBox()?.nativeElement.focus();
    });
  }

  protected labelOf(id: CategoryId): string {
    return categoryLabel(id);
  }

  protected when(iso: string): string {
    return formatWhen(iso);
  }

  protected ticket(number: number): string {
    return ticketLabel(number);
  }

  protected methodName(method: string): string {
    return payLabel(method);
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected onSearchEnter(): void {
    const query = this.query().trim().toLowerCase();
    const exact = this.store.products().find((product) => product.sku.toLowerCase() === query);
    const only = this.visible().length === 1 ? this.visible()[0] : undefined;
    const target = exact ?? only;
    if (!target) return;
    this.add(target.id);
    this.query.set('');
  }

  protected add(productId: string): void {
    const qty = this.saleQty();
    const result = this.store.addToCart(productId, qty);
    if (result === 'stock') {
      const product = this.store.products().find((item) => item.id === productId);
      const left = product ? Math.max(0, product.stock - this.store.qtyOf(productId)) : 0;
      this.flash(left > 0 ? `Solo quedan ${left}.` : 'No queda más stock.');
      return;
    }
    this.qtyRaw.set('1');
    if (matchMedia('(max-width: 959px)').matches && this.store.cartCount() === qty) {
      this.cartOpen.set(false);
    }
  }

  protected remove(productId: string): void {
    this.store.removeFromCart(productId);
  }

  protected stepQty(delta: number): void {
    const next = Math.min(999, Math.max(1, this.saleQty() + delta));
    this.qtyRaw.set(String(next));
  }

  protected onQty(event: Event): void {
    const digits = digitsOnly((event.target as HTMLInputElement).value, 3);
    this.qtyRaw.set(digits);
    (event.target as HTMLInputElement).value = digits;
  }

  protected bump(productId: string, delta: number): void {
    const result = this.store.changeQty(productId, delta);
    if (result === 'stock') this.flash('No queda más stock.');
  }

  protected openPay(): void {
    if (!this.store.shiftOpen() || this.store.cartCount() === 0) return;
    this.cartOpen.set(false);
    this.receipt.set(null);
    this.method.set('efectivo');
    this.receivedRaw.set('');
    this.customer.set('');
    this.payOpen.set(true);
  }

  protected closePay(): void {
    this.payOpen.set(false);
    this.receipt.set(null);
  }

  protected setBill(amount: number | 'exacto'): void {
    const total = this.store.cartTotal();
    this.receivedRaw.set(String(amount === 'exacto' ? total : amount));
  }

  protected typeDigit(digit: string): void {
    this.receivedRaw.set(digitsOnly(`${this.receivedRaw()}${digit}`));
  }

  protected backspace(): void {
    this.receivedRaw.set(this.receivedRaw().slice(0, -1));
  }

  protected onReceived(event: Event): void {
    const digits = digitsOnly((event.target as HTMLInputElement).value);
    this.receivedRaw.set(digits);
    (event.target as HTMLInputElement).value = digits;
  }

  protected onCustomer(event: Event): void {
    this.customer.set((event.target as HTMLInputElement).value);
  }

  protected charge(): void {
    if (!this.canCharge()) return;
    const sale = this.store.checkout(this.method(), this.received(), this.customer());
    if (!sale) {
      this.flash('No se pudo cobrar.');
      return;
    }
    this.receipt.set(sale);
  }

  protected newSale(): void {
    this.closePay();
    this.searchBox()?.nativeElement.focus();
  }

  protected print(): void {
    window.print();
  }

  @HostListener('document:keydown.escape')
  protected closeTop(): void {
    if (this.payOpen()) {
      this.closePay();
      return;
    }
    this.cartOpen.set(false);
  }

  @HostListener('document:keydown', ['$event'])
  protected onKey(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    const typing = target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT';
    if (event.key === '/' && !typing) {
      event.preventDefault();
      this.searchBox()?.nativeElement.focus();
    }
  }

  private normalize(value: string): string {
    return value
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .trim();
  }

  private flash(message: string): void {
    this.toast.set(message);
    const token = ++this.toastToken;
    setTimeout(() => {
      if (this.toastToken === token) this.toast.set('');
    }, 1600);
  }
}
