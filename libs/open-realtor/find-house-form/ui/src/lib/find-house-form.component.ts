import { Options } from '@angular-slider/ngx-slider';
import { Component, } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { FindFormHouseRequest, FindFormHouseService } from '@open-realtor/find-house-form/data-access';


@Component({
  selector: 'app-find-house-form',
  templateUrl: './find-house-form.component.html',
  styles: [`    ::ng-deep .ngx-slider .ngx-slider-selection {
    background: black !important;}
    ::ng-deep .ngx-slider .ngx-slider-pointer{background-color:black !important} 
 .card-style-five>img{width:50px} 
.option-box {
  padding: 20px;
  border: 2px solid #ccc;
  border-radius: 8px;
  cursor: pointer;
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
padding:4px 18px 4px 18px;
background: #fff;
    border: 1px solid #e1e1e1;
    border-radius: 30px;     margin-left: 1%;
    min-width: 10%;} 
@media (max-width: 768px) {
  .img-gallery {
    aspect-ratio: 4 / 3;
  }
}

@media (min-width: 769px) {
  .img-gallery {
    aspect-ratio: 16 / 9;
  }
}
    
`]
})
export class FindHouseFormComponent {
  currentStep = 1;
  totalSteps = 8;
  minValue = 100000;
  maxValue = 2600000;
  form: FormGroup;

  sliderOptions: Options = {
    floor: 100000,
    ceil: 10000000,
    step: 1000,
    translate: (value: number): string => `$${value.toLocaleString()}`
  };
  selectedOptions: number[] = [];

  mustHaveOptions = [
    { label: 'Garage', icon: 'fa-garage' },
    { label: 'Pool', icon: 'fa-person-swimming' },
    { label: 'Recently Built', icon: 'fa-garage' },
    { label: 'Patio/Porch', icon: 'fa-garage' },
    { label: 'Fenced Yard', icon: 'fa-garage' },
    { label: 'Single Story', icon: 'fa-garage' },
    { label: 'Hardwood Floors', icon: 'fa-garage' },
    { label: 'Stone Countertops', icon: 'fa-garage' },
    { label: 'Waterfront', icon: 'fa-garage' },
    { label: 'No HOA', icon: 'fa-garage' },
    { label: 'Gated Community', icon: 'fa-garage' }
  ];

  constructor(
    private fb: FormBuilder,
    private findFormHouseService: FindFormHouseService,
    public alertService: AlertService
  ) {
    this.form = this.fb.group({
      step1: this.fb.group({
        minPrice: [this.convertFormatToString('100000'), Validators.required],
        maxPrice: [this.convertFormatToString('2600000'), Validators.required],
      }),
      step2: this.fb.group({
        HomeTypes: this.fb.array([])
      }),
      step3: this.fb.group({
        BuyingTimeframe: ['', Validators.required],
      }),
      step4: this.fb.group({
        WantToLiveIn: ['', Validators.required]
      }),
      step5: this.fb.group({
        Bedrooms: ['', Validators.required],
        Bathrooms: ['', Validators.required],
      }),
      step6: this.fb.group({
        MustToHaves: this.fb.array([], Validators.required)
      }),
      step7: this.fb.group({
        NiceToHaves: this.fb.array([], Validators.required)
      }),
      step8: this.fb.group({
        Name: ['', Validators.required],
        Email: ['', [Validators.required, Validators.email]],
        ReferralSource: ['', Validators.required],
      }),
    })
    this.form.valueChanges.subscribe(val => {
      this.minValue = Number(val.step1.minPrice.replace(/[^0-9]/g, ''));
      this.maxValue = Number(val.step1.maxPrice.replace(/[^0-9]/g, ''));
    });
  }


  nextStep() {
  const currentStepKey = `step${this.currentStep}`;
  const currentFormGroup = this.form.get(currentStepKey) as FormGroup;

  if (!currentFormGroup) return;

  currentFormGroup.markAllAsTouched();
  currentFormGroup.updateValueAndValidity();

    if (currentFormGroup.valid) {
    if (this.currentStep === this.totalSteps || this.currentStep === 10) {

      this.saveForm();
    } else {
      this.currentStep++;
      window.scrollTo({ top: 0, behavior: 'smooth' });

    }
    }
  }

  saveForm() {
    const formData = this.form.value;
    console.log('Form Data:', formData);
    this.alertService.open({
      title: 'Form submitted successfully!',
      message: 'success',
      type: 'danger',
    });
  }
  prevStep() {
    this.currentStep--;
  }

  get progress() {
    return ((this.currentStep - 1) / this.totalSteps) * 100;
  }

  minLessThanMaxValidator(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const min = Number(group.get('MinimumPurchasePrice')?.value.slice(1));
      const max = Number(group.get('MaximumPurchasePrice')?.value.slice(1));
      if (min != null && max != null && min > max) {
        group.get('MaximumPurchasePrice')?.setErrors({ maxLessThanMin: true });
        return { maxLessThanMin: true };
      } else {

        const errors = group.get('MaximumPurchasePrice')?.errors;
        if (errors) {
          delete errors['maxLessThanMin'];
          if (Object.keys(errors).length === 0) {
            group.get('MaximumPurchasePrice')?.setErrors(null);
          } else {
            group.get('MaximumPurchasePrice')?.setErrors(errors);
          }
        }
        return null;
      }
    };
  }

  getFormValue(key: string) {
    return this.form.get(key)?.value;
  }

  save() {
    if (this.form.valid) {
      {
        let model: FindFormHouseRequest = {
          PriceMin: this.getFormValue("MinimumPurchasePrice").slice(1),
          PriceMax: this.getFormValue("MaximumPurchasePrice").slice(1),
          HomeTypeSingle: this.getFormValue("HomeTypeSingle"),
          HomeTypeCombo: this.getFormValue("HomeTypeCombo"),
          HomeTypeMulti: this.getFormValue("HomeTypeMulti"),
          WantToLiveIn: this.getFormValue("WantToLiveIn"),
          BuyingTimelineKey: this.getFormValue("BuyingTimeframe"),
          BedroomCount: this.getFormValue("Bedrooms"),
          MustHaves: this.getFormValue("MustHaves"),
          NiceToHaves: this.getFormValue("NiceToHaves"),
          Name: this.getFormValue("Name"),
          Email: this.getFormValue("Email"),
          ReferralSourceKey: this.getFormValue("ReferralSource"),
        };
        this.findFormHouseService.addFindHouseForm(model).subscribe((res) => {

          if (res.Success) {
            this.alertService.open({
              message: 'Form saved!',
              type: 'success',
              isOpenDialog: true
            });
            this.form.reset();
          } else {
            this.alertService.open({
              message: res.ResultText,
              type: 'warning',
            });
          }

        })
      }
    }
  }

  toggleMultiSelect(option: string, controlPath: string) {
    const arr = this.form.get(controlPath) as FormArray;
    const idx = arr.value.indexOf(option);
    if (idx > -1) {
      arr.removeAt(idx);
    } else {
      arr.push(this.fb.control(option));
    }
  }

  convertFormatToString(input: string) {
    const numericValue = input.replace(/[^0-9]/g, '');
    return `$${numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
  }

  onSliderChange(): void {
    this.form.patchValue({
      step1: {
        minPrice: this.convertFormatToString(this.minValue.toString()),
        maxPrice: this.convertFormatToString(this.maxValue.toString())
      }
    }, { emitEvent: false });
  }
}
