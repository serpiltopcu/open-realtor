
import { CommonModule } from '@angular/common';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DashboardProfileComponent } from './dashboard-profile.component';
import { RouterModule, Routes } from '@angular/router';
import { ProfileService } from '@open-realtor/profile/data-access'
import { DashboardChangePasswordComponent } from './change-password/change-password.component';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { DashboardSpinnerModule} from '@open-realtor/shared/ui/dashboard/spinner';

const routes: Routes = [
  {
    path: '',
    component: DashboardProfileComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    DashboardNavbarModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    NgxMaskDirective,
    NgxMaskPipe,
    DashboardSpinnerModule
  ],
  providers: [ProfileService, provideNgxMask()],
  declarations: [DashboardProfileComponent, DashboardChangePasswordComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardProfileModule { }