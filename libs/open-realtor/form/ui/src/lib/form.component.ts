import { AfterViewInit, Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormGroup, FormControl, FormBuilder, Validators } from '@angular/forms';
import { Dialog } from '@angular/cdk/dialog';
import moment from 'moment';
import { OfferRequestModel, TooltipContent } from '@open-realtor/form/data-access';
import { FormViewComponent } from './view/form-view.component';


declare const google: any;

@Component({
  selector: 'app-form',
  templateUrl: './form.component.html',
  styles: [
    `input .ng-invalid{border:1px solid red!important}.field-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.progress-bar-container{background-color:#f3f3f3;height:10px;border-radius:5px;margin-bottom:20px}.progress-bar{background-color:#4caf50;height:100%;border-radius:5px}.upload-btn input{position:absolute;opacity:0;width:100%;height:100%;top:0;left:0}.upload-btn{font-size:15px;letter-spacing:-.15px;font-weight:500;width:175px;line-height:40px;height:42px;text-align:center;border-radius:7px;color:#3474ba;border:1px solid #3474ba;cursor:pointer}.form-navigation.button-group{display:flow-root}
    `]
})
export class FormComponent implements OnInit, AfterViewInit {
  public date = moment();
  selectedPayment: string | null = null;
  model: OfferRequestModel = {} as OfferRequestModel;
  selectedPreApprovalFileNames: string[] = [];
  selectedFileNames: string[] = [];
  offerForm!: FormGroup;
  currentStep = 1;
  totalSteps = 9;
  formattedDownPayment: string = '%';
  formattedBuyerPhone: string = '';
  formattedCoBuyerPhone: string = '';
  tooltipFields!: any[]  ;
submitted = false;
  constructor(
    private fb: FormBuilder,
    public dialog: Dialog,
  ) {
    this.getTooltipField();
  }

