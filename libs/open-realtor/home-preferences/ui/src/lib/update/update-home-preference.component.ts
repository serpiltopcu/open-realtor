import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { loadingFor } from '@ngneat/loadoff';
import {
  GetHomePreferenceDataResponseModel,
  HomePreferenceService,
  UpdateHomePreferenceRequest,
} from '@open-realtor/home-preferences/data-access';
import {
  DashboardCommonMethodService,
  HomePreferenceCommonMethodService,
} from '@open-realtor/shared/common-methods/src';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-update-home-preference',
  templateUrl: './update-home-preference.component.html',
  styles: [
    `
      .blue-color {
        color: #0082e6;
      }
      .icon-animate {
        transition: transform 0.3s ease;
      }

      .back-link:hover .icon-animate {
        transform: translateX(-4px); /* Hover'da sola kayar */
      }
      .icon-img {
        width: 30px;
        height: 30px;
      }
      .tag-input {
        letter-spacing: -0.16px;
        border: 1px solid #e5e5e5;
        border-radius: 8px;
      }
      ::ng-deep .ng2-tag-input {
        border: none;
      }
      .tag-input-container {
        position: relative;
        width: 100%;
        max-width: 100%;
      }
      .search-icon {
        position: absolute;
        top: 50%;
        left: 12px;
        transform: translateY(-50%);
        color: #888;
        font-size: 20px;
        z-index: 1;
      }
      .custom-tag-input ::ng-deep .ng2-tag-input__text-input {
        padding-left: 36px !important;
        width: 100%;
        box-sizing: border-box;
        font-size: 16px;
      }
      @media (max-width: 600px) {
        .search-icon {
          font-size: 18px;
          left: 10px;
        }
        .custom-tag-input ::ng-deep .ng2-tag-input__text-input {
          font-size: 14px;
          padding-left: 32px !important;
        }
      }
    `,
  ],
})
export class DashboardUpdateHomePreferenceComponent implements OnInit {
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
  data: GetHomePreferenceDataResponseModel | null = null;
  mustHaveOptions: any[] = [];
  niceToHaveOptions: any[] = [];
  clickListener!: (event: MouseEvent) => void;
  sub = new Subscription();
  constructor(
    private homePreferenceService: HomePreferenceService,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute,
    private refreshService: DashboardCommonMethodService,
    public homePreferenceCommonMethodService: HomePreferenceCommonMethodService,
    public alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.mustHaveOptions =
      this.homePreferenceCommonMethodService.mustNiceHaveOptions;
    this.niceToHaveOptions =
      this.homePreferenceCommonMethodService.mustNiceHaveOptions;
    this.getOfferIdFromRoute();

    document.addEventListener('click', this.clickListener);
    this.sub = this.refreshService.refresh$.subscribe(() => {
      this.isLoading = true;
      this.getOfferIdFromRoute();
    });
  }

  init(): void {
    if (!this.data) return;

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

    const normalized = this.data.WantToLiveIns.map((x: any) =>
      this.toTagForCity(x)
    );
    this.form
      .get('step4.WantToLiveIn')
      ?.setValue(normalized, { emitEvent: false });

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

    this.mustHaveOptions = [
      ...this.mustHaveOptions,
      ...this.data.OptionMustToHaves.map((x: any) => this.toTagForOption(x)),
    ];

    this.niceToHaveOptions = [
      ...this.niceToHaveOptions,
      ...this.data.OptionNiceToHaves.map((x: any) => this.toTagForOption(x)),
    ];

    setTimeout(() => {
      if (this.data && this.data.OptionMustToHaves.length > 0) {
        this.form
          .get('step6.MustToHaves')
          ?.setValue([
            ...this.form.get('step6.MustToHaves')?.value,
            ...this.data.OptionMustToHaves,
          ]);
      }

      if (this.data && this.data.OptionNiceToHaves.length > 0) {
        this.form
          .get('step7.NiceToHaves')
          ?.setValue([
            ...this.form.get('step7.NiceToHaves')?.value,
            ...this.data.OptionNiceToHaves,
          ]);
      }
      this.cdr.detectChanges();
    });
  }

  private toTagForCity(x: any) {
    return typeof x === 'string' ? { display: x, value: x } : x;
  }

  private toTagForOption(x: any) {
    return typeof x === 'string' ? { label: x, img: '', value: x } : x;
  }

  getOfferIdFromRoute() {
    this.route.params.subscribe((params) => {
      const homePreferenceId = params['id'];
      if (homePreferenceId) {
        this.getDetail(homePreferenceId);
      }
    });
  }

  getDetail(id: string) {
    this.homePreferenceService.getDetail({ Id: id }).subscribe((res) => {
      this.isLoading = false;
      if (res.Success) {
        this.data = res.Result;
        this.init();
      } else {
        this.alertService.open({
          message: res.ResultText,
          type: 'warning',
        });
      }
    });
  }

  onPhoneInput(event: any): void {
    this.formattedPhone =
      this.homePreferenceCommonMethodService.onPhoneInput(event);
  }

  addHaveOption(formKey: string): void {
    const isMust = formKey === 'step6.MustToHaves';
    const inputKey = isMust ? 'step6.NewMustOptions' : 'step7.NewNiceOptions';
    const optionsList = isMust ? this.mustHaveOptions : this.niceToHaveOptions;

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

  findOptionals(
    mustHavesFromDetail: string[],
    mustHavesFromForm: string[]
  ): string[] {
    return mustHavesFromForm.filter(
      (x) =>
        !mustHavesFromDetail.includes(x) &&
        x != '00' &&
        !this.homePreferenceCommonMethodService.mustNiceHaveOptions.some(
          (opt) => opt.value === x
        )
    );
  }

  update() {
    if (!this.form.valid) {
      this.form.markAllAsTouched();
      this.isLoading = false;
      this.alertService.openRequiredFieldAlert();
      return;
    }
    this.addHaveOption('step6.MustToHaves');
    this.addHaveOption('step7.NiceToHaves');

    let arg = this.homePreferenceCommonMethodService.getModelForSave(
      this.form,
      this.newAddedMustOptions,
      this.newAddedNiceOptions
    );

    let model: UpdateHomePreferenceRequest = {
      Id: this.data!.Id,
      MinPrice: arg.MinPrice,
      MaxPrice: arg.MaxPrice,
      HomeTypeKeys: arg.HomeTypeKeys,
      BuyingTimeframeKey: arg.BuyingTimeframeKey,
      WantToLiveInKeys: arg.WantToLiveInKeys,
      BedroomCountKey: arg.BedroomCountKey,
      BathroomCountKey: arg.BathroomCountKey,
      MustToHaveKeys: [
        ...this.homePreferenceCommonMethodService.findMustAndNiceHaves(
          arg.MustToHaveKeys
        ),
      ],
      NewMustOptions: [
        ...this.findOptionals(this.data!.MustToHaves, arg.MustToHaveKeys),
        ...this.newAddedMustOptions,
      ],
      NiceToHaveKeys: [
        ...this.homePreferenceCommonMethodService.findMustAndNiceHaves(
          arg.NiceToHaveKeys
        ),
      ],
      NewNiceOptions: [
        ...this.findOptionals(this.data!.NiceToHaves, arg.NiceToHaveKeys),
        ...this.newAddedNiceOptions,
      ],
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
          redirectUrl: res.Success ? '/dashboard/home-preferences' : undefined
        });
      });
  }
}
