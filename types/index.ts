export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface UserSession {
  id: string;
  email: string;
}

export type Nullable<T> = T | null;
