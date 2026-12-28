import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'home',
    redirectTo: 'choose',
    pathMatch: 'full'
  },
  {
    path: 'auth/:role',
    loadChildren: () => import('./home/home.module').then(m => m.HomePageModule)
  },
  {
    path: 'choose',
    loadChildren: () => import('./choose/choose.module').then(m => m.ChoosePageModule)
  },
  {
    path: '',
    redirectTo: 'choose',
    pathMatch: 'full'
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
