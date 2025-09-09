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
  selector: 'app-thank-you-form',
  templateUrl: './thank-you-form.component.html',
  styles: [
    `
    .text-justify{text-align: justify;}
      .mat-icon {
        width: auto;
        height: auto;
      }
      .feedback-container {
        max-width: 600px;
        margin: 40px auto;
        padding: 20px;
        text-align: center;
        background: #f9f9f9;
        border-radius: 12px;
        box-shadow: 0 0 8px rgba(0, 0, 0, 0.1);
      }
      .stars {
        display: flex;
        justify-content: center;
        margin: 16px 0;
        gap: 8px;
        flex-wrap: wrap;
      }
      .star-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        font-size: 24px;
        cursor: pointer;
      }
      .star-label {
        font-size: 12px;
        margin-top: 4px;
        color: #555;
      }
      mat-icon {
        font-size: 32px;
      }
      mat-icon.active {
        color: #ffca28;
      }
      .comment-field {
        width: 100%;
        margin-bottom: 16px;
      }

     
    `,
  ],
})
export class ThankYouFormComponent {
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
