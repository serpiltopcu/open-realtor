import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { RouterLink, RouterModule, Routes } from '@angular/router';
import { CommonModule } from '@angular/common';
import { LightboxModule } from 'ngx-lightbox';
import { ServiceProviderComponent } from './service-provider.component';


const routes: Routes = [
  {
    path: '',
    component: ServiceProviderComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    LightboxModule,
    RouterModule.forChild(routes),
  ],
  exports: [ServiceProviderComponent],
  declarations: [ServiceProviderComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class ServiceProviderModule {}
