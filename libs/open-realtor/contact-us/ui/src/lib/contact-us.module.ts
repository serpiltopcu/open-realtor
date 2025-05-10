import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ContactUsComponent } from './contact-us.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client'; 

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
  declarations: [ContactUsComponent]
})
export class ContactUsModule {}
