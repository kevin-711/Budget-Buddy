import express, { Request, Response } from "express";
import { genSalt, hash, compare } from "bcrypt";
import { serialize } from "cookie";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { User, ProfileType } from "../models/Users"; 
import {
  validateRegistration,
  validateLogin,
  handleValidationErrors,
  isAuthenticated,
  AuthRequest,
} from "../middleware/authMiddleware";
import { sendVerificationEmail } from "../utils/mailer";

const router = express.Router();

const generateTokenCookie = (email: string, profileType: string) => {
  const secret = (process.env.JWT_SECRET as string) || "fallback_secret_key";
  const token = jwt.sign({ email, profileType }, secret, {
    expiresIn: "1h",
  });
  return serialize("token", token, {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "prod",
    sameSite: "lax",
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

      const finalProfileType: ProfileType = profileType
        ? (profileType as ProfileType)
        : ProfileType.Student;

      const verifyToken = crypto.randomBytes(32).toString("hex");

      const newUser = await User.create({
        email,
        fullName: name,
        passwordHash: hashedPassword,
        profileType: finalProfileType,
        isVerified: false,
        verifyToken: verifyToken,
      });

      sendVerificationEmail(newUser.email, verifyToken, newUser.fullName);

      res.setHeader(
        "Set-Cookie",
        generateTokenCookie(newUser.email, newUser.profileType)
      );

      return res.status(201).json({ email: newUser.email });
    } catch (error: any) {
      console.error("Signup Error:", error);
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
  }
);

// Route: GET /api/verify/:token
router.get("/verify/:token", async (req: Request, res: Response) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({ where: { verifyToken: token } });

    if (!user) {
      return res.status(400).json({ error: "Invalid or expired token" });
    }

    user.isVerified = true;
    user.verifyToken = null;
    await user.save();

    return res.redirect("http://localhost:3000/dashboard?verified=true");
  } catch (error) {
    console.error("Verify Error:", error);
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
        generateTokenCookie(user.email, user.profileType)
      );

      return res.json({ email: user.email });
    } catch (error) {
      console.error("Signin Error:", error);
      return res
        .status(500)
        .json({ error: "Internal Server Error during signin" });
    }
  }
);

// Route: POST /api/user/resend-verification
router.post(
  "/user/resend-verification",
  isAuthenticated,
  async (req: AuthRequest, res: Response) => {
    try {
      const email = req.user?.email;
      const user = await User.findOne({ where: { email } });

      if (!user) return res.status(404).json({ error: "User not found" });
      if (user.isVerified) return res.status(400).json({ error: "User is already verified" });

      const verifyToken = crypto.randomBytes(32).toString("hex");
      user.verifyToken = verifyToken;
      await user.save();

      sendVerificationEmail(user.email, user.verifyToken!, user.fullName);

      return res.json({ success: true });
    } catch (error) {
      console.error("Resend Error:", error);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }
);

// Route: GET /api/signout/
router.get("/signout/", (req: Request, res: Response) => {
  res.setHeader(
    "Set-Cookie",
    serialize("token", "", {
      path: "/",
      httpOnly: true,
      secure: process.env.NODE_ENV === "prod",
      sameSite: "strict",
      maxAge: -1,
    })
  );

  return res.status(200).json({ success: true });
});

// Route: GET /api/user
router.get(
  "/user",
  isAuthenticated,
  async (req: AuthRequest, res: Response) => {
    try {
      const email = req.user?.email;

      const user = await User.findOne({ where: { email } });
      if (!user) return res.status(404).json({ error: "User not found" });

      return res.json({
        username: user.fullName,
        email: user.email,
        profileType: user.profileType,
        isVerified: user.isVerified, 
      });
    } catch (error) {
      console.error("Get User Error:", error);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }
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
      console.error("Update Profile Type Error:", e);
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }
);

router.get("/verify/:token", async (req: Request, res: Response) => {
  try {
    const { token } = req.params;

    const user = await User.findOne({ where: { verifyToken: token } });

    if (!user) {
      return res.redirect(`${process.env.FRONTEND_URL}/dashboard?error=invalid_token`);
    }

    await user.update({
      isVerified: true,
      verifyToken: null, 
    });

    return res.redirect(`${process.env.FRONTEND_URL}/dashboard?verified=true`);
  } catch (error) {
    console.error(error);
    return res.redirect(`${process.env.FRONTEND_URL}/dashboard?error=server_error`);
  }
});

router.post("/resend-verification", isAuthenticated, async (req: AuthRequest, res: Response) => {
  try {
    const userEmail = req.user?.email;
    const user = await User.findOne({ where: { email: userEmail } });

    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.isVerified) return res.status(400).json({ error: "Email already verified" });

    await sendVerificationEmail(user.email, user.verifyToken!, user.fullName);

    return res.status(200).json({ success: true, message: "Verification email resent" });
  } catch (error) {
    return res.status(500).json({ error: "Failed to resend email" });
  }
});

export default router;