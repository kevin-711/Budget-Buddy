import "dotenv/config";
import { createServer } from "http";
import express, { Request, Response, NextFunction } from "express";
import session from "express-session";
import { sequelize } from "./src/database";
import authRoutes from "./src/routes/auth";
import expenseRoutes from "./src/routes/expense";
import budgetRoutes from "./src/routes/budget";

const PORT = process.env.PORT || 4000;
const app = express();

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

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

app.use(
  session({
    secret: process.env.SESSION_SECRET || "default_session_secret",
    resave: false,
    saveUninitialized: true,
    cookie: {
      sameSite: true,
      secure: process.env.NODE_ENV === "prod",
    },
  }),
);

// Routes
app.use("/api", authRoutes);
app.use("/api/expense", expenseRoutes);
app.use("/api/budget", budgetRoutes);


app.get("/", (req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "Backend is running" });
});

const server = createServer(app);

sequelize
  .authenticate()
  .then(() => {
    console.log("SQL Database connected successfully");

    return sequelize.sync();
  })
  .then(() => {
    server.listen(PORT, () => {
      console.log(`HTTP Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err: Error) => {
    console.error("Database connection failed:", err);
    process.exit(1);
  });
