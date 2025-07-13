import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmEmailService } from '@open-realtor/confirm-email/data-access';

@Component({
    selector: 'app-confirm-email',
    templateUrl: './confirm-email.component.html'
})
export class ConfirmEmailComponent implements OnInit {
    statusMessage = 'Processing confirmation...';
    success = false;

    constructor(private confirmEmailService: ConfirmEmailService,
        private route: ActivatedRoute
    ) { }

    ngOnInit(): void {
        const token = this.route.snapshot.queryParamMap.get('token');

        if (token) {
            this.confirmEmailService.confirmEmail({ Code: token }).subscribe((res) => {
                if (res.Success) {
                    this.success = true;
                    this.statusMessage = 'Email successfully confirmed!';

                } else {
                    this.success = false;
                    this.statusMessage = 'Invalid or expired confirmation link.';
                }
            })

        }
    }
}
