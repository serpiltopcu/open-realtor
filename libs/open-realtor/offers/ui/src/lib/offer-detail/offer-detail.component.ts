import {
    AfterViewInit,
    Component,
    ElementRef,
    Inject,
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
import { Dialog, DIALOG_DATA } from '@angular/cdk/dialog';
import moment from 'moment';
import { loadingFor } from '@ngneat/loadoff';
import { AttachmentModel, FormService, OfferDataForViewModel, OfferRequestModel } from '@open-realtor/form/data-access';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { FormViewComponent } from '@open-realtor/form/ui';
import { GetOfferDetailResponseModel, OfferListInfoResponseModel, OffersService } from '@open-realtor/open-realtor/offers/data-access/src';

declare const google: any;

@Component({
    selector: 'app-dashboard-offer-detail',
    templateUrl: './offer-detail.component.html',
    styles: [`.upload-btn input{position:absolute;opacity:0;width:100%;height:100%;top:0;left:0}.upload-btn{font-size:15px;letter-spacing:-.15px;font-weight:500;width:175px;line-height:40px;height:42px;text-align:center;border-radius:7px;color: #0082E6;border:1px solid  #0082E6;cursor:pointer}.form-field{display:flex;flex-direction:column}.time-section{max-width:220px}.time-input-wrapper{display:flex;gap:8px;align-items:center}.hint{font-size:12px;color:gray;margin-top:4px}::ng-deep .mat-mdc-form-field-subscript-wrapper{display:none}.pt-100{padding-top:70px}`]
})
export class DashboardOfferDetailComponent implements OnInit, AfterViewInit {
    @ViewChild('picker') picker: any;
    loader = loadingFor('save');
    public date = moment(new Date());
    public dateControl = new FormControl(null);
    public minDate = new Date();
    public maxDate = new Date(2030, 11, 31);
    HasAnError: boolean = false;
    errorMessage: string = '';
    viewModel: OfferDataForViewModel = {} as OfferDataForViewModel;
    offerForm!: FormGroup;
    selectedPreApprovalFiles: AttachmentModel[] = [];
    selectedFiles: AttachmentModel[] = [];

    formattedDownPayment = '%';

    tooltipFields: any[] = [];
    addressFields = ['', '', ''];
    addressControls = ['step1.PropertyAddress', 'step8.Buyer.Address', 'step8.CoBuyer.Address'];
    @ViewChildren('autoInput') inputs!: QueryList<ElementRef<HTMLInputElement>>;

    constructor(
        @Inject(DIALOG_DATA) public data: GetOfferDetailResponseModel,
        private fb: FormBuilder, private offerService: OffersService,        
        public dialog: Dialog, public alertService: AlertService) {
        this.getTooltipField();
    }

    ngOnInit(): void {
        this.initForm();
        this.patchOfferForm();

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

    initForm(): void {
        this.offerForm = this.fb.group({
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
            })
        });
    }

    patchOfferForm(): void {
        let data = this.data;
        this.offerForm.patchValue({
            step1: {
                PropertyAddress: data.PropertyAddress,
                PropertyUsingType: data.PropertyUsingTypeKey
            },
            step2: {
                PurchasePrice: data.PurchasePrice,
                OfferValidityDate: data.OfferValidityDate,
                OfferValidityTime: data.OfferValidityTime,
                OfferValidityAmPm: this.getAmPmFromTime(data.OfferValidityTime),
                PayOptionType: data.PayOptionTypeKey,
                DownPayment: data.DownPayment
            },
            step3: {
                InitialDeposit: data.InitialDeposit,
                AdditionalDeposit: data.AdditionalDeposit
            },
            step4: {
                PSSignDate: data.PSSignDate,
                ClosingDate: data.ClosingDate,
                ClosingTime: data.ClosingTime,
                ClosingAmPm: this.getAmPmFromTime(data.ClosingTime)
            },
            step5: {
                PreApprovalDocuments: data.PreApprovalDocuments ,
                InitialDepositDocuments: data.InitialDepositDocuments 
            },
            step6: {
                Inspection: {
                    IsSelect: data.ContingencyData?.Inspection?.IsSelect,
                    FromDate: data.ContingencyData?.Inspection?.FromDate,
                    ToDate: data.ContingencyData?.Inspection?.ToDate,
                    IsDefectAllowance: data.ContingencyData?.Inspection?.IsDefectAllowance,
                    DefectAllowance: data.ContingencyData?.Inspection?.DefectAllowance
                },
                Mortgage: {
                    IsSelect: data.ContingencyData?.Mortgage?.IsSelect,
                    FromDate: data.ContingencyData?.Mortgage?.FromDate,
                    ToDate: data.ContingencyData?.Mortgage?.ToDate
                },
                Pest: {
                    IsSelect: data.ContingencyData?.Pest?.IsSelect,
                    FromDate: data.ContingencyData?.Pest?.FromDate,
                    ToDate: data.ContingencyData?.Pest?.ToDate
                },
                Radon: {
                    IsSelect: data.ContingencyData?.Radon?.IsSelect,
                    FromDate: data.ContingencyData?.Radon?.FromDate,
                    ToDate: data.ContingencyData?.Radon?.ToDate
                },
                LeadPaint: {
                    IsSelect: data.ContingencyData?.LeadPaint?.IsSelect
                }
            },
            step7: {
                CustomContingency: {
                    IsSelect: data.ContingencyData?.CustomContingency?.IsSelect,
                    Address: data.ContingencyData?.CustomContingency?.Address
                },
                EscalationClause: {
                    IsSelect: data.EscalationClause?.IsSelect,
                    MaximumOfferPrice: data.EscalationClause?.MaximumOfferPrice,
                    IncrementAmount: data.EscalationClause?.IncrementAmount
                }
            },
            step8: {
                FirstName: data.Buyer?.FirstName,
                LastName: data.Buyer?.LastName,
                Email: data.Buyer?.Email,
                PhoneNumber: data.Buyer?.PhoneNumber,
                WillBuyWithSomeoneElse: data.Buyer?.WillBuyWithSomeoneElse,
                Address: data.Buyer?.Address,
                SignatureImage: data.Buyer?.SignatureImage,
                SignedAt: data.Buyer?.SignedAt,
                CoBuyer: {
                    FirstName: data.CoBuyer?.FirstName,
                    LastName: data.CoBuyer?.LastName,
                    Email: data.CoBuyer?.Email,
                    PhoneNumber: data.CoBuyer?.PhoneNumber,
                    IsSameAddressWithBuyer: data.CoBuyer?.IsSameAddressWithBuyer,
                    Address: data.CoBuyer?.Address
                }
            }
        });

        this.selectedFiles = this.data.InitialDepositDocuments;
        this.selectedPreApprovalFiles = this.data.PreApprovalDocuments;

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

    getAmPmFromTime(time: string): 'AM' | 'PM' {
        if (!time) return 'AM';

        const upperTime = time.toUpperCase();
        if (upperTime.includes('AM')) return 'AM';
        if (upperTime.includes('PM')) return 'PM';
        return 'PM';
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
            OfferValidityTime: formValue.step2.OfferValidityTime + formValue.step2.OfferValidityAmPm,
            PayOptionTypeKey: formValue.step2.PayOptionType,
            DownPaymentPercent: this.formattedDownPayment != null ? this.formattedDownPayment.replace('%', '') : null,
            InitialDeposit: formValue.step3.InitialDeposit,
            AdditionalDeposit: formValue.step3.AdditionalDeposit,
            PSSignDate: formValue.step4.PSSignDate.toLocaleDateString('en-US'),
            ClosingDate: formValue.step4.ClosingDate.toLocaleDateString('en-US'),
            ClosingTime: formValue.step4.ClosingTime + formValue.step4.ClosingAmPm,
            PreApprovalDocuments: this.selectedPreApprovalFiles,
            InitialDepositDocuments: this.selectedFiles,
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
                SignatureImage: formValue.step8.SignatureImage
            },
            CoBuyer: {
                FirstName: formValue.step8.CoBuyer.FirstName,
                LastName: formValue.step8.CoBuyer.LastName,
                Email: formValue.step8.CoBuyer.Email,
                PhoneNumber: formValue.step8.CoBuyer.PhoneNumber,
                IsSameAddressWithBuyer: formValue.step8.CoBuyer.IsSameAddressWithBuyer,
                Address: formValue.step8.CoBuyer.Address,
                FullName: `${formValue.step8.CoBuyer.FirstName} ${formValue.step8.CoBuyer.LastName}`
            }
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

    getTooltipField(): void {
        this.tooltipFields = [
            {
                name: 'IHaveEnoughFund',
                tooltip: {
                    text: 'I  have enough fund in my bank to    make initial deposit ($1k-$5k or more ) ',
                    more: ``,
                }
            },
            {
                name: 'IHavePreApproval',
                tooltip: {
                    text: 'I have  pre-approval.',
                    more: ``,
                }
            },
            {
                name: 'PropertyAddress',
                tooltip: {
                    text: 'Enter the full address of the home you’re making an offer on. This must match the listing.',
                    more: ` <p>Provide the complete address of the property you want to buy, including:</p>
  <ul>
    <li>Street number and name</li>
    <li>Unit or apartment number (if applicable)</li>
    <li>City, State, and ZIP Code</li>
  </ul>
  <p>This address will be used on all legal documents and submitted to the seller. Make sure it matches exactly as shown on the property listing or MLS record.</p>
  <p><strong>Example:</strong><br>123 Maple Avenue, Unit 2A, Somerville, MA 02143</p>
  <p>If you’re unsure of the exact format, refer to the listing page or tax record to confirm.</p>`,
                }
            },
            {
                name: 'PropertyUsingType',
                tooltip: {
                    text: 'Why it matters: Lenders and sellers treat offers differently based on how you plan to use the home. It can affect your loan terms, required down payment, and how competitive your offer looks',
                    more: `<ul>
    <li><strong>Primary Residence:</strong> This will be your main home where you live most of the year.</li>
    <li><strong>Secondary Residence:</strong> This will be a second home, like a vacation property or part-time residence.</li>
    <li><strong>Investment Property:</strong> This property will be rented out or used to generate income.</li>
  </ul>

  <h4>Why this matters</h4>
  <p>How you intend to use the property—whether as a primary home, secondary residence, or investment—can affect:</p>

  <ul>
    <li><strong>Loan requirements:</strong> Lenders offer better rates and lower down payments for primary homes.</li>
    <li><strong>Underwriting rules:</strong> Investment and second homes often require more documentation and higher reserves.</li>
    <li><strong>Offer strength:</strong> Sellers may favor buyers planning to live in the home, especially in competitive markets.</li>
    <li><strong>Taxes & insurance:</strong> Property taxes and insurance premiums can vary significantly based on usage.</li>
  </ul>

  <p><strong>Choosing the right category helps us to support you better.</strong></p>`,
                }
            },
            {
                name: 'PurchasePrice',
                tooltip: {
                    text: 'The purchase amount is the price you are offering to buy the property.',
                    more: `<p><strong>Purchase Price</strong> is the dollar amount you’re willing to pay for the property. It’s the headline number of your offer and plays a major role in how competitive your offer is.</p>

  <ul>
    <li>A higher purchase price can make your offer more appealing to the seller.</li>
    <li>However, offering too much over the home's appraised value might impact your loan approval or require more cash at closing.</li>
  </ul>

  <p><strong>Example:</strong> If a home is listed at <strong>$500,000</strong> and you offer <strong>$510,000</strong>, your purchase price is <strong>$510,000</strong>. If the appraisal later comes in at <strong>$495,000</strong>, you may need to negotiate or cover the <strong>$15,000</strong> gap yourself.</p>`,
                }
            },
            {
                name: 'OfferValidityDate',
                tooltip: {
                    text: `The deadline for the seller to accept, reject, or counter your offer. After this time, the offer expires.
Typically within 24 to 48 hours`,
                    more: ` <p><strong>Offer Validity Date</strong> (sometimes called <em>Offer Validity Date</em>) tells the seller how long your offer is valid. If the seller hasn’t responded by this date and time, the offer is no longer legally binding.</p>

  <ul>
    <li>Setting a clear deadline helps move negotiations along and can prevent delays in competitive markets.</li>
  </ul>

  <p><strong>Example:</strong> You submit an offer on <strong>May 30</strong> and set the validity to <strong>June 1 at 5:00 PM</strong>. If the seller doesn’t respond by then, you’re no longer obligated to proceed — even if they accept after the deadline.</p>`,
                }
            },
            {
                name: 'PayOptionType',
                tooltip: {
                    text: 'Choose how you plan to pay for the home—either with all cash or through a mortgage loan. This affects how sellers view the strength of your offer.',
                    more: `
  <p>Your <strong>Pay Option</strong> indicates whether you're buying the home with all cash or using a mortgage loan:</p>

  <ul>
    <li><strong>100% Cash:</strong> You’re paying the full price without financing. This is attractive to sellers because it means faster closing and fewer risks.</li>
    <li><strong>Loan:</strong> You’re financing some or most of the purchase. Sellers may ask for a pre-approval letter and consider the risk of financing delays.</li>
  </ul>

  <p><strong>Example:</strong></p>
  <ul>
    <li>A cash offer for <strong>$500,000</strong> can close quickly, often within 1–2 weeks.</li>
    <li>A financed offer for the same amount may take 30–45 days and depends on lender approval, appraisal, and underwriting.</li>
  </ul>
`,
                }
            },
            {
                name: 'InitialDeposit',
                tooltip: {
                    text: `A good-faith deposit(earnest money) you offer when making an offer, showing the seller you're serious. It’s typically 1% of the purchase price.`,
                    more: `
  <p>The <strong>Initial Deposit</strong> (or <em>Earnest Money Deposit</em>) is the amount you put down when submitting your offer to show your commitment. It’s held in escrow and later applied toward your closing costs or down payment.</p>

  <ul>
    <li>This money is refundable if the deal falls through due to a contingency (e.g., inspection or financing).</li>
    <li>It’s non-refundable if you back out for reasons not protected by a contingency.</li>
  </ul>

  <p><strong>Example:</strong><br>
  For a <strong>$500,000</strong> home, a typical earnest deposit might be <strong>$10,000</strong>. If your offer is accepted, that $10K is held in escrow. If the deal closes, it goes toward your costs. If you cancel for a non-contingent reason, you may lose it.</p>
`,
                }
            },
            {
                name: 'AdditionalDeposit',
                tooltip: {
                    text: 'A second deposit made after your offer is accepted, at the time the purchase agreement is signed. It further confirms your commitment.',
                    more: `
  <p>This <strong>Additional Deposit</strong> is a follow-up earnest money payment you make once the seller formally accepts your offer and both parties sign the purchase agreement. It increases the total escrowed amount, showing stronger intent to close.</p>

  <ul>
    <li>Combined with your initial deposit, it contributes to your down payment or closing costs.</li>
    <li>It's often negotiated and can range from 1–3% of the purchase price depending on local customs.</li>
  </ul>

  <p><strong>Example:</strong><br>
  You offer <strong>$500,000</strong> with a <strong>$5,000</strong> initial deposit. Once the offer is accepted, you agree to add another <strong>$10,000</strong> within 3 business days. Your total deposit becomes <strong>$15,000</strong>, applied to your final payment at closing.</p>
`,
                }
            },
            {
                name: 'PSSignDate',
                tooltip: {
                    text: 'The date when both buyer and seller sign the purchase agreement. This marks the official start of the contract timeline.',
                    more: `
  <p>The <strong>Sales Agreement Date</strong> (also known as the Contract Date or Mutual Acceptance Date) is when both parties have signed the purchase agreement and are officially under contract.</p>

  <ul>
    <li>This date starts the clock for all key milestones—inspections, contingencies, financing, and closing deadlines.</li>
  </ul>

  <p>It's critical for legal timelines and coordination with lenders, attorneys, and agents.</p>

  <p><strong>Example:</strong><br>
  If you and the seller both sign on <strong>June 5</strong>, the Sales Agreement Date is June 5. If your inspection contingency allows 10 days, it would expire on June 15.</p>
`,
                }
            },
            {
                name: 'ClosingDate',
                tooltip: {
                    text: 'The day when the sale is finalized—ownership transfers, funds are paid, and you get the keys.',
                    more: `
  <p>The <strong>Closing Date</strong> is the scheduled day when the buyer and seller complete the transaction.</p>

  <ul>
    <li>On this day, the buyer signs final loan documents, pays closing costs, and the title officially transfers.</li>
    <li>The closing date is negotiable and typically occurs 30–45 days after signing the purchase agreement (or sooner for cash deals).</li>
  </ul>

  <p><strong>Example:</strong><br>
  If your offer is accepted on <strong>May 15</strong> and you request a closing date of <strong>June 20</strong>, that gives time for inspections, appraisals, loan processing, and final walkthroughs.</p>
`
                }
            },
            {
                name: 'ClosingDate',
                tooltip: {
                    text: 'The day when the sale is finalized—ownership transfers, funds are paid, and you get the keys.',
                    more: `
        <p>The <strong>Closing Date</strong> is the scheduled day when the buyer and seller complete the transaction.</p>
        <ul>
          <li>On this day, the buyer signs final loan documents, pays closing costs, and the title officially transfers.</li>
          <li>The closing date is negotiable and typically occurs 30–45 days after signing the purchase agreement (or sooner for cash deals).</li>
        </ul>
        <p><strong>Example:</strong><br>
        If your offer is accepted on <strong>May 15</strong> and you request a closing date of <strong>June 20</strong>, that gives time for inspections, appraisals, loan processing, and final walkthroughs.</p>
      `
                }
            },
            {
                name: 'PreApprovalDocuments',
                tooltip: {
                    text: "Pre-approval is a statement from your lender confirming that you qualify for a loan based on your financial information, showing you're ready to proceed with the purchase.",
                    more: `
        <p>A <strong>Pre-Approval Letter</strong> is a document from your lender confirming how much you're qualified to borrow based on your credit, income, and assets.</p>
        <ul>
          <li>Including this letter with your offer reassures sellers that you’re a serious, financially capable buyer.</li>
          <li>In competitive markets, offers without a pre-approval are often not considered.</li>
        </ul>
        <p><strong>Example:</strong><br>
        You’re making a <strong>$450,000</strong> offer and upload a pre-approval letter showing you're approved for up to <strong>$500,000</strong>. This gives the seller confidence in your ability to close.</p>
      `
                }
            },
            {
                name: 'MortgageIsSelect',
                tooltip: {
                    text: `Adds a condition to your offer that allows you to cancel without penalty if you're unable to get financing. Common in offers with a loan.`,
                    more: `
        <p>A <strong>Mortgage Contingency</strong> protects you if your loan falls through. If you can’t secure financing by a certain date, you can legally back out of the deal and get your deposit refunded.</p>
        <ul>
          <li>Recommended if you're financing the home</li>
          <li>Waiving this contingency may strengthen your offer—but it increases your financial risk</li>
        </ul>
        <p><strong>Example:</strong><br>
        You offer <strong>$500,000</strong> with a mortgage contingency giving you 21 days to finalize your loan. If your lender declines the mortgage within that time, you can walk away without losing your deposit.</p>
      `
                }
            },
            {
                name: 'MortgageFromDate',
                tooltip: {
                    text: 'The date you plan to formally apply for your mortgage. This is usually required within a few days of offer acceptance.',
                    more: `
        <p>The <strong>Loan Application Date</strong> is when you agree to submit your full mortgage application to your lender—typically within 3 to 5 business days after your offer is accepted.</p>
        <ul>
          <li>It helps the seller and their agent track financing progress.</li>
          <li>Delays in applying can push back the entire closing timeline.</li>
        </ul>
        <p><strong>Example:</strong><br>
        Your offer is accepted on <strong>June 1</strong>. If you enter <strong>June 4</strong> as your loan application date, it shows you're on track to meet financing deadlines and avoid delays.</p>
      `
                }
            },
            {
                name: 'MortgageToDate',
                tooltip: {
                    text: 'The deadline by which your lender must provide a formal mortgage commitment. This confirms your financing is fully approved.',
                    more: `
        <p>The <strong>Loan Commitment Date</strong> is the day your lender is expected to issue a binding commitment to fund your mortgage—meaning underwriting is complete and all major conditions have been met.</p>
        <ul>
          <li>This gives the seller confidence that financing is on track.</li>
          <li>If you don’t meet this date, the seller may cancel the agreement unless an extension is granted.</li>
        </ul>
        <p>Typical timeline: 21–30 days after the offer is accepted.</p>
        <p><strong>Example:</strong><br>
        Your offer is accepted on <strong>June 1</strong>, and you set a Loan Commitment Date of <strong>June 25</strong>. That means your lender must issue final approval by then, or you risk breaching the contract.</p>
      `
                }
            },
            {
                name: 'InspectionIsSelect',
                tooltip: {
                    text: 'Adds a condition that allows you to inspect the home and cancel or renegotiate if major issues are found. Protects you from buying a home with hidden problems.',
                    more: `
        <p>An <strong>Inspection Contingency</strong> gives you the right to hire a licensed inspector to examine the home for structural, mechanical, or safety issues.</p>
        <ul>
          <li>If serious problems are found, you can negotiate repairs, ask for a price reduction, or cancel the contract and get your deposit back.</li>
          <li>If you waive this contingency, you accept the home “as is” and carry the risk for any repairs.</li>
        </ul>
        <p>Typical timeframe: 5–10 business days after the offer is accepted.</p>
        <p><strong>Example:</strong><br>
        You submit an offer on <strong>May 15</strong> with a 7-day inspection contingency. After inspection, you find roof damage and request a <strong>$7,000</strong> credit. If the seller refuses, you can walk away without penalty.</p>
      `
                }
            },
            {
                name: 'InspectionFromDate',
                tooltip: {
                    text: 'The day you plan to complete the home inspection. It must fall within your contingency window if included.',
                    more: `
        <p>The <strong>Inspection Date</strong> is when you expect to have a licensed home inspector evaluate the property for structural, electrical, plumbing, roofing, and other key issues.</p>
        <ul>
          <li>This must occur within the inspection contingency period—typically 5 to 10 days from the offer acceptance.</li>
          <li>Scheduling early helps avoid delays and gives you time to review the report and respond.</li>
        </ul>
        <p><strong>Example:</strong><br>
        Your offer is accepted on <strong>June 1</strong> and you have a 7-day inspection contingency. You schedule the inspection for <strong>June 5</strong> to leave time for reviewing the report and requesting repairs if needed.</p>
      `
                }
            },
            {
                name: 'InspectionToDate',
                tooltip: {
                    text: 'The last date you can cancel the deal or request changes based on the inspection findings—before the contingency expires.',
                    more: `
        <p>The <strong>Inspection Revoke Date</strong> is the deadline by which you must take action—either cancel the contract, request repairs, or proceed—based on your home inspection.</p>
        <ul>
          <li>If you do nothing by this date, the contingency expires, and you move forward “as is.”</li>
          <li>If you choose to cancel before this date due to inspection results, your deposit is typically refundable.</li>
        </ul>
        <p><strong>Example:</strong><br>
        Your inspection is on <strong>June 5</strong>, and your contingency period is 7 days. Your Inspection Revoke Date would be <strong>June 8</strong>. If serious issues are found, you must submit a written notice to revoke or negotiate by this date.</p>
      `
                }
            },
            {
                name: 'InspectionIsDefectAllowance',
                tooltip: {
                    text: `(Optional) Choose whether you'd like to include a repair allowance in your offer. Not common, but can be a smart move in competitive market`,
                    more: `
        <p>Selecting <strong>Yes</strong> allows you to add a <strong>Defect Allowance</strong>—a set dollar amount you’re willing to cover for inspection-related repairs without asking the seller to fix them.</p>
        <p>While not standard, this can make your offer more attractive in a hot market by showing flexibility and reducing potential delays.</p>
        <p><strong>Example:</strong> In a bidding war, including a <strong>$5,000</strong> allowance may signal to the seller that you won’t nickel-and-dime them after the inspection, giving you a competitive edge.</p>
      `
                }
            },
            {
                name: 'InspectionDefectAllowance',
                tooltip: {
                    text: `The dollar amount you’re willing to absorb for repairs instead of asking the seller to fix them.`,
                    more: `
        <p>The <strong>Defect Allowance</strong> is a predefined amount (e.g., $2,000–$10,000) you’re willing to accept for possible repairs revealed during inspection. If you are adding defect allowance, we do not recommend including more than 1–3% of your offer price. Higher amounts may weaken your negotiating position.</p>
        <ul>
          <li>It simplifies post-inspection negotiations.</li>
          <li>You’re signaling to the seller: “I’ll take care of repairs—just reduce the price or credit me this amount.”</li>
        </ul>
        <p><strong>Example:</strong> You offer $450,000 and include a $7,500 defect allowance. After inspection, if minor electrical or plumbing issues come up under that amount, you proceed without asking for further concessions.</p>
      `
                }
            },
            {
                name: 'PestIsSelect',
                tooltip: {
                    text: 'This contingency allows the buyer to conduct a professional inspection for pests, such as termites, and to request remedies or withdraw from the contract if significant issues are found. Lets you inspect the home for termites or other wood-destroying pests. You can cancel the deal if major pest issues are found.',
                    more: `
        <p>A <strong>Pest Inspection Contingency</strong> gives you the right to have the home professionally checked for termites, carpenter ants, or other wood-destroying organisms (WDOs).</p>
        <ul>
          <li>Common in certain states or with older homes</li>
          <li>If significant pest damage is found, you can renegotiate or back out without losing your deposit</li>
        </ul>
        <p><strong>Example:</strong> You include a pest contingency with a 7-day window. If the report shows termite activity in the foundation, you can request treatment or walk away from the deal.</p>
      `
                }
            },
            {
                name: 'PestFromDate',
                tooltip: {
                    text: 'The day you plan to have the pest inspection completed. Must fall within your pest contingency window.',
                    more: `
        <p>The <strong>Pest Inspection Date</strong> is when a licensed pest control expert will evaluate the property for signs of infestation or damage.</p>
        <p>This should happen early in the contingency window to allow time for follow-up.</p>
        <p><strong>Example:</strong> If your offer is accepted on June 1 and you have a 7-day pest contingency, you might schedule the inspection for June 4.</p>
      `
                }
            },

            {
                name: 'PestToDate',
                tooltip: {
                    text: 'The last day you can cancel or renegotiate based on pest inspection results without penalty.',
                    more: `
        <p>The <strong>Pest Inspection Revoke Date</strong> is your deadline to act based on pest findings—cancel the deal, request repairs, or proceed.</p>

        <ul>
          <li>If no action is taken by this date, the pest contingency expires, and you move forward as-is.</li>
        </ul>

        <p><strong>Example:</strong> With a pest inspection on June 4 and a 3-day review period, your revoke date might be June 7. If active termite damage is found, you must notify the seller by then to cancel or renegotiate.</p>
      `
                }
            },
            {
                name: 'RadonIsSelect',
                tooltip: {
                    text: 'Allows you to test the home for radon gas—a radioactive health hazard—and cancel or renegotiate if levels are above safe limits.',
                    more: `
        <p><strong>Radon</strong> is a colorless, odorless, radioactive gas that naturally occurs in soil and rock. It can seep into homes—especially through basements and foundations—and build up to unsafe levels over time. Long-term exposure to high radon levels can increase the risk of lung cancer.</p>

        <p>A <strong>Radon Contingency</strong> lets you test the home for radon after your offer is accepted. If the test shows unsafe levels (4.0 pCi/L or higher, as defined by the EPA), you have the right to:</p>

        <ul>
          <li>Request the seller to fix the issue (typically by installing a radon mitigation system),</li>
          <li>Negotiate a credit or price reduction, or</li>
          <li>Cancel the deal entirely and get your deposit back.</li>
        </ul>

        <p>This contingency is optional, but recommended in areas where radon is common or if the home has a basement or is built on a slab foundation.</p>

        <p><strong>Example:</strong><br>
          You submit an offer on a home and include a 7-day radon contingency. A licensed technician tests the home and finds a level of 6.3 pCi/L. You notify the seller and request a mitigation system. If the seller refuses, you can cancel the offer without penalty.</p>
      `
                }
            },
            {
                name: 'RadonFromDate',
                tooltip: {
                    text: 'The day you’ll start radon testing (usually a 48-hour test). Must happen within your contingency window to allow for results and decisions.',
                    more: `
        <p><strong>The Radon Test Date</strong> is when the testing process begins. A licensed radon technician or certified home inspector will place a small electronic monitor or charcoal canister in the home, usually in the lowest livable level (such as a basement or crawl space).</p>

        <p>The test needs to run for at least 48 hours, during which time the home must remain in <strong>"closed conditions"</strong>—meaning windows and doors stay closed as much as possible.</p>

        <ul>
          <li>It's important to schedule this test early, so you have time to get results and decide how to proceed.</li>
          <li>The test will detect whether radon levels are below or above the EPA safety threshold of 4.0 pCi/L.</li>
        </ul>

        <p><strong>Example:</strong><br>
          You schedule the radon test to begin on June 3. The technician retrieves the test on June 5. If the levels are too high, you still have time to request remediation before the contingency window ends.</p>
      `
                }
            },
            {
                name: 'RadonToDate',
                tooltip: {
                    text: 'The final day to act on radon test results. You can back out or request mitigation if unsafe levels are found—after this, you accept the results as-is.',
                    more: `
        <p><strong>The Radon Test Revoke Date</strong> is your deadline to act based on the radon test results. If the test shows high radon levels, you can:</p>

        <ul>
          <li>Ask the seller to install a mitigation system,</li>
          <li>Request a price reduction or credit to cover future mitigation, or</li>
          <li>Cancel the purchase and get your earnest money deposit back.</li>
        </ul>

        <p>But you must do this <strong>before the revoke date</strong>. If that date passes and you haven't taken action, the contingency automatically expires and you agree to proceed regardless of the radon levels.</p>

        <p><strong>Example:</strong><br>
          Your offer is accepted on June 1 and includes a 7-day radon contingency. You test the home on June 3 and receive results on June 5. You set June 7 as the revoke date, meaning you must notify the seller of any issues or requests before that day ends. After that, you waive your right to walk away based on radon concerns.</p>
      `
                }
            },
            {
                name: 'LeadPaintIsSelect',
                tooltip: {
                    text: '(Optional) Allows you to test for lead-based paint in older homes and cancel or renegotiate if hazardous levels are found.',
                    more: `
        <p><strong>Lead-based paint</strong> was commonly used in homes built before 1978, but it can pose serious health risks—especially to children and pregnant individuals. If the paint is peeling, chipping, or disturbed during renovations, it can release toxic lead dust into the home.</p>

        <p>A <strong>Lead Paint Contingency</strong> gives you the right to:</p>
        <ul>
          <li>Have the home professionally tested for lead-based paint, and</li>
          <li>Cancel the contract or request remediation if dangerous levels are found.</li>
        </ul>

        <p>This contingency is particularly important if:</p>
        <ul>
          <li>The home was built before 1978,</li>
          <li>There are young children in your household, or</li>
          <li>You plan to renovate the property.</li>
        </ul>

        <p>In most U.S. states, sellers are legally required to disclose known lead hazards and provide buyers with a federal lead-based paint disclosure form for homes built before 1978.</p>

        <p><strong>Example:</strong><br>
          You're buying a home built in 1965. You add a lead paint contingency and have a certified inspector conduct a test. If lead is found in deteriorating paint, you can ask the seller to remove it professionally—or walk away from the deal.</p>
      `
                }
            },
            {
                name: 'CustomContingencyIsSelect',
                tooltip: {
                    text: '(Optional) Add a specific condition unique to your situation—like selling your current home or getting HOA approval.',
                    more: `
        <p>A <strong>Custom Contingency</strong> allows you to include any special condition that must be met for the deal to move forward. This gives you flexibility to protect your interests when standard contingencies don't cover everything you need.</p>

        <p>You can use a custom contingency for situations such as:</p>
        <ul>
          <li>Needing to sell your current home first</li>
          <li>Requiring approval from a homeowners\' association (HOA)</li>
          <li>Waiting for a zoning or permit decision</li>
          <li>Wanting to review specific documents before proceeding</li>
        </ul>

        <p>Just like with other contingencies, if the condition isn\'t met by the deadline you specify, you have the right to cancel the deal and keep your deposit.</p>

        <p><strong>Example:</strong><br>
          You write: "This offer is contingent on the buyer receiving final approval from the condo association within 10 business days." If the HOA denies your application, you can cancel without penalty.</p>
      `
                }
            },
            {
                name: 'EscalationClauseIsSelect',
                tooltip: {
                    text: '(Optional) Automatically raise your offer if competing bids come in—up to a maximum price you set.',
                    more: `
        <p>An <strong>Escalation Clause</strong> strengthens your offer in a bidding war by automatically increasing your bid if another buyer makes a higher offer. It helps you stay competitive without overpaying upfront.</p>

        <p><strong>How it works:</strong></p>
        <ul>
          <li>You offer a base price (e.g., $500,000)</li>
          <li>You agree to beat any competing offer by a set increment (e.g., $5,000)</li>
          <li>You set a maximum cap (e.g., up to $540,000)</li>
        </ul>

        <p>The seller must provide proof of the competing offer for your price to increase.</p>

        <p><strong>Example:</strong><br>
          You offer $500,000 with an escalation clause: "$5,000 above any competing offer, up to $540,000." If another buyer offers $525,000, your offer automatically increases to $530,000.</p>

        <p><span style="color: #d9534f;">&#9888; Note:</span> Some sellers prefer clean offers without escalation clauses, so use with care.</p>
      `
                }
            },
            {
                name: 'Address',
                tooltip: {
                    text: 'Your current home address—used for the offer paperwork and sometimes by the lender or title company',
                    more: `
        <p>Provide your <strong>current residential address</strong> (not the property you’re buying). This may be used by:</p>
        <ul>
          <li>The lender to verify identity</li>
          <li>The escrow/title company to send documents</li>
          <li>The seller to confirm your residence if requested</li>
        </ul>

        <p>Use your <strong>legal primary residence</strong>, even if it’s temporary or out of state.</p>
      `
                }
            },
            {
                name: 'Co-buyer',
                tooltip: {
                    text: 'Let us know if another person is buying the home with you. If yes, we’ll collect their info too.',
                    more: `
        <p>If you are purchasing the property <strong>jointly with another person</strong>—such as a spouse, partner, relative, or business partner—you must include them as a co-buyer.</p>
        <ul>
          <li>Their name will appear on the purchase agreement</li>
          <li>They may be responsible for part of the loan or deposit</li>
          <li>They will also need to sign closing documents</li>
        </ul>
        <p>You can add one or more co-buyers depending on how you plan to hold title (e.g., <em>joint tenancy</em> or <em>tenants in common</em>).</p>
      `
                }
            },
            {
                name: 'Co-buyerAddress',
                tooltip: {
                    text: 'The co-buyer’s current home address, used for legal, lending, and document purposes.',
                    more: `
        <p>Enter the co-buyer’s <strong>primary residential address</strong>—this should be where they currently live, not the property being purchased. This information is important for:</p>
        <ul>
          <li>Verifying the co-buyer’s identity and residency</li>
          <li>Preparing mortgage and legal documents</li>
          <li>Title and escrow processing</li>
        </ul>
        <p>Even if the co-buyer lives at the same address as you, it should still be entered explicitly.</p>
        <p><strong>Example:</strong><br>
          If the co-buyer lives at <em>456 Oak Street, Apartment 3B, Boston, MA 02116</em>, that full address should be included—even if the primary buyer lives at the same location.</p>
      `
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


            }
        }
    }
}