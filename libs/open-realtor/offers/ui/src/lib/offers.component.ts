import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import { FormBuilder } from '@angular/forms';
import { GetOfferListRequest, GetOfferListResponseModel, OffersService } from '@open-realtor/offers/data-access';
import { AlertService } from '@open-realtor/shared/services/alert';

@Component({
  selector: 'app-offers',
  templateUrl: './offers.component.html',
})
export class DashboardOffersComponent implements OnInit, OnDestroy {
  dropdownIndex: number | null = null;
  expandedItemId: number | null = null;
  clickListener!: (event: MouseEvent) => void;
  list: GetOfferListResponseModel[] = [];

  constructor(
    private confirmService: ConfirmService,
    private offersService: OffersService,
    private alertService: AlertService,
  ) { }

  ngOnInit(): void {
    this.getList();
    this.clickListener = this.handleOutsideClick.bind(this);
    document.addEventListener('click', this.clickListener);
  }

  ngOnDestroy(): void {
    document.removeEventListener('click', this.clickListener);
  }


  handleOutsideClick(event: MouseEvent): void {
    const dropdowns = document.querySelectorAll('.dropdown-container'); // sınıf adı örnek
    let clickedInside = false;

    dropdowns.forEach((dropdown) => {
      if (dropdown.contains(event.target as Node)) {
        clickedInside = true;
      }
    });

    if (!clickedInside) {
      this.dropdownIndex = null;
    }
  }

  getList() {
    const request = {
      skip: 0,
      take: 10,
    } as GetOfferListRequest;

    this.offersService.getList(request).subscribe((res) => {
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

  removeOffer(Id: number) {
    this.confirmService
      .confirm("Are you sure you want to remove this offer?")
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


  toggleAccordion(id: number) {
    this.expandedItemId = this.expandedItemId === id ? null : id;
    document.querySelectorAll('.accordion-button').forEach(button => {
      button.classList.add('collapsed');
    });

    let accordionButton = document.querySelector('.accordion-button[id="' + id + '"]');
    if (accordionButton) {
      if (this.expandedItemId === id) {
        accordionButton.classList.remove('collapsed');
      }
    }
  }

  toggleDropdown(index: number): void {

    if (this.dropdownIndex === index) {
      this.dropdownIndex = null;
    } else {

      this.dropdownIndex = index;
    }
  }
}
