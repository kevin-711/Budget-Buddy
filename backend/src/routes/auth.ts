import express, { Request, Response } from "express";
import { genSalt, hash, compare } from "bcrypt";
import { serialize } from "cookie";
import jwt from "jsonwebtoken";
import crypto from "crypto"; // Added for secure token generation
import { User, ProfileType } from "../models/Users";
import {
  validateRegistration,
  validateLogin,
  handleValidationErrors,
  isAuthenticated,
  AuthRequest,
} from "../middleware/authMiddleware";
import { JWT_SECRET } from "../config";
import { sendVerificationEmail } from "../utils/mailer"; // Added mailer utility

const router = express.Router();

const generateTokenCookie = (email: string, profileType: string) => {
  const token = jwt.sign({ email, profileType }, JWT_SECRET, {
    expiresIn: "1h",
  });
  return serialize("token", token, {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "prod",
    sameSite: "strict",
    maxAge: 60 * 60,
  });
};

// Route: POST /api/signup/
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

      // Generate a 32-byte secure random hex token
      const verifyToken = crypto.randomBytes(32).toString("hex");

      const newUser = await User.create({
        email,
        fullName: name,
        passwordHash: hashedPassword,
        profileType: finalProfileType as ProfileType,
        isVerified: false, 
        verifyToken: verifyToken, 
      } as any); // Type assertion might be needed depending on your updated User model

      // Execute non-blocking email dispatch
      sendVerificationEmail(newUser.email, verifyToken);

      res.setHeader(
        "Set-Cookie",
        generateTokenCookie(newUser.email, newUser.profileType),
      );

      return res.status(201).json({ email: newUser.email });
    } catch (error: any) {
      console.error(error);
      if (
        error.name === "SequelizeValidationError" ||
        error.name === "SequelizeUniqueConstraintError"
      ) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      return res
        .status(500)
        .json({ error: "Internal Server Error during signup" });
    }
  },
);

// Route: GET /api/verify/:token
router.get("/verify/:token", async (req: Request, res: Response) => {
  try {
    const { token } = req.params;

    // Locate user by verification token
    const user = await User.findOne({ where: { verifyToken: token } });

    if (!user) {
      return res.status(400).json({ error: "Invalid or expired token" });
    }

    // Mark as verified and clear the token
    (user as any).isVerified = true;
    (user as any).verifyToken = null;
    await user.save();

    // Redirect to frontend dashboard upon success
    return res.redirect("http://localhost:3000/dashboard?verified=true");
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Verification failed" });
  }
});

// Route: POST /api/signin/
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

      res.setHeader(
        "Set-Cookie",
        generateTokenCookie(user.email, user.profileType),
      );

      return res.json({ email: user.email });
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
  // Clear the token cookie
  res.setHeader(
    "Set-Cookie",
    serialize("token", "", {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "prod",
      sameSite: "strict",
      maxAge: -1,
    }),
  );

  return res.status(200).json({ success: true });
});

// Route: GET /api/user
router.get(
  "/user",
  isAuthenticated,
  async (req: AuthRequest, res: Response) => {
    try {
      // req.user is populated by the isAuthenticated middleware
      const email = req.user?.email;

      const user = await User.findOne({ where: { email } });
      if (!user) return res.status(404).json({ error: "User not found" });

      return res.json({
        username: user.fullName,
        email: user.email,
        profileType: user.profileType,
        isVerified: (user as any).isVerified, // Included in response so frontend knows the status
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  },
);

// Route: PUT /api/user/profile-type
router.put(
  "/user/profile-type",
  isAuthenticated,
  async (req: AuthRequest, res: Response) => {
    try {
      const email = req.user?.email;
      const profileType = req.body.profileType;
      if (!profileType) {
        return res.status(400).json({ error: "profileType is required" });
      }

      if (!Object.values(ProfileType).includes(profileType)) {
        return res.status(400).json({ error: `Invalid profile type` });
      }

      const user = await User.findOne({ where: { email } });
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