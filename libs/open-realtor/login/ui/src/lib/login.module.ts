import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginComponent } from './login.component';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client'; 
import { LoginService, AuthService } from '@open-realtor/login/data-access';
import { ReactiveFormsModule } from '@angular/forms';
import { FacebookClientLoaderService, GoogleClientLoaderService } from '@shared/common-methods';

@NgModule({
  imports: [CommonModule,
    CustomHttpClientModule,
    ReactiveFormsModule,
  ],
  providers: [AuthService, LoginService, GoogleClientLoaderService, FacebookClientLoaderService],
  declarations: [LoginComponent],
  exports: [LoginComponent, CustomHttpClientModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class LoginModule {}