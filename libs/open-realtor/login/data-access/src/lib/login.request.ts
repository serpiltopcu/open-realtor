export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
    password: string;
    email: string;
    name: string;
}