import express, { Request, Response } from "express";
import { genSalt, hash, compare } from "bcrypt";
import { serialize } from "cookie";
import jwt from "jsonwebtoken";
import { User, ProfileType } from "../models/Users";
import {
  validateRegistration,
  validateLogin,
  handleValidationErrors,
} from "../middleware/authMiddleware";

const router = express.Router();

// Route: PUT /api/signup/
router.put(
  "/signup/",
  validateRegistration,
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const { name, email, password, profileType } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res
          .status(409)
          .json({ error: "An account with this email already exists" });
      }

      // Hash password
      const salt = await genSalt(10);
      const hashedPassword = await hash(password, salt);

      // Use default profile type if not provided
      const finalProfileType: ProfileType = profileType
        ? (profileType as ProfileType)
        : ProfileType.Student;

      // Create new user in SQL
      const newUser = await User.create({
        email,
        fullName: name,
        passwordHash: hashedPassword,
        profileType: finalProfileType as ProfileType,
      });

      // Set session
      req.session.username = email;

      // Set cookie
      res.setHeader(
        "Set-Cookie",
        serialize("username", email, {
          path: "/",
          httpOnly: false,
          secure: process.env.NODE_ENV === "prod",
          sameSite: "strict",
          maxAge: 60 * 60 * 24 * 7, // 1 week
        }),
      );

      return res.status(201).json({ email: newUser.email });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ error: "Internal Server Error during signup" });
    }
  },
);

// Route: POST /api/signin/
router.post(
  "/signin/",
  validateLogin,
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      // Retrieve user
      const user = await User.findOne({ where: { email } });

      if (!user) {
        return res
          .status(401)
          .json({ error: "An account with this email does not exist" });
      }

      // Verify password
      const isValid = await compare(password, user.passwordHash);
      if (!isValid) {
        return res.status(401).json({ error: "Password is incorrect" });
      }

      // Generate JWT
      const secret = process.env.JWT_SECRET || "default_dev_secret";

      const token = jwt.sign(
        { email: user.email, profileType: user.profileType },
        secret,
        { expiresIn: "1h" },
      );

      // Start session
      req.session.username = email;

      // Set cookie
      res.setHeader(
        "Set-Cookie",
        serialize("username", user.email, {
          path: "/",
          httpOnly: false,
          secure: process.env.NODE_ENV === "prod",
          sameSite: "strict",
          maxAge: 60 * 60 * 24 * 7,
        }),
      );

      return res.json({ email: user.email, token });
    } catch (error) {
      console.error(error);
      return res
        .status(500)
        .json({ error: "Internal Server Error during signin" });
    }
  },
);

// Route: GET /api/signout/
router.get("/signout/", (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(400).json({ error: "Failed to destroy session" });
    }
  });

  res.setHeader(
    "Set-Cookie",
    serialize("username", "", {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "prod",
      sameSite: "strict",
      maxAge: -1,
    }),
  );

  return res.status(200).json({ success: true });
});

export default router;
