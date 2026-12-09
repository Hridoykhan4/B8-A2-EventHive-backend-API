export type UserRole = "attendee" | "organizer";

export interface SignupPayload {
  name?: unknown;
  email?: unknown;
  password?: unknown;
  role?: unknown;
}

export interface LoginPayload {
  email?: unknown,
  password?: unknown
}

export interface LoginUserInput {
  email: string,
  password: string
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string; 
  role: UserRole;
}
export interface UserResponse {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string | Date;
  updated_at: string | Date;
}