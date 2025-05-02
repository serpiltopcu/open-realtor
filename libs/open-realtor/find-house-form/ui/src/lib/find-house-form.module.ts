import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FindHouseFormComponent } from './find-house-form.component';
import { RouterLink, RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { InterceptorModule } from '@open-realtor/shared/interceptor';
import { SharedAlertModule } from '@open-realtor/shared/services/alert/src';
import {  MatSnackBarModule } from '@angular/material/snack-bar';


const routes: Routes = [
  {
    path: '',
    component: FindHouseFormComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InterceptorModule,
    RouterModule.forChild(routes),
  ],
  exports: [FindHouseFormComponent],
  declarations: [FindHouseFormComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FindHouseFormModule {}
