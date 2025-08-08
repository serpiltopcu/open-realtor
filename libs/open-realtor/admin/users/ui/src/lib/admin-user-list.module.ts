import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminUserListComponent } from './admin-user-list.component';
import { AdminUsersService } from '@open-realtor/admin/users/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { DashboardLoaderModule } from '@open-realtor/shared/ui/dashboard/loader';
import { RouterModule, Routes } from '@angular/router';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { SendSpecialMailComponent } from './send-special-mail/send-special-mail.component';
const routes: Routes = [
  {
    path: '',
    component: AdminUserListComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    DashboardNavbarModule,
    ReactiveFormsModule,
    NgSelectModule,
    MatTableModule,
    MatSortModule,
    FormsModule,
    ReactiveFormsModule,
    DashboardLoaderModule,
    NgSelectModule,
    NgxMaskDirective,
    NgxMaskPipe,
    RouterModule.forChild(routes),
  ],
  providers: [AdminUsersService, provideNgxMask()],
  declarations: [AdminUserListComponent, SendSpecialMailComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminUserListModule {}
