import { Dialog } from '@angular/cdk/dialog';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import {
  FormControl,
  FormGroup
} from '@angular/forms';
import { loadingFor } from '@ngneat/loadoff';
import {
  FindFormHouseService
} from '@open-realtor/find-house-form/data-access';
import { AiService } from '@open-realtor/shared/services/ai/src';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import {
  HomePreferenceCommonMethodService,
  StepNavigationService,
} from '@shared/common-methods';
import { ThankYouFindHomeComponent } from './thank-you-find-home/thank-you-find-home.component';

@Component({
  selector: 'app-find-house-form',
  templateUrl: './find-house-form.component.html',
  styles: [
    `
      .card-style-five > img {
        width: 50px;
        height: 50px;
      }
      .option-box {
        padding: 20px;
        border: 2px solid #ccc;
        border-radius: 8px;
        cursor: pointer;
        text-align: center;
        user-select: none;
        transition: 0.2s;
      }
      .card-style-four:hover,
      .option-box:hover {
        border-color: #000;
      }
      .card-style-four.selected,
      .option-box.selected {
        border-color: #000;
        background-color: rgb(0 0 0 / 0.14);
      }
      .card-style-four {
        padding: 4px 18px;
        background: #fff;
        border: 1px solid #e1e1e1;
        border-radius: 30px;
        margin-left: 1%;
        min-width: 10%;
      }
      @media (max-width: 768px) {
        .img-gallery {
          aspect-ratio: 4/3;
        }
      }
      @media (min-width: 769px) {
        .img-gallery {
          aspect-ratio: 16/9;
        }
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
      ::ng-deep mat-chip-option {
        padding: 18px 35px;
        color: #000;
        background: #f4f4f4;
      }
      ::ng-deep mat-chip-option.mat-mdc-chip-selected {
        background-color: #0082e6;
      }
      .mdc-text-field--outlined:not(.mdc-text-field--disabled)
        .mdc-text-field__input {
        caret-color: #0082e6 #3f51b5;
      }
      ::ng-deep mat-chip-option * {
        pointer-events: auto !important;
      }
      .blue-color {
        color: #0082e6;
      }
    `,
  ],
})
export class FindHouseFormComponent implements OnInit {
  currentStep = 1;
  totalSteps = 8;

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
  mustHaveOptions: any[] = [];
  niceToHaveOptions: any[] = [];

  constructor(
    private cdr: ChangeDetectorRef,
    private chatService: AiService,
    private findFormHouseService: FindFormHouseService,
    private homePreferenceCommonMethodService: HomePreferenceCommonMethodService,
    private bp: BreakpointObserver,
    public alertService: AlertService,
    public dialog: Dialog,
    public stepNavigationService: StepNavigationService
  ) {}

  ngOnInit(): void {
    this.form = this.homePreferenceCommonMethodService.init();
    this.maxValue = this.homePreferenceCommonMethodService.maxValue;
    this.minValue = this.homePreferenceCommonMethodService.minValue;
    this.sliderMaxValue = this.homePreferenceCommonMethodService.sliderMaxValue;

    this.mustHaveOptions = [
      ...this.homePreferenceCommonMethodService.mustNiceHaveOptions,
    ];
    this.niceToHaveOptions = [
      ...this.homePreferenceCommonMethodService.mustNiceHaveOptions,
    ];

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
  }

  onPhoneInput(event: any): void {
    this.formattedPhone =
      this.homePreferenceCommonMethodService.onPhoneInput(event);
  }

  nextStep() {
    this.isLoading = true;

    let currentFormGroup = this.stepNavigationService.getStepGroup(
      this.form,
      this.currentStep
    )!;
    if (!currentFormGroup.valid) {
      currentFormGroup.markAllAsTouched();
      this.isLoading = false;
      this.alertService.openRequiredFieldAlert();
      return;
    }

    if (this.currentStep === this.totalSteps || this.currentStep === 10) {
      this.saveForm();
    } else {
      if (
        this.currentStep === 6 &&
        this.form.get('step6.NewMustOptions')?.value != null &&
        this.form.get('step6.NewMustOptions')?.value.trim().length > 0
      ) {
        this.addHaveOption('step6.MustToHaves');
      }

      if (
        this.currentStep === 7 &&
        this.form.get('step7.NewNiceOptions')?.value != null &&
        this.form.get('step7.NewNiceOptions')?.value.trim().length > 0
      ) {
        this.addHaveOption('step7.NiceToHaves');
      }
      this.isLoading = false;
      this.currentStep++;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  prevStep() {
    this.currentStep--;
  }

  get progress() {
    return (this.currentStep / this.totalSteps) * 100;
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

  saveForm() {
    let model = this.homePreferenceCommonMethodService.getModelForSave(
      this.form,
      this.newAddedMustOptions,
      this.newAddedNiceOptions
    );

    const isMobile =
      this.bp.isMatched(Breakpoints.Handset) ||
      this.bp.isMatched('(max-width: 768px)');

    this.findFormHouseService
      .addFindHouseForm(model)
      .pipe(this.loader.save.track())
      .subscribe((res) => {
        this.isLoading = false;
        if (res.Success) {
          this.dialog
            .open(ThankYouFindHomeComponent, {
              width: isMobile ? '95vw' : '80vw',
              maxWidth: '100vw',
              disableClose: true,
            })
            .closed.subscribe(
              (result) => result === 'openAi' && this.chatService.toggleDialog()
            );
          this.form.reset({
            step6: { MustToHaves: [], NewMustOptions: '' },
            step7: { NiceToHaves: [], NewNiceOptions: '' },
          });
          this.currentStep = 1;
        } else {
          this.alertService.open({
            message: res.ResultText,
            type: 'warning',
          });
        }
      });
  }
}
