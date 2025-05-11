import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ContactUsComponent } from './contact-us.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client'; 
import { ContactUsService } from '@open-realtor/open-realtor/contact-us/data-access/src';

const routes: Routes = [
  {
    path: '',
    component: ContactUsComponent,
  },
];


@NgModule({
  imports: [CommonModule,
    CustomHttpClientModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forChild(routes),
  ],
  providers: [ContactUsService],
  declarations: [ContactUsComponent]
})
export class ContactUsModule {}
