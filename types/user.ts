export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: "admin" | "customer";
  avatar?: string;
  phone?: string;
  country?: string;
  totalOrders?: number;
  totalSpent?: number;
  joinedAt: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  newsletterOptIn?: boolean;
}
