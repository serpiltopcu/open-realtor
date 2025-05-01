import { HttpContextToken } from '@angular/common/http';

export const DISABLE_INTERCEPTOR = new HttpContextToken<boolean>(() => false);
export const DISABLE_AUTHORIZATION = new HttpContextToken<boolean>(() => false);
