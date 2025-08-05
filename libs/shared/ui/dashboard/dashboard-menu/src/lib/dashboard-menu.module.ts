import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardMenuComponent } from './dashboard-menu.component';
@NgModule({
  imports: [CommonModule,
      RouterModule  
  ],  exports: [DashboardMenuComponent],
  declarations: [DashboardMenuComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardMenuModule {}
