import type { NextFunction, Request, Response } from "express";
import type { UserRole } from "../modules/auth/auth.interface";
import AppError from "../utils/AppError";
import { jwtHelpers } from "../utils/jwtHelpers";
import { pool } from "../database";
import type { JwtPayload } from "jsonwebtoken";

const auth = (...roles: UserRole[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        throw new AppError(401, "Unauthorized Access");
      }

      let token = authHeader?.toLowerCase().startsWith("bearer ")
        ? authHeader.slice(7).trim()
        : authHeader;
      if (!token) {
        throw new AppError(401, "Unauthorized Access");
      }
      const decode = jwtHelpers.verifyToken(token) as JwtPayload;

      if (!decode || typeof decode === "string" || !decode.id) {
        throw new AppError(401, "Invalid token");
      }

      const result = await pool.query<{ id: number; role: UserRole }>(
        `
                    SELECT id, role FROM users WHERE id=$1 LIMIT 1
                `,
        [decode.id],
      );

      const dbUser = result.rows[0];

      if (!dbUser) {
        throw new AppError(401, "User not found");
      }

      if (roles.length > 0 && !roles.includes(dbUser.role)) {
        throw new AppError(403, "Forbidden: you do not have permission");
      }

      req.user = { id: Number(dbUser.id), role: dbUser.role as UserRole };
      console.log(req.user);
      next();
    } catch (err) {
      next(err);
    }
  };
};

export default auth;
