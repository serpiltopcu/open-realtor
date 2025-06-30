import {
  AfterViewInit,
  Component,
  ElementRef,
  OnInit,
  QueryList,
  Renderer2,
  ViewChild,
  ViewChildren
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators
} from '@angular/forms';
import { Dialog } from '@angular/cdk/dialog';
import moment from 'moment';
import { loadingFor } from '@ngneat/loadoff';
import { AttachmentModel, FormService, OfferDataForViewModel, OfferRequestModel } from '@open-realtor/form/data-access';
import { FormViewComponent } from './view/form-view.component';
import { ThankYouFormComponent } from './thank-you-form/thank-you-form.component';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { OfferCommonMethodService } from '@shared/common-methods';

declare const google: any;

@Component({
  selector: 'app-form',
  templateUrl: './form.component.html',
  styles: [`.upload-btn input{position:absolute;opacity:0;width:100%;height:100%;top:0;left:0}.upload-btn{font-size:15px;letter-spacing:-.15px;font-weight:500;width:175px;line-height:40px;height:42px;text-align:center;border-radius:7px;color: #0082E6;border:1px solid  #0082E6;cursor:pointer}.form-field{display:flex;flex-direction:column}.time-section{max-width:220px}.time-input-wrapper{display:flex;gap:8px;align-items:center}.hint{font-size:12px;color:gray;margin-top:4px}::ng-deep .mat-mdc-form-field-subscript-wrapper{display:none}
`]
})
export class FormComponent implements OnInit, AfterViewInit {
  @ViewChild('picker') picker: any;
  loader = loadingFor('save');
  public date = moment();
  public dateControl = new FormControl(null);
  public minDate = new Date();
  public maxDate = new Date(2030, 11, 31);
  HasAnError: boolean = false;
  errorMessage: string = '';
  viewModel: OfferDataForViewModel = {} as OfferDataForViewModel;
  offerForm!: FormGroup;
  currentStep = 0;
  totalSteps = 9;
  isReviewPdf: boolean = false;
  selectedPreApprovalFiles: AttachmentModel[] = [];
  selectedFiles: AttachmentModel[] = [];

  formattedDownPayment = '%';

  tooltipFields: any[] = [];
  addressFields = ['', '', ''];
  addressControls = ['step1.PropertyAddress', 'step8.Buyer.Address', 'step8.CoBuyer.Address'];
  @ViewChildren('autoInput') inputs!: QueryList<ElementRef<HTMLInputElement>>;

  constructor(private fb: FormBuilder, private formService: FormService,
    private renderer: Renderer2,
    private offerCommonMethodService : OfferCommonMethodService,
    public dialog: Dialog, public alertService: AlertService) {
    this.tooltipFields = this.offerCommonMethodService.getTooltipField();
  }

  ngOnInit(): void {
    this.addGoogleMaps()
    this.date = moment(new Date());
    this.initForm();

  }

  addGoogleMaps() {
    const script = this.renderer.createElement('script');
    script.src = 'https://maps.googleapis.com/maps/api/js?key=AIzaSyBMmFDnBLvK1YCH6zQ8FMmSHZCW5iUETb0&libraries=places';
    script.async = true;
    script.defer = true;
    this.renderer.appendChild(document.body, script);
  }

  ngAfterViewInit(): void {
    this.autoCompleteAddress();
    this.inputs.changes.subscribe(() => {
      this.autoCompleteAddress();
    });
  }

  onBuyerSignatureChanged(signatureBase64: string | null) {
    this.offerForm.get('step8.SignatureImage')?.setValue(signatureBase64);
    this.offerForm.get('step8.SignedAt')?.setValue(new Date());
  }

