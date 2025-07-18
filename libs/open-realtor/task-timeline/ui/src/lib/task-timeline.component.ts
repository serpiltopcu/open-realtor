import { Component, HostListener, OnDestroy, OnInit } from "@angular/core";
import { GetTaskTimelineResponseModel, TaskTimelineService, UpdateStatusRequestModel } from '@open-realtor/task-timeline/data-access';
import { AlertService } from '@open-realtor/shared/services/alert';
import { DashboardCommonMethodService } from '@shared/common-methods';
import { Subscription } from 'rxjs';
import { Dialog } from "@angular/cdk/dialog";
import { UpdateTaskTimelineStatusComponent } from "./update-status/update-task-timeline-status.component";
@Component({
    selector: 'app-task-timeline',
    templateUrl: './task-timeline.component.html',
    styles: [`.offer-card {
  background: white;
  border: 1px solid #e5e7eb; /* gri kenarlık */
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.offer-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.offer-table {
  width: 100%;
  border-collapse: collapse;
}

.offer-table th,
.offer-table td {
  text-align: left;
  padding: 0.5rem;
  border-top: 1px solid #f0f0f0;
}

.color-red{
 color:red;
}

.color-green{
 color:green;
}

.p-4{padding:4%}

`]
})
export class DashboardTaskTimelineComponent implements OnInit, OnDestroy {
    list!: GetTaskTimelineResponseModel[];
    dropdownIndex: string | null = null;
    sub = new Subscription();

    constructor(
        private taskTimelineService: TaskTimelineService,
        private alertService: AlertService,
        private refreshService: DashboardCommonMethodService,
        public dialog: Dialog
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

    toggleDropdown(index: string): void {
        if (this.dropdownIndex === index) {
            this.dropdownIndex = null;
        } else {
            this.dropdownIndex = index;
        }
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent): void {
        // Tıklanan element
        const target = event.target as HTMLElement;

        // Eğer tıklanan element dropdown butonunun veya dropdown menüsünün içindeyse kapatma
        if (!target.closest('.action-dots')) {
            this.dropdownIndex = null;
        }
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
                this.list = [];
                this.alertService.open({
                    message: res.ResultText,
                    type: 'warning',
                });

            }
        }
        );
    }

    openUpdateStatus(arg: GetTaskTimelineResponseModel) {
        var dialogRef = this.dialog.open(UpdateTaskTimelineStatusComponent, {
            width: '1000px',
            disableClose: false,
            data: {
                Id: arg.Id,
                StatusKey: arg.StatusKey
            }
        });

        dialogRef.closed.subscribe(result => {
            if (result === 'submit') {
                this.getList();
            }
        });
    }
}