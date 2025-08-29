import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import {
  GetTaskTimelineResponseModel,
  TaskTimelineService,
  UpdateStatusRequestModel,
} from '@open-realtor/task-timeline/data-access';
import { AlertService } from '@open-realtor/shared/services/alert';
import { DashboardCommonMethodService } from '@shared/common-methods';
import { Subscription } from 'rxjs';
import { Dialog } from '@angular/cdk/dialog';
import { UpdateTaskTimelineStatusComponent } from './update-status/update-task-timeline-status.component';
@Component({
  selector: 'app-task-timeline',
  templateUrl: './task-timeline.component.html',
  styles: [
    `
      .offer-card {
        background: #fff;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        padding: 1rem;
        margin-bottom: 1rem;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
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
      .offer-table td,
      .offer-table th {
        text-align: left;
        padding: 0.5rem;
        border-top: 1px solid #f0f0f0;
      }
      .color-red {
        color: red;
      }
      .color-green {
        color: green;
      }
      .p-4 {
        padding: 4%;
      }
    `,
  ],
})
export class DashboardTaskTimelineComponent implements OnInit, OnDestroy {
  list!: GetTaskTimelineResponseModel[];
  dropdownIndex: string | null = null;
  sub = new Subscription();

  tooltips = [
    {
      type: 'Radon',
      title: '🔍Radon Test',
      tooltip: {
          text: 'Arrange for a radon test, often set up by your inspector.',
        }
    },
      {
      type: 'PEST',
      title: '🔍Pest Inspection',
      tooltip: {
          text: 'Book a pest inspection, often done the same day as the home inspection.',
        }
    },
      {
      type: 'Mortgage',
      title: '🏦Loan Application',
      tooltip: {
          text: 'Complete and submit your full mortgage application to your lender.',
        }
    },
      {
      type: 'Inspection',
      title: '🔍Home Inspection',
      tooltip: {
          text: 'Call and schedule a home inspection right away. Attend and review the inspection report.',
        }
    },
      {
      type: 'InitialDeposit',
      title: '📝Initial Deposit (Earnest Money)',
      tooltip: {
          text: 'Send your deposit to the seller’s agent or escrow/attorney’s office.',
        }
    },
     {
      type: 'PS',
      title: '🏛️ Hire Real Estate Attorney ',
      tooltip: {
          text: 'Hire an attorney within 1–2 business days to review the P&S and assist with the closing process.',
        }
    },
  ];
  constructor(
    private taskTimelineService: TaskTimelineService,
    private alertService: AlertService,
    private refreshService: DashboardCommonMethodService,
    public dialog: Dialog
  ) {}

  ngOnInit(): void {
    this.getList();
    this.sub = this.refreshService.refresh$.subscribe(() => {
      this.getList();
    });
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }

  getTooltipText(type: string){
    return this.tooltips.find((t) => t.type === type)?.tooltip;
  }

  getLabelText(type: string){
    return this.tooltips.find((t) => t.type === type)?.title;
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
    });
  }

  openUpdateStatus(arg: GetTaskTimelineResponseModel) {
    var dialogRef = this.dialog.open(UpdateTaskTimelineStatusComponent, {
      width: '1000px',
      disableClose: false,
      data: {
        Id: arg.Id,
        StatusKey: arg.StatusKey,
      },
    });

    dialogRef.closed.subscribe((result) => {
      if (result === 'submit') {
        this.getList();
      }
    });
  }
}
