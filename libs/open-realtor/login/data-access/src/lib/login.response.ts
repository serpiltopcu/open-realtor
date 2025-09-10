export interface UserModel {
    Token: string;
    RefreshToken: string;
    User: {
        Id: number;
        Name: string;
        SurName: string;
        Email: string;
        PhoneNumber?:string;
        RoleType:string;
    };
}  

export interface LoginResponse extends UserModel {
   
}  

export interface RequestResponse extends UserModel {
   
} 

export interface GetProfileResponse {
    FirstName: string;
    LastName: string;
    Email: string;
    PhoneNumber: string;
    Address: string;
    IsMailVerification:boolean;
    IsPhoneVerification:boolean;
}