import { Dialog } from '@angular/cdk/dialog';
import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { PreparationStageComponent } from './preparation-stage/preparation-stage.component';
import { PropertySearchStageComponent } from './property-search-stage/property-search-stage.component';
import { ClosingStageComponent } from './closing-stage/closing-stage.component';
import { OfferNegotiationStageComponent } from './offer-negotiation-stage/offer-negotiation-stage.component';
import { isPlatformBrowser } from '@angular/common';
import AOS from 'aos';
@Component({
  selector: 'app-purchase-step',
  templateUrl: './purchase-step.component.html',
  styles: [
    `
      .step-section {
        background-color: #fff;
        padding: 30px;
        margin-bottom: 30px;
        border-left: 5px solid #0082e6;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      }

      .step-icon {
        font-size: 48px;
      }

      @media (max-width: 768px) {
        .step-icon {
          font-size: 36px;
        }
      }
    `,
  ],
})
export class PurchaseStepComponent {
  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private dialog: Dialog
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId))
      AOS.init({ duration: 800, easing: 'ease', once: true, mirror: false });
  }

  openDetail(type: string): void {
    if (type === 'preparation-stage') {
      this.dialog.open(PreparationStageComponent, {
        width: '70%',
        height: '70vh',
        disableClose: false,
      });
    } else if (type === 'property-search-stage') {
      this.dialog.open(PropertySearchStageComponent, {
        width: '70%',
        height: '70vh',
        disableClose: false,
      });
    } else if (type === 'offer-negotiation-stage') {
      this.dialog.open(OfferNegotiationStageComponent, {
        width: '70%',
        height: '70vh',
        disableClose: false,
      });
    } else if (type === 'closing-stage') {
      this.dialog.open(ClosingStageComponent, {
        width: '70%',
        height: '70vh',
        disableClose: false,
      });
    }
  }
}
