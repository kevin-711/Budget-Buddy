import express, { Request, Response } from "express";
import { genSalt, hash, compare } from "bcrypt";
import { serialize } from "cookie";
import jwt from "jsonwebtoken";
import { User, ProfileType } from "../models/Users";
import {
  validateRegistration,
  validateLogin,
  handleValidationErrors,
  isAuthenticated,
} from "../middleware/authMiddleware";

const router = express.Router();

// Route: post /api/signup/ -> register
router.post(
  "/signup/",
  validateRegistration,
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const { name, email, password, profileType } = req.body;

      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res
          .status(409)
          .json({ error: "An account with this email already exists" });
      }

      const salt = await genSalt(10);
      const hashedPassword = await hash(password, salt);

      // Use default profile type if not provided
      const finalProfileType: ProfileType = profileType
        ? (profileType as ProfileType)
        : ProfileType.Student;

      const newUser = await User.create({
        email,
        fullName: name,
        passwordHash: hashedPassword,
        profileType: finalProfileType as ProfileType,
      });

      req.session.username = email;

      res.setHeader(
        "Set-Cookie",
        serialize("username", email, {
          path: "/",
          httpOnly: false,
          secure: process.env.NODE_ENV === "prod",
          sameSite: "strict",
          maxAge: 60 * 60 * 24 * 7,
        }),
      );

      return res.status(201).json({ email: newUser.email });
    } catch (error: any) {
      console.error(error);
      if (error.name === "SequelizeValidationError" || error.name === "SequelizeUniqueConstraintError") {
        return res
          .status(400)
          .json({ error: error.errors[0].message });
      }
      return res
        .status(500)
        .json({ error: "Internal Server Error during signup" });
    }
  },
);

// Route: post /api/signin/
router.post(
  "/signin/",
  validateLogin,
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;

      const user = await User.findOne({ where: { email } });

      if (!user) {
        return res
          .status(401)
          .json({ error: "An account with this email does not exist" });
      }

      const isValid = await compare(password, user.passwordHash);
      if (!isValid) {
        return res.status(401).json({ error: "Password is incorrect" });
      }

      const secret = process.env.JWT_SECRET || "default_dev_secret";

      const token = jwt.sign(
        { email: user.email, profileType: user.profileType },
        secret,
        { expiresIn: "1h" },
      );

      req.session.username = email;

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

router.get("/user", async (req: Request, res: Response) => {
  try {
    const email = req.session.username;

    if (!email) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({
      username: user.fullName,
      email: user.email,
      profileType: user.profileType,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

router.put(
  "/user/profile-type",
  isAuthenticated,
  async (req: Request, res: Response) => {
    try {
      //add a middleware auth check
      const email = req.session.username; // this is the logged-in email -> maybe name change later

      const profileType = req.body.profileType;
      if (!profileType) {
        return res.status(400).json({ error: "profileType is required" });
      }
      //this is type check
      if (!Object.values(ProfileType).includes(profileType)) {
        return res.status(400).json({
          error: `invalid student type}`,
        });
      }

      const user = await User.findOne({ where: { email } }); //find one baes on email
      if (!user) return res.status(404).json({ error: "User not found" });

      user.profileType = profileType as ProfileType;
      await user.save();

      return res.json({
        success: true,
        profileType: user.profileType,
      });
    } catch (e) {
      console.error(e);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  },
);

export default router;
