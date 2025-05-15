import { Options } from '@angular-slider/ngx-slider';
import { StepperSelectionEvent } from '@angular/cdk/stepper';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatStep } from '@angular/material/stepper';

@Component({
  selector: 'app-find-house-form',
  templateUrl: './find-house-form.component.html',
  styles: [`.input-seperator{padding:3%}.price-inputs {
  display: flex;
  gap: 16px;

  mat-form-field {
    flex: 1;
  } }  
  
  .mat-stepper-vertical, .mat-stepper-horizontal{
         background-color: white;
    padding: 3%;
    border-radius: 9px;}
    
  ::ng-deep .mat-step-header .mat-step-icon {
    background-color: rgba(0, 0, 0, .38);
    color: #fff;
}

 ::ng-deep  .mat-step-icon-state-edit:not(.mat-step-icon-state-completed)  {
    background-color: #3474ba;
    color: #fff;
}

    ::ng-deep .mdc-text-field--filled:not(.mdc-text-field--disabled){border-radius:0 ; border:none;  box-shadow: none;
 background-color: transparent !important; border-bottom: 1px solid;} 
 ::ng-deep .ngx-slider .ngx-slider-selection {
    background: black !important;}
    ::ng-deep .ngx-slider .ngx-slider-pointer{background-color:black !important} 
    .floating-button {
  position: absolute;
  bottom: 20px;
  right: 20px;
  padding: 12px 24px;
  background-color: #1976d2;
  color: white;
  border: none;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  cursor: pointer;
} .pos-rel{position:relative} .card-style-five>img{width:50px} .button-group {
 display: flex; justify-content: space-between;
}
.next-button {
  position: absolute;
  bottom: 20px;
  right: 20px;
} 
.option-box {
  padding: 20px;
  border: 2px solid #ccc;
  border-radius: 8px;
  cursor: pointer;
  min-width: 120px;
  text-align: center;
  user-select: none;
  transition: all 0.2s ease;
}

.option-box:hover, .card-style-four:hover {
  border-color: black;
}

.option-box.selected, .card-style-four.selected {
  border-color: black;
  background-color: rgba(0, 0, 0, 0.14);
}
  
.card-style-four{
padding:10px 20px 10px 20px;
background: #fff;
    border: 1px solid #e1e1e1;
    border-radius: 30px;     margin-left: 1%;
    min-width: 10%;} .ml-1{margin-left:.25rem !important;}
    
::ng-deep .mat-step-header {
  flex: 1;
  justify-content: center;
  padding-top: 16px;
    border-radius: 4px;
    border-top: 8px solid #ccc;
    margin-right: 1%;
        margin-top: 3%;
        padding:0px !important;
}

::ng-deep .mat-step-header.completed-step , ::ng-deep .mat-step-header.active-step{
  border-top: 8px solid #000; /* Siyah kalın çizgi */
}


::ng-deep .mat-step-label {
  font-size: 14px;
  font-weight: 500;
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  background: white;
  padding: 0 8px;
}

::ng-deep .mat-step-icon {
  display: none !important;
}
  
   ::ng-deep .mat-stepper-horizontal-line{display:none !important}`]
})
export class FindHouseFormComponent {
  currentStep = 0;
  minValue = 100000;
  maxValue = 2600000;
  priceForm: FormGroup;
  sliderOptions: Options = {
    floor: 100000,
    ceil: 10000000,
    step: 1000,
    translate: (value: number): string => `$${value.toLocaleString()}`
  };
  selectedOptions: number[] = [];
  @ViewChild('step1') step1!: MatStep;

  constructor(private fb: FormBuilder) {
    this.priceForm = this.fb.group({
      minPrice: [this.convertFormatToString('100000')],
      maxPrice: [this.convertFormatToString('2600000')],
    });

    // Slider'dan inputlara senkronizasyon
    this.priceForm.valueChanges.subscribe(val => {
      this.minValue = Number(val.minPrice.replace(/[^0-9]/g, ''));
      this.maxValue = Number(val.maxPrice.replace(/[^0-9]/g, ''));
    });
  }

  onStepChange(event: StepperSelectionEvent) {
    console.log(event.selectedIndex);
    this.currentStep = event.selectedIndex;
    this.step1.completed = true;
    this.step1.editable = false;
  }
  toggleSelection(option: number): void {
    const index = this.selectedOptions.indexOf(option);
    if (index > -1) {
      this.selectedOptions.splice(index, 1); // varsa çıkar
    } else {
      this.selectedOptions.push(option); // yoksa ekle
    }
  }

  convertFormatToString(input: string) {
    const numericValue = input.replace(/[^0-9]/g, '');

    return `$${numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
  }
  onSliderChange(): void {
    this.priceForm.patchValue({
      minPrice: this.convertFormatToString(this.minValue.toString()),
      maxPrice: this.convertFormatToString(this.maxValue.toString())
    }, { emitEvent: false });
  }
}
