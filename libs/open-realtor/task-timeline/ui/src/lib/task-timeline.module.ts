import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { DashboardTaskTimelineComponent } from './task-timeline.component';
import { TaskTimelineService } from '@open-realtor/task-timeline/data-access';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';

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
    RouterModule.forChild(routes),
  ],
  declarations: [DashboardTaskTimelineComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [TaskTimelineService],

})
export class DashboardTaskTimelineModule {}
