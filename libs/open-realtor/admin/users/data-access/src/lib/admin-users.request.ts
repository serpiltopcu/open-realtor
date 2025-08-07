export interface GetUserListRequestModel {
  Keyword?: string;
  Take?: number;
  Skip: number;
  Sort:string;
  Type:string;
  AllUsers:boolean;
}

