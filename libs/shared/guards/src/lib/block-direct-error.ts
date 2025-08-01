import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';

@Injectable({
    providedIn: 'root'
})
export class BlockDirectErrorGuard implements CanActivate {
    constructor(private router: Router) { }

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
        const navigation = this.router.getCurrentNavigation();
        const navState = navigation?.extras?.state as { [key: string]: any } | undefined;

        const isRedirected = !!navState?.['fromApp'];
        if (!isRedirected) {
            this.router.navigate(['/']); 
            return false;
        }

        return true;
    }

}
