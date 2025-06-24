export interface UpdateProfileRequest {
    FirstName: string;
    LastName: string;
    Email: string;
    PhoneNumber: string;
    Id: number;
}

export interface ChangePasswordRequest {
    CurrentPassword: string;
    NewPassword: string;
}