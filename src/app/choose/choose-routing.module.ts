import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ChoosePage } from './choose.page';

const routes: Routes = [{ path: '', component: ChoosePage }];

@NgModule({ imports: [RouterModule.forChild(routes)], exports: [RouterModule] })
export class ChoosePageRoutingModule {}
