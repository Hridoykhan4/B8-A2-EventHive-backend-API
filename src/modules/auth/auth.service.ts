import bcrypt from "bcryptjs";
import AppError from "../../utils/AppError";
import type {
  SignupPayload,
  UserRole,
  CreateUserInput,
} from "./auth.interface";
import { authRepository } from "./auth.repository";


const ALLOWED_ROLES: UserRole[] = ["attendee", "organizer"];
const createUserIntoDB = async (payload: SignupPayload) => {
  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email =
    typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const password = typeof payload.password === "string" ? payload.password : "";

  if (!name || !email || !password) {
    throw new AppError(400, "Name, email, and password are required");
  }

  let role: UserRole = "attendee";

  if (payload.role !== undefined) {
    if (
      typeof payload.role !== "string" ||
      !ALLOWED_ROLES.includes(payload.role as UserRole)
    ) {
      throw new AppError(400, "Role must be either attendee or organizer");
    }
    role = payload.role as UserRole;
  }
  
 const existingUser = await authRepository.findUserByEmail(email);
 if (existingUser) {
   throw new AppError(409, "Email is already registered");
 }

  const hashedPassword = await bcrypt.hash(password, 10);

  const userInput: CreateUserInput = {
    name,
    email,
    password: hashedPassword,
    role,
  };
  const createdUser = await authRepository.insertUser(userInput);
  return createdUser;
};

export const authService = {
  createUserIntoDB,
};
