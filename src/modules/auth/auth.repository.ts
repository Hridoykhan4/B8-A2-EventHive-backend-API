import { pool } from "../../database";
import type {
  CreateUserInput,
  LoginUserInput,
  UserResponse,
} from "./auth.interface";

export interface LoginUserRecord {
  id: number;
  name: string;
  email: string;
  password: string;
  role: "attendee" | "organizer";
}

const findUserByEmail = async (email: string) => {
  const result = await pool.query<{ id: number; email: string }>(
    `SELECT id, email FROM users WHERE email = $1 LIMIT 1`,
    [email],
  );
  return result.rows[0] ?? null;
};

const insertUser = async (payload: CreateUserInput) => {
  const result = await pool.query<UserResponse>(
    `
            INSERT INTO users(name, email, password, role)
            VALUES ($1, $2, $3, $4)
            RETURNING id, name, email, role, created_at, updated_at
        `,
    [payload.name, payload.email, payload.password, payload.role],
  );
  return result.rows[0];
};

const findUserForLogin = async (
  payload: LoginUserInput,
): Promise<LoginUserRecord | null> => {
  const { email } = payload;
  const user = await pool.query<LoginUserRecord>(
    `
      SELECT id, name, email, password, role FROM users WHERE email=$1 LIMIT 1
    `,
    [email],
  );

  return user.rows[0] ?? null;
};

export const authRepository = {
  findUserByEmail,
  insertUser,
  findUserForLogin,
};
