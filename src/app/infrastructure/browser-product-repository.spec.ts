import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { BrowserProductRepository } from './browser-product-repository';

describe('BrowserProductRepository', () => {
  let repository: BrowserProductRepository;
  const ids = async () => (await firstValueFrom(repository.list())).map(({ id }) => id);

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [BrowserProductRepository] });
    repository = TestBed.inject(BrowserProductRepository);
  });

  it('starts with the example products', async () => {
    expect(await ids()).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect((await firstValueFrom(repository.find(7))).price).toBe(499.8);
  });

  it('remembers what was added, changed and removed', async () => {
    const added = await firstValueFrom(repository.add({ name: 'Monitor', price: 900 }));
    await firstValueFrom(repository.replace({ ...added, price: 850 }));
    await firstValueFrom(repository.remove(1));

    expect(await ids()).toEqual([2, 3, 4, 5, 6, 7, 8]);
    expect(await firstValueFrom(repository.find(8))).toEqual({
      id: 8,
      name: 'Monitor',
      price: 850,
    });
  });

  it('fails for a product that does not exist', async () => {
    await expect(firstValueFrom(repository.find(99))).rejects.toThrow('No product 99');
  });
});
