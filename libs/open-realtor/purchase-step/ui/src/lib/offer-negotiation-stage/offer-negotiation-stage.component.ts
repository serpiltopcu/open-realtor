import { DialogRef } from '@angular/cdk/dialog';
import { Component } from '@angular/core';

@Component({
    selector: 'app-offer-negotiation-stage',
    templateUrl: './offer-negotiation-stage.component.html',
  
})

export class OfferNegotiationStageComponent {
    constructor(private dialogRef: DialogRef<OfferNegotiationStageComponent>) { }

    closeDialog(): void {
        this.dialogRef.close();
    }
}