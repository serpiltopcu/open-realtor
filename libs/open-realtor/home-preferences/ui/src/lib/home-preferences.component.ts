import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { ConfirmService } from '@open-realtor/shared/services/confirm';
import { FormBuilder } from '@angular/forms';
import { GetOfferListResponseModel } from '@open-realtor/offers/data-access';

@Component({
  selector: 'app-home-preferences',
  templateUrl: './home-preferences.component.html',
})
export class DashboardHomePreferencesComponent implements OnInit, OnDestroy {
  datas!: GetOfferListResponseModel[];
  dropdownIndex: number | null = null;
  expandedItemId: number | null = null;
  clickListener!: (event: MouseEvent) => void;

  short = [
    { value: '1', label: 'Price Low' }, { value: '2', label: 'Price High' }
  ];


  constructor(
    private confirmService: ConfirmService
  ) { }

  ngOnInit(): void {
    this.getOfferList();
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

  getOfferList() {

    this.datas = [
      {
        Id: "1",
        PropertyAddress: " 236 River Road, Wayland",
        PurchasePrice: 910000,
        OfferValidityDate: '13 Jan, 2023',
        CreatedDate: '13 Jan, 2023',
        Status: 'Pending',
        List: [
          {
            Id: "1",
            PurchasePrice: 910000,
            OfferValidityDate: '13 Jan, 2023',
            CreatedDate: '13 Jan, 2023',
            Status: 'Pending'
          },
          {
            Id: "2",
            PurchasePrice: 900000,
            OfferValidityDate: '10 Feb, 2023',
            CreatedDate: '10 Feb, 2023',
            Status: 'Processing'
          }
        ]
      },
      {
        Id: "22",
        PropertyAddress: " 2 Wall Road, Wayland",
        PurchasePrice: 70000,
        OfferValidityDate: '20 Marc, 2023',
        CreatedDate: '13 Jan, 2023',
        Status: 'Draft',
        List: [
          {
            Id: "22",
            PurchasePrice: 910000,
            OfferValidityDate: '20 Marc, 2023',
            CreatedDate: '13 Jan, 2023',
            Status: 'Draft'
          }
        ]
      }
    ];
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
