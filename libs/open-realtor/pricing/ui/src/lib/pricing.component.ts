
import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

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

}
