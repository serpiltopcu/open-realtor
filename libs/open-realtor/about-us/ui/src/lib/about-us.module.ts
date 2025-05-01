import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterLink, RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ServicesSwiperModule } from '@open-realtor/shared/services/swiper';
import { LightboxModule } from 'ngx-lightbox';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { DialogModule } from '@angular/cdk/dialog';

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
