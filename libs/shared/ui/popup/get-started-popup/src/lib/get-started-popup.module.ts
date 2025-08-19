import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';
import { GetStartedPopupComponent } from './get-started-popup.component';

const routes: Routes = [
  {
    path: '',
    component: GetStartedPopupComponent,
  },
];

@NgModule({
  imports: [CommonModule, RouterModule.forChild(routes), RouterModule],
  exports: [GetStartedPopupComponent, RouterModule],
  declarations: [GetStartedPopupComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class GetStartedPopupModule {}
