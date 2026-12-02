import apiClient from "./apiClient";
import { UserProfile, AuthResponse, LoginFormData, RegisterFormData } from "@/types/user";

export const ADMIN_SESSION_COOKIE = "pc_admin_auth";
export const ADMIN_SESSION_TOKEN = "pc_admin_verified_v2";
export const DEMO_ADMIN_EMAIL = "admin@gmail.com";
export const DEMO_ADMIN_PASSWORD = "admin123";

function setAdminCookie(token: string) {
  if (typeof document !== "undefined") {
    document.cookie = `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(token)}; path=/; samesite=lax`;
  }
}

function getAdminCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split(";")
    .map((row) => row.trim())
    .find((row) => row.startsWith(`${ADMIN_SESSION_COOKIE}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}

function clearAdminCookie() {
  if (typeof document !== "undefined") {
    document.cookie = `${ADMIN_SESSION_COOKIE}=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; samesite=lax`;
    // Also clear any legacy cookie from previous sessions
    document.cookie = `admin_session=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; samesite=lax`;
  }
}

export const authService = {
  /**
   * Dedicated Admin Login with fixed credential verification.
   */
  async loginAdmin(email: string, password: string): Promise<AuthResponse> {
    const cleanEmail = email.trim().toLowerCase();

    if (
      cleanEmail === DEMO_ADMIN_EMAIL &&
      password === DEMO_ADMIN_PASSWORD
    ) {
      const adminUser: UserProfile = {
        id: "usr_admin_01",
        name: "Emran Hasan (Admin)",
        email: DEMO_ADMIN_EMAIL,
        role: "admin",
        avatar:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
        phone: "+880 1700-000000",
        country: "Bangladesh",
        totalOrders: 0,
        totalSpent: 0,
        joinedAt: "November 2026",
      };

      const token = ADMIN_SESSION_TOKEN;
      const response: AuthResponse = { token, user: adminUser };

      if (typeof window !== "undefined") {
        localStorage.setItem("auth_token", token);
        localStorage.setItem("auth_user", JSON.stringify(adminUser));
        setAdminCookie(token);
      }

      return response;
    }

    throw new Error("INVALID_CREDENTIALS");
  },

  /**
   * Log in storefront user using credentials.
   */
  async login(data: LoginFormData): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>("/auth/login", data);
      if (typeof window !== "undefined") {
        localStorage.setItem("auth_token", response.data.token);
        localStorage.setItem("auth_user", JSON.stringify(response.data.user));
        if (response.data.user.role === "admin") {
          setAdminCookie(ADMIN_SESSION_TOKEN);
        } else {
          clearAdminCookie();
        }
      }
      return response.data;
    } catch {
      const cleanEmail = data.email.trim().toLowerCase();
      const isAdmin =
        cleanEmail === DEMO_ADMIN_EMAIL &&
        data.password === DEMO_ADMIN_PASSWORD;

      const mockUser: UserProfile = {
        id: `usr_${Date.now()}`,
        name: isAdmin
          ? "Emran Hasan (Admin)"
          : data.email.split("@")[0].replace(".", " "),
        email: data.email,
        role: isAdmin ? "admin" : "customer",
        avatar:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop",
        phone: "+47 77 60 40 00",
        country: "Norway",
        totalOrders: 3,
        totalSpent: 1890,
        joinedAt: "November 2026",
      };

      const token = isAdmin
        ? ADMIN_SESSION_TOKEN
        : `mock_jwt_token_${Date.now()}`;
      const mockResponse: AuthResponse = { token, user: mockUser };

      if (typeof window !== "undefined") {
        localStorage.setItem("auth_token", token);
        localStorage.setItem("auth_user", JSON.stringify(mockUser));
        if (isAdmin) {
          setAdminCookie(ADMIN_SESSION_TOKEN);
        } else {
          clearAdminCookie();
        }
      }

      return mockResponse;
    }
  },

  /**
   * Register new account.
   */
  async register(data: RegisterFormData): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>("/auth/register", data);
      if (typeof window !== "undefined") {
        localStorage.setItem("auth_token", response.data.token);
        localStorage.setItem("auth_user", JSON.stringify(response.data.user));
        if (response.data.user.role === "admin") {
          setAdminCookie(ADMIN_SESSION_TOKEN);
        } else {
          clearAdminCookie();
        }
      }
      return response.data;
    } catch {
      const mockUser: UserProfile = {
        id: `usr_${Date.now()}`,
        name: data.name,
        email: data.email,
        role: "customer",
        avatar:
          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop",
        country: "United States",
        totalOrders: 0,
        totalSpent: 0,
        joinedAt: "Today",
      };

      const mockResponse: AuthResponse = {
        token: `mock_jwt_token_${Date.now()}_nordic`,
        user: mockUser,
      };

      if (typeof window !== "undefined") {
        localStorage.setItem("auth_token", mockResponse.token);
        localStorage.setItem("auth_user", JSON.stringify(mockUser));
        clearAdminCookie();
      }

      return mockResponse;
    }
  },

  /**
   * Get current stored user
   */
  getCurrentUser(): UserProfile | null {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem("auth_user");
    if (!stored) return null;
    try {
      return JSON.parse(stored) as UserProfile;
    } catch {
      return null;
    }
  },

  /**
   * Verify active admin session (validates cookie token + admin user role)
   */
  isAdminAuthenticated(): boolean {
    if (typeof window === "undefined") return false;
    const cookieToken = getAdminCookie();
    const user = this.getCurrentUser();
    return cookieToken === ADMIN_SESSION_TOKEN && user?.role === "admin";
  },

  /**
   * Log out
   */
  logout(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token");
      localStorage.removeItem("auth_user");
      clearAdminCookie();
    }
  },
};
