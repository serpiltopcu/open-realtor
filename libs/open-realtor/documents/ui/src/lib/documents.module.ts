import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { DashboardDocumentsComponent } from './documents.component';
import {DocumentService} from '@open-realtor/documents/data-access';

const routes: Routes = [
  {
    path: '',
    component: DashboardDocumentsComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    DashboardNavbarModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
  ],
  declarations: [DashboardDocumentsComponent],
  providers: [DocumentService],
 schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardDocumentsModule {}