  ngOnInit(): void {
    this.date = moment([2021, 9, 4, 5, 6, 7]);
    this.offerForm = this.fb.group({
      step1: this.fb.group({
        PropertyAddress: ['', Validators.required],
        PropertyUsingType: ['', Validators.required],
      }),
      step2: this.fb.group({
        PurchasePrice: ['', Validators.required],
        OfferExpirationDate: ['', Validators.required],
        PayOptionType: ['', Validators.required],
        DownPayment: ['', Validators.required]
      }),
      step3: this.fb.group({
        InitialDeposit: ['', Validators.required],
        AdditionalDeposit: ['', Validators.required],
      }),
      step4: this.fb.group({
        PSSignDate: ['', Validators.required],
        ClosingDate: ['', Validators.required],
      }),
      step5: this.fb.group({
        PreApprovalDocuments: this.fb.array([]),
        InitialDepositDocuments: this.fb.array([])
      }),
      step6: this.fb.group({
        Contingency: this.fb.group({
          Inspection: this.fb.group({
            IsSelect: [false, Validators.required],
            FromDate: [null],
            ToDate: [null],
            IsDefectAllowance: [false],
            DefectAllowance: [null]
          }),
          Mortgage: this.fb.group({
            IsSelect: [false, Validators.required],
            FromDate: [null],
            ToDate: [null]
          }),
          Pest: this.fb.group({
            IsSelect: [false, Validators.required],
            FromDate: [null],
            ToDate: [null]
          }),
          Radon: this.fb.group({
            IsSelect: [false, Validators.required],
            FromDate: [null],
            ToDate: [null]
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
          IncrementAmount: ['']
        })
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
  }


  onDownPaymentInput(event: any): void {
    let input = event.target.value.replace(/\D/g, ''); 
    let number = Number(input);
  
    if (number > 99) {
      event.target.value = this.formattedDownPayment;
      return;
        }
  
    this.formattedDownPayment = '%' + (isNaN(number) ? '' : number.toString());
  }

  getTooltipField(){
   this.tooltipFields = [
      {
        name: 'PurchasePrice',
        tooltip: {
          text: 'The purchase amount is the price you are offering to buy the property.',
          link: '/home'
        }
      },
      {
        name: 'OfferExpirationDate',
        tooltip: {
          text: 'The offer validity date is the deadline specified in the offer letter until which the offer remains open for acceptance by the seller.',
          link: '/home'
        }
      },
      {
        name: 'PayOptionType',
        tooltip: {
          text: 'Method of payment chosen by the buyer to purchase a property. This could involve obtaining a loan, where the buyer pays a portion of the purchase price upfront and borrows the rest from a lender, or paying the entire purchase price in cash without borrowing funds.',
          link: '/home'
        }
      },

      {
        name: 'InitialDeposit',
        tooltip: {
          text: 'The initial deposit, also known as earnest money, is a sum of money provided by the buyer upon making an offer on a property, demonstrating your serious intention to purchase.',
          link: '/home'
        }
      },
      {
        name: 'AdditionalDeposit',
        tooltip: {
          text: 'Additional deposit upon signed purchase agreement refers to a further sum of money provided by the buyer after the purchase agreement is signed, typically as part of the down payment towards the purchase of the property.',
          link: '/home'
        }
      },
      {
        name: 'PSSignDate',
        tooltip: {
          text: 'The Purchase & Sales Agreement Date is the date when the contract outlining the terms and conditions of the property sale is signed by both the buyer and the seller.',
          link: '/home'
        }
      },
      {
        name: 'ClosingDate',
        tooltip: {
          text: 'The closing date is the date when the final transfer of ownership of the property occurs, completing the real estate transaction',
          link: '/home'
        }
      },
      {
        name: 'PreApprovalDocuments',
        tooltip: {
          text: "Pre-approval is a statement from your lender confirming that you qualify for a loan based on your financial information, showing you're ready to proceed with the purchase.",
          link: '/home'
        }
      },
      {
        name: 'CheckDocuments',
        tooltip: {
          text: 'A picture of the initial deposit is proof of the earnest money provided to show your commitment to purchasing the property.',
          link: '/home'
        }
      },
      {
        name: 'MortgageIsSelect',
        tooltip: {
          text: 'A mortgage contingency protects the buyer by allowing them to back out of the purchase if they are unable to secure mortgage financing.',
          link: '/home'
        }
      },
      {
        name: 'MortgageFromDate',
        tooltip: {
          text: 'The loan application date is the date on which a borrower submits their application for a mortgage loan to a lender or mortgage broker.',
          link: '/home'
        }
      },
      {
        name: 'MortgageToDate',
        tooltip: {
          text: 'The loan application date is the date on which a borrower submits their application for a mortgage loan to a lender or mortgage broker.',
          link: '/home'
        }
      },
      {
        name: 'InspectionIsSelect',
        tooltip: {
          text: 'An Inspection contingency is a clause in a real estate contract that protects the buyer by allowing them to back out of the purchase if they are unable to secure mortgage financing.',
          link: '/home'
        }
      },
      {
        name: 'InspectionFromDate',
        tooltip: {
          text: 'The inspection revoke date is the deadline by which the buyer must complete their inspection of the property and decide whether to revoke their offer based on the inspection findings.',
          link: '/home'
        }
      },
      {
        name: 'InspectionToDate',
        tooltip: {
          text: 'The inspection revoke date is the deadline by which the buyer must complete their inspection of the property and decide whether to revoke their offer based on the inspection findings.',
          link: '/home'
        }
      },      
      {
        name: 'InspectionIsDefectAllowance',
        tooltip: {
          text: 'The defect allowance is a specified amount of money set aside in the contract to cover any repairs or corrections needed for defects discovered during the inspection period.',
          link: '/home'
        }
      },

      {
        name: 'PestIsSelect',
        tooltip: {
          text: 'This contingency allows the buyer to conduct a professional inspection for pests, such as termites, and to request remedies or withdraw from the contract if significant issues are found.',
          link: '/home'
        }
      },
      {
        name: 'PestFromDate',
        tooltip: {
          text: 'This contingency allows the buyer to conduct a professional inspection for pests, such as termites, and to request remedies or withdraw from the contract if significant issues are found',
          link: '/home'
        }
      },
      {
        name: 'PestToDate',
        tooltip: {
          text: 'The pest inspection revoke date is the deadline by which the buyer must complete the pest inspection and decide whether to revoke their offer based on any findings related to pest infestation or damage.',
          link: '/home'
        }
      },
      {
        name: 'RadonIsSelect',
        tooltip: {
          text: 'A Radon Contingency is a clause in a real estate contract that allows the buyer to conduct a radon test on the property and, if high levels of radon are detected, to request mitigation measures or negotiate with the seller to address the issue before finalizing the purchase.',
          link: '/home'
        }
      },
      {
        name: 'RadonFromDate',
        tooltip: {
          text: 'The radon test date is the date when the radon inspection was conducted to check for radon gas levels in the property.',
          link: '/home'
        }
      },
      {
        name: 'RadonToDate',
        tooltip: {
          text: 'The radon test revoke date is the deadline by which the buyer must complete the radon test and decide whether to revoke their offer based on the results of the radon test.',
          link: '/home'
        }
      },   
      {
        name: 'LeadPaintIsSelect',
        tooltip: {
          text: 'If lead-based paint is found, the buyer may have the option to request remediation or negotiate with the seller for a resolution before finalizing the purchase.',
        }
      },
      {
        name: 'OtherContingencyIsSelect',
        tooltip: {
          text: 'A home sale contingency allows your offer to depend on selling your current home first, but it may weaken your offer in a competitive market.',
        }
      },
      {
        name: 'OtherContingencyAddress',
        tooltip: {
          text: 'Enter the address of the property you need to sell as part of the home sale contingency. This information is required to inform the seller about the dependency of your offer on the sale of your current property. Providing accurate details helps ensure clarity in the negotiation process.',
        }
      },
      {
        name: 'EscalationClauseIsSelect',
        tooltip: {
          text: 'An escalation clause automatically increases your offer if there are competing bids, up to a maximum limit you set.',
        }
      },
      {
        name: 'EscalationClauseMaximumOfferPrice',
        tooltip: {
          text: 'The maximum offer price is the highest amount your offer can escalate to if competing bids trigger your escalation clause.',
        }
      },
      {
        name: 'EscalationClauseIncrementAmount',
        tooltip: {
          text: 'Specify the amount you want to increase your offer by each time a competing bid triggers the escalation clause.',
        }
      },
      
      {
        name: 'Co-buyer',
        tooltip: {
          text: 'Co-buyer: The person is buying with you and his/her name will be on the title of the property.',
        }
      },
    ];
  }

  findTooltipData(type:string){
    let data = this.tooltipFields.find(a=>a.name === type)?.tooltip;
    return data;
  }
 

  onPhoneInput(event: any, type: string): void {
    let digits = event.target.value.replace(/\D/g, ''); 
    digits = digits.slice(0, 10); 
  
    let formatted = '';
    if (digits.length > 0) formatted += '(' + digits.slice(0, 3);
    if (digits.length >= 3) formatted += ') ' + digits.slice(3, 6);
    if (digits.length >= 6) formatted += '-' + digits.slice(6, 10);
  
    if(type == 'buyer'){
      this.formattedBuyerPhone = formatted;
      event.target.value = this.formattedBuyerPhone;

    }else{
      this.formattedCoBuyerPhone = formatted;
      event.target.value = this.formattedCoBuyerPhone;
    }
  
  }

  nextStep() {
    this.submitted = true;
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
    } else {
      debugger
      //this.check.showError('Please fill all required fields.');
      console.log('Please fill all required fields.');
    }
  }

  prevStep() {
    this.currentStep--;
  }

  get progress() {
    return ((this.currentStep - 1) / this.totalSteps) * 100;
  }

  ngAfterViewInit() {
    const inputs = document.getElementsByClassName('address-autocomplete') as HTMLCollectionOf<HTMLInputElement>;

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
}
