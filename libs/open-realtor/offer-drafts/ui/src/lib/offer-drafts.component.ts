import { Component, OnDestroy, OnInit } from "@angular/core";
import { GetOfferDraftResponseModel, OfferDraftsService } from '@open-realtor/offer-drafts/data-access';
import { AlertService } from '@open-realtor/shared/services/alert';
import { DashboardCommonMethodService } from '@shared/common-methods';
import { Subscription } from 'rxjs';
@Component({
    selector: 'app-offer-drafts',
    templateUrl: './offer-drafts.component.html',
})
export class DashboardOfferDraftsComponent implements OnInit, OnDestroy {
    list: GetOfferDraftResponseModel[] = [];
    dropdownIndex: number | null = null;
    short = [
        { value: '1', label: 'Price Low' }, { value: '2', label: 'Price High' }
    ];
    sub = new Subscription();

    constructor(
        private OfferDraftService: OfferDraftsService,
        private alertService: AlertService,
        private refreshService: DashboardCommonMethodService,
    ) { }

    ngOnInit(): void {
        this.getList();
        this.sub = this.refreshService.refresh$.subscribe(() => {
            this.getList();
        });
    }

    ngOnDestroy() {
        this.sub.unsubscribe();
    }

    getList() {
        const request = {
            skip: 0,
            take: 10,
        };

        this.OfferDraftService.getList().subscribe((res) => {
            if (res.Success) {
                this.list = res.Result;
            } else {
                this.alertService.open({
                    message: res.ResultText,
                    type: 'warning',
                });
            }
        }
        );
    }
}