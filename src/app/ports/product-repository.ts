import { Observable } from 'rxjs';
import { Product, ProductDraft } from '../domain/product';

/** Where the products are kept. Asking for a product that does not exist is an error. */
export abstract class ProductRepository {
  abstract list(): Observable<Product[]>;
  abstract find(id: number): Observable<Product>;
  abstract add(draft: ProductDraft): Observable<Product>;
  abstract replace(product: Product): Observable<Product>;
  abstract remove(id: number): Observable<void>;
}
