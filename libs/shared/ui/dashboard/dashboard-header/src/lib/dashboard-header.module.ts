import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardHeaderComponent } from './dashboard-header.component';
import { RouterModule } from '@angular/router';
import { DashboardMenuModule } from '@open-realtor/shared/ui/dashboard/dashboard-menu';
@NgModule({
  imports: [CommonModule,
    RouterModule  ,
        DashboardMenuModule
  ],
  exports: [DashboardHeaderComponent],
  declarations: [DashboardHeaderComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardHeaderModule {}
