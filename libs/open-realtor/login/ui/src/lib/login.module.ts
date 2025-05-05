import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginComponent } from './login.component';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client'; 
import { LoginService, AuthService } from '@open-realtor/open-realtor/login/data-access/src';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
  imports: [CommonModule,
    CustomHttpClientModule,
    ReactiveFormsModule,
  ],
  providers: [AuthService, LoginService],
  declarations: [LoginComponent],
  exports: [LoginComponent, CustomHttpClientModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class LoginModule {}
