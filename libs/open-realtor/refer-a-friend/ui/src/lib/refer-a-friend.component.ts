import { Component, OnDestroy, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import {
  ReferAFriendRequest,
  ReferAFriendService,
} from '@open-realtor/refer-a-friend/data-access';
import { Subject } from 'rxjs';
import { AuthService } from '@open-realtor/login/data-access';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-refer-a-friend',
  templateUrl: './refer-a-friend.component.html',
})
export class ReferAFriendComponent implements OnInit, OnDestroy {
  form!: FormGroup;

  loading = false;
  submitted = false;
  success = false;
  serverMessage: string | null = null;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private referralService: ReferAFriendService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group(
      {
        yourName: [
          (this.authService.getUserName() + ' ' + this.authService.getSurname()).trim(),
          [Validators.required, Validators.maxLength(100)],
        ],
        yourEmail: [
          this.authService.getUserEmail(),
          [
            Validators.required,
            Validators.email,
            Validators.pattern(EMAIL_REGEX),
          ],
        ],
        theirName: ['', [Validators.required, Validators.maxLength(100)]],
        theirEmail: [
          '',
          [
            Validators.required,
            Validators.email,
            Validators.pattern(EMAIL_REGEX),
          ],
        ],
      },
      {
        validators: [this.differentEmailsValidator('yourEmail', 'theirEmail')],
      }
    );

    if (this.form.get('yourName')?.value.trim()) {
      this.form.get('yourName')?.disable();
    }
    if (this.form.get('yourEmail')?.value) {
      this.form.get('yourEmail')?.disable();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  fc(path: string): AbstractControl | null {
    return this.form?.get(path) ?? null;
  }

  hasError(path: string, error: string): boolean {
    const c = this.fc(path);
    if (!c) return false;
    return !!(c.touched && c.errors?.[error]);
  }

  errorText(path: string): string | null {
    const c = this.fc(path);
    if (!c || !c.touched || !c.errors) return null;

    if (c.errors['required']) return 'This field is required.';
    if (c.errors['email'] || c.errors['pattern']) return 'Enter a valid email.';
    if (c.errors['maxlength'])
      return `Too long (max ${c.errors['maxlength'].requiredLength}).`;
    return null;
  }

  private differentEmailsValidator(a: string, b: string) {
    return (group: AbstractControl) => {
      const ca = group.get(a);
      const cb = group.get(b);
      if (!ca || !cb) return null;

      const va = (ca.value ?? '').toString().trim().toLowerCase();
      const vb = (cb.value ?? '').toString().trim().toLowerCase();

      if (va && vb && va === vb) {
        cb.setErrors({ ...(cb.errors ?? {}), sameEmail: true });
        return { sameEmail: true };
      } else {
        if (cb.errors?.['sameEmail']) {
          const { sameEmail, ...rest } = cb.errors;
          cb.setErrors(Object.keys(rest).length ? rest : null);
        }
        return null;
      }
    };
  }

  get sameEmailError(): boolean {
    const cb = this.fc('theirEmail');
    return !!(cb?.touched && cb?.errors?.['sameEmail']);
  }

  private buildPayload(): ReferAFriendRequest {
    const yourName = (this.fc('yourName')?.value ?? '').toString().trim();
    const yourEmail = (this.fc('yourEmail')?.value ?? '').toString().trim();
    const theirName = (this.fc('theirName')?.value ?? '').toString().trim();
    const theirEmail = (this.fc('theirEmail')?.value ?? '').toString().trim();

    return { yourName, yourEmail, theirName, theirEmail };
  }

  submit(): void {
    this.submitted = true;
    this.serverMessage = null;

    if (!this.form) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.buildPayload();

    if (payload.yourEmail.toLowerCase() === payload.theirEmail.toLowerCase()) {
      this.fc('theirEmail')?.setErrors({
        ...(this.fc('theirEmail')?.errors ?? {}),
        sameEmail: true,
      });
      return;
    }

    this.loading = true;

    this.referralService.referAFriend(payload).subscribe((res) => {
      this.loading = false;
      if (!res) return;

      if (res.Success) {
        this.serverMessage = 'Thanks! Invitation sent.';
        this.form.reset();
        this.submitted = false;
        this.success = true;
      } else {
        this.serverMessage = 'Could not send invitation.';
      }
    });
  }

  resetForm(): void {
    this.form?.reset();
    this.submitted = false;
    this.serverMessage = null;
  }

  /** Template’te submit butonunu disable etmek için */
  get canSubmit(): boolean {
    return !!this.form && this.form.valid && !this.loading;
  }
}
