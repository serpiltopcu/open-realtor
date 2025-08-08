export interface GetUserListRequestModel {
  Keyword?: string;
  Take?: number;
  Skip: number;
  Sort:string;
  Type:string;
  AllUsers:boolean;
}

export interface SendSpecialMailReuqestModel {
  UserId:number;
  Mail:string;
  Subject:string;
  Body:string;

}

