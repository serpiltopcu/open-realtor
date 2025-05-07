import { CustomHttpResponse } from "@open-realtor/shared/http-client";
import { Injectable } from "@angular/core";
import { jwtDecode } from "jwt-decode";
import { AuthService } from "@open-realtor/login/data-access";
import { Observable, Subject, takeUntil } from "rxjs";
import { ProfileApiService } from "./profile.api.service";
import { GetProfileResponse } from "./profile.response";
import { ChangePasswordRequest, UpdateProfileRequest } from "./profile.request";


@Injectable()
export class ProfileService {
    destroy$: Subject<boolean> = new Subject<boolean>();

    constructor(
        private profileApiService: ProfileApiService
    ) { }

    getUserProfile(
    ): Observable<CustomHttpResponse<GetProfileResponse>> {
       return this.profileApiService.getUserProfile()
       .pipe(takeUntil(this.destroy$));
    }

    updateProfile(model: UpdateProfileRequest
    ): Observable<CustomHttpResponse> {
       return this.profileApiService.updateProfile(model)
       .pipe(takeUntil(this.destroy$));
    }

    changePassword(model: ChangePasswordRequest
    ): Observable<CustomHttpResponse> {
       return this.profileApiService.changePassword(model)
       .pipe(takeUntil(this.destroy$));
    }
}