export interface UserModel {
    Token: string;
    User: {
        Id: number;
        Name: string;
        Email: string;
        PhoneNumber:string;
    };
}  

export interface LoginResponse extends UserModel {
   
}  

export interface RequestResponse extends UserModel {
   
} 