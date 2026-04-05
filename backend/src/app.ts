import express, { Request, Response, NextFunction } from "express";
import subRoutes from "./routes/subscription";
import authRoutes from "./routes/auth";
import expenseRoutes from "./routes/expense";
import budgetRoutes from "./routes/budget";
import incomeRoutes from "./routes/income";
import googleAuthRoutes from "./routes/googleAuth";
import cookieParser from "cookie-parser";
import passport from "passport";
import "./config/passport";
import './jobs/subProcessor';
import advisoryRoutes from "./routes/advisory";

const app = express();

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());

app.use((req: Request, res: Response, next: NextFunction) => {
  console.log("HTTP request", req.method, req.url, req.body);
  next();
});

app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader("Access-Control-Allow-Origin", "http://localhost:3000");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Credentials", "true");

  if (req.method === "OPTIONS") {
    res.sendStatus(200);
    return;
  }
  next();
});

app.set("trust proxy", 1);

// Routes
app.use("/api", authRoutes);
app.use("/api/expense", expenseRoutes);
app.use("/api/budget", budgetRoutes);
app.use("/api/auth", googleAuthRoutes);
app.use("/api/subscription", subRoutes);
app.use("/api/income", incomeRoutes);
app.use("/api/advisory", advisoryRoutes);

app.get("/api/", (req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "Backend is running" });
});

export default app;