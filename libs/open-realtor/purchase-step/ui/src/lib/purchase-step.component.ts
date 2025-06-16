import { Dialog } from '@angular/cdk/dialog';
import { Component } from '@angular/core';
import { PreparationStageComponent } from './preparation-stage/preparation-stage.component';
import { PropertySearchStageComponent } from './property-search-stage/property-search-stage.component';
import { ClosingStageComponent } from './closing-stage/closing-stage.component';
import { OfferNegotiationStageComponent } from './offer-negotiation-stage/offer-negotiation-stage.component';

@Component({
    selector: 'app-purchase-step',
    templateUrl: './purchase-step.component.html',
    styles: [
        `  .step-section {
      background-color: #fff;
      padding: 30px;
      margin-bottom: 30px;
      border-left: 5px solid  #0082E6 ;
      box-shadow: 0 2px 8px rgba(0,0,0,0.05);
    }

    .step-icon {
      font-size: 48px;
    }

    @media (max-width: 768px) {
      .step-icon {
        font-size: 36px;
      }
    }`]
})

export class PurchaseStepComponent {

    constructor(
        public dialog: Dialog
    ) { }

    openDetail(type: string): void {

        if (type === 'preparation-stage') {
            this.dialog.open(PreparationStageComponent, {
                width: '80%',
                disableClose: false
            });
        }else if (type === 'property-search-stage') {
            this.dialog.open(PropertySearchStageComponent, {
                width: '80%',
                disableClose: false
            });
        }
        else if (type === 'offer-negotiation-stage') {
            this.dialog.open(OfferNegotiationStageComponent, {
                width: '80%',
                disableClose: false
            });
        }else if (type === 'closing-stage') {
            this.dialog.open(ClosingStageComponent, {
                width: '80%',
                disableClose: false
            });
        }

    }
}
