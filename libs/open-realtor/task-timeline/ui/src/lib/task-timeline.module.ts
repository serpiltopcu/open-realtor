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
  ],
  declarations: [DashboardTaskTimelineComponent, UpdateTaskTimelineStatusComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [TaskTimelineService],

})
export class DashboardTaskTimelineModule { }
