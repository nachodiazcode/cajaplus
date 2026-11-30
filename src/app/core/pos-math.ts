import { Sale, SettleMethod } from './models';

export function lineTotal(line: { qty: number; unitPrice: number }): number {
  return line.qty * line.unitPrice;
}

export function sumLines(lines: { qty: number; unitPrice: number }[]): number {
  return lines.reduce((total, line) => total + lineTotal(line), 0);
}

export function cashChange(total: number, received: number): number {
  return Math.max(0, received - total);
}

export function canTakeCash(total: number, received: number): boolean {
  return total > 0 && received >= total;
}

export function paymentAfterEdit(method: string, paid: number, total: number): { paid: number; change: number } {
  if (method === 'efectivo') return { paid, change: Math.max(0, paid - total) };
  return { paid: total, change: 0 };
}

export function canAddQty(current: number, add: number, stock: number): boolean {
  const amount = Math.max(1, Math.floor(add));
  return stock > 0 && current >= 0 && current + amount <= stock;
}

export function expectedDrawer(openingCash: number, cashSales: number, fiadoCash: number): number {
  return openingCash + cashSales + fiadoCash;
}

export function shiftCashSales(sales: Sale[], shiftId: string): number {
  return sales
    .filter((sale) => !sale.voided && sale.shiftId === shiftId && sale.method === 'efectivo')
    .reduce((total, sale) => total + sale.total, 0);
}

export function shiftFiadoCash(sales: Sale[], shiftId: string): number {
  return sales
    .filter(
      (sale) =>
        !sale.voided &&
        sale.fiadoSettled &&
        sale.fiadoSettledMethod === ('efectivo' satisfies SettleMethod) &&
        sale.fiadoShiftId === shiftId,
    )
    .reduce((total, sale) => total + sale.total, 0);
}
