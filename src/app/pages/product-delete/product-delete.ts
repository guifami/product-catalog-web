import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, input, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { Product } from '../../domain/product';
import { ProductRepository } from '../../ports/product-repository';
import { Notices } from '../../ui/notices';

/** Shows what is about to be deleted and waits for the confirmation. */
@Component({
  selector: 'app-product-delete',
  imports: [
    CurrencyPipe,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    RouterLink,
  ],
  templateUrl: './product-delete.html',
  styleUrl: '../card-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDelete implements OnInit {
  private readonly repository = inject(ProductRepository);
  private readonly notices = inject(Notices);
  private readonly router = inject(Router);

  /** Comes from the address. */
  readonly id = input.required<string>();
  protected readonly product = signal<Product | null>(null);

  ngOnInit(): void {
    this.repository.find(Number(this.id())).subscribe({
      next: (product) => this.product.set(product),
      error: () => this.leave('Produto não encontrado.'),
    });
  }

  protected remove(): void {
    this.repository.remove(Number(this.id())).subscribe({
      next: () => this.leave('Produto excluído com sucesso!'),
      error: () => this.notices.show('Não foi possível excluir o produto.'),
    });
  }

  private leave(message: string): void {
    this.notices.show(message);
    this.router.navigate(['/products']);
  }
}
