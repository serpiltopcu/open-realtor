import { DialogRef } from "@angular/cdk/dialog";
import { Component } from "@angular/core";
import { Router } from "@angular/router";

@Component({
    selector: 'app-offer-info-popup',
    templateUrl: './offer-info-popup.html'
})

export class OfferInfoDialogComponent {

    cards = [
        { icon: 'assets/images/icon/icon_23.svg', title: 'Find the best home', description: 'Receive personalized home recommendations based on your search preferences, budget, and goals — powered by AI.', link: '/find-house', buttonText: 'Find Home'},
        { icon: 'assets/images/icon/icon_24.svg', title: 'Ready to make an offer', description: 'Start your offer with confidence. A licensed real estate agent will review it to ensure it’s competitive. If your offer is accepted, we’ll guide you through closing.', link: '/form', buttonText: 'Create an Offer' }
    ];
      constructor(
      private router: Router,
      private dialogRef: DialogRef<OfferInfoDialogComponent>
    ) {}

      goTo(link: string) {
        debugger
      this.dialogRef.close();
       this.router.navigateByUrl(link);
    }
}