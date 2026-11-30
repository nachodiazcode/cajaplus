import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { formatDay } from './core/format';
import { Store } from './core/store';
import { Icon } from './ui/icon';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  templateUrl: './app.html',
})
export class App {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly store = inject(Store);
  protected readonly pageTitle = signal('Vender');
  protected readonly dateLabel = formatDay();
  protected readonly nav = [
    { path: '/vender', label: 'Vender', icon: 'sell' },
    { path: '/productos', label: 'Productos', icon: 'box' },
    { path: '/hoy', label: 'Hoy', icon: 'chart' },
    { path: '/caja', label: 'Caja', icon: 'drawer' },
  ];

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.syncTitle());
    this.syncTitle();
  }

  private syncTitle(): void {
    let current: ActivatedRoute | null = this.route;
    while (current?.firstChild) current = current.firstChild;
    const title = current?.snapshot.data['title'];
    this.pageTitle.set(typeof title === 'string' ? title : 'Vender');
  }
}
