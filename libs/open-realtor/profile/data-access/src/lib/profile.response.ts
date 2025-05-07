export interface ProfileModel {
    Name: string;
    Email: string;
    PhoneNumber: string;
    Id: number;
}

export interface GetProfileResponse extends ProfileModel {
}