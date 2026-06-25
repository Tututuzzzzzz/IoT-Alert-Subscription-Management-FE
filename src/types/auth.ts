export interface AuthResponse {
  id: number;
  token: string;
  username: string;
  email: string;
  role: string;
}

export interface UserState {
  id: number | null;
  username: string | null;
  email: string | null;
  role: string | null;
  token: string | null;
}
