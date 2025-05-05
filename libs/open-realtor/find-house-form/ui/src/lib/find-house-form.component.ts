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
    private fb: FormBuilder) {
  }

  ngOnInit(): void {
    this.findHouseForm = this.fb.group({
      MinimumPurchasePrice: [''],
      MaximumPurchasePrice: [''],
      Type: this.fb.array([]),
      WantToLiveIn: [''],
      BuyingTimeframe: [''],
      Bedrooms: [''],
      MustHaves: ['', [Validators.required, Validators.minLength(10)]],
      NiceToHaves: [''],
      FullName: [''],
      Email: ['', [Validators.required, Validators.email]],
      ReferralSource: [''],
      })
    }


    save() {
      debugger
      if (this.findHouseForm.valid) {
        console.log(this.findHouseForm.value);
        // Perform save operation here
      } else {
        console.log('Form is invalid');
      }
    }
}
