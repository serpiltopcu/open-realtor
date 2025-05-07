import { Injectable } from "@angular/core";
import { CustomHttpResponse, HttpService } from "@open-realtor/shared/http-client";
import { GetProfileResponse } from "./profile.response";
import { Observable } from "rxjs";
import { ChangePasswordRequest, UpdateProfileRequest } from "./profile.request";

@Injectable({ providedIn: 'root' })
export class ProfileApiService {
  constructor(
    private http: HttpService
  ) { }

  getUserProfile() {
    return this.http.get<CustomHttpResponse<GetProfileResponse>>(
      '/api/User/GetProfile'
    );
  }

  updateProfile(model: UpdateProfileRequest): Observable<CustomHttpResponse> {
    return this.http.post<
      CustomHttpResponse,
      UpdateProfileRequest>('/api/User/UpdateProfile', model);
  }

  changePassword(model: ChangePasswordRequest): Observable<CustomHttpResponse> {
    return this.http.post<
      CustomHttpResponse,
      ChangePasswordRequest>('/api/User/changePassword', model);
  }
}
