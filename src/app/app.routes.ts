import { Routes } from '@angular/router';
import { Home } from './pages/home';
import { Privacy } from './pages/privacy';
import { Terms } from './pages/terms';
import { DeleteAccount } from './pages/delete-account';
import { Wishlist } from './pages/wishlist';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'privacy', component: Privacy },
  { path: 'terms', component: Terms },
  { path: 'delete-account', component: DeleteAccount },
  { path: 'wishlist', component: Wishlist },
  { path: '**', component: Home },
];
