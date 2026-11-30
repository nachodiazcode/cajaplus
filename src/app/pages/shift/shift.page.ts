import { Component, computed, inject, signal } from '@angular/core';
import { ClpPipe } from '../../core/clp.pipe';
import { digitsOnly, formatTime } from '../../core/format';
import { shiftCashSales, shiftFiadoCash } from '../../core/pos-math';
import { Store } from '../../core/store';

@Component({
  selector: 'app-shift',
  imports: [ClpPipe],
  templateUrl: './shift.page.html',
})
export class ShiftPage {
  protected readonly store = inject(Store);
  protected readonly openingRaw = signal('20000');
  protected readonly countedRaw = signal('');
  protected readonly bills = [0, 10000, 20000, 50000];

  protected readonly opening = computed(() => Number(this.openingRaw()) || 0);
  protected readonly counted = computed(() => Number(this.countedRaw()) || 0);
  protected readonly countedReady = computed(() => this.countedRaw() !== '');
  protected readonly diff = computed(() => this.counted() - this.store.expectedCash());
  protected readonly cashSales = computed(() => {
    const shift = this.store.shift();
    if (!shift) return 0;
    return shiftCashSales(this.store.sales(), shift.id);
  });
  protected readonly fiadoCash = computed(() => {
    const shift = this.store.shift();
    if (!shift) return 0;
    return shiftFiadoCash(this.store.sales(), shift.id);
  });

  protected time(iso: string): string {
    return formatTime(iso);
  }

  protected onOpening(event: Event): void {
    const digits = digitsOnly((event.target as HTMLInputElement).value);
    this.openingRaw.set(digits);
    (event.target as HTMLInputElement).value = digits;
  }

  protected onCounted(event: Event): void {
    const digits = digitsOnly((event.target as HTMLInputElement).value);
    this.countedRaw.set(digits);
    (event.target as HTMLInputElement).value = digits;
  }

  protected setOpening(amount: number): void {
    this.openingRaw.set(String(amount));
  }

  protected open(): void {
    this.store.openDrawer(this.opening());
    this.countedRaw.set('');
  }

  protected close(): void {
    if (!this.countedReady()) return;
    this.store.closeDrawer(this.counted());
  }
}
