import type { Response } from "express";

type TResponse<T = unknown> = {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
  error?: unknown;
};

const sendResponse = <T = unknown>(
  res: Response,
  payload: TResponse<T>,
): void => {
  res.status(payload.statusCode).json({
    success: payload.success,
    message: payload.message,
    data: payload.data,
    ...(payload.error !== undefined ? { error: payload.error } : {}),
  });
};

export default sendResponse;
