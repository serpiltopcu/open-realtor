import { DialogRef } from '@angular/cdk/dialog';
import { Component } from '@angular/core';

@Component({
    selector: 'app-preparation-stage',
    templateUrl: './preparation-stage.component.html',
    styles: [
        `.calculatorDialog .container {
  max-height: 70vh;
  overflow-y: auto;
}`
    ]
})

export class PreparationStageComponent {
    constructor(private dialogRef: DialogRef<PreparationStageComponent>) { }

    closeDialog(): void {
        this.dialogRef.close();
    }
}