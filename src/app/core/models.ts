export type CategoryId =
  | 'bebidas'
  | 'abarrotes'
  | 'lacteos'
  | 'pan'
  | 'snacks'
  | 'limpieza'
  | 'cigarros'
  | 'recargas';

export type ChipId = 'todos' | 'favoritos' | CategoryId;

export type PayMethod =
  | 'efectivo'
  | 'debito'
  | 'mercadopago'
  | 'bancochile'
  | 'getnet'
  | 'transferencia'
  | 'fiado';

export type SettleMethod = 'efectivo' | 'debito' | 'transferencia';

export interface Product {
  id: string;
  sku: string;
  name: string;
  price: number;
  category: CategoryId;
  stock: number;
  favorite: boolean;
}

export interface CartLine {
  productId: string;
  name: string;
  unitPrice: number;
  qty: number;
}

export interface Sale {
  id: string;
  number: number;
  at: string;
  lines: CartLine[];
  method: PayMethod;
  total: number;
  paid: number;
  change: number;
  customerName: string;
  voided: boolean;
  fiadoSettled: boolean;
  fiadoSettledMethod?: SettleMethod;
  fiadoSettledAt?: string;
  fiadoShiftId?: string;
  shiftId: string;
}

export interface Shift {
  id: string;
  openedAt: string;
  closedAt: string | null;
  openingCash: number;
  closingCash: number | null;
  expectedAtClose: number | null;
}

export interface Db {
  products: Product[];
  sales: Sale[];
  shift: Shift | null;
  cart: CartLine[];
}

export interface ProductInput {
  id: string | null;
  name: string;
  price: number;
  stock: number;
  sku: string;
  category: CategoryId;
  favorite: boolean;
}
