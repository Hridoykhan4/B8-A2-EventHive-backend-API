import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/AppError";

interface PgErrorLike {
  code?: string;
}

const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  console.error(err);

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors && err.errors.length > 0 ? { errors: err.errors } : {}),
    });
    return;
  }

  const pgErr = err as PgErrorLike | null;

  if (pgErr?.code === "23505") {
    res.status(409).json({
      success: false,
      message: "Resource already exists",
    });
    return;
  }

  if (pgErr?.code === "22P02") {
    res.status(400).json({
      success: false,
      message: "Invalid input syntax",
    });
    return;
  }

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};

export default globalErrorHandler;
