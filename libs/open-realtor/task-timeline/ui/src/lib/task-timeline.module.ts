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
    RouterModule.forChild(routes),
  ],
  declarations: [DashboardTaskTimelineComponent, UpdateTaskTimelineStatusComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [TaskTimelineService],

})
export class DashboardTaskTimelineModule { }
