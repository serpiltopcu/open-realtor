import { Component, OnInit } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { AlertService } from '@open-realtor/shared/services/alert';
import { AuthService, UserModel } from '@open-realtor/login/data-access';
import { ProfileService, UpdateProfileRequest } from '@open-realtor/open-realtor/profile/data-access/src';

@Component({
  selector: 'app-profile',
  templateUrl: './dashboard-profile.component.html',
})
export class DashboardProfileComponent implements OnInit {

  form: any;

  constructor(
    private fb: FormBuilder,
    public alertService: AlertService,
    private profileService: ProfileService,
    private authService: AuthService,
  ) { }

  ngOnInit(): void {
    this.form = this.fb.group({
      Name: '',
      Email: '',
      PhoneNumber: null
    });
    this.getProfile();
  }

  update() {
    var model = {
      Name: this.form.get('Name')?.value,
      Email: this.form.get('Email')?.value,
      PhoneNumber: this.form.get('PhoneNumber')?.value,
    } as UpdateProfileRequest;

    this.profileService.updateProfile(model).subscribe((res) => {
      if (res.Success) {
        let cookieModel = {
          User: {
            Name: model.Name,
            Id: Number(this.authService.getUserId())
          },
          Token: this.authService.getAccessToken()
        } as UserModel;

        this.authService.setCookies(cookieModel);
        this.alertService.open({
          message: 'Profile loaded successfully',
          type: 'success',
        });
      } else {
        this.alertService.open({
          message: res.ResultText,
          type: 'warning',
        });
      }
    }
    );

  }

  getProfile() {
    this.profileService.getUserProfile().subscribe((res) => {
      this.form.patchValue(res.Result);
    }
    );
  }

  formatPhone(event: any): void {
    let input = event.target.value;

    input = input.replace(/[^0-9+]/g, '');

    const plusIndex = input.indexOf('+');
    if (plusIndex > 0) {
      input = input.replace(/\+/g, '');
      input = '+' + input;
    } else if (plusIndex === -1) {
      input = '+' + input;
    }

    this.form.get('PhoneNumber')?.setValue(input, { emitEvent: false });
  }
}
