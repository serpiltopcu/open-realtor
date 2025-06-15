import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterLink, RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LightboxModule } from 'ngx-lightbox';
import { PurchaseStepComponent } from './purchase-step.component';
import { DialogModule } from '@angular/cdk/dialog';

const routes: Routes = [
  {
    path: '',
    component: PurchaseStepComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    LightboxModule,
        DialogModule,
    RouterModule.forChild(routes),
  ],
  exports: [PurchaseStepComponent],
  declarations: [PurchaseStepComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class PurchaseStepModule {}
