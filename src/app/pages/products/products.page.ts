import { Component, computed, inject, signal } from '@angular/core';
import { CategoryId, Product } from '../../core/models';
import { ClpPipe } from '../../core/clp.pipe';
import { digitsOnly } from '../../core/format';
import { CATEGORIES, categoryLabel } from '../../core/seed';
import { Store } from '../../core/store';

interface Draft {
  id: string | null;
  name: string;
  price: string;
  stock: string;
  sku: string;
  category: CategoryId;
  favorite: boolean;
}

@Component({
  selector: 'app-products',
  imports: [ClpPipe],
  templateUrl: './products.page.html',
})
export class ProductsPage {
  protected readonly store = inject(Store);
  protected readonly categories = CATEGORIES;
  protected readonly query = signal('');
  protected readonly editor = signal<Draft | null>(null);
  protected readonly error = signal('');
  protected readonly confirmDelete = signal(false);
  protected readonly confirmRestore = signal(false);

  protected readonly visible = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.store.products().filter((product) => {
      if (!query) return true;
      return product.name.toLowerCase().includes(query) || product.sku.toLowerCase().includes(query);
    });
  });

  protected labelOf(id: CategoryId): string {
    return categoryLabel(id);
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected create(): void {
    this.error.set('');
    this.confirmDelete.set(false);
    this.editor.set({ id: null, name: '', price: '', stock: '0', sku: '', category: 'abarrotes', favorite: false });
  }

  protected edit(product: Product): void {
    this.error.set('');
    this.confirmDelete.set(false);
    this.editor.set({
      id: product.id,
      name: product.name,
      price: String(product.price),
      stock: String(product.stock),
      sku: product.sku,
      category: product.category,
      favorite: product.favorite,
    });
  }

  protected close(): void {
    this.editor.set(null);
  }

  protected patch(partial: Partial<Draft>): void {
    const current = this.editor();
    if (!current) return;
    this.editor.set({ ...current, ...partial });
  }

  protected onName(event: Event): void {
    this.patch({ name: (event.target as HTMLInputElement).value });
  }

  protected onPrice(event: Event): void {
    const price = digitsOnly((event.target as HTMLInputElement).value);
    (event.target as HTMLInputElement).value = price;
    this.patch({ price });
  }

  protected onStock(event: Event): void {
    const stock = digitsOnly((event.target as HTMLInputElement).value, 6);
    (event.target as HTMLInputElement).value = stock;
    this.patch({ stock });
  }

  protected onSku(event: Event): void {
    this.patch({ sku: (event.target as HTMLInputElement).value });
  }

  protected onCategory(event: Event): void {
    this.patch({ category: (event.target as HTMLSelectElement).value as CategoryId });
  }

  protected onFavorite(event: Event): void {
    this.patch({ favorite: (event.target as HTMLInputElement).checked });
  }

  protected save(): void {
    const draft = this.editor();
    if (!draft) return;
    const error = this.store.upsertProduct({
      id: draft.id,
      name: draft.name,
      price: Number(draft.price) || 0,
      stock: Number(draft.stock) || 0,
      sku: draft.sku,
      category: draft.category,
      favorite: draft.favorite,
    });
    this.error.set(error ?? '');
    if (!error) this.editor.set(null);
  }

  protected restore(): void {
    if (!this.confirmRestore()) {
      this.confirmRestore.set(true);
      return;
    }
    this.store.restoreCatalog();
    this.confirmRestore.set(false);
  }

  protected remove(): void {
    const draft = this.editor();
    if (!draft?.id) return;
    if (!this.confirmDelete()) {
      this.confirmDelete.set(true);
      return;
    }
    this.store.deleteProduct(draft.id);
    this.editor.set(null);
  }
}
