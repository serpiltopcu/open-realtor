import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HomeComponent } from './home.component';
import { ServicesSwiperModule } from '@open-realtor/shared/services/swiper';
import { LightboxModule } from 'ngx-lightbox';
import { HttpClientModule } from '@angular/common/http';
import { DialogModule } from '@angular/cdk/dialog';
import { GetStartedPopupModule } from '@open-realtor/shared/ui/popup/get-started-popup';


const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    LightboxModule,
    ServicesSwiperModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    DialogModule,
    HttpClientModule,
    RouterModule
  ],
  exports: [HomeComponent,RouterModule],
  declarations: [HomeComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class HomeModule {}
