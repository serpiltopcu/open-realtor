import {
  AfterViewInit,
  Component,
  OnInit,
  ViewChild
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators
} from '@angular/forms';
import { Dialog } from '@angular/cdk/dialog';
import moment from 'moment';

import { OfferRequestModel } from '@open-realtor/form/data-access';
import { FormViewComponent } from './view/form-view.component';

declare const google: any;

@Component({
  selector: 'app-form',
  templateUrl: './form.component.html',
  styles: [`
    .upload-btn input {
      position: absolute;
      opacity: 0;
      width: 100%;
      height: 100%;
      top: 0;
      left: 0;
    }
    .upload-btn {
      font-size: 15px;
      letter-spacing: -0.15px;
      font-weight: 500;
      width: 175px;
      line-height: 40px;
      height: 42px;
      text-align: center;
      border-radius: 7px;
      color: #3474ba;
      border: 1px solid #3474ba;
      cursor: pointer;
    }.date-time-row {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.form-field {
  display: flex;
  flex-direction: column;
}

.time-section {
  max-width: 220px;
}

.time-input-wrapper {
  display: flex;
  gap: 8px;
  align-items: center;
}

.hint {
  font-size: 12px;
  color: gray;
  margin-top: 4px;
}

  `]
})
export class FormComponent implements OnInit, AfterViewInit {
  @ViewChild('picker') picker: any;

  public date = moment();
  public dateControl = new FormControl(null);
  public minDate = new Date();
  public maxDate = new Date(2030, 11, 31);

  model: OfferRequestModel = {} as OfferRequestModel;
  offerForm!: FormGroup;
  currentStep = 1;
  totalSteps = 9;

  selectedPreApprovalFileNames: string[] = [];
  selectedFileNames: string[] = [];

  formattedDownPayment = '%';
  formattedBuyerPhone = '';
  formattedCoBuyerPhone = '';

  tooltipFields: any[] = [];

  constructor(private fb: FormBuilder, public dialog: Dialog) {
    this.getTooltipField();
  }

  ngOnInit(): void {
    this.date = moment(new Date());
    this.initForm();

  }

