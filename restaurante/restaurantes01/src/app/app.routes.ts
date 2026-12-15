import { Routes } from '@angular/router';
import { RestauranteLista } from './restaurante-lista/restaurante-lista';

export const routes: Routes = [
  { path: '', component: RestauranteLista, title: 'Explorar | Mesa Euskadi' },
  { path: 'detalle/:id', loadComponent: () => import('./restaurante-detalle/restaurante-detalle').then(m => m.RestauranteDetalle), title: 'Detalle | Mesa Euskadi' },
  { path: '**', redirectTo: '' }
];
