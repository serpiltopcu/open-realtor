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
import { DocumentItem, FormService } from '@open-realtor/form/data-access';
import { DocumentService } from '@open-realtor/documents/data-access';
import { map } from 'rxjs/operators';
import { AdminOffersService, GetOfferListResponseModel } from '@open-realtor/admin/offer-list/data-access';

@Component({
  selector: 'app-admin-offer-document-list',
  templateUrl: './admin-offer-document-list.component.html'
})
export class AdminOfferDocumentListComponent implements OnInit {
  documents?: GetOfferListResponseModel[];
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

  close() {
    this.dialogRef.close();
  }
}
