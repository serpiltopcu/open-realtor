import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, FormBuilder, Validators } from '@angular/forms';
import { Dialog } from '@angular/cdk/dialog';
import { CheckService } from '@open-realtor/shared/utils/check';

declare const google: any;

@Component({
  selector: 'app-find-house-form',
  templateUrl: './find-house-form.component.html',
  // styles: [ `input.ng-invalid {
  //   border: 1px solid red !important;
  // } `],
})
export class FindHouseFormComponent  {
  findHouseForm!: FormGroup;

  constructor(
    private check: CheckService,
    private fb: FormBuilder,
    public dialog: Dialog) {
  }

  ngOnInit(): void {
    this.findHouseForm = this.fb.group({
      MinumimPurchasePrice: [''],
      MaxiumimPurchasePrice: [''],
      Type: this.fb.array([])
      })
    }


}
