import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { GetTaskTimelineResponseModel } from '@open-realtor/task-timeline/data-access';
import { DashboardCommonMethodService } from '@shared/common-methods';
import { Subscription } from 'rxjs';
import { Dialog } from '@angular/cdk/dialog';
import { UpdateTaskTimelineStatusComponent } from './update-status/update-task-timeline-status.component';
import { TaskTimelineHelperService } from './service/task-timeline.helper.service';

@Component({
  selector: 'app-task-timeline',
  templateUrl: './task-timeline.component.html',
  styles: [
    `
      .d-contents {
        display: contents;
      }
      .cursor-pointer {
        cursor: pointer !important;
      }

      .table-scroll {
  position: relative;   /* stacking context */
  max-height: 460px;    /* ihtiyacına göre değiştir */
  overflow-y: auto;
}


.property-list-table th.sticky-top {
  top: 0;             
  z-index: 5;          
  background: #fff;    
  box-shadow: 0 2px 2px rgba(0,0,0,.05);
}

    `,
  ],
})
export class DashboardTaskTimelineComponent implements OnInit, OnDestroy {
  list: GetTaskTimelineResponseModel[] = [];
  dropdownIndex: string | null = null;
  sub = new Subscription();

  constructor(
    private refreshService: DashboardCommonMethodService,
    public helper: TaskTimelineHelperService,
    public dialog: Dialog
  ) {}

  ngOnInit(): void {
    this.sub.add(
      this.helper.items$.subscribe(
        (items: GetTaskTimelineResponseModel[]) => (this.list = items)
      )
    );

    this.getList();

    this.sub.add(this.refreshService.refresh$.subscribe(() => this.getList()));
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  getTooltipText(type: string) {
    return this.helper.getTooltip(type);
  }

  getLabelText(type: string) {
    return this.helper.getLabel(type);
  }

  toggleDropdown(index: string): void {
    this.dropdownIndex = this.dropdownIndex === index ? null : index;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.action-dots')) this.dropdownIndex = null;
  }

  getList(): void {
    this.helper.load({ skip: 0, take: 10 });
  }

  openUpdateStatus(arg: GetTaskTimelineResponseModel) {
    const dialogRef = this.dialog.open(UpdateTaskTimelineStatusComponent, {
      width: '1000px',
      disableClose: true,
      data: { Id: arg.Id, StatusKey: arg.StatusKey },
    });

    this.sub.add(
      dialogRef.closed.subscribe((result) => {
        if (result === 'submit') this.getList();
      })
    );
  }
}
