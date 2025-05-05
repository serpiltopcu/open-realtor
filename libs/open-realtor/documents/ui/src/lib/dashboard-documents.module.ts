import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { ConfirmComponent } from '@open-realtor/shared/services/confirm/src/lib/confirm/confirm.component';
import { InterceptorModule } from '@open-realtor/shared/interceptor';
import { DashboardDocumentsComponent } from './documents.component';
const routes: Routes = [
  {
    path: '',
    component: DashboardDocumentsComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    DashboardNavbarModule,
    FormsModule,
    ReactiveFormsModule,
    InterceptorModule,
    RouterModule.forChild(routes),
  ],
  declarations: [DashboardDocumentsComponent],
 schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardDocumentsModule {}
