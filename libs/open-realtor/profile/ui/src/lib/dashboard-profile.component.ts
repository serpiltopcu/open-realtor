import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { loadingFor } from '@ngneat/loadoff';
import { AuthService, UserModel } from '@open-realtor/login/data-access';
import {
  ProfileService,
  UpdateProfileRequest,
} from '@open-realtor/open-realtor/profile/data-access/src';
import {
  DashboardCommonMethodService,
  DialogService,
} from '@open-realtor/shared/common-methods/src';
import { AlertService } from '@open-realtor/shared/services/alert';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-profile',
  templateUrl: './dashboard-profile.component.html',
  styles: [
    `
      .fa-green {
        color: green;
      }
      .error-text {
        color: red;
      }
    `,
  ],
})
export class DashboardProfileComponent implements OnInit, OnDestroy {
  // refreshService.refresh$ için abonelik
  private refreshSubscription = new Subscription();
  form!: FormGroup;
  
  // loadoff ile API çağrılarını izliyoruz.
  loader = loadingFor('update', 'sendConfirmEmail', 'getProfile'); 

  IsPhoneVerification = false;
  IsMailVerification = false;
  showMailAlert = true;
  showPhoneAlert = true;
  
  constructor(
    private fb: FormBuilder,
    private profileService: ProfileService,
    private authService: AuthService,
    private dialogService: DialogService,
    private refreshService: DashboardCommonMethodService,
    public alertService: AlertService
  ) {}

  ngOnInit(): void {
    // Profil yenileme olayına abone ol
    this.refreshSubscription = this.refreshService.refresh$.subscribe(() => {
      this.getProfile();
    });

    this.initializeForm();
    this.getProfile();
  }

  ngOnDestroy() {
    // Aboneliği temizle
    this.refreshSubscription.unsubscribe();
  }

  initializeForm(): void {
    this.form = this.fb.group({
      Name: ['', [Validators.required, Validators.maxLength(50)]],
      LastName: ['', [Validators.required, Validators.maxLength(50)]],
      // Mail ve Telefonun başlangıçta 'disabled' olmaması için sadece değer atıyoruz.
      Email: ['', [Validators.required, Validators.email]], 
      PhoneNumber: [
        '', // Başlangıçta boş string, disabled özelliği getProfile'da yönetilecek
        [Validators.required,Validators.pattern(/^\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{4}$/) ],
      ],
      Address: ['', [Validators.maxLength(100)]],
    });
  }

  /**
   * API'den kullanıcı profilini getirir ve formu günceller.
   * UYARI ÇÖZÜMÜ: IsMailVerification ve IsPhoneVerification durumuna göre
   * form kontrolünün kendisini enable/disable ediyoruz.
   */
  getProfile(): void {
    this.profileService
      .getUserProfile()
      .pipe(this.loader.getProfile.track())
      .subscribe({
        next: (res) => {
          if (res?.Result) {
            this.form.patchValue(res.Result);

            this.IsMailVerification = res.Result.IsMailVerification;
            this.IsPhoneVerification = res.Result.IsPhoneVerification;

            const emailControl = this.form.get('Email');
            const phoneControl = this.form.get('PhoneNumber');

            // HATA ÇÖZÜMÜ: Form kontrolünü doğrudan disable etme
            if (this.IsMailVerification) {
              emailControl?.disable();
            } else {
              emailControl?.enable();
            }

            // HATA ÇÖZÜMÜ: Form kontrolünü doğrudan disable etme
            if (this.IsPhoneVerification) {
              phoneControl?.disable();
            } else {
              phoneControl?.enable();
            }
          }
        },
        error: (err) => {
          console.error('Profile fetch failed:', err);
          this.alertService.open({
            message: 'An error occurred while loading profile data.',
            type: 'danger',
          });
        },
      });
  }


  update(): void {
    
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.alertService.open({
        message: 'Please fill in the required fields correctly.',
        type: 'warning',
      });
      return;
    }

    const formValues = this.form.getRawValue(); 

    const model = {
      FirstName: formValues.Name,
      LastName: formValues.LastName,
      Email: formValues.Email,
      PhoneNumber: formValues.PhoneNumber,
      Address: formValues.Address,
    } as UpdateProfileRequest;

    this.profileService
      .updateProfile(model)
      .pipe(this.loader.update.track())
      .subscribe({
        next: (res) => {
          if (res.Success) {
            const userModel = {
              User: {
                Name: `${model.FirstName ?? ''} ${model.LastName ?? ''}`.trim(),
                Id: Number(this.authService.getUserId()),
                Email: model.Email,
                PhoneNumber: model.PhoneNumber,
              },
              Token: this.authService.getAccessToken(),
            } as UserModel;

            this.authService.setCookies(userModel);
            this.alertService.open({
              message: 'Profile updated successfully',
              type: 'success',
              isOpenDialog: true,
            });
          } else {
            this.alertService.open({ message: res.ResultText, type: 'warning' });
          }
        },
        error: (err) => {
          console.error('Profile update failed:', err);
          this.alertService.open({
            message: 'An error occurred while updating the profile.',
            type: 'danger',
          });
        },
      });
  }

  sendEmailVerification() {
    const email = this.form.getRawValue().Email; 
    
    if (!email) {
      this.alertService.open({
        message: 'Email address is required.',
        type: 'warning',
      });
      return;
    }

    this.profileService
      .sendConfirmEmail({ Email: email })
      .pipe(this.loader.sendConfirmEmail.track())
      .subscribe({
        next: (res) => {
          if (res.Success) {
            this.alertService.open({
              message:
                'A verification code has been sent to your email address. Check your inbox (and spam folder) to proceed.',
              type: 'success',
              isOpenDialog: true,
            });
            this.showMailAlert = false;
          } else {
            this.alertService.open({ message: res.ResultText, type: 'warning' });
          }
        },
        error: (err) => {
          console.error('Email verification failed:', err);
          this.alertService.open({
            message: 'An error occurred while sending the verification email.',
            type: 'danger',
          });
        },
      });
  }

  sendPhoneVerification() {
    const phone = this.form.getRawValue().PhoneNumber;

    if (!phone) {
      this.alertService.open({
        message: 'Phone number is required.',
        type: 'warning',
      });
      return;
    }

    this.dialogService.openPhoneVerification(() => {
      this.getProfile();
    }, phone);
  }

  closeAlert(type: 'mail' | 'phone') {
    if (type === 'mail') {
      this.showMailAlert = false;
    } else {
      this.showPhoneAlert = false;
    }
  }
}