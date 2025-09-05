import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { DashboardTaskTimelineComponent } from './task-timeline.component';
import { TaskTimelineService } from '@open-realtor/task-timeline/data-access';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { DashboardLoaderModule } from '@open-realtor/shared/ui/dashboard/loader';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { UpdateTaskTimelineStatusComponent } from './update-status/update-task-timeline-status.component';
import { CustomTooltipModule } from '@open-realtor/shared/services/tooltip/src';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { OfferStatusBadgeModule } from '@open-realtor/shared/ui/offer/offer-status-badge';
import { DashboardMobileTaskTimelineListComponent } from './mobile-task-timeline-list/mobile-task-timeline-list.component';

const routes: Routes = [
  {
    path: '',
    component: DashboardTaskTimelineComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    DashboardNavbarModule,
    FormsModule,
    ReactiveFormsModule,
    DashboardLoaderModule,
    NgSelectModule,
    MatTooltipModule,
    MatMenuModule,
    MatIconModule,
    CustomTooltipModule,
    RouterModule.forChild(routes),
    OfferStatusBadgeModule,
  ],
  declarations: [
    DashboardTaskTimelineComponent,
    UpdateTaskTimelineStatusComponent,
    DashboardMobileTaskTimelineListComponent
  ],
  exports: [
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [TaskTimelineService],
})
export class DashboardTaskTimelineModule {}