  ngAfterViewInit(): void {
    const inputs = document.getElementsByClassName('address-autocomplete') as HTMLCollectionOf<HTMLInputElement>;
    if (inputs.length > 0) {
      const autocomplete = new google.maps.places.Autocomplete(inputs[0], {
        types: ['address'],
        componentRestrictions: { country: 'us' }
      });

      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        console.log('Formatted Address:', place.formatted_address);
        console.log('Address Components:', place.address_components);
      });
    }
  }

  // -------------------- Form Initialization --------------------

  private initForm(): void {
    this.offerForm = this.fb.group({
      step1: this.fb.group({
        PropertyAddress: ['', Validators.required],
        PropertyUsingType: ['', Validators.required],
      }),
      step2: this.fb.group({
        PurchasePrice: ['', Validators.required],
        OfferExpirationDate: ['', Validators.required],
        OfferExpirationTime: ['05:00', [Validators.pattern(/^([0]?[1-9]|1[0-2]):[0-5][0-9]$/)]],
        OfferExpirationAmPm: ['PM'],
        PayOptionType: ['', Validators.required],
        DownPayment: ['', Validators.required],
      }),
      step3: this.fb.group({
        InitialDeposit: ['', Validators.required],
        AdditionalDeposit: ['', Validators.required],
      }),
      step4: this.fb.group({
        PSSignDate: ['', Validators.required],
        ClosingDate: ['', Validators.required],
        ClosingTime: ['05:00', [Validators.pattern(/^([0]?[1-9]|1[0-2]):[0-5][0-9]$/)]],
        ClosingAmPm: ['PM'],
      }),
      step5: this.fb.group({
        PreApprovalDocuments: this.fb.array([]),
        InitialDepositDocuments: this.fb.array([]),
      }),
      step6: this.fb.group({
        Contingency: this.fb.group({
          Inspection: this.fb.group({
            IsSelect: [false, Validators.required],
            FromDate: [null],
            ToDate: [null],
            IsDefectAllowance: [false],
            DefectAllowance: [null],
          }),
          Mortgage: this.fb.group({
            IsSelect: [false, Validators.required],
            FromDate: [null],
            ToDate: [null],
          }),
          Pest: this.fb.group({
            IsSelect: [false, Validators.required],
            FromDate: [null],
            ToDate: [null],
          }),
          Radon: this.fb.group({
            IsSelect: [false, Validators.required],
            FromDate: [null],
            ToDate: [null],
          }),
          LeadPaint: this.fb.group({
            IsSelect: [false, Validators.required]
          }),
          OtherContingency: this.fb.group({
            IsSelect: [false, Validators.required],
            Address: ['']
          })
        })
      }),
      step7: this.fb.group({
        EscalationClause: this.fb.group({
          IsSelect: [false],
          MaximumOfferPrice: [''],
          IncrementAmount: [''],
        }),
      }),
      step8: this.fb.group({
        FirstName: ['', Validators.required],
        LastName: ['', Validators.required],
        Email: ['', [Validators.required, Validators.email]],
        PhoneNumber: ['', Validators.required],
        WillBuyWithSomeoneElse: [false, Validators.required],
        Address: ['', Validators.required],
        CoBuyer: this.fb.group
          ({
            FirstName: [''],
            LastName: [''],
            Email: [''],
            PhoneNumber: [''],
            IsSameAddressWithBuyer: [true],
            Address: [''],
          })
      })
    });

    this.offerForm.get('step2.OfferExpirationDate')?.valueChanges.subscribe((offerDate: Date) => {
      if (offerDate && offerDate.getFullYear() >= (new Date()).getFullYear()) {
        this.offerForm.get('step4.PSSignDate')?.setValue(this.addBusinessDays(new Date(offerDate), 15));
        this.offerForm.get('step4.ClosingDate')?.setValue(this.addBusinessDays(new Date(offerDate), 30));
        this.offerForm.get('step6.Contingency.Mortgage.FromDate')?.setValue(this.addBusinessDays(new Date(offerDate), 7));
        this.offerForm.get('step6.Contingency.Mortgage.FromDate')?.setValue(this.addBusinessDays(new Date(offerDate), 21));
        this.offerForm.get('step6.Contingency.Inspection.FromDate')?.setValue(this.addBusinessDays(new Date(offerDate), 7));
        this.offerForm.get('step6.Contingency.Inspection.FromDate')?.setValue(this.addBusinessDays(new Date(offerDate), 13));
        this.offerForm.get('step6.Contingency.Pest.FromDate')?.setValue(this.addBusinessDays(new Date(offerDate), 7));
        this.offerForm.get('step6.Contingency.Pest.FromDate')?.setValue(this.addBusinessDays(new Date(offerDate), 13));
        this.offerForm.get('step6.Contingency.Radon.FromDate')?.setValue(this.addBusinessDays(new Date(offerDate), 7));
        this.offerForm.get('step6.Contingency.Radon.FromDate')?.setValue(this.addBusinessDays(new Date(offerDate), 13));
      }
    });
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
    let added = 0;

    while (added < businessDaysToAdd) {
      result.setDate(result.getDate() + 1);
      const day = result.getDay();
      if (day !== 0 && day !== 6) added++;
    }

    return result;
  }

  updatePSSignDate(): void {
    const start = this.offerForm.get('step2.OfferExpirationDate')?.value;
    if (start) {
      const startDate = new Date(start);
      const endDate = this.addBusinessDays(startDate, 30);
      this.offerForm.get('step4.PSSignDate')?.setValue(endDate.toISOString().split('T')[0]);
    }
  }

  // -------------------- Step Navigation --------------------

  nextStep(): void {
    if (this.offerForm.valid) {
      if (this.currentStep === this.totalSteps || this.currentStep === 10) {
        this.openPdfForm();
      } else {
        this.currentStep++;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      console.log('Please fill all required fields.');
    }
  }

  prevStep(): void {
    this.currentStep--;
  }

  get progress(): number {
    return ((this.currentStep - 1) / this.totalSteps) * 100;
  }

  // -------------------- File Handling --------------------

  onFilesSelected(event: Event, type: string): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      const fileNames = Array.from(input.files).map(file => file.name);
      type === 'PreApprovalDocuments'
        ? this.selectedPreApprovalFileNames = fileNames
        : this.selectedFileNames = fileNames;
    }
  }

  removeFile(index: number, type: 'PreApprovalDocuments' | 'CheckDocuments'): void {
    type === 'PreApprovalDocuments'
      ? this.selectedPreApprovalFileNames.splice(index, 1)
      : this.selectedFileNames.splice(index, 1);
  }

  // -------------------- Formatting --------------------

  onDownPaymentInput(event: any): void {
    const input = event.target.value.replace(/\D/g, '');
    const number = Number(input);

    if (number > 99) return;
    this.formattedDownPayment = (isNaN(number) ? '' : number.toString()) + '%';
    event.target.value = this.formattedDownPayment;
  }

  onPhoneInput(event: any, type: string): void {
    let digits = event.target.value.replace(/\D/g, '').slice(0, 10);
    let formatted = '';

    if (digits.length > 0) formatted += '(' + digits.slice(0, 3);
    if (digits.length >= 3) formatted += ') ' + digits.slice(3, 6);
    if (digits.length >= 6) formatted += '-' + digits.slice(6, 10);

    if (type === 'buyer') {
      this.formattedBuyerPhone = formatted;
    } else {
      this.formattedCoBuyerPhone = formatted;
    }

    event.target.value = formatted;
  }

  // -------------------- Tooltip --------------------

  getTooltipField(): void {
    this.tooltipFields = [ /* tooltip objects here (değişmedi) */];
  }

  findTooltipData(type: string) {
    return this.tooltipFields.find(t => t.name === type)?.tooltip;
  }

  // -------------------- Dialog --------------------

  openPdfForm(): void {
    this.dialog.open(FormViewComponent, {
      width: '80%',
      height: '90%',
      disableClose: false,
      data: this.offerForm.value,
    });
  }
}
