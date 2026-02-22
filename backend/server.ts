import "dotenv/config";
import { createServer } from "http";
import express, { Request, Response, NextFunction } from "express";
import session from "express-session";
import { sequelize, User, Expense } from "./database";
import { serialize } from "cookie";
import { genSalt, hash, compare } from "bcrypt";
import { body, validationResult } from "express-validator";

const PORT = process.env.PORT || 4000;
const app = express();
const CLIENT_ID = process.env.CLIENT_ID || 12345;
const CLIENT_SECRET = process.env.CLIENT_SECRET || 12345;
const startDB = async function () {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: { drop: false } });
    console.log("Database synced successfully.");
  } catch (err) {
    console.error("Failed to sync the database:", err);
  }
};

startDB();

declare module "express-session" {
  interface SessionData {
    username: String;
  }
}

const isValid = function (req: Request, res: Response, next: Function) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({ errors: result.array() });
  }
  next();
};

const validAuth = [
  body("email")
    .exists()
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
];

const validUser = [
  body("email")
    .exists()
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("password")
    .exists()
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters long")
    .trim(),
];

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use((req: Request, res: Response, next: NextFunction) => {
  console.log("HTTP request", req.method, req.url, req.body);
  next();
});

app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader("Access-Control-Allow-Origin", "http://localhost:3000");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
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

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "Backend is running" });
});

app.get("/api/session", function (req: Request, res: Response) {
  if (req.session && req.session.username) {
    return res.status(200).json({
      loggedIn: true,
      user: req.session.username,
    });
  } else {
    return res.status(200).json({
      loggedIn: false,
    });
  }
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
