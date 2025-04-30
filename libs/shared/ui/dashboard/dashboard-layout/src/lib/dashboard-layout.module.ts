import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardLayoutComponent } from './dashboard-layout.component';

@NgModule({
  imports: [CommonModule],
  exports: [DashboardLayoutComponent],
  declarations: [DashboardLayoutComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardLayoutModule {}
