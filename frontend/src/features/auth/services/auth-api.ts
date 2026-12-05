import { http } from "@/lib/api/http";

import type {AuthResult,LoginRequest,LoginResponse,CurrentUserResponse,
} from "../types/auth";

export const authApi = {login(request: LoginRequest) {
    return http.post<AuthResult<LoginResponse>>(
      "api/auth/login",request
    );
  },

  getCurrentUser() {
    return http.get<CurrentUserResponse>("api/auth/me");
  },
};
