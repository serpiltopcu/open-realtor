import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client'; 
import { ConfirmEmailService } from '@open-realtor/confirm-email/data-access';
import { ConfirmEmailComponent } from './confirm-email.component';

const routes: Routes = [
  {
    path: '',
    component: ConfirmEmailComponent,
  },
];


@NgModule({
  imports: [CommonModule,
    CustomHttpClientModule,
    RouterModule.forChild(routes),
  ],
  providers: [ConfirmEmailService],
  declarations: [ConfirmEmailComponent]
})
export class ConfirmEmailModule {}