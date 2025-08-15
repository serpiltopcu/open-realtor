import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectorRef, Component, Inject } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { loadingFor } from '@ngneat/loadoff';
import {
  GetHomePreferenceDataResponseModel,
  HomePreferenceService,
  UpdateHomePreferenceRequest,
} from '@open-realtor/home-preferences/data-access';
import { HomePreferenceCommonMethodService } from '@open-realtor/shared/common-methods/src';
import { AlertService } from '@open-realtor/shared/services/alert/src';

@Component({
  selector: 'app-update-home-preference',
  templateUrl: './update-home-preference.component.html',
  styles: [
    `
      .detail-body {
        padding: 40px 40px 30px;
        background: #f9f3ef;
      }
    `,
  ],
})
export class DashboardUpdateHomePreferenceComponent {
  form!: FormGroup;
  formattedPhone = '';
  showMustOtherInput = false;
  showNiceOtherInput = false;
  hasSameOption = false;
  loader = loadingFor('save');
  minValue = 0;
  maxValue = 0;
  sliderMaxValue = 0;
  townCtrl = new FormControl('');
  selectedTowns: string[] = [];
  newAddedMustOptions: string[] = [];
  newAddedNiceOptions: string[] = [];
  isLoading = false;

  constructor(
    @Inject(DIALOG_DATA) public data: GetHomePreferenceDataResponseModel,
    private homePreferenceService: HomePreferenceService,
    private dialogRef: DialogRef<DashboardUpdateHomePreferenceComponent>,
    private cdr: ChangeDetectorRef,
    public homePreferenceCommonMethodService: HomePreferenceCommonMethodService,
    public alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.form = this.homePreferenceCommonMethodService.initPatch(this.data);
    this.maxValue = this.homePreferenceCommonMethodService.maxValue;
    this.minValue = this.homePreferenceCommonMethodService.minValue;
    this.sliderMaxValue = this.homePreferenceCommonMethodService.sliderMaxValue;

    this.form.valueChanges.subscribe((val) => {
      const minRaw = val.step1.minPrice || '';
      const maxRaw = val.step1.maxPrice || '';

      this.minValue = Number(minRaw.replace(/[^0-9]/g, ''));

      if (maxRaw.includes('+')) {
        this.maxValue = this.sliderMaxValue;
      } else {
        this.maxValue = Number(maxRaw.replace(/[^0-9]/g, ''));
      }
    });

    this.form
      .get('step6.MustToHaves')
      ?.valueChanges.subscribe((values: string[]) => {
        this.showMustOtherInput = values.includes('00');
      });

    this.form
      .get('step7.NiceToHaves')
      ?.valueChanges.subscribe((values: string[]) => {
        this.showNiceOtherInput = values.includes('00');
      });

    this.form
      .get('step6.NewMustOptions')
      ?.valueChanges.subscribe((values: string[]) => {
        this.hasSameOption = false;
      });

    this.form
      .get('step7.NewNiceOptions')
      ?.valueChanges.subscribe((values: string[]) => {
        this.hasSameOption = false;
      });

    this.newAddedMustOptions = this.data.OptionMustToHaves;
    this.newAddedNiceOptions = this.data.OptionNiceToHaves;
  }

  onPhoneInput(event: any): void {
    this.formattedPhone =
      this.homePreferenceCommonMethodService.onPhoneInput(event);
  }

  addHaveOption(formKey: string): void {
    const isMust = formKey === 'step6.MustToHaves';
    const inputKey = isMust ? 'step6.NewMustOptions' : 'step7.NewNiceOptions';
    const optionsList = isMust
      ? this.homePreferenceCommonMethodService.mustHaveOptions
      : this.homePreferenceCommonMethodService.niceHaveOptions;

    const inputValue = this.form.get(inputKey)?.value?.trim().toLowerCase();
    if (!inputValue) return;

    const alreadyExists = optionsList.some(
      (opt) => opt.label.toLowerCase() === inputValue
    );
    if (!alreadyExists) {
      optionsList.push({ label: inputValue, img: '', value: inputValue });

      const currentValues: string[] = this.form.get(formKey)?.value || [];

      if (isMust) {
        if (!this.newAddedMustOptions.includes(inputValue)) {
          this.newAddedMustOptions.push(inputValue);
        }
      } else {
        if (!this.newAddedNiceOptions.includes(inputValue)) {
          this.newAddedNiceOptions.push(inputValue);
        }
      }

      setTimeout(() => {
        this.form.get(formKey)?.setValue([...currentValues, inputValue]);
        this.cdr.detectChanges();
      });

      this.form.get(inputKey)?.setValue('');
    } else {
      this.hasSameOption = true;
    }
  }

  onSliderChange(): void {
    this.form.patchValue(
      {
        step1: {
          minPrice:
            this.homePreferenceCommonMethodService.convertFormatToString(
              this.minValue
            ),
          maxPrice:
            this.homePreferenceCommonMethodService.convertFormatToString(
              this.maxValue
            ),
        },
      },
      { emitEvent: false }
    );
  }

  onMaxPriceInput(event: Event): void {
    const value = this.homePreferenceCommonMethodService.onMaxPriceInput(event);
    this.form.get('step1.maxPrice')?.setValue(value, { emitEvent: false });
  }

  close() {
    this.dialogRef.close();
  }

  update() {
    if (!this.form.valid) {
      this.form.markAllAsTouched();
      this.isLoading = false;
      this.alertService.openRequiredFieldAlert();
      return;
    }

    let arg = this.homePreferenceCommonMethodService.getModelForSave(
      this.form,
      this.newAddedMustOptions,
      this.newAddedNiceOptions
    );

    let model: UpdateHomePreferenceRequest = {
      Id: this.data.Id,
      MinPrice: arg.MinPrice,
      MaxPrice: arg.MaxPrice,
      HomeTypeKeys: arg.HomeTypeKeys,
      BuyingTimeframeKey: arg.BuyingTimeframeKey,
      WantToLiveInKeys: arg.WantToLiveInKeys,
      BedroomCountKey: arg.BedroomCountKey,
      BathroomCountKey: arg.BathroomCountKey,
      MustToHaveKeys: arg.MustToHaveKeys,
      NewMustOptions: arg.NewMustOptions,
      NiceToHaveKeys: arg.NiceToHaveKeys,
      NewNiceOptions: arg.NewNiceOptions,
    };

    this.homePreferenceService
      .updateHomePreference(model)
      .pipe(this.loader.save.track())
      .subscribe((res) => {
        this.isLoading = false;
        this.alertService.open({
          message: res.Success ? 'Saved your changed!' : res.ResultText,
          type: res.Success ? 'success' : 'warning',
          isOpenDialog: true,
        });
      });
  }
}
