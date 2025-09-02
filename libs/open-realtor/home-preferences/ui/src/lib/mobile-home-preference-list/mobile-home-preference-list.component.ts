import {
  Component,
  HostBinding,
  HostListener,
  Inject,
  Input,
  OnInit,
} from '@angular/core';
import { Dialog, DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { loadingFor } from '@ngneat/loadoff';
import { AlertService } from '@open-realtor/shared/services/alert/src';
import {
  DialogService,
  OfferCommonMethodService,
  StepNavigationService,
} from '@shared/common-methods';
import { GetOfferListResponseModel } from '@open-realtor/open-realtor/offers/data-access/src/lib/offers.response';
import { HomePreferenceService } from '@open-realtor/open-realtor/home-preferences/data-access/src';
import { Router } from '@angular/router';

declare const google: any;

@Component({
  selector: 'app-mobile-home-preference-list',
  templateUrl: './mobile-home-preference-list.component.html',
  styles: [
    ` .offer-card {
        border-radius: 14px;
        cursor: pointer;
      }
    `,
  ],
})
export class DashboardMobileHomePreferenceListComponent {
  @Input() data: GetOfferListResponseModel[] = [] as GetOfferListResponseModel[];

  isLoading: boolean = false;


  constructor(private router: Router) {}

  goDetail(id: number) {
    this.router.navigate(['/dashboard/home-preferences/detail', id]);
  }
}
