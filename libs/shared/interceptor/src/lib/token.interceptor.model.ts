interface User {
  DefaultLang: string;
  DefaultLangId: number;
  Email: string;
  Firstname: string;
  Middlename: string;
  PersonnelCode: string;
  PhoneNumber: string;
  PhonePrefix: string;
  RedirectUrl: string;
  Surname: string;
  Username: string;
  Initials: string;
}

export interface AuthorizeResponse {
  Token: string;
  TokenExpiration: string;
  RefreshToken: string;
  RefreshTokenExpiration: string;
  User: User;
}
