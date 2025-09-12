import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client';
import { ResetPasswordComponent } from './reset-password.component';
import { ResetPasswordService } from '@open-realtor/reset-password/data-access';
import { DashboardLoaderModule } from '@open-realtor/shared/ui/dashboard/loader';
import { DashboardSpinnerModule } from '@open-realtor/shared/ui/dashboard/spinner';
import { ReactiveFormsModule } from '@angular/forms';
const routes: Routes = [
  {
    path: '',
    component: ResetPasswordComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    CustomHttpClientModule,
    DashboardLoaderModule,
    DashboardSpinnerModule,
    ReactiveFormsModule,
    RouterModule,
    RouterModule.forChild(routes),
  ],
  providers: [ResetPasswordService],
  declarations: [ResetPasswordComponent],
})
export class ResetPasswordModule {}
