import { DIALOG_DATA } from '@angular/cdk/dialog';
import { Component, Inject } from '@angular/core';
import { loadingFor } from '@ngneat/loadoff';
import {
  AddRatingRequestModel,
  FormService,
} from '@open-realtor/open-realtor/form/data-access/src';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { Router } from '@angular/router';
import { Dialog } from '@angular/cdk/dialog';
@Component({
  selector: 'app-thank-you-feedback',
  templateUrl: './thank-you-feedback.component.html'
})
export class ThankYouFeedbackComponent {
  stars = Array.from({ length: 10 }, (_, i) => i + 1);
  rating = 0;
  hoverRating = 0;
  comment = '';
  loader = loadingFor('save');
  isLoading: boolean = false;
  offersLink = '/dashboard/offers';
  
  constructor(
    @Inject(DIALOG_DATA) public data: any,
    private formService: FormService,
    private alertService: AlertService,
    private router: Router,
    private cdkDialog: Dialog
  ) {}

  closeDialog(): void {
    this.cdkDialog?.closeAll?.();
    this.router.navigate([this.offersLink]);
  }

  setRating(star: number) {
    this.rating = star;
  }

  submitFeedback() {
    this.isLoading = true;
    if (this.rating === 0) {
      this.alertService.open({
        message: 'Please provide a rating before submitting.',
        type: 'danger',
        isOpenDialog: true,
      });
      this.isLoading = false;
      return;
    }
    const feedback: AddRatingRequestModel = {
      Rating: this.rating,
      Comment: this.comment,
    };

    this.formService
      .addRating(feedback)
      .pipe(this.loader.save.track())
      .subscribe({
        next: () => {
          this.cdkDialog?.closeAll?.();
          this.router.navigate([this.offersLink]);
        },
      });
  }
}
