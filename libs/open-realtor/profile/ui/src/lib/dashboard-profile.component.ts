import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from '@open-realtor/shared/services/alert';
import { AuthService, UserModel } from '@open-realtor/login/data-access';
import { ProfileService, UpdateProfileRequest } from '@open-realtor/open-realtor/profile/data-access/src';
import { loadingFor } from '@ngneat/loadoff';

@Component({
  selector: 'app-profile',
  templateUrl: './dashboard-profile.component.html',
  styles: [`.fa-green { color: green; } .error-text{color:red}`]
})
export class DashboardProfileComponent implements OnInit {

  form!: FormGroup;
  loader = loadingFor('update');
  IsPhoneVerification = false;
  IsMailVerification = false;
  showMailAlert =true;
  showPhoneAlert =true;

  constructor(
    private fb: FormBuilder,
    public alertService: AlertService,
    private profileService: ProfileService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.initializeForm();
    this.getProfile();
  }

  initializeForm(): void {
    this.form = this.fb.group({
      Name: ['', [Validators.required, Validators.maxLength(50)]],
      LastName: ['', [Validators.required, Validators.maxLength(50)]],
      Email: ['', [Validators.required, Validators.email]],
      PhoneNumber: [
        { value: '', disabled: this.IsPhoneVerification },
        [Validators.required, Validators.pattern(/^\d{10}$/)]
      ],
       Address: ['', [Validators.maxLength(100)]],
    });
  }

  update(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.alertService.open({ message: 'Please fill in the required fields correctly.', type: 'warning' });
      return;
    }

    const model = {
      FirstName: this.form.get('Name')?.value,
      LastName: this.form.get('LastName')?.value,
      Email: this.form.get('Email')?.value,
      PhoneNumber: this.form.get('PhoneNumber')?.value,
      Address: this.form.get('Address')?.value,
    } as UpdateProfileRequest;

    this.profileService.updateProfile(model)
      .pipe(this.loader.update.track())
      .subscribe((res) => {
        if (res.Success) {
          const userModel = {
            User: {
              Name: `${model.FirstName ?? ''} ${model.LastName ?? ''}`.trim(),
              Id: Number(this.authService.getUserId()),
              Email : model.Email,
              PhoneNumber : model.PhoneNumber
            },
            Token: this.authService.getAccessToken()
          }  as UserModel;

          this.authService.setCookies(userModel);
          this.alertService.open({ message: 'Profile updated successfully', type: 'success' ,isOpenDialog:true });
        } else {
          this.alertService.open({ message: res.ResultText, type: 'warning' });
        }
      });
  }

  getProfile(): void {
    this.profileService.getUserProfile().subscribe((res) => {
      if (res?.Result) {
        this.form.patchValue(res.Result);

        this.IsMailVerification = res.Result.IsMailVerification;
        this.IsPhoneVerification = res.Result.IsPhoneVerification;

        const phoneControl = this.form.get('PhoneNumber');
        if (this.IsPhoneVerification) {
          phoneControl?.disable();
        } else {
          phoneControl?.enable();
        }
      }
    });
  }

  closeAlert(type:string) {
  if(type == 'mail')
  {
this.showMailAlert =false;
  }else{
this.showPhoneAlert =false;
  }
}
}
