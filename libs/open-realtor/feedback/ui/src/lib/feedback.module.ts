import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { CustomHttpClientModule } from '@open-realtor/shared/http-client';
import { DashboardLoaderModule } from '@open-realtor/shared/ui/dashboard/loader';
import { FeedbackService } from '@open-realtor/open-realtor/feedback/data-access/src';
import { FeedbackComponent } from './feedback.component';
import { DialogModule } from '@angular/cdk/dialog';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ThankYouFeedbackComponent } from './thank-you-feedback/thank-you-feedback.component';

const routes: Routes = [
  {
    path: '',
    component: FeedbackComponent,
  },
];

@NgModule({
  imports: [
    CommonModule,
    CustomHttpClientModule,
    DashboardLoaderModule,
    DialogModule,
    ReactiveFormsModule,
    FormsModule,
    MatIconModule,
    RouterModule.forChild(routes),
  ],
  providers: [FeedbackService, ThankYouFeedbackComponent],
  declarations: [FeedbackComponent, ThankYouFeedbackComponent],
})
export class FeedbackModule {}
