import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { ProductRepository } from '../../ports/product-repository';
import { Notices } from '../../ui/notices';

@Component({
  selector: 'app-product-list',
  imports: [CurrencyPipe, MatButtonModule, MatIconModule, MatTableModule, RouterLink],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductList {
  private readonly notices = inject(Notices);
  protected readonly columns = ['id', 'name', 'price', 'actions'];
  protected readonly products = toSignal(
    inject(ProductRepository)
      .list()
      .pipe(
        catchError(() => {
          this.notices.show('Não foi possível carregar os produtos.');
          return of([]);
        }),
      ),
    { initialValue: [] },
  );
}
