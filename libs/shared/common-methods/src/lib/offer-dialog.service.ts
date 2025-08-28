import { Injectable } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { PdfViewComponent } from '@open-realtor/shared/ui/offer/pdf-view/src/lib/pdf-view.component';
import { PhoneVerificationComponent } from '@open-realtor/form/ui';
import { OfferUserDocumentListComponent } from '@open-realtor/shared/ui/offer/document/src/lib/offer-user-document-list.component';
import { DocumentItem, AttachmentModel, DraftItem } from '@open-realtor/form/data-access';
import { ThankYouFormComponent } from '@open-realtor/open-realtor/form/ui/src/lib/thank-you-form/thank-you-form.component';
import { SignatureComponent } from '@open-realtor/shared/ui/offer/signature/src/lib/signature.component';
import { DraftListComponent } from '@open-realtor/open-realtor/form/ui/src/lib/draft-list/draft-list.component';
import { PdfCoBuyerViewComponent } from '@open-realtor/shared/ui/offer/pdf-view/src/lib/pdf-cobuyer-view.component';
import { PdfAdminViewComponent } from '@open-realtor/shared/ui/offer/pdf-view/src/lib/pdf-admin-view.component';

@Injectable({ providedIn: 'root' })
export class DialogService {

    constructor(private dialog: Dialog) { }

    openPdfForm(data: any, onSubmit: (res: any) => void) {
        const dialogRef = this.dialog.open(PdfViewComponent, {
            width: '100%',
            height: '1000%',
            disableClose: true,
            data
        });

        dialogRef.closed.subscribe((result: any) => {
            if (result) {
                onSubmit(result);
            }
        });
    }

    openCoBuyerPdfForm(data: any, onSubmit: (res: any) => void) {
        const dialogRef = this.dialog.open(PdfCoBuyerViewComponent, {
            width: '100%',
            height: '1000%',
            disableClose: true,
            data
        });

        dialogRef.closed.subscribe((result: any) => {
            if (result) {
                onSubmit(result);
            }
        });
    }

    openAdminPdfForm(data: any) {
         this.dialog.open(PdfAdminViewComponent, {
            width: '100%',
            height: '1000%',
            disableClose: true,
            data
        });
    }

    openThankYou(data: boolean, isHideRating: boolean = false) {
        this.dialog.open(ThankYouFormComponent, {
            width: '80%',
            disableClose: true,
            data:  {data, isHideRating }
        });
    }

    async openLogin(onSuccess: () => void) {
        const { LoginComponent } = await import('@open-realtor/login/ui');
        const dialogRef = this.dialog.open(LoginComponent, {
            width: '650px',
            disableClose: true
        });

        dialogRef.closed.subscribe(result => {
            if (result === 'success') onSuccess();
        });
    }


    openSignature(onSuccess: (imageUrl: string) => void) {
        const dialogRef = this.dialog.open(SignatureComponent, {
            width: '650px',
            disableClose: true
        });

        dialogRef.closed.subscribe((result: any) => {
            if (result) {
                onSuccess(result);
            }
        });
    }


    openDraftList(drafts: DraftItem[], onSuccess: (draft: DraftItem) => void) {
        const dialogRef = this.dialog.open(DraftListComponent, {
            width: '650px',
            disableClose: true,
            data: drafts
        });

        dialogRef.closed.subscribe((result: any) => {
            if (result) {
                onSuccess(result);
            }
        });
    }


    openPhoneVerification(onSuccess: () => void) {
        const dialogRef = this.dialog.open(PhoneVerificationComponent, {
            width: '650px',
            disableClose: true
        });

        dialogRef.closed.subscribe(result => {
            if (result === 'success') onSuccess();
        });
    }

    openDocumentSelector(type: string, onSelect: (files: AttachmentModel[]) => void) {
        const dialogRef = this.dialog.open(OfferUserDocumentListComponent, {
            width: '650px',
            disableClose: true,
            data: type
        });

        dialogRef.closed.subscribe(selectedDocs => {
            const docs = selectedDocs as DocumentItem[] | null;
            if (!docs || docs.length === 0) return;

            const attachments: AttachmentModel[] = docs.map(doc => ({
                DocumentId: doc.Id,
                FileName: doc.FileName,
                ContentType: doc.ContentType
            }));
            onSelect(attachments);
        });
    }
}
