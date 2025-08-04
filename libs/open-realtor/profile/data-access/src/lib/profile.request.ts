export interface UpdateProfileRequest {
    FirstName: string;
    LastName: string;
    Email: string;
    PhoneNumber: string;
    Address: string;
    Id: number;
}

export interface ChangePasswordRequest {
    CurrentPassword: string;
    NewPassword: string;
}

export interface SendConfirmEmailRequest{
    Email:string;
}