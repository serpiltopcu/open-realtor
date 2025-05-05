import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import { AddDashboardComponent } from './add/add-dashboard.component';
import { Dialog } from '@angular/cdk/dialog';

@Component({
  selector: 'app-documents',
  templateUrl: './documents.component.html'
})
export class DashboardDocumentsComponent {
  documents = [
    {
      id: 1,
      title: 'Dummy 1',
      date: '13 Jan, 2027',
      link:
        'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    },
    {
      id: 2,
      title: ' Dummy 2',
      date: '13 Feb, 2027',
      link:
        'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    },
  ];
  dropdownIndex: number | null = null;
  expandedItemId: number | null = null;
  constructor(
    private confirmService: ConfirmService,
    public dialog: Dialog
  ) {}

  
  toggleDropdown(index: number): void {
    if (this.dropdownIndex === index) {
      this.dropdownIndex = null;
    } else {
      this.dropdownIndex = index;
    }
  }

  removeDocument(Id: number) {
    this.confirmService
      .confirm("Are you sure you want to remove this document?")
      .subscribe((response) => {
        if (response) {
          const data = {
            Id: Id,
          };

          // this.adminLocationService
          //   .removeLocationFromSpecialty(data)
          //   .subscribe((res: any) => {
          //     if (res.Success) {
          //       this.alertService.open({
          //         message: res.ResultText,
          //         type: 'success',
          //       });
          //       this.getLocationSpecialty();
          //     } else {
          //       this.alertService.open({
          //         message: res.ResultText,
          //         type: 'danger',
          //       });
          //     }
          //   });
        }
      });
  }

  addDocument() {
  }

   openAddDocument() {
      this.dialog.open(AddDashboardComponent, {
        width: '1000px',
        disableClose: false
            });
    }
  
}
