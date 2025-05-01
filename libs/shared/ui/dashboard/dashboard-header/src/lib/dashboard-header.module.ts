import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardHeaderComponent } from './dashboard-header.component';
import { RouterModule } from '@angular/router';

@NgModule({
  imports: [CommonModule,
    RouterModule  
  ],
  exports: [DashboardHeaderComponent],
  declarations: [DashboardHeaderComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardHeaderModule {}
