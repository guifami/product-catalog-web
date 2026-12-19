import { Routes } from '@angular/router';
import { Home } from './pages/home/home';

export const routes: Routes = [
  { path: '', component: Home },
  {
    path: 'products',
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/product-list/product-list').then((m) => m.ProductList),
      },
      {
        path: 'create',
        loadComponent: () => import('./pages/product-form/product-form').then((m) => m.ProductForm),
      },
      {
        path: 'update/:id',
        loadComponent: () => import('./pages/product-form/product-form').then((m) => m.ProductForm),
      },
      {
        path: 'delete/:id',
        loadComponent: () =>
          import('./pages/product-delete/product-delete').then((m) => m.ProductDelete),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
