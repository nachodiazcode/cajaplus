import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'vender' },
  {
    path: 'vender',
    loadComponent: () => import('./pages/pos/pos.page').then((m) => m.PosPage),
    data: { title: 'Vender' },
  },
  {
    path: 'productos',
    loadComponent: () => import('./pages/products/products.page').then((m) => m.ProductsPage),
    data: { title: 'Productos' },
  },
  {
    path: 'hoy',
    loadComponent: () => import('./pages/today/today.page').then((m) => m.TodayPage),
    data: { title: 'Hoy' },
  },
  {
    path: 'caja',
    loadComponent: () => import('./pages/shift/shift.page').then((m) => m.ShiftPage),
    data: { title: 'Caja' },
  },
  { path: '**', redirectTo: 'vender' },
];
