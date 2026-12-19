export interface Product {
  readonly id: number;
  readonly name: string;
  readonly price: number;
}

/** A product that was not saved yet. */
export type ProductDraft = Omit<Product, 'id'>;
