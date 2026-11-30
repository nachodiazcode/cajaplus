import { canAddQty, cashChange, canTakeCash, expectedDrawer, paymentAfterEdit, sumLines } from './pos-math';

describe('caja', () => {
  it('suma la cuenta', () => {
    expect(sumLines([{ qty: 2, unitPrice: 250 }, { qty: 1, unitPrice: 1990 }])).toBe(2490);
  });

  it('calcula el vuelto y no deja cobrar de menos', () => {
    expect(cashChange(2490, 5000)).toBe(2510);
    expect(cashChange(2490, 2000)).toBe(0);
    expect(canTakeCash(2490, 2000)).toBe(false);
    expect(canTakeCash(2490, 2490)).toBe(true);
  });

  it('espera en el cajón el fondo más el efectivo', () => {
    expect(expectedDrawer(20000, 4500, 1000)).toBe(25500);
  });

  it('ajusta el pago si se borra un producto de la venta', () => {
    expect(paymentAfterEdit('efectivo', 5000, 2490)).toEqual({ paid: 5000, change: 2510 });
    expect(paymentAfterEdit('debito', 10330, 1990)).toEqual({ paid: 1990, change: 0 });
  });

  it('marca varios de un producto si alcanza el stock', () => {
    expect(canAddQty(0, 4, 10)).toBe(true);
    expect(canAddQty(8, 4, 10)).toBe(false);
    expect(canAddQty(0, 1, 0)).toBe(false);
  });
});
