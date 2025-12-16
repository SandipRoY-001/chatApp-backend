import express from "express";
import "dotenv/config";
import cors from "cors";
import authRoutes from "./Routes/authRoute";
import userRoutes from "./Routes/userRoute";
import morgan from "morgan";
import CustomError from "./utils/customErr";
import cookieParser from "cookie-parser";
const app = express();

export const originArry = [
  "http://localhost:5173",
  "https://randomsite.com",
  "http://192.168.0.104:5173",
];
app.use(
  cors({
    origin: originArry,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(morgan("dev"));
app.use(express.json({ limit: "14mb" }));
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/user", userRoutes);

const globalErrorHandler: express.ErrorRequestHandler = (
  err,
  req,
  res,
  next
) => {
  if (err instanceof CustomError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }
  return res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
};

app.use(globalErrorHandler);

export default app;
