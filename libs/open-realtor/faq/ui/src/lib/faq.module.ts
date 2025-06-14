import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FaqComponent } from './faq.component';
import { RouterLink, RouterModule, Routes } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormsModule } from '@angular/forms';

const routes: Routes = [
  {
    path: '',
    component: FaqComponent,
  },
];


@NgModule({
  imports: [CommonModule,
    RouterLink,
    FormsModule,
    RouterModule.forChild(routes),
  ],  
  declarations: [FaqComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class FaqModule {}
