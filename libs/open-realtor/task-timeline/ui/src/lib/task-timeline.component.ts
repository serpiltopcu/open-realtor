import { Component, OnDestroy, OnInit } from "@angular/core";
import { GetTaskTimelineResponseModel, TaskTimelineService } from '@open-realtor/task-timeline/data-access';
import { AlertService } from '@open-realtor/shared/services/alert';
import { DashboardCommonMethodService } from '@shared/common-methods';
import { Subscription } from 'rxjs';
@Component({
    selector: 'app-task-timeline',
    templateUrl: './task-timeline.component.html',
})
export class DashboardTaskTimelineComponent implements OnInit, OnDestroy {
    list: GetTaskTimelineResponseModel[] = [];
    dropdownIndex: number | null = null;
    short = [
        { value: '1', label: 'Price Low' }, { value: '2', label: 'Price High' }
    ];
    sub = new Subscription();

    constructor(
        private taskTimelineService: TaskTimelineService,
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

        this.taskTimelineService.getList().subscribe((res) => {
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