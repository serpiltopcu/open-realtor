import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardNavbarComponent } from './dashboard-navbar.component';
import { RouterModule } from '@angular/router';

@NgModule({
  imports: [CommonModule,
    RouterModule,
  ],
  exports: [DashboardNavbarComponent],
  declarations: [DashboardNavbarComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardNavbarModule {}
