import bcrypt from "bcryptjs";
import AppError from "../../utils/AppError";
import type {
  SignupPayload,
  UserRole,
  CreateUserInput,
  LoginPayload,
} from "./auth.interface";
import { authRepository } from "./auth.repository";
import { jwtHelpers } from "../../utils/jwtHelpers";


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

const loginUserIntoDB = async (payload: LoginPayload) => {
     const email =
       typeof payload.email === "string"
         ? payload.email.trim().toLowerCase()
         : "";
     const password =
       typeof payload.password === "string" ? payload.password : "";

     if ( !email || !password) {
       throw new AppError(400, "Email, and password are required");
     }

     const user = await authRepository.findUserForLogin({email, password})

       if (user.rowCount === 0) {
         throw new Error("Invalid Credentials");
       }

       const matchPassword = await bcrypt.compare(
         password,
         user.rows[0].password,
       );

       if (!matchPassword) {
         throw new Error("Invalid Credentials");
       }

       delete user.rows[0].password;

       const jwtPayload = {
        id: user.id,
        role: user.role
       }

       const token = jwtHelpers.generateTokenJWT(jwtPayload);
       return {token}
}


export const authService = {
  createUserIntoDB,
  loginUserIntoDB,
};
