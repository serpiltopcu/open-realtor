import { Injectable } from "@angular/core";

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private user: any = null;

  
  setUser(userData: any) {
    this.user = userData;
  }

  getUser() {
    return this.user;
  }

  getUserId(): number {
    return this.user?.id;
  }

  getUserName(): string {
    return this.user?.name;
  }

  isAuthenticated(): boolean {
    return !!this.user;
  }

  logout() {
    this.user = null;
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }

  clear() {
    this.user = null;
    
  }
}