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
import { Dialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import moment from 'moment';
import { loadingFor } from '@ngneat/loadoff';
import { AttachmentModel, FormService, OfferDataForViewModel, OfferRequestModel } from '@open-realtor/form/data-access';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import { GetOfferDetailResponseModel, OfferListInfoResponseModel, OffersService, UpdateOfferRequest } from '@open-realtor/offers/data-access';
import { GoogleMapsLoaderService, OfferCommonMethodService } from '@shared/common-methods';
import { PdfViewComponent } from '@open-realtor/shared/ui/offer/pdf-view/src/lib/pdf-view.component';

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
    viewModel!: OfferDataForViewModel;
    offerForm!: FormGroup;
    selectedPreApprovalFiles?: AttachmentModel[] | null = [];
    selectedFiles?: AttachmentModel[] | null = [];
    isReviewPdf: boolean = false;
    formattedDownPayment = '%';

    tooltipFields: any[] = [];
    addressFields = ['', '', ''];
    addressControls = ['step1.PropertyAddress', 'step8.Buyer.Address', 'step8.CoBuyer.Address'];
    @ViewChildren('autoInput') inputs!: QueryList<ElementRef<HTMLInputElement>>;

    constructor(
        @Inject(DIALOG_DATA) public data: GetOfferDetailResponseModel,
        private fb: FormBuilder,
        private googleMapsLoader: GoogleMapsLoaderService,
        private offerService: OffersService,
        private dialogRef: DialogRef<DashboardOfferDetailComponent>,
        public offerCommonMethodService: OfferCommonMethodService,
        public dialog: Dialog, public alertService: AlertService) {
        this.tooltipFields = this.offerCommonMethodService.getTooltipField();
    }

    ngOnInit(): void {
        this.offerForm = this.offerCommonMethodService.initForm();
        this.patchOfferForm();
        this.openPdfForm()
    }

    ngAfterViewInit(): void {
        this.googleMapsLoader.load().then(() => {
            this.autoCompleteAddress();

            this.inputs.changes.subscribe(() => {
                this.autoCompleteAddress();
            });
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

    closeDialog(): void { this.dialogRef.close() }

    // -------------------- Form Initialization --------------------


    patchOfferForm(): void {
        this.offerForm = this.offerCommonMethodService.patchOfferForm(this.data);

        this.selectedFiles = this.data.InitialDepositDocuments;
        this.selectedPreApprovalFiles = this.data.PreApprovalDocuments;

        this.offerForm.get('step2.OfferValidityDate')?.valueChanges.subscribe((offerDate: Date) => {

            if (offerDate && offerDate.getFullYear() >= (new Date()).getFullYear()) {
                this.offerForm.get('step4.PSSignDate')?.setValue(this.offerCommonMethodService.addBusinessDays(offerDate, 15));
                var psDate = new Date(this.offerForm.get('step4.PSSignDate')?.value);
                this.offerForm.get('step4.ClosingDate')?.setValue(this.offerCommonMethodService.addBusinessDays(psDate, 30));
                this.offerForm.get('step6.Mortgage.FromDate')?.setValue(this.offerCommonMethodService.addDays(psDate, 7));
                this.offerForm.get('step6.Mortgage.ToDate')?.setValue(this.offerCommonMethodService.addDays(psDate, 21));
                this.offerForm.get('step6.Inspection.FromDate')?.setValue(this.offerCommonMethodService.addDays(offerDate, 7));
                this.offerForm.get('step6.Inspection.ToDate')?.setValue(this.offerCommonMethodService.addDays(offerDate, 13));
                this.offerForm.get('step6.Pest.FromDate')?.setValue(this.offerCommonMethodService.addDays(offerDate, 7));
                this.offerForm.get('step6.Pest.ToDate')?.setValue(this.offerCommonMethodService.addDays(offerDate, 13));
                this.offerForm.get('step6.Radon.FromDate')?.setValue(this.offerCommonMethodService.addDays(offerDate, 7));
                this.offerForm.get('step6.Radon.ToDate')?.setValue(this.offerCommonMethodService.addDays(offerDate, 14));
            }
        });
    }
    // -------------------- Helpers --------------------
    onDateInput(event: Event, formPath: string): void {
        this.offerForm.get(formPath)?.setValue(this.offerCommonMethodService.onDateInput(event, formPath), { emitEvent: false });
    }

    updatePSSignDate(): void {
        const start = this.offerForm.get('step2.OfferValidityDate')?.value;
        if (start) {
            const startDate = new Date(start);
            const endDate = this.offerCommonMethodService.addBusinessDays(startDate, 30);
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
        if( type === 'PreApprovalDocuments')
            this.selectedPreApprovalFiles = this.offerCommonMethodService.removeFile(index, this.selectedPreApprovalFiles?? []);
        else
            this.selectedFiles = this.offerCommonMethodService.removeFile(index, this.selectedFiles?? []);
    }



    findTooltipData(type: string) {
        return this.tooltipFields.find(t => t.name === type)?.tooltip;
    }

    // -------------------- Dialog --------------------

    openPdfForm(): void {
        this.viewModel = this.offerCommonMethodService.convertToViewModel(this.offerForm, this.selectedPreApprovalFiles, this.selectedFiles);
        this.isReviewPdf = true;
        var dialogRef = this.dialog.open(PdfViewComponent, {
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
        if (this.offerForm.valid && this.isReviewPdf) {
            {
                let model = this.offerCommonMethodService.convertToModel(this.viewModel);

                let requestModel: UpdateOfferRequest = {
                    id: this.data.Id,
                    ...model
                };

                this.offerService.updateOffer(requestModel).pipe(this.loader.save.track()).subscribe((res) => {

                    if (res.Success) {
                        this.alertService.open({
                            message: 'Offer updated successfully',
                            type: 'success',
                        });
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