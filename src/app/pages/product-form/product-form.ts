import { ChangeDetectionStrategy, Component, OnInit, inject, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { ProductDraft } from '../../domain/product';
import { ProductRepository } from '../../ports/product-repository';
import { Notices } from '../../ui/notices';

/** Creates a product or, when the address has an id, changes an existing one. */
@Component({
  selector: 'app-product-form',
  imports: [
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    ReactiveFormsModule,
    RouterLink,
  ],
  templateUrl: './product-form.html',
  styleUrl: '../card-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductForm implements OnInit {
  private readonly repository = inject(ProductRepository);
  private readonly notices = inject(Notices);
  private readonly router = inject(Router);

  /** Comes from the address. */
  readonly id = input<string>();

  protected readonly form = inject(FormBuilder).group({
    name: ['', Validators.required],
    price: [null as number | null, [Validators.required, Validators.min(0)]],
  });

  ngOnInit(): void {
    const id = this.id();
    if (id) {
      this.repository.find(Number(id)).subscribe({
        next: (product) => this.form.patchValue(product),
        error: () => this.leave('Produto não encontrado.'),
      });
    }
  }

  protected save(): void {
    if (this.form.invalid) {
      return;
    }
    const draft = this.form.getRawValue() as ProductDraft;
    const id = this.id();
    const saved = id
      ? this.repository.replace({ ...draft, id: Number(id) })
      : this.repository.add(draft);
    saved.subscribe({
      next: () => this.leave(id ? 'Produto atualizado com sucesso!' : 'Produto criado!'),
      error: () => this.notices.show('Não foi possível salvar o produto.'),
    });
  }

  private leave(message: string): void {
    this.notices.show(message);
    this.router.navigate(['/products']);
  }
}
