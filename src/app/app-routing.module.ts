import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { PrivacyPolicyComponent } from './pages/privacy-policy/privacy-policy.component';
import { AuthGuard, redirectUnauthorizedTo, } from '@angular/fire/auth-guard';

const redirectUnauthorizedToLogin = () => redirectUnauthorizedTo(['login']);

const routes: Routes = [
  { path: '', redirectTo: '/conges', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'confidentialite', component: PrivacyPolicyComponent },
  {
    path: 'conges', canActivate: [AuthGuard], data: { authGuardPipe: redirectUnauthorizedToLogin },
    loadChildren: () => import('./pages/liste-conges/liste-conges.module').then(mod => mod.ListeCongesModule)
  },
  {
    path: 'types', canActivate: [AuthGuard], data: { authGuardPipe: redirectUnauthorizedToLogin },
    loadChildren: () => import('./pages/liste-types/liste-types.module').then(mod => mod.ListeTypesModule)
  },
  {
    path: 'param', canActivate: [AuthGuard], data: { authGuardPipe: redirectUnauthorizedToLogin },
    loadChildren: () => import('./pages/parametrage/parametrage.module').then(mod => mod.ParametrageModule)
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
