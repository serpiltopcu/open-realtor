import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgSelectModule } from '@ng-select/ng-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { DashboardLoaderModule } from '@open-realtor/shared/ui/dashboard/loader';
import { RouterModule, Routes } from '@angular/router';
import { OfferStatusBadgeModule } from '@open-realtor/shared/ui/offer/offer-status-badge';
import { DashboardSpinnerModule } from '@open-realtor/shared/ui/dashboard/spinner/src';
import { AdminFeedbackComponent } from './admin-feedback.component';
import { AdminFeedbackService } from '@open-realtor/admin/feedback/data-access';

const routes: Routes = [
  {
    path: '',
    component: AdminFeedbackComponent,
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
    RouterModule.forChild(routes),
    OfferStatusBadgeModule,
    DashboardSpinnerModule,
  ],
  providers: [AdminFeedbackService],
  declarations: [
   AdminFeedbackComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AdminFeedbackModule {}