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
  Code: string;
  Type: string;
}

export enum ProviderTypeKeyModel {
  Gmail = 'Gmail',
  Facebook = 'Facebook'
}

export enum RoleTypeKeyModel {
  Admin = 'A',
  Customer = 'C'
}

export interface SendPasswordResetRequest {
  Email: string;
}

export interface FacebookLoginRequest {
  Code: string;
}