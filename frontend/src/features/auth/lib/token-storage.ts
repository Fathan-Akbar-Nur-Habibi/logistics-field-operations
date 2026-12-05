const TOKEN_KEY = "logistics_access_token";

export const tokenStorage = {getToken(): string | null {
    if (typeof window === "undefined") {return null;
    }
    return window.sessionStorage.getItem(TOKEN_KEY);
  },

  setToken(token: string): void {if (typeof window === "undefined") {
      return;
    }
    window.sessionStorage.setItem(TOKEN_KEY, token);
  },

  removeToken(): void {if (typeof window === "undefined") {
      return;
    }
    window.sessionStorage.removeItem(TOKEN_KEY);
  },
  hasToken(): boolean {
    return this.getToken() !== null;
  },
};
