import { Injectable } from "@angular/core";
// import { CustomHttpResponse, HttpService } from   "@open-realtors/shared/http-client";
import { LoginRequest } from "./login.request";
import { LoginResponse } from "./login.response";
import { Observable } from "rxjs";

@Injectable({ providedIn: 'root' })
export class LoginApiService {
  constructor(
    // private http: HttpService
  ) {}

//   insertRegularPatient(
//     model: InsertPatientRequest
//   ): Observable<CustomHttpResponse<InsertRegularPatient>> {
//     return this.http.post<
//       CustomHttpResponse<InsertRegularPatient>,
//       InsertPatientRequest
//     >('/pm/api/Patient/InsertRegularPatient', model);
//   }

  login(credentials: LoginRequest): Observable<LoginResponse>
   {
    var response: LoginResponse = {
        token: 'asdasdasdasdasdasdqweww',
        user: {
          id: 1,
          name: "Serpil",
          email: "testmail@gmail.com",
        }
      };
  
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));

      return new Observable<LoginResponse>((observer) => {
        observer.next(response);
        observer.complete();
      });
    // return this.http.post('/api/login', credentials).pipe(
    //   tap((response: any) => {
    //     localStorage.setItem('token', response.token);
    //     localStorage.setItem('user', JSON.stringify(response.user));
    //     this.userService.setUser(response.user);
    //   })
    // );
  }

  setUserModel(name:string = 'Serpil', email:string = 'testmail@gmail.com') {
 
  }



  
}