import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardHeaderComponent } from './dashboard-header.component';

@NgModule({
  imports: [CommonModule],
  exports: [DashboardHeaderComponent],
  declarations: [DashboardHeaderComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardHeaderModule {}
