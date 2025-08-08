import {
  Component,
  HostListener,
  OnDestroy,
  OnInit,
  Renderer2,
} from '@angular/core';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import { AlertService } from '@open-realtor/shared/services/alert';
import { Dialog } from '@angular/cdk/dialog';
import {
  GetUserListResponse,
  AdminUsersService,
  GetUserListRequestModel,
  SendSpecialMailPageModel,
} from '@open-realtor/admin/users/data-access';
import { FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged, filter } from 'rxjs';
import { SendSpecialMailComponent } from './send-special-mail/send-special-mail.component';

@Component({
  selector: 'app-admin-user-list',
  templateUrl: './admin-user-list.component.html',
  styles: [
    `
      .active {
        color: green;
      }
      .passive {
        color: red;
      }
    `,
  ],
})
export class AdminUserListComponent implements OnInit {
  list!: GetUserListResponse[];
  keyword = new FormControl('');
  userFilterValue: boolean = true;

  currentPage: number = 1;
  pageSize: number = 10;
  totalCount: number = 0;

  sortField: string = 'Id';
  sortDirection: 'asc' | 'desc' = 'asc';
  dropdownIndex: number | null = null;

  constructor(
    private adminUsersService: AdminUsersService,
    private alertService: AlertService,
    private dialog: Dialog
  ) {}

  ngOnInit(): void {
    this.getList();

    this.keyword.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        filter((value): value is string => !!value && value.length >= 3)
      )
      .subscribe((value) => {
        this.currentPage = 1;
        this.getList(value);
      });
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.getList(this.keyword.value ?? '');
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.getList(this.keyword.value ?? '');
  }

  onSortChange(field: string): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.getList(this.keyword.value ?? '');
  }

  getList(search?: string): void {
    const skip = (this.currentPage - 1) * this.pageSize;

    const model: GetUserListRequestModel = {
      Keyword: search,
      AllUsers: this.userFilterValue,
      Skip: skip,
      Take: this.pageSize,
      Sort: this.sortDirection,
      Type: this.sortField,
    };

    this.adminUsersService.getList(model).subscribe((res) => {
      if (res.Success) {
        this.list = res.Result;
        this.totalCount = res.TotalCount || 0;
      } else {
        this.list = [];
        this.totalCount = 0;
        this.alertService.open({
          message: res.ResultText,
          type: 'warning',
        });
      }
    });
  }

  formatPhoneNumber(phone: string | null | undefined): string {
    if (!phone) return '';

    const cleaned = phone.replace(/\D/g, '');

    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }

    return phone;
  }

  toggleDropdown(index: number): void {
    if (this.dropdownIndex === index) {
      this.dropdownIndex = null;
    } else {
      this.dropdownIndex = index;
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    if (!target.closest('.action-dots')) {
      this.dropdownIndex = null;
    }
  }

  openSendMail(Id: number, mail: string) {
    var dialogRef = this.dialog.open(SendSpecialMailComponent, {
      width: '1000px',
      disableClose: false,
      data: {
        UserId: Id,
        Mail: mail,
      } as SendSpecialMailPageModel,
    });

    dialogRef.closed.subscribe((result) => {
      if (result === 'submit') {
        this.getList();
      }
    });
  }
}
