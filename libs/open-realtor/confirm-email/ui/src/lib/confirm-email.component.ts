import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmEmailService } from '@open-realtor/confirm-email/data-access';

@Component({
  selector: 'app-confirm-email',
  templateUrl: './confirm-email.component.html',
})
export class ConfirmEmailComponent implements OnInit {
  statusMessage = 'Processing confirmation...';
  success = false;

  constructor(
    private confirmEmailService: ConfirmEmailService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const code = this.route.snapshot.queryParamMap.get('code');

    if (code) {
      this.confirmEmailService.confirmEmail({ Code: code }).subscribe((res) => {
        if (res.Success) {
          this.success = true;
          this.statusMessage = 'Email successfully confirmed!';
        } else {
          this.success = false;
          this.statusMessage = 'Invalid or expired confirmation link.';
        }
      });
    } else this.router.navigate(['/']);
  }
}
