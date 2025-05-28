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
import { ThankYouFormComponent } from './thank-you-form/thank-you-form.component';

declare const google: any;

@Component({
  selector: 'app-form',
  templateUrl: './form.component.html',
  styles: [`.upload-btn input{position:absolute;opacity:0;width:100%;height:100%;top:0;left:0}.upload-btn{font-size:15px;letter-spacing:-.15px;font-weight:500;width:175px;line-height:40px;height:42px;text-align:center;border-radius:7px;color: #0082E6;border:1px solid  #0082E6;cursor:pointer}.date-time-row{display:flex;gap:16px;flex-wrap:wrap}.form-field{display:flex;flex-direction:column}.time-section{max-width:220px}.time-input-wrapper{display:flex;gap:8px;align-items:center}.hint{font-size:12px;color:gray;margin-top:4px}`]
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
        PropertyAddress: [''],
        PropertyUsingType: [''],
      }),
      step2: this.fb.group({
        PurchasePrice: [''],
        OfferExpirationDate: [''],
        OfferExpirationTime: ['05:00', [Validators.pattern(/^([0]?[1-9]|1[0-2]):[0-5][0-9]$/)]],
        OfferExpirationAmPm: ['PM'],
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
        Contingency: this.fb.group({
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
          OtherContingency: this.fb.group({
            IsSelect: [false],
            Address: [''],
          }),
        }),
      }),
      step7: this.fb.group({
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
        CoBuyer: this.fb.group({
          FirstName: [''],
          LastName: [''],
          Email: [''],
          PhoneNumber: [''],
          IsSameAddressWithBuyer: [true],
          Address: [''],
        }),
      }),
      step9: this.fb.group({
        ReferralSource: [''],
        ReferralSourceOther: [''],
      }),
    });

    this.offerForm.get('step2.OfferExpirationDate')?.valueChanges.subscribe((offerDate: Date) => {
      if (offerDate && offerDate.getFullYear() >= (new Date()).getFullYear()) {
        this.offerForm.get('step4.PSSignDate')?.setValue(this.addBusinessDays(offerDate, 15));
        var psDate = new Date(this.offerForm.get('step4.PSSignDate')?.value);
        this.offerForm.get('step4.ClosingDate')?.setValue(this.addBusinessDays(psDate, 30));
        this.offerForm.get('step6.Contingency.Mortgage.FromDate')?.setValue(this.addDays(psDate, 7));
        this.offerForm.get('step6.Contingency.Mortgage.ToDate')?.setValue(this.addDays(psDate, 21));
        this.offerForm.get('step6.Contingency.Inspection.FromDate')?.setValue(this.addDays(offerDate, 7));
        this.offerForm.get('step6.Contingency.Inspection.ToDate')?.setValue(this.addDays(offerDate, 13));
        this.offerForm.get('step6.Contingency.Pest.FromDate')?.setValue(this.addDays(offerDate, 7));
        this.offerForm.get('step6.Contingency.Pest.ToDate')?.setValue(this.addDays(offerDate, 13));
        this.offerForm.get('step6.Contingency.Radon.FromDate')?.setValue(this.addDays(offerDate, 7));
        this.offerForm.get('step6.Contingency.Radon.ToDate')?.setValue(this.addDays(offerDate, 14));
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
    return ((this.currentStep) / this.totalSteps) * 100;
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
    this.tooltipFields = [
      {
        name: 'PurchasePrice',
        tooltip: {
          text: 'The purchase amount is the price you are offering to buy the property.',
          more: 'The purchase amount is the price you are offering to buy the property.',
        }
      },
      {
        name: 'OfferExpirationDate',
        tooltip: {
          text: 'The offer validity date is the deadline specified in the offer letter until which the offer remains open for acceptance by the seller.',
          more: 'The offer validity date is the deadline specified in the offer letter until which the offer remains open for acceptance by the seller.',
        }
      },
      {
        name: 'PayOptionType',
        tooltip: {
          text: 'Method of payment chosen by the buyer to purchase a property. This could involve obtaining a loan, where the buyer pays a portion of the purchase price upfront and borrows the rest from a lender, or paying the entire purchase price in cash without borrowing funds.',
          more: 'Method of payment chosen by the buyer to purchase a property. This could involve obtaining a loan, where the buyer pays a portion of the purchase price upfront and borrows the rest from a lender, or paying the entire purchase price in cash without borrowing funds.',
        }
      },

      {
        name: 'InitialDeposit',
        tooltip: {
          text: 'The initial deposit, also known as earnest money, is a sum of money provided by the buyer upon making an offer on a property, demonstrating your serious intention to purchase.',
          more: 'The initial deposit, also known as earnest money, is a sum of money provided by the buyer upon making an offer on a property, demonstrating your serious intention to purchase.',
        }
      },
      {
        name: 'AdditionalDeposit',
        tooltip: {
          text: 'Additional deposit upon signed purchase agreement refers to a further sum of money provided by the buyer after the purchase agreement is signed, typically as part of the down payment towards the purchase of the property.',
          more: 'Additional deposit upon signed purchase agreement refers to a further sum of money provided by the buyer after the purchase agreement is signed, typically as part of the down payment towards the purchase of the property.',
        }
      },
      {
        name: 'PSSignDate',
        tooltip: {
          text: 'The Purchase & Sales Agreement Date is the date when the contract outlining the terms and conditions of the property sale is signed by both the buyer and the seller.',
          more: 'The Purchase & Sales Agreement Date is the date when the contract outlining the terms and conditions of the property sale is signed by both the buyer and the seller.',
        }
      },
      {
        name: 'ClosingDate',
        tooltip: {
          text: 'The closing date is the date when the final transfer of ownership of the property occurs, completing the real estate transaction',
        }
      },
      {
        name: 'PreApprovalDocuments',
        tooltip: {
          text: "Pre-approval is a statement from your lender confirming that you qualify for a loan based on your financial information, showing you're ready to proceed with the purchase.",

        }
      },
      {
        name: 'CheckDocuments',
        tooltip: {
          text: 'A picture of the initial deposit is proof of the earnest money provided to show your commitment to purchasing the property.',

        }
      },
      {
        name: 'MortgageIsSelect',
        tooltip: {
          text: 'A mortgage contingency protects the buyer by allowing them to back out of the purchase if they are unable to secure mortgage financing.',
          more: 'A mortgage contingency protects the buyer by allowing them to back out of the purchase if they are unable to secure mortgage financing.',

        }
      },
      {
        name: 'MortgageFromDate',
        tooltip: {
          text: 'The loan application date is the date on which a borrower submits their application for a mortgage loan to a lender or mortgage broker.',
          more: 'The loan application date is the date on which a borrower submits their application for a mortgage loan to a lender or mortgage broker.',

        }
      },
      {
        name: 'MortgageToDate',
        tooltip: {
          text: 'The loan application date is the date on which a borrower submits their application for a mortgage loan to a lender or mortgage broker.',
          more: 'The loan application date is the date on which a borrower submits their application for a mortgage loan to a lender or mortgage broker.',

        }
      },
      {
        name: 'InspectionIsSelect',
        tooltip: {
          text: 'An Inspection contingency is a clause in a real estate contract that protects the buyer by allowing them to back out of the purchase if they are unable to secure mortgage financing.',
          more: 'An Inspection contingency is a clause in a real estate contract that protects the buyer by allowing them to back out of the purchase if they are unable to secure mortgage financing.',

        }
      },
      {
        name: 'InspectionFromDate',
        tooltip: {
          text: 'The inspection revoke date is the deadline by which the buyer must complete their inspection of the property and decide whether to revoke their offer based on the inspection findings.',
          more: 'The inspection revoke date is the deadline by which the buyer must complete their inspection of the property and decide whether to revoke their offer based on the inspection findings.',

        }
      },
      {
        name: 'InspectionToDate',
        tooltip: {
          text: 'The inspection revoke date is the deadline by which the buyer must complete their inspection of the property and decide whether to revoke their offer based on the inspection findings.',
          more: 'The inspection revoke date is the deadline by which the buyer must complete their inspection of the property and decide whether to revoke their offer based on the inspection findings.',

        }
      },
      {
        name: 'InspectionIsDefectAllowance',
        tooltip: {
          text: 'The defect allowance is a specified amount of money set aside in the contract to cover any repairs or corrections needed for defects discovered during the inspection period.',
          more: 'The defect allowance is a specified amount of money set aside in the contract to cover any repairs or corrections needed for defects discovered during the inspection period.',

        }
      },
      {
        name: 'PestIsSelect',
        tooltip: {
          text: 'This contingency allows the buyer to conduct a professional inspection for pests, such as termites, and to request remedies or withdraw from the contract if significant issues are found.',
          more: 'This contingency allows the buyer to conduct a professional inspection for pests, such as termites, and to request remedies or withdraw from the contract if significant issues are found.',

        }
      },
      {
        name: 'PestFromDate',
        tooltip: {
          text: 'This contingency allows the buyer to conduct a professional inspection for pests, such as termites, and to request remedies or withdraw from the contract if significant issues are found',
          more: 'This contingency allows the buyer to conduct a professional inspection for pests, such as termites, and to request remedies or withdraw from the contract if significant issues are found',

        }
      },
      {
        name: 'PestToDate',
        tooltip: {
          text: 'The pest inspection revoke date is the deadline by which the buyer must complete the pest inspection and decide whether to revoke their offer based on any findings related to pest infestation or damage.',
          more: 'The pest inspection revoke date is the deadline by which the buyer must complete the pest inspection and decide whether to revoke their offer based on any findings related to pest infestation or damage.',

        }
      },
      {
        name: 'RadonIsSelect',
        tooltip: {
          more: 'A Radon Contingency is a clause in a real estate contract that allows the buyer to conduct a radon test on the property and, if high levels of radon are detected, to request mitigation measures or negotiate with the seller to address the issue before finalizing the purchase.',

        }
      },
      {
        name: 'RadonFromDate',
        tooltip: {
          text: 'The radon test date is the date when the radon inspection was conducted to check for radon gas levels in the property.',
          more: 'The radon test date is the date when the radon inspection was conducted to check for radon gas levels in the property.',

        }
      },
      {
        name: 'RadonToDate',
        tooltip: {
          text: 'The radon test revoke date is the deadline by which the buyer must complete the radon test and decide whether to revoke their offer based on the results of the radon test.',
          more: 'The radon test revoke date is the deadline by which the buyer must complete the radon test and decide whether to revoke their offer based on the results of the radon test.',

        }
      },
      {
        name: 'LeadPaintIsSelect',
        tooltip: {
          text: 'If lead-based paint is found, the buyer may have the option to request remediation or negotiate with the seller for a resolution before finalizing the purchase.',
          more: 'If lead-based paint is found, the buyer may have the option to request remediation or negotiate with the seller for a resolution before finalizing the purchase.'
        }
      },
      {
        name: 'OtherContingencyIsSelect',
        tooltip: {
          text: 'A home sale contingency allows your offer to depend on selling your current home first, but it may weaken your offer in a competitive market.',
          more: 'A home sale contingency allows your offer to depend on selling your current home first, but it may weaken your offer in a competitive market.'
        }
      },
      {
        name: 'OtherContingencyAddress',
        tooltip: {
          text: 'Enter the address of the property you need to sell as part of the home sale contingency. This information is required to inform the seller about the dependency of your offer on the sale of your current property. Providing accurate details helps ensure clarity in the negotiation process.',
          more: 'Enter the address of the property you need to sell as part of the home sale contingency. This information is required to inform the seller about the dependency of your offer on the sale of your current property. Providing accurate details helps ensure clarity in the negotiation process.'
        }
      },
      {
        name: 'EscalationClauseIsSelect',
        tooltip: {
          text: 'An escalation clause automatically increases your offer if there are competing bids, up to a maximum limit you set.',
          more: 'An escalation clause automatically increases your offer if there are competing bids, up to a maximum limit you set.'
        }
      },
      {
        name: 'EscalationClauseMaximumOfferPrice',
        tooltip: {
          text: 'The maximum offer price is the highest amount your offer can escalate to if competing bids trigger your escalation clause.',
          more: 'The maximum offer price is the highest amount your offer can escalate to if competing bids trigger your escalation clause.'
        }
      },
      {
        name: 'EscalationClauseIncrementAmount',
        tooltip: {
          text: 'Specify the amount you want to increase your offer by each time a competing bid triggers the escalation clause.',
          more: 'Specify the amount you want to increase your offer by each time a competing bid triggers the escalation clause.'
        }
      },
      {
        name: 'Co-buyer',
        tooltip: {
          text: 'Co-buyer: The person is buying with you and his/her name will be on the title of the property.',
          more: 'Co-buyer: The person is buying with you and his/her name will be on the title of the property.'
        }
      }
    ];
  }

  findTooltipData(type: string) {
    return this.tooltipFields.find(t => t.name === type)?.tooltip;
  }

  // -------------------- Dialog --------------------

  openPdfForm(): void {
    var dialogRef = this.dialog.open(FormViewComponent, {
      width: '80%',
      height: '90%',
      disableClose: false,
      data: this.offerForm.value,
    });

    dialogRef.closed.subscribe(result => {
      if (result === 'submit') {
        this.submit();
      }
    });
  }

  submit(): void {
    this.dialog.open(ThankYouFormComponent, {
      width: '80%',
      disableClose: false,
    });
  }
}