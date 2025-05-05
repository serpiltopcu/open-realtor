import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterModule, Routes } from '@angular/router';
import { NotFoundComponent } from './not-found.component';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client';
import { HttpClientModule } from '@angular/common/http';

const routes: Routes = [
  {
    path: '',
    component: NotFoundComponent,
  },
];

@NgModule({
  imports: [CommonModule,
    RouterModule.forChild(routes),
    RouterLink
  ],  exports: [NotFoundComponent],
  declarations: [NotFoundComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],

})
export class NotFoundModule {}
