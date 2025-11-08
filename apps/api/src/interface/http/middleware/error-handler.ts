import type { NextFunction, Request, Response } from "express";
import { env } from "@/config/env";
import { AppError } from "@/utils/errors";

const HTTP_STATUS_NOT_FOUND = 404;
const HTTP_STATUS_INTERNAL_SERVER_ERROR = 500;

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) => { 
  console.error(
    {
      err,
      req: {
        method: req.method,
        url: req.url,
        headers: req.headers,
      },
    },
    "Request error"
  );

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: "error",
      message: err.message,
      ...(env.NODE_ENV === "development" && { stack: err.stack }),
    });
  }

  // Default error
  const statusCode = HTTP_STATUS_INTERNAL_SERVER_ERROR;
  const message =
    env.NODE_ENV === "production" ? "Internal server error" : err.message;

  res.status(statusCode).json({
    status: "error",
    message,
    ...(env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

export const notFoundHandler = (req: Request, res: Response) => {
  res.status(HTTP_STATUS_NOT_FOUND).json({
    status: "error",
    message: `Cannot ${req.method} ${req.path}`,
  });
};
