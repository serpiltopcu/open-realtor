import AOS from 'aos';
import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
    selector: 'app-pricing',
    templateUrl: './pricing.component.html'
})
export class PricingComponent {
  plansMonthly = [
    {
      name: 'Offer Create and Submit',
      price: '$45',
      description: 'Create and send your own offer. Ideal for self-directed buyers',
      buttonLabel: 'Active',
      availableFeatures: [false, false, false, true, true, true]
    },
    {
      name: 'Offer Create, Review & Submit',
      price: '$145',
      description: 'Create your offer, then let our experts review them before submitting',
      buttonLabel: 'Get Started',
      availableFeatures: [false, false, true, true, true, true]
    },
    {
      name: 'Consult, Offer Review & Submit',
      price: '$245',
      description: 'Review your offer plus 30 minute video consultation',
      buttonLabel: 'Get Started',
      availableFeatures: [true, true, true, true, true, true]
    }
  ];
  plansYearly = [
    {
      name: 'FREE PLAN',
      price: '$45',
      description: 'Offer Create and Submit',
      buttonLabel: 'Active',
      availableFeatures: [false, false, false, true, true, true]
    },
    {
      name: 'Gold Plan',
      price: '$189',
      description: 'Great for Startup',
      buttonLabel: 'Get Started',
      availableFeatures: [false, false, true, true, true, true]
    },
    {
      name: 'Business Plan',
      price: '$347',
      description: 'Great for Large Business',
      buttonLabel: 'Get Started',
      availableFeatures: [true, true, true, true, true, true]
    }
  ];
  features = [
    'All Operating Supported',
    'Multiple User',
    'Refund',
    '12 months duration',
    'Live Chat',
    'Send invite via Link'
  ];
  constructor(@Inject(PLATFORM_ID) private platformId: Object) { }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) AOS.init({ duration: 800, easing: 'ease', once: true, mirror: false });
  }
}
