import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import {
  Component,
  Inject,
  OnInit
} from '@angular/core';
import {
  AdminOffersService,
  GetOfferDocumentListResponseModel,
} from '@open-realtor/admin/offer-list/data-access';

@Component({
  selector: 'app-admin-offer-document-list',
  templateUrl: './admin-offer-document-list.component.html',
})
export class AdminOfferDocumentListComponent implements OnInit {
  documents?: GetOfferDocumentListResponseModel[];
  modalInstance: any;

  constructor(
    @Inject(DIALOG_DATA) public data: any,
    private adminOffersService: AdminOffersService,
    public dialogRef: DialogRef
  ) {}

  ngOnInit() {
    this.adminOffersService
      .getDocumentListByOfferId(this.data)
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
