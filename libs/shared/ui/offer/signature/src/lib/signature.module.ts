import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SignatureComponent } from './signature.component';

@NgModule({
  imports: [
    CommonModule
    ],
  exports: [SignatureComponent],
  declarations: [SignatureComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SignatureModule {}
