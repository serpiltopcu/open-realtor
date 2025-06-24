export interface ProfileModel {
    FirstName: string;
    LastName: string;
    Email: string;
    PhoneNumber: string;
}

export interface GetProfileResponse extends ProfileModel {
}