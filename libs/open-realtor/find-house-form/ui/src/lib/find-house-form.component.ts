import { Options } from '@angular-slider/ngx-slider';
import { Component, } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from '@open-realtor/shared/services/alert/src';
@Component({
  selector: 'app-find-house-form',
  templateUrl: './find-house-form.component.html',
  styles: [`::ng-deep .ngx-slider .ngx-slider-selection{background:#000!important}::ng-deep .ngx-slider .ngx-slider-pointer{background-color:#000!important}.card-style-five>img{width:50px;height:50px;}.option-box{padding:20px;border:2px solid #ccc;border-radius:8px;cursor:pointer;text-align:center;user-select:none;transition:.2s}.card-style-four:hover,.option-box:hover{border-color:#000}.card-style-four.selected,.option-box.selected{border-color:#000;background-color:rgba(0,0,0,.14)}.card-style-four{padding:4px 18px;background:#fff;border:1px solid #e1e1e1;border-radius:30px;margin-left:1%;min-width:10%}@media (max-width:768px){.img-gallery{aspect-ratio:4/3}}@media (min-width:769px){.img-gallery{aspect-ratio:16/9}} .icon-img{width: 30px;height: 30px;}
    
`]
})
export class FindHouseFormComponent {
  currentStep = 10;
  totalSteps = 8;
  minValue = 0;
  maxValue = 500000;
  form: FormGroup;

  sliderOptions: Options = {
    floor: 0,
    ceil: 2000000,
    step: 1000,
    translate: (value: number): string => {
      if (value === 2000000) {
        return '$2,000,000+';
      }
      return `$${value.toLocaleString()}`;
    }
  };
  selectedOptions: number[] = [];

  mustHaveOptions = [
    { label: 'Garage', img: 'assets/images/find-house/FindHome-garage.png', val: '1' },
    { label: 'Pool', img: 'assets/images/find-house/FindHome-pool.png', val: '2' },
    { label: 'Outdoor Space', img: 'assets/images/find-house/FindHome-outdoor.png', val: '3' },
    { label: 'View', img: 'assets/images/find-house/FindHome-View.png', val: '4' },
    { label: 'Central Air', img: 'assets/images/find-house/FindHome-AC.png', val: '5' },
    { label: 'Finished Basement', img: 'assets/images/find-house/FindHome-basement.png', val: '6' },
    { label: 'Open Floor Plan', img: 'assets/images/find-house/FindHome-open-floor.png', val: '7' },
    { label: 'Patio/Porch', img: 'assets/images/find-house/FindHome-porch.png', val: '8' },
    { label: 'Large Kitchen', img: 'assets/images/find-house/FindHome-kitchen.png', val: '9' },
    { label: 'Hardwood Floor', img: 'assets/images/find-house/FindHome-hardwood.png', val: '10' },
    { label: 'Good School District', img: 'assets/images/find-house/FindHome-School.png', val: '11' },
    { label: 'Home Office', img: 'assets/images/find-house/FindHome-home-office.png', val: '12' },
    { label: 'Fenced Backyard', img: 'assets/images/find-house/FindHome-backyard.png', val: '13' },
    { label: 'Fireplace', img: 'assets/images/find-house/FindHome-fireplace.png', val: '14' },
    { label: 'Recently Built', img: 'assets/images/find-house/Findhome-recent built.png', val: '15' },
    { label: 'No HOA', img: 'assets/images/find-house/FindHome-no-HOA.png', val: '16' },
  ];

  homeTypeOptions = [
    { label: 'House', img: 'assets/images/find-house/house.png', val: '1' },
    { label: 'Condo/Co-op', img: 'assets/images/find-house/condo.png', val: '2' },
    { label: 'Townhome', img: 'assets/images/find-house/townhouse.png', val: '3' },
    { label: 'Lot/Land', img: 'assets/images/find-house/land.png', val: '4' },
    { label: 'Multi-family', img: 'assets/images/find-house/multifamily.png', val: '5' },
    { label: 'Manufactured', img: 'assets/images/find-house/Manufactured.png', val: '5' },
  ];

  constructor(private fb: FormBuilder,
    public alertService: AlertService,
  ) {
    this.form = this.fb.group({
      step1: this.fb.group({
        minPrice: [this.convertFormatToString(this.minValue.toString()), Validators.required],
        maxPrice: [this.convertFormatToString(this.maxValue.toString()), Validators.required],
      }),
      step2: this.fb.group({
        HomeTypes: this.fb.array([])
      }),
      step3: this.fb.group({
        BuyingTimeframe: ['', Validators.required],
      }),
      step4: this.fb.group({
        WantToLiveIn: ['']
      }),
      step5: this.fb.group({
        Bedrooms: [''],
        Bathrooms: [''],
      }),
      step6: this.fb.group({
        MustToHaves: this.fb.array([])
      }),
      step7: this.fb.group({
        NiceToHaves: this.fb.array([])
      }),
      step8: this.fb.group({
        Name: ['', Validators.required],
        Email: ['', [Validators.required, Validators.email]],
        ReferralSource: ['', Validators.required],
        ReferralSourceOther: [''],
      }),
    })
    this.form.valueChanges.subscribe(val => {
      this.minValue = Number(val.step1.minPrice.replace(/[^0-9]/g, ''));
      this.maxValue = Number(val.step1.maxPrice.replace(/[^0-9]/g, ''));
    });
  }


  nextStep() {
    // const check = this.check.isFormValid(
    //   this.offerForm,
    //   'Please fill all required fields.'
    // );
    // if (!check) return;
    // if (this.form.valid) {
    if (this.currentStep === this.totalSteps || this.currentStep === 10) {

      this.saveForm();
    } else {
      this.currentStep++;
      window.scrollTo({ top: 0, behavior: 'smooth' });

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
    return ((this.currentStep) / this.totalSteps) * 100;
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

  getNiceToHaveOptions() {
    const selectedMusts = this.form.get('step6.MustToHaves')?.value || [];
    return this.mustHaveOptions.filter(option => !selectedMusts.includes(option.label));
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
