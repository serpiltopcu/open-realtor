export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
    password: string;
    email: string;
    name: string;
}

export interface LoginWithProviderRequest {
    IdToken:string;
ProviderTypeKey:string;
}

export enum ProviderTypeKeyModel{
  Gmail='Gmail',
  Facebook='Facebook'
}

export interface SendPasswordResetRequest{
  Email: string;
}

export interface FacebookLoginRequest{
  Code: string;
}