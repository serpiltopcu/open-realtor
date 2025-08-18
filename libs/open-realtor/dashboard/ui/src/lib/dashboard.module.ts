import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client';
import { DashboardComponent } from './dashboard.component';
import { DashboardService } from '@open-realtor/dashboard/data-access';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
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
        MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
  ],
  providers: [DashboardService],
  declarations: [DashboardComponent],
})
export class DashboardModule {}
