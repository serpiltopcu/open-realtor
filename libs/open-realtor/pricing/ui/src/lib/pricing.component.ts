
import { Dialog } from '@angular/cdk/dialog';
import { Component } from '@angular/core';
import { GetStartedPopupComponent } from '@open-realtor/shared/ui/popup/get-started-popup';

@Component({
  selector: 'app-pricing',
  templateUrl: './pricing.component.html',
  styles:['.fa-bullhorn{color: var(--bs-orange)}']
})
export class PricingComponent {
  plansMonthly = [
    {
      name: 'AI-Powered Tools',
      description: 'Get matched with homes that fit your needs and budget. We help you make smarter, more competitive offers.',
    },
    {
      name: 'Licensed Support',
      description: 'Every offer is reviewed by a licensed real estate agent before it goes out — so you can move forward with confidence',
    },
    {
      name: 'Simple, Safe Process',
      description: 'E-sign your offer online, track every step, and get guidance from offer to closing. No confusion, no pressure.',
    },
    {
      name: 'Honest Savings',
      description: 'No 3% buyer commission. No hidden fees. Just one flat fee and real savings — often thousands back in your pocket.',
    }
  ];

  constructor(private dialog: Dialog) {}

  openOfferInfo(): void {
    this.dialog.open(GetStartedPopupComponent, {
      width: '80%',
      disableClose: false
    });
  }
}
