import { Product } from '../domain/product';

export const aProduct = (change: Partial<Product> = {}): Product => ({
  id: 1,
  name: 'Teclado Keychron K2',
  price: 729.8,
  ...change,
});
