export interface ProfileModel {
    FirstName: string;
    LastName: string;
    Email: string;
    PhoneNumber: string;
    IsMailVerification:boolean;
    IsPhoneVerification:boolean;
}

export interface GetProfileResponse extends ProfileModel {
}