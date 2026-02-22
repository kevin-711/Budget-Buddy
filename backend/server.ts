import "dotenv/config";
import { createServer } from "http";
import express from "express";
import type { Request, Response } from "express";
import session from "express-session";
import { sequelize, User, Expense } from "./database";
import { serialize } from "cookie";
import { genSalt, hash, compare } from "bcrypt";
import { body, validationResult } from "express-validator";

const PORT = 4000;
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

app.use((req: Request, res: Response, next: Function): void => {
  console.log("HTTP request", req.method, req.url, req.body);
  next();
});

app.use((req: Request, res: Response, next: Function): void => {
  res.setHeader("Access-Control-Allow-Origin", "http://localhost:3000");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.setHeader("Access-Control-Allow-Methods", "*");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");

  if (req.method === "OPTIONS") {
    res.sendStatus(200);
    return;
  }
  next();
});

app.set("trust proxy", 1);

app.use(
  session({
    secret: process.env.SESSION_SECRET || "secret",
    resave: false,
    proxy: true,
    saveUninitialized: true,
    cookie: {
      sameSite: true,
      secure: process.env.NODE_ENV == "prod", // sets the secure flag only with HTTPS in production
    },
  }),
);

const isAuthenticated = function (req: Request, res: Response, next: Function) {
  if (!req.session.username)
    return res.status(401).json({ error: "no authentication" });
  next();
};

app.post(
  "/api/signup/",
  validUser,
  isValid,
  async function (req: Request, res: Response, next: Function) {
    // extract data from HTTP request
    if (!("name" in req.body))
      return res.status(400).json({ error: "no name in req.body" });
    if (!("email" in req.body))
      return res.status(400).json({ error: "no email in req.body" });
    if (!("password" in req.body))
      return res.status(400).json({ error: "no password in req.body" });
    let name = req.body.name;
    let email = req.body.email;
    let password = req.body.password;
    // check if user already exists in the database
    const exUser = await User.findByPk(email);
    if (exUser) {
      return res
        .status(409)
        .json({ error: "An account with this email already exists" });
    }
    // generate a new salt and hash
    const salt = await genSalt(10);
    const hashedPassword = await hash(password, salt);
    const newUser = await User.create({
      email,
      name,
      hash: hashedPassword,
    });
    //sign in user after signing up
    req.session.username = email;
    res.setHeader(
      "Set-Cookie",
      serialize("username", email, {
        path: "/",
        httpOnly: false,
        secure: true,
        sameSite: "strict",
        maxAge: 60 * 60 * 24 * 7, // 1 week in number of seconds
      }),
    );
    return res.json(email);
  },
);

app.post(
  "/api/signin/",
  validUser,
  isValid,
  async function (req: Request, res: Response, next: Function) {
    // extract data from HTTP request
    if (!("email" in req.body))
      return res.status(400).json({ error: "no email in req.body" });
    if (!("password" in req.body))
      return res.status(400).json({ error: "no password in req.body" });
    let email = req.body.email;
    let password = req.body.password;
    if (email === "") {
      return res.status(400).json({ error: "Email is missing" });
    }
    if (password === "") {
      return res.status(400).json({ error: "Password is missing" });
    }
    // retrieve user from the database
    const curUser = await User.findOne({
      where: {
        email: email,
      },
    });
    if (!curUser)
      return res
        .status(401)
        .json({ error: "An account with this email does not exist" });
    compare(password, curUser.hash, function (err, valid) {
      if (err) return res.status(500).json({ error: err });
      if (!valid)
        return res.status(401).json({ error: "Password is incorrect" });
      // start a session
      req.session.username = email;
      res.setHeader(
        "Set-Cookie",
        serialize("username", curUser.email.toString(), {
          path: "/",
          httpOnly: false,
          secure: true,
          sameSite: "strict",
          maxAge: 60 * 60 * 24 * 7,
        }),
      );
      return res.json(email);
    });
  },
);

app.get(
  "/api/signout/",
  function (req: Request, res: Response, next: Function) {
    req.session.destroy(function (err: any) {
      if (err) {
        return res.status(400).json({ error: "failed to destroy session" });
      }
    });
    res.setHeader(
      "Set-Cookie",
      serialize("username", "", {
        path: "/",
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        maxAge: 60 * 60 * 24 * 7,
      }),
    );
    return res.status(200).json({ success: true });
  },
);

app.post(
  "/api/expense/",
  async function (req: Request, res: Response, next: Function) {
    const userEmail = req.session.username;
    if (!req.session.username) {
      return res.status(400).json({ error: "Unauthorized" });
    }
    const { amount, name, category, date } = req.body;
    if (!amount || !name || !category || !date) {
      return res.status(400).json({ error: "Missing information" });
    }
    const newExpense = { amount, name, category, date, userEmail };
    await Expense.create(newExpense);
    return res.status(200).json({ expense: newExpense });
  },
);

app.get(
  "/api/expense/",
  async function (req: Request, res: Response, next: Function) {
    const userEmail = req.session.username;
    if (!req.session.username) {
      return res.status(400).json({ error: "Unauthorized" });
    }
    const { count, rows } = await Expense.findAndCountAll({
      where: { userEmail: userEmail },
      order: [["date", "DESC"]],
    });
    return res.status(200).json({ expenses: rows, total: count });
  },
);

app.get(
  "/api/expense/subscriptions",
  async function (req: Request, res: Response, next: Function) {
    const userEmail = req.session.username;
    if (!req.session.username) {
      return res.status(400).json({ error: "Unauthorized" });
    }
    const { count, rows } = await Expense.findAndCountAll({
      where: { userEmail: userEmail, category: "Subscription" },
      order: [["date", "DESC"]],
    });
    return res.status(200).json({ subs: rows, total: count });
  },
);

app.delete(
  "/api/expense/:id/",
  async function (req: Request, res: Response, next: Function) {
    const userEmail = req.session.username;
    if (!req.session.username) {
      return res.status(400).json({ error: "Unauthorized" });
    }
    const id = req.params.id;
    if (!id) {
      return res.status(400).json({ error: "Missing information" });
    }
    const deletedCount = await Expense.destroy({
      where: { id: id, userEmail: userEmail },
    });
    if (!deletedCount) return res.status(404).json({ error: "Not found" });
    return res.status(200).json({ success: true });
  },
);

app.get("/", function (req: Request, res: Response, next: Function) {
  return res.status(200).json({ success: true });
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

server.listen(PORT, () => {
  console.log(`HTTP Server on http://localhost:${PORT}`);
});
