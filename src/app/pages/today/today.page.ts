import { Component, computed, inject, signal } from '@angular/core';
import { PayMethod, Sale, SettleMethod } from '../../core/models';
import { ClpPipe } from '../../core/clp.pipe';
import { formatTime, isSameDay, payLabel, ticketLabel } from '../../core/format';
import { Store } from '../../core/store';

@Component({
  selector: 'app-today',
  imports: [ClpPipe],
  templateUrl: './today.page.html',
})
export class TodayPage {
  protected readonly store = inject(Store);
  protected readonly note = signal('');

  protected readonly todaySales = computed(() => this.store.sales().filter((sale) => isSameDay(sale.at)));
  protected readonly active = computed(() => this.todaySales().filter((sale) => !sale.voided));
  protected readonly total = computed(() => this.active().reduce((sum, sale) => sum + sale.total, 0));
  protected readonly cash = computed(() => this.sumMethod('efectivo'));
  protected readonly other = computed(() => this.total() - this.cash());
  protected readonly fiados = computed(() =>
    this.store.sales().filter((sale) => sale.method === 'fiado' && !sale.voided && !sale.fiadoSettled),
  );
  protected readonly lowStock = computed(() =>
    this.store
      .products()
      .filter((product) => product.stock <= 5)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 6),
  );
  protected readonly mix = computed(() => {
    const methods: PayMethod[] = ['efectivo', 'mercadopago', 'bancochile', 'getnet', 'debito', 'transferencia', 'fiado'];
    const total = this.total() || 1;
    return methods
      .map((method) => {
        const amount = this.sumMethod(method);
        return { method, label: payLabel(method), amount, share: Math.round((amount / total) * 100) };
      })
      .filter((item) => item.amount > 0);
  });

  protected time(iso: string): string {
    return formatTime(iso);
  }

  protected ticket(number: number): string {
    return ticketLabel(number);
  }

  protected methodName(method: string): string {
    return payLabel(method);
  }

  protected canVoid(sale: Sale): boolean {
    const shift = this.store.shift();
    return !!shift && !shift.closedAt && !sale.voided && sale.shiftId === shift.id;
  }

  protected removeLine(saleId: string, productId: string): void {
    this.store.removeSaleLine(saleId, productId);
  }

  protected voidSale(id: string): void {
    this.store.voidSale(id);
  }

  protected settle(id: string, method: SettleMethod): void {
    if (!this.store.shiftOpen()) {
      this.note.set('Abre la caja para recibir el pago.');
      return;
    }
    this.note.set('');
    this.store.settleFiado(id, method);
  }

  private sumMethod(method: PayMethod): number {
    return this.active()
      .filter((sale) => sale.method === method)
      .reduce((sum, sale) => sum + sale.total, 0);
  }
}
