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
import { Router } from '@angular/router';
import {
  GetTaskTimelineResponseModel,
  TaskTimelineService,
} from '@open-realtor/task-timeline/data-access';
import { UpdateTaskTimelineStatusComponent } from '../update-status/update-task-timeline-status.component';
import { DashboardCommonMethodService } from '@open-realtor/shared/common-methods/src';
import { TaskTimelineHelperService } from '../service/task-timeline.helper.service';
import { Subscription } from 'rxjs';
import { Overlay } from '@angular/cdk/overlay';

declare const google: any;

@Component({
  selector: 'app-mobile-task-timeline-list',
  templateUrl: './mobile-task-timeline-list.component.html',
  styles: [
    `
      .shadow-sm{margin:1%}
    `,
  ],
})
export class DashboardMobileTaskTimelineListComponent {
  @Input() data: GetTaskTimelineResponseModel[] =
    [] as GetTaskTimelineResponseModel[];
  dropdownIndex: string | null = null;
  isLoading: boolean = false;
  sub = new Subscription();

  constructor(
    public helper: TaskTimelineHelperService,
     private overlay: Overlay,
    public dialog: Dialog
  ) {}

  getTooltipText(type: string) {
    return this.helper.getTooltip(type);
  }

  getLabelText(type: string) {
    return this.helper.getLabel(type);
  }

  toggleDropdown(index: string): void {console.log(index);
    this.dropdownIndex = (this.dropdownIndex === index) ? null : index;
  }

  getList(): void {
    this.helper.load({ skip: 0, take: 10 });
  }

  openUpdateStatus(arg: GetTaskTimelineResponseModel) {
    const dialogRef = this.dialog.open(UpdateTaskTimelineStatusComponent, {
      width: '1000px',
      disableClose: true,
      data: { Id: arg.Id, StatusKey: arg.StatusKey },
      scrollStrategy: this.overlay.scrollStrategies.noop(),
    });

    this.sub.add(
      dialogRef.closed.subscribe((result) => {
        if (result === 'submit') this.getList();
      })
    );
  }
}
