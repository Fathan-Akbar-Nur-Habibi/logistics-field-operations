import { apiRequest } from "./api-client";

export const http = {
  get<T>(endpoint: string, options?: RequestInit) {
    return apiRequest<T>(endpoint, {...options,method: "GET",
    });
  },

  post<T>(endpoint: string, body?: unknown, options?: RequestInit) {
    return apiRequest<T>(endpoint, {...options,method: "POST",body,
    });
  },

  put<T>(endpoint: string, body?: unknown, options?: RequestInit) {
    return apiRequest<T>(endpoint, {...options, method: "PUT",
      body,
    });
  },

  patch<T>(endpoint: string, body?: unknown, options?: RequestInit) {
    return apiRequest<T>(endpoint, {
      ...options,
      method: "PATCH",
      body,
    });
  },

  delete<T>(endpoint: string, options?: RequestInit) {
    return apiRequest<T>(endpoint, {
      ...options,
      method: "DELETE",
    });
  },
};
