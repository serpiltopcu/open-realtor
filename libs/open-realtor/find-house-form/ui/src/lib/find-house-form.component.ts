import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { FindFormHouseRequest, FindFormHouseService } from '@open-realtor/find-house-form/data-access';
import { AlertService } from '@open-realtor/shared/services/alert';
declare const google: any;

@Component({
  selector: 'app-find-house-form',
  templateUrl: './find-house-form.component.html',
})
export class FindHouseFormComponent {
  form!: FormGroup;
  submitted = false;


  constructor(
    private fb: FormBuilder,
    private findFormHouseService: FindFormHouseService,
    public alertService: AlertService,) {
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      MinimumPurchasePrice: ['', Validators.required],
      MaximumPurchasePrice: ['', Validators.required],
      HomeTypeSingle: [false],
      HomeTypeCombo: [false],
      HomeTypeMulti: [false],
      WantToLiveIn: ['', Validators.required],
      BuyingTimeframe: ['', Validators.required],
      Bedrooms: ['', Validators.required],
      MustHaves: ['', [Validators.required, Validators.minLength(10)]],
      NiceToHaves: [''],
      Name: ['', Validators.required],
      Email: ['', [Validators.required, Validators.email]],
      ReferralSource: [''],
    }, {
      validators: [this.minLessThanMaxValidator()]
    })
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
    this.submitted = true;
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
            this.submitted=false;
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
}
