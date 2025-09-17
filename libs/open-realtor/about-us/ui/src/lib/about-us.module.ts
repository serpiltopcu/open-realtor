import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterLink, RouterModule, Routes } from '@angular/router';
import { LightboxModule } from 'ngx-lightbox';

import { AboutUsComponent } from './about-us.component';


const routes: Routes = [
  {
    path: '',
    component: AboutUsComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    LightboxModule,
    RouterModule.forChild(routes),
    RouterLink,
  ],
  exports: [AboutUsComponent],
  declarations: [AboutUsComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AboutUsModule {}
