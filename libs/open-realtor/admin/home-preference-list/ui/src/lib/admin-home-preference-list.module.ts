import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminOffersService } from '@open-realtor/admin/offer-list/data-access';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { DashboardLoaderModule } from '@open-realtor/shared/ui/dashboard/loader';
import { RouterModule, Routes } from '@angular/router';
import { AdminHomePreferenceListComponent } from './admin-home-preference-list.component';
const routes: Routes = [
  {
    path: '',
    component: AdminHomePreferenceListComponent,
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
    RouterModule.forChild(routes),
  ],
  providers: [],
  declarations: [AdminHomePreferenceListComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminHomePreferenceListModule {}
