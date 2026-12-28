import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular/lazy';
import { ChoosePage } from './choose.page';
import { ChoosePageRoutingModule } from './choose-routing.module';

@NgModule({ imports: [CommonModule, FormsModule, IonicModule, ChoosePageRoutingModule], declarations: [ChoosePage] })
export class ChoosePageModule {}
