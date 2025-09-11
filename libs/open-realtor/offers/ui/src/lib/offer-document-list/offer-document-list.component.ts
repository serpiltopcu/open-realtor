import {
  Component,
  ElementRef,
  EventEmitter,
  Inject,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { GetOfferDocumentListResponseModel, OffersService } from '@open-realtor/offers/data-access';

@Component({
  selector: 'app-offer-document-list',
  templateUrl: './offer-document-list.component.html',
})
export class OfferDocumentListComponent implements OnInit {
  documents?: GetOfferDocumentListResponseModel[];
  modalInstance: any;

  constructor(
    @Inject(DIALOG_DATA) public data: string,
    private offersService: OffersService,
    public dialogRef: DialogRef
  ) {}

  ngOnInit() {
    this.offersService
      .getDocumentListByOfferId({ OfferId: this.data })
      .subscribe((docs) => {
        this.documents = docs.Result;
      });
  }

  openDoc(doc: any) {
    const contentType = doc.ContentType;
    const base64Data = doc.File;

    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);

    const blob = new Blob([byteArray], { type: contentType });

    const blobUrl = URL.createObjectURL(blob);

    window.open(blobUrl, '_blank');
  }

  close() {
    this.dialogRef.close();
  }
}
