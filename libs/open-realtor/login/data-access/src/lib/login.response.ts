export interface UserModel {
    Token: string;
    RefreshToken: string;
    User: {
        Id: number;
        Name: string;
        Email: string;
        PhoneNumber?:string;
        RoleType:string;
    };
}  

export interface LoginResponse extends UserModel {
   
}  

export interface RequestResponse extends UserModel {
   
} 