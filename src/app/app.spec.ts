import { HarnessLoader } from '@angular/cdk/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatButtonHarness } from '@angular/material/button/testing';
import { MatInputHarness } from '@angular/material/input/testing';
import { MatSnackBarHarness } from '@angular/material/snack-bar/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { App } from './app';
import { appConfig, repositoryFor } from './app.config';
import { BrowserProductRepository } from './infrastructure/browser-product-repository';
import { HttpProductRepository } from './infrastructure/http-product-repository';
import { ProductRepository } from './ports/product-repository';
import { aProduct } from './testing/products';

describe('App', () => {
  const product = aProduct();
  const failure = throwError(() => new Error('offline'));
  const repository = {
    list: vi.fn(),
    find: vi.fn(),
    add: vi.fn(),
    replace: vi.fn(),
    remove: vi.fn(),
  };
  let fixture: ComponentFixture<App>;
  let page: HarnessLoader;

  const open = async (address: string) => {
    fixture = TestBed.createComponent(App);
    page = TestbedHarnessEnvironment.loader(fixture);
    await TestBed.inject(Router).navigateByUrl(address);
    await fixture.whenStable();
  };
  const text = () => (fixture.nativeElement as HTMLElement).textContent!.replace(/\s+/g, ' ');
  const address = () => TestBed.inject(Router).url;
  const click = async (label: string) => {
    await (await page.getHarness(MatButtonHarness.with({ text: label }))).click();
    await fixture.whenStable();
  };
  const type = async (field: string, value: string) => {
    const selector = `[formControlName=${field}]`;
    await (await page.getHarness(MatInputHarness.with({ selector }))).setValue(value);
  };
  const notice = async () =>
    (
      await TestbedHarnessEnvironment.documentRootLoader(fixture).getHarness(MatSnackBarHarness)
    ).getMessage();

  beforeEach(() => {
    Object.values(repository).forEach((method) => method.mockReset());
    repository.list.mockReturnValue(of([product]));
    repository.find.mockReturnValue(of(product));
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, { provide: ProductRepository, useValue: repository }],
    });
  });

  it('keeps the products in the browser unless there is an API', () => {
    expect(repositoryFor('')).toBe(BrowserProductRepository);
    expect(repositoryFor('/api')).toBe(HttpProductRepository);
  });

  it('welcomes the visitor, also from an unknown address', async () => {
    await open('/nowhere');
    expect(address()).toBe('/');
    expect(text()).toContain('Bem-vindo!');
  });

  it('lists the products', async () => {
    await open('/products');
    expect(text()).toContain('Teclado Keychron K2R$ 729,80');
  });

  it('explains when the list does not load', async () => {
    repository.list.mockReturnValue(failure);
    await open('/products');
    expect(text()).toContain('Nenhum produto cadastrado.');
    expect(await notice()).toBe('Não foi possível carregar os produtos.');
  });

  it('creates a product only with name and price', async () => {
    repository.add.mockReturnValue(of(product));
    await open('/products/create');
    await type('name', 'Monitor');
    await click('Salvar');
    expect(repository.add).not.toHaveBeenCalled();

    await type('price', '900.5');
    await click('Salvar');
    expect(repository.add).toHaveBeenCalledWith({ name: 'Monitor', price: 900.5 });
    expect(await notice()).toBe('Produto criado!');
    expect(address()).toBe('/products');
  });

  it('changes a product starting from its current data', async () => {
    repository.replace.mockReturnValue(of(product));
    await open('/products/update/1');
    await type('price', '700');
    await click('Atualizar');
    expect(repository.find).toHaveBeenCalledWith(1);
    expect(repository.replace).toHaveBeenCalledWith({ ...product, price: 700 });
    expect(await notice()).toBe('Produto atualizado com sucesso!');
  });

  it('stays on the form when saving fails', async () => {
    repository.replace.mockReturnValue(failure);
    await open('/products/update/1');
    await click('Atualizar');
    expect(await notice()).toBe('Não foi possível salvar o produto.');
    expect(address()).toBe('/products/update/1');
  });

  it('deletes a product after the confirmation', async () => {
    repository.remove.mockReturnValue(of(undefined));
    await open('/products/delete/1');
    await click('Excluir');
    expect(repository.remove).toHaveBeenCalledWith(1);
    expect(await notice()).toBe('Produto excluído com sucesso!');
    expect(address()).toBe('/products');
  });

  it('stays on the page when deleting fails', async () => {
    repository.remove.mockReturnValue(failure);
    await open('/products/delete/1');
    await click('Excluir');
    expect(await notice()).toBe('Não foi possível excluir o produto.');
    expect(address()).toBe('/products/delete/1');
  });

  it.each(['/products/update/99', '/products/delete/99'])(
    'goes back to the list when %s does not exist',
    async (wrong) => {
      repository.find.mockReturnValue(failure);
      await open(wrong);
      expect(await notice()).toBe('Produto não encontrado.');
      expect(address()).toBe('/products');
    },
  );
});
