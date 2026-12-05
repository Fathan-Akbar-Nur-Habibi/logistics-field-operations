export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface UserLoginResponse {
  id: string;
  username: string;
  email: string;
  fullName: string;
  roles: string[];
  permissions: string[];
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
  user: UserLoginResponse;
}

export interface AuthResult<T> {
  isSuccess: boolean;
  message: string;
  data: T | null;
}

export interface CurrentUserResponse {
  isSuccess: boolean;
  message: string;
  data: UserLoginResponse;
}
