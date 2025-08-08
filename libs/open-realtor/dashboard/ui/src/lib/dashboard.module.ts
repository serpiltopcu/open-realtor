import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client';
import { DashboardComponent } from './dashboard.component';
import { DashboardService } from '@open-realtor/dashboard/data-access';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';

const routes: Routes = [
  {
    path: '',
    component: DashboardComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
     DashboardNavbarModule,
    CustomHttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forChild(routes),
  ],
  providers: [DashboardService],
  declarations: [DashboardComponent],
})
export class DashboardModule {}
