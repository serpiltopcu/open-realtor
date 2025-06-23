interface User {
  DefaultLang: string;
  DefaultLangId: number;
  Email: string;
  Firstname: string;
  PhoneNumber: string;
  RedirectUrl: string;
  Surname: string;
}

export interface AuthorizeResponse {
  Token: string;
  TokenExpiration: string;
  RefreshToken: string;
  RefreshTokenExpiration: string;
  User: User;
}
