import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormControl, FormBuilder, Validators } from '@angular/forms';
import { Dialog } from '@angular/cdk/dialog';
import moment from 'moment';
import { OfferRequestModel } from '@open-realtor/form/data-access'; // Adjust the path as needed
import { ThemePalette } from '@angular/material/core';
import { FormViewComponent } from './view/form-view.component';


declare const google: any;

@Component({
  selector: 'app-form',
  templateUrl: './form.component.html',
  styles: [
    `input .ng-invalid{border:1px solid red!important}.field-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.progress-bar-container{background-color:#f3f3f3;height:10px;border-radius:5px;margin-bottom:20px}.progress-bar{background-color:#4caf50;height:100%;border-radius:5px}.upload-btn input{position:absolute;opacity:0;width:100%;height:100%;top:0;left:0}.upload-btn{font-size:15px;letter-spacing:-.15px;font-weight:500;width:175px;line-height:40px;height:42px;text-align:center;border-radius:7px;color:#ff6725;border:1px solid #ff6725;cursor:pointer}.form-navigation.button-group{display:flow-root}
    `]
})
export class FormComponent implements OnInit, AfterViewInit {
  public date= moment();
  public disabled = false;
  public showSpinners = true;
  public showSeconds = false;
  public touchUi = false;
  public enableMeridian = false;
  public minDate= moment();
  public maxDate = moment();
  public stepHour = 1;
  public stepMinute = 1;
  public stepSecond = 1;
  public color: ThemePalette = 'primary'

  selectedPayment: string | null = null;
  model: OfferRequestModel = {} as OfferRequestModel;
  selectedPreApprovalFileNames: string[] = [];
  selectedFileNames: string[] = [];
  offerForm!: FormGroup;
  currentStep = 10; 
  totalSteps = 8; 
  @ViewChild('picker') picker: any;

  constructor(
    private fb: FormBuilder,
    public dialog: Dialog,
   ) {
  }

  ngOnInit(): void {
    this.date = moment([2021, 9, 4, 5, 6, 7]);
    this.offerForm = this.fb.group({
      step1: this.fb.group({
        PropertyAddress: [''],
        PropertyUsingType: [''],
      }),
      step2: this.fb.group({
        PurchasePrice: [''],
        OfferExpirationDate: [''],
        PayOptionType: [''],
        DownPayment: ['']
      }),
      step3: this.fb.group({
        InitialDeposit: [''],
        AdditionalDeposit: [''],
      }),
      step4: this.fb.group({
        PSSignDate: [''],
        ClosingDate: [''],
      }),
      step5: this.fb.group({
        PreApprovalDocuments: this.fb.array([]),
        InitialDepositDocuments: this.fb.array([])
      }),
      step6: this.fb.group({
        Contingency: this.fb.group({
          Inspection: this.fb.group({
            IsSelect: [null],
            FromDate: [null],
            ToDate: [null],
            IsDefectAllowance: [false],
            DefectAllowance: [null]
          }),
          Mortgage: this.fb.group({
            IsSelect: [null],
            FromDate: [null],
            ToDate: [null]
          }),
          Pest: this.fb.group({
            IsSelect: [null],
            FromDate: [null],
            ToDate: [null]
          }),
          Radon: this.fb.group({
            IsSelect: [null],
            FromDate: [null],
            ToDate: [null]
          }),
          LeadPaint: this.fb.group({
            IsSelect: [null]
          }),
          OtherContingency: this.fb.group({
            IsSelect: [false],
            Address: ['']
          })
        })
      }),
      step7: this.fb.group({
        EscalationClause: this.fb.group({
          IsSelect: [false],
          MaximumOfferPrice: [''],
          IncrementAmount: ['']
        })
      }),
      step8: this.fb.group({
        FirstName: [''],
        LastName: [''],
        Email: [''],
        PhoneNumber: [''],
        WillBuyWithSomeoneElse: [''],
        Address: [''],
        CoBuyer:this.fb.group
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
  }

  nextStep() {
    // const check = this.check.isFormValid(
    //   this.offerForm,
    //   'Please fill all required fields.'
    // );
    // if (!check) return;
    if (this.offerForm.valid) {
      if (this.currentStep === this.totalSteps || this.currentStep === 10) {
        this.openPdfForm();
      } else {
        this.currentStep++;
      }
    }else{
      //this.check.showError('Please fill all required fields.');
      console.log('Please fill all required fields.');
    }
  }

  prevStep() {
    this.currentStep--;
  }

  get progress() {
    return ((this.currentStep-1) / this.totalSteps) * 100;
  }

  ngAfterViewInit() {
    const inputs = document.getElementsByClassName('address-autocomplete') as HTMLCollectionOf<HTMLInputElement>;

    const autocomplete = new google.maps.places.Autocomplete(inputs[0], {
      types: ['address'], // Sadece adres tipi
      componentRestrictions: { country: 'us' } // Sadece ABD
    });

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();

      console.log('Formatted Address:', place.formatted_address);
      console.log('Address Components:', place.address_components);
      // Buradan eyalet, şehir, posta kodu gibi parçaları çekebilirsin
    });
  }

  openPdfForm() {
    console.log(this.offerForm.value);
    this.dialog.open(FormViewComponent, {
      width: '1000px',
      disableClose: true,
      data: this.offerForm.value
    });
  }


  onFilesSelected(event: Event, type: string): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      if (type === 'PreApprovalDocuments') {
        this.selectedPreApprovalFileNames = Array.from(input.files).map(file => file.name);
      } else {
        this.selectedFileNames = Array.from(input.files).map(file => file.name);
      }
    } else {
      this.selectedFileNames = [];
    }
  }

  removeFile(index: number, type: 'PreApprovalDocuments' | 'CheckDocuments'): void {
    if (type === 'PreApprovalDocuments') {
      this.selectedPreApprovalFileNames.splice(index, 1);
    } else if (type === 'CheckDocuments') {
      this.selectedFileNames.splice(index, 1);
    }
  }

  addBusinessDays(startDate: Date, businessDaysToAdd: number): Date {
    const result = new Date(startDate);
    let addedDays = 0;
  
    while (addedDays < businessDaysToAdd) {
      result.setDate(result.getDate() + 1);
  
      const day = result.getDay();
      if (day !== 0 && day !== 6) {
        addedDays++;
      }
    }
  
    return result;
  }

  updatePSSignDate() {
    const start = this.offerForm.get('step2.OfferExpirationDate')?.value;
    if (start) {
      const startDate = new Date(start);
      const endDate = this.addBusinessDays(startDate, 30);
      const formatted = endDate.toISOString().split('T')[0];
  
      this.offerForm.get('step4.PSSignDate')?.setValue(formatted);
    } 
  }

  toggleMinDate(evt: any) {
    if (evt.checked) {
      this._setMinDate();
    } else {
      this.minDate = moment.invalid();
    }
  }

  toggleMaxDate(evt: any) {
    if (evt.checked) {
      this._setMaxDate();
    } else {
      this.maxDate = moment.invalid();
    }
  }

  closePicker() {
    this.picker.cancel();
  }

  private _setMinDate() {
    const now = new Date();
    this.minDate = moment();
    this.minDate = moment().subtract(1, 'days');
  }


  private _setMaxDate() {
    const now = new Date();
    this.maxDate =moment();
    this.maxDate = moment().add(1, 'days');
  }

}
