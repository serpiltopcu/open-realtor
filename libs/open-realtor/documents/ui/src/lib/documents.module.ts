import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DashboardNavbarModule } from '@open-realtor/shared/ui/dashboard-navbar';
import { DocumentService } from '@open-realtor/documents/data-access';
import { DashboardLoaderModule } from '@open-realtor/shared/ui/dashboard/loader';
import { NgSelectModule } from '@ng-select/ng-select';
import { AddDocumentComponent } from './add/add-document.component';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { DashboardDocumentsComponent } from './documents.component';
import { EditDocumentComponent } from './edit/edit-document.component';
import { DashboardMobileDocumentListComponent } from './mobile-document-list/mobile-document-list.component';
import { MatPaginatorModule } from '@angular/material/paginator';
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
    DashboardLoaderModule,
    NgSelectModule,
    MatPaginatorModule,
    RouterModule.forChild(routes),
  ],
  declarations: [
    DashboardDocumentsComponent,
    AddDocumentComponent,
    EditDocumentComponent,
    DashboardMobileDocumentListComponent,
  ],
  providers: [DocumentService],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class DashboardDocumentsModule {}
