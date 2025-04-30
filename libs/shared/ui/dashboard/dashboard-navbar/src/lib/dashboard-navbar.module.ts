import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardNavbarComponent } from './dashboard-navbar.component';

@NgModule({
  imports: [CommonModule],
  exports: [DashboardNavbarComponent],
  declarations: [DashboardNavbarComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardNavbarModule {}
