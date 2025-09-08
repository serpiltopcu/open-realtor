import { Dialog } from '@angular/cdk/dialog';
import { Component, OnInit } from '@angular/core';
import { loadingFor } from '@ngneat/loadoff';
import {
  AddRatingRequestModel,
  FeedbackService,
} from '@open-realtor/feedback/data-access';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ThankYouFeedbackComponent } from './thank-you-feedback/thank-you-feedback.component';
@Component({
  selector: 'app-feedback',
  templateUrl: './feedback.component.html',
  styles: [
    `
      .blog-details {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 100vh; /* ekran ortası */
        padding: 40px 20px; /* kenarlardan boşluk */
        background: #f5f7fa; /* opsiyonel arka plan */
      }

      .refer-card {
        max-width: 700px; /* daha dar, ortalanmış */
        margin: auto;
        border-radius: 16px;
        overflow: hidden;
      }
      .btn-sm {
        width: 35%;
        text-align: center;
      }

      .stars-container {
        display: flex;
        justify-content: center;
        gap: 8px;
        flex-wrap: wrap;
        margin: 16px 0;
      }

      .star-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
        text-align: center;
      }

      .star-item mat-icon {
        font-size: 32px;
        color: #ccc;
        transition: color 0.3s ease;
        width: auto;
        height: auto;
      }

      .star-item mat-icon.active {
        color: #ffc107;
      }

      .star-label {
        font-size: 12px;
        margin-top: 4px;
        color: #555;
      }
    `,
  ],
})
export class FeedbackComponent implements OnInit {
  stars = Array.from({ length: 10 }, (_, i) => i + 1);
  rating = 0;
  hoverRating = 0;
  loader = loadingFor('save');
  isLoading: boolean = false;
  offersLink = '/dashboard/offers';
  feedbackForm!: FormGroup;

  constructor(
    private feedbackService: FeedbackService,
    private alertService: AlertService,
    private fb: FormBuilder,
    private dialog: Dialog
  ) {}

  ngOnInit() {
    this.feedbackForm = this.fb.group({
      comment: [''],
    });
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
      Comment: this.feedbackForm.get('comment')?.value,
    };

    this.feedbackService
      .addRating(feedback)
      .pipe(this.loader.save.track())
      .subscribe({
        next: () => {
          this.isLoading = false;
          this.dialog.open(ThankYouFeedbackComponent, {
            width: '30%',
            disableClose: true,
          });
        },
      });
  }
}
