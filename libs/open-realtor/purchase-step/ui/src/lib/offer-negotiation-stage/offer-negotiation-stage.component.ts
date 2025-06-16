import { DialogRef } from '@angular/cdk/dialog';
import { Component } from '@angular/core';

@Component({
    selector: 'app-offer-negotiation-stage',
    templateUrl: './offer-negotiation-stage.component.html',
    styles: [
        `.calculatorDialog .container {
  max-height: 70vh;
  overflow-y: auto;
}`
    ]
})

export class OfferNegotiationStageComponent {
    constructor(private dialogRef: DialogRef<OfferNegotiationStageComponent>) { }

    closeDialog(): void {
        this.dialogRef.close();
    }
}