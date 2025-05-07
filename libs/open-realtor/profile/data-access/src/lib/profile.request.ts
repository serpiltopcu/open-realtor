
export interface UpdateProfileRequest {
    Name: string;
    Email: string;
    PhoneNumber: string;
    Id: number;
}

export interface ChangePasswordRequest {
    CurrentPassword: string;
    NewPassword: string;
}