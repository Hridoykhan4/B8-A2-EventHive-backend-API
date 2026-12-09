import express, { type Application } from "express";
import authRouter from "./modules/auth/auth.route";
import cookieParser from "cookie-parser";
import cors from "cors";
import globalErrorHandler from "./middleware/error.middleware";
const app: Application = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors());
app.use("/api/v1/auth", authRouter);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "EventHive Server is running",
  });
});

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

app.use(globalErrorHandler);

export default app;