  autoCompleteAddress(): void {
    this.inputs.forEach((inputRef, index) => {
      const autocomplete = new google.maps.places.Autocomplete(inputRef.nativeElement, {
        types: ['address'],
        componentRestrictions: { country: 'us' },
      });

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        if (!place || !place.formatted_address) {
          return;
        }

        const controlName = this.addressControls[index];
        this.offerForm.get(controlName)?.setValue(place.formatted_address);
      });
    });
  }

  // -------------------- Form Initialization --------------------

  private initForm(): void {
    this.offerForm = this.fb.group({
      step0: this.fb.group({
        IHaveEnoughFund: [false],
        IHavePreApproval: [false],
      }),
      step1: this.fb.group({
        PropertyAddress: [''],
        PropertyUsingType: [''],
      }),
      step2: this.fb.group({
        PurchasePrice: [''],
        OfferValidityDate: [''],
        OfferValidityTime: ['05:00', [Validators.pattern(/^([0]?[1-9]|1[0-2]):[0-5][0-9]$/)]],
        OfferValidityAmPm: ['PM'],
        PayOptionType: [''],
        DownPayment: [''],
      }),
      step3: this.fb.group({
        InitialDeposit: [''],
        AdditionalDeposit: [''],
      }),
      step4: this.fb.group({
        PSSignDate: [''],
        ClosingDate: [''],
        ClosingTime: ['05:00', [Validators.pattern(/^([0]?[1-9]|1[0-2]):[0-5][0-9]$/)]],
        ClosingAmPm: ['PM'],
      }),
      step5: this.fb.group({
        PreApprovalDocuments: this.fb.array([]),
        InitialDepositDocuments: this.fb.array([]),
      }),
      step6: this.fb.group({
        Inspection: this.fb.group({
          IsSelect: [null],
          FromDate: [null],
          ToDate: [null],
          IsDefectAllowance: [false],
          DefectAllowance: [null],
        }),
        Mortgage: this.fb.group({
          IsSelect: [null],
          FromDate: [null],
          ToDate: [null],
        }),
        Pest: this.fb.group({
          IsSelect: [null],
          FromDate: [null],
          ToDate: [null],
        }),
        Radon: this.fb.group({
          IsSelect: [null],
          FromDate: [null],
          ToDate: [null],
        }),
        LeadPaint: this.fb.group({
          IsSelect: [null],
        }),
      }),
      step7: this.fb.group({
        CustomContingency: this.fb.group({
          IsSelect: [false],
          Address: [''],
        }),
        EscalationClause: this.fb.group({
          IsSelect: [false],
          MaximumOfferPrice: [''],
          IncrementAmount: [''],
        }),
      }),
      step8: this.fb.group({
        FirstName: [''],
        LastName: [''],
        Email: [''],
        PhoneNumber: [''],
        WillBuyWithSomeoneElse: [''],
        Address: [''],
        SignatureImage: [''],
        SignedAt: [null],
        CoBuyer: this.fb.group({
          FirstName: [''],
          LastName: [''],
          Email: [''],
          PhoneNumber: [''],
          IsSameAddressWithBuyer: [true],
          Address: ['']
        }),
      }),
      step9: this.fb.group({
        ReferralSource: [''],
        ReferralSourceOther: [''],
      }),
    });

    this.offerForm.get('step2.OfferValidityDate')?.valueChanges.subscribe((offerDate: Date) => {
      if (offerDate && offerDate.getFullYear() >= (new Date()).getFullYear()) {
        this.offerForm.get('step4.PSSignDate')?.setValue(this.addBusinessDays(offerDate, 15));
        var psDate = new Date(this.offerForm.get('step4.PSSignDate')?.value);
        this.offerForm.get('step4.ClosingDate')?.setValue(this.addBusinessDays(psDate, 30));
        this.offerForm.get('step6.Mortgage.FromDate')?.setValue(this.addDays(psDate, 7));
        this.offerForm.get('step6.Mortgage.ToDate')?.setValue(this.addDays(psDate, 21));
        this.offerForm.get('step6.Inspection.FromDate')?.setValue(this.addDays(offerDate, 7));
        this.offerForm.get('step6.Inspection.ToDate')?.setValue(this.addDays(offerDate, 13));
        this.offerForm.get('step6.Pest.FromDate')?.setValue(this.addDays(offerDate, 7));
        this.offerForm.get('step6.Pest.ToDate')?.setValue(this.addDays(offerDate, 13));
        this.offerForm.get('step6.Radon.FromDate')?.setValue(this.addDays(offerDate, 7));
        this.offerForm.get('step6.Radon.ToDate')?.setValue(this.addDays(offerDate, 14));
      }
    });
  }

  convertToModel(): OfferRequestModel {
    const formValue = this.viewModel;

    return {
      PropertyAddress: formValue.PropertyAddress,
      PropertyUsingTypeKey: formValue.PropertyUsingTypeKey,
      PurchasePrice: this.convertStringPrice(formValue.PurchasePrice),
      OfferValidityDate: formValue.OfferValidityDate,
      OfferValidityTime: formValue.OfferValidityTime,
      PayOptionTypeKey: formValue.PayOptionTypeKey,
      DownPayment: Number(formValue.DownPaymentPercent),
      InitialDeposit: this.convertStringPrice(formValue.InitialDeposit),
      AdditionalDeposit: this.convertStringPrice(formValue.AdditionalDeposit),
      PSSignDate: formValue.PSSignDate,
      ClosingDate: formValue.ClosingDate,
      ClosingTime: formValue.ClosingTime,
      PreApprovalDocuments: formValue.PreApprovalDocuments,
      InitialDepositDocuments: formValue.InitialDepositDocuments,
      ContingencyData: formValue.ContingencyList,
      EscalationClause: {
        IsSelect: formValue.EscalationClause.IsSelect,
        MaximumOfferPrice: this.convertStringPrice(formValue.EscalationClause.MaximumOfferPrice),
        IncrementAmount: this.convertStringPrice(formValue.EscalationClause.IncrementAmount)
      },
      Buyer: formValue.Buyer,
      CoBuyer: formValue.CoBuyer,
      ReferralSource: formValue.ReferralSource,
      ReferralSourceOther: formValue.ReferralSourceOther
    } as OfferRequestModel;
  }

  convertStringPrice(price: string): number {
    return Number(price.replace('$', '').replace(',', ''));
  }

  convertToViewModel(): OfferDataForViewModel {
    const formValue = this.offerForm.value;
    return {
      PropertyUsingTypeKey: formValue.step1.PropertyUsingType,
      PropertyAddress: formValue.step1.PropertyAddress,
      PurchasePrice: formValue.step2.PurchasePrice,
      OfferValidityDate: formValue.step2.OfferValidityDate.toLocaleDateString('en-US'),
      OfferValidityTime: `${formValue.step2.OfferValidityTime} ${formValue.step2.OfferValidityTime}`,
      PayOptionTypeKey: formValue.step2.PayOptionType,
      DownPaymentPercent: this.formattedDownPayment != null ? this.formattedDownPayment.replace('%', '') : null,
      InitialDeposit: formValue.step3.InitialDeposit,
      AdditionalDeposit: formValue.step3.AdditionalDeposit,
      PSSignDate: formValue.step4.PSSignDate.toLocaleDateString('en-US'),
      ClosingDate: formValue.step4.ClosingDate.toLocaleDateString('en-US'),
      ClosingTime: `${formValue.step4.ClosingTime} ${formValue.step4.ClosingAmPm}`,
      PreApprovalDocuments: this.selectedPreApprovalFiles.map((file: any) => ({
        File: file.File,
        ContentType: file.ContentType,
        FileName: file.FileName
      })),
      InitialDepositDocuments: this.selectedFiles.map((file: any) => ({
        File: file.File,
        ContentType: file.ContentType,
        FileName: file.FileName
      })),
      ContingencyList: {
        Mortgage: {
          IsSelect: formValue.step6.Mortgage.IsSelect || false,
          FromDate: formValue.step6.Mortgage.FromDate.toLocaleDateString('en-US'),
          ToDate: formValue.step6.Mortgage.ToDate.toLocaleDateString('en-US'),
        },
        Inspection: {
          IsSelect: formValue.step6.Inspection.IsSelect || false,
          FromDate: formValue.step6.Inspection.FromDate.toLocaleDateString('en-US'),
          ToDate: formValue.step6.Inspection.ToDate.toLocaleDateString('en-US'),
          IsDefectAllowance: formValue.step6.Inspection.IsDefectAllowance,
          DefectAllowance: formValue.step6.Inspection.DefectAllowance,
        },
        Pest: {
          IsSelect: formValue.step6.Pest.IsSelect || false,
          FromDate: formValue.step6.Pest.FromDate.toLocaleDateString('en-US'),
          ToDate: formValue.step6.Pest.ToDate.toLocaleDateString('en-US'),
        },
        Radon: {
          IsSelect: formValue.step6.Radon.IsSelect || false,
          FromDate: formValue.step6.Radon.FromDate.toLocaleDateString('en-US'),
          ToDate: formValue.step6.Radon.ToDate.toLocaleDateString('en-US'),
        },
        LeadPaint: {
          IsSelect: formValue.step6.LeadPaint.IsSelect || false,
        },
        CustomContingency: {
          IsSelect: formValue.step7.CustomContingency.IsSelect,
          Address: formValue.step7.CustomContingency.Address,
        }
      },
      EscalationClause: {
        IsSelect: formValue.step7.EscalationClause.IsSelect,
        MaximumOfferPrice: formValue.step7.EscalationClause.MaximumOfferPrice,
        IncrementAmount: formValue.step7.EscalationClause.IncrementAmount,
      },
      Buyer: {
        WillBuyWithSomeoneElse: formValue.step8.WillBuyWithSomeoneElse,
        FirstName: formValue.step8.FirstName,
        LastName: formValue.step8.LastName,
        Email: formValue.step8.Email,
        PhoneNumber: formValue.step8.PhoneNumber,
        Address: formValue.step8.Address,
        FullName: `${formValue.step8.FirstName} ${formValue.step8.LastName}`,
        SignatureImage: formValue.step8.SignatureImage,
        SignedAt: formValue.step8.SignedAt
      },
      CoBuyer: {
        FirstName: formValue.step8.CoBuyer.FirstName,
        LastName: formValue.step8.CoBuyer.LastName,
        Email: formValue.step8.CoBuyer.Email,
        PhoneNumber: formValue.step8.CoBuyer.PhoneNumber,
        IsSameAddressWithBuyer: formValue.step8.CoBuyer.IsSameAddressWithBuyer,
        Address: formValue.step8.CoBuyer.Address,
        FullName: `${formValue.step8.CoBuyer.FirstName} ${formValue.step8.CoBuyer.LastName}`
      },
      ReferralSource: formValue.step9.ReferralSource,
      ReferralSourceOther: formValue.step9.ReferralSourceOther
    } as OfferDataForViewModel;
  }

  // -------------------- Helpers --------------------
  onDateInput(event: Event, formPath: string): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/\D/g, ''); // Sadece rakamlar

    if (value.length > 8) value = value.slice(0, 8); // Maksimum 8 hane

    const parts = [];
    if (value.length >= 2) parts.push(value.slice(0, 2));         // MM
    if (value.length >= 4) parts.push(value.slice(2, 4));         // DD
    if (value.length > 4) parts.push(value.slice(4));             // YYYY
    else if (value.length > 2) parts.push(value.slice(2));        // D

    input.value = parts.join('/');

    this.offerForm.get(formPath)?.setValue(input.value, { emitEvent: false });
  }

  getDefaultDate(): Date {
    const now = new Date();
    now.setHours(17, 0, 0, 0);
    return now;
  }

  isWeekday = (d: Date | null): boolean => {
    const day = (d || new Date()).getDay();
    return day !== 0 && day !== 6;
  };

  addBusinessDays(startDate: Date, businessDaysToAdd: number): Date {
    const result = new Date(startDate);

    result.setDate(result.getDate() + businessDaysToAdd);

    const finalDay = result.getDay();
    if (finalDay === 6) {
      result.setDate(result.getDate() + 2);
    } else if (finalDay === 0) {
      result.setDate(result.getDate() + 1);
    }
    return result;
  }

  addDays(startDate: Date, toAdd: number): Date {
    const result = new Date(startDate);

    result.setDate(result.getDate() + toAdd);
    return result;
  }

  updatePSSignDate(): void {
    const start = this.offerForm.get('step2.OfferValidityDate')?.value;
    if (start) {
      const startDate = new Date(start);
      const endDate = this.addBusinessDays(startDate, 30);
      this.offerForm.get('step4.PSSignDate')?.setValue(endDate.toISOString().split('T')[0]);
    }
  }

  // -------------------- Step Navigation --------------------

  nextStep(): void {
    if (this.offerForm.valid) {
      if (this.currentStep === this.totalSteps || this.currentStep === 100) {
        this.viewModel = this.convertToViewModel();
        this.openPdfForm();
      } else {
        if (this.currentStep === 0 && (!this.offerForm.get('step0.IHaveEnoughFund')?.value || !this.offerForm.get('step0.IHavePreApproval')?.value)) {
          this.HasAnError = true;
          this.errorMessage = 'Please select both "I have enough fund" and "I have pre-approval" to proceed.';
          return;
        }

        this.currentStep++;

        window.scrollTo({ top: 0, behavior: 'smooth' });

      }
    }
  }

  prevStep(): void {
    this.currentStep--;
  }

  get progress(): number {
    return ((this.currentStep) / this.totalSteps) * 100;
  }

  // -------------------- File Handling --------------------

  onFilesSelected(event: Event, type: string): void {
    const input = event.target as HTMLInputElement;
    if (!input.files) return;

    const allowedExtensions = ['pdf', 'jpg', 'jpeg'];
    const validFiles: File[] = [];

    Array.from(input.files).forEach(file => {
      const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
      if (allowedExtensions.includes(extension)) {
        validFiles.push(file);
      } else {
        this.alertService.open({
          message: `You can only upload files in PDF or JPEG format: ${file.name}`,
          type: 'warning',
        });
      }
    });

    const fileReadPromises = validFiles.map(file => {
      return new Promise<AttachmentModel>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve({
            File: base64,
            FileName: file.name,
            ContentType: file.type
          });
        };
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
      });
    });

    Promise.all(fileReadPromises).then((fileModels: AttachmentModel[]) => {
      if (type === 'PreApprovalDocuments') {
        this.selectedPreApprovalFiles = fileModels;
      } else {
        this.selectedFiles = fileModels;
      }
    }).catch(error => {
    });


  }

  removeFile(index: number, type: 'PreApprovalDocuments' | 'CheckDocuments'): void {
    type === 'PreApprovalDocuments'
      ? this.selectedPreApprovalFiles.splice(index, 1)
      : this.selectedFiles.splice(index, 1);
  }

  // -------------------- Formatting --------------------

  onDownPaymentInput(event: any): void {
    const inputElement = event.target as HTMLInputElement;
    let value = inputElement.value;

    value = value.replace('%', '').replace(/\D/g, '');

    if (value.length > 2) {
      value = value.slice(0, 2);
    }

    const number = Number(value);

    if (!isNaN(number)) {
      this.formattedDownPayment = number.toString() + '%';
      inputElement.value = this.formattedDownPayment;
    } else {
      this.formattedDownPayment = '';
      inputElement.value = '';
    }

    const cursorPosition = inputElement.value.length - 1;
    setTimeout(() => {
      inputElement.setSelectionRange(cursorPosition, cursorPosition);
    });
  }

  // -------------------- Tooltip --------------------

  findTooltipData(type: string) {
    return this.tooltipFields.find(t => t.name === type)?.tooltip;
  }

  // -------------------- Dialog --------------------

  openPdfForm(): void {
    this.isReviewPdf = true;
    var dialogRef = this.dialog.open(FormViewComponent, {
      width: '80%',
      height: '90%',
      disableClose: false,
      data: this.viewModel,
    });

    dialogRef.closed.subscribe(result => {
      if (result === 'submit') {
        this.submit();
      }
    });
  }

  submit() {
    if (this.offerForm.valid) {
      {
        let model = this.convertToModel();

        this.formService.addForm(model).pipe(this.loader.save.track()).subscribe((res) => {

          if (res.Success) {
            this.dialog.open(ThankYouFormComponent, {
              width: '80%',
              disableClose: true
            });
            this.offerForm.reset();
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