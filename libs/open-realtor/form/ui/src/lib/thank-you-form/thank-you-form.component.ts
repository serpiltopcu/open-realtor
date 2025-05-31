import { AfterViewInit, Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogRef } from '@angular/cdk/dialog';

@Component({
  selector: 'app-thank-you-form',
  templateUrl: './thank-you-form.component.html',
  styles: [`.mat-icon{width:auto;height:auto}.feedback-container{max-width:600px;margin:40px auto;padding:20px;text-align:center;background:#f9f9f9;border-radius:12px;box-shadow:0 0 8px rgba(0,0,0,.1)}.stars{display:flex;justify-content:center;margin:16px 0;gap:8px;flex-wrap:wrap}.star-item{display:flex;flex-direction:column;align-items:center;font-size:24px;cursor:pointer}.star-label{font-size:12px;margin-top:4px;color:#555}mat-icon{font-size:32px}mat-icon.active{color:#ffca28}.comment-field{width:100%;margin-bottom:16px}
`]
})
export class ThankYouFormComponent {
  stars = Array.from({ length: 10 }, (_, i) => i + 1); // [1, 2, ..., 10]
  rating = 0;
  hoverRating = 0;
  comment = '';

  setRating(star: number) {
    this.rating = star;
  }

  submitFeedback() {
    const feedback = {
      rating: this.rating,
      comment: this.comment
    };
    console.log('Feedback gönderildi:', feedback);

    // Buraya API çağrısı eklenebilir
    // örn: this.feedbackService.sendFeedback(feedback).subscribe(...)

    // Reset optional
    this.rating = 0;
    this.comment = '';
  }
}