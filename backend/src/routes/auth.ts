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
import { JWT_SECRET, REFRESH_SECRET } from "../config";

const router = express.Router();

export const generateAuthCookies = (email: string, profileType: string) => {
  const accessToken = jwt.sign({ email, profileType }, JWT_SECRET, {
    expiresIn: "15m",
  });
  const refreshToken = jwt.sign({ email }, REFRESH_SECRET, { expiresIn: "7d" });

  const accessCookie = serialize("token", accessToken, {
    path: "/",
    httpOnly: true,
    secure: process.env.NODE_ENV === "prod",
    sameSite: "lax",
    maxAge: 15 * 60,
  });

  const refreshCookie = serialize("refresh_token", refreshToken, {
    path: "/api/refresh",
    httpOnly: true,
    secure: process.env.NODE_ENV === "prod",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60,
  });

  return {
    accessToken,
    refreshToken,
    cookies: [accessCookie, refreshCookie],
  };
};

// POST /api/signup/
router.post(
  "/signup/",
  validateRegistration,
  handleValidationErrors,
  async (req: Request, res: Response) => {
    try {
      const { name, email, password, profileType } = req.body;

      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(409).json({ error: "An account with this email already exists" });
      }

      const salt = await genSalt(10);
      const hashedPassword = await hash(password, salt);
      
      // Generate initial verification token
      const verifyToken = crypto.randomBytes(32).toString("hex");

      const { refreshToken, cookies } = generateAuthCookies(
        email,
        profileType || ProfileType.Student,
      );

      await User.create({
        email,
        fullName: name,
        passwordHash: hashedPassword,
        profileType: profileType || ProfileType.Student,
        refreshToken,
        isVerified: false,
        verifyToken: verifyToken,
      });

      // Send the email immediately upon signup
      sendVerificationEmail(email, verifyToken, name);

      res.setHeader("Set-Cookie", cookies);
      return res.status(201).json({ email });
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
  }
);

// GET /api/verify/:token
router.get("/verify/:token", async (req: Request, res: Response) => {
  try {
    const { token } = req.params;
    const user = await User.findOne({ where: { verifyToken: token } });

    if (!user) {
      return res.redirect(`${process.env.FRONTEND_URL}/dashboard?error=invalid_token`);
    }

    await user.update({ isVerified: true, verifyToken: null });

    return res.redirect(`${process.env.FRONTEND_URL}/dashboard?verified=true`);
  } catch (error) {
    console.error("Verify Error:", error);
    return res.redirect(`${process.env.FRONTEND_URL}/dashboard?error=server_error`);
  }
});

// POST /api/signin/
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

      const { refreshToken, cookies } = generateAuthCookies(user.email, user.profileType);
      await user.update({ refreshToken });

      res.setHeader("Set-Cookie", cookies);
      return res.json({ email: user.email });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ error: "Internal Server Error during signin" });
    }
  }
);

// POST /api/user/resend-verification
router.post(
  "/user/resend-verification",
  isAuthenticated as any,
  async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthRequest;
      const email = authReq.user?.email;
      const user = await User.findOne({ where: { email } });

      if (!user) return res.status(404).json({ error: "User not found" });
      if (user.isVerified) return res.status(400).json({ error: "User is already verified" });

      const verifyToken = crypto.randomBytes(32).toString("hex");
      user.verifyToken = verifyToken;
      await user.save();

      sendVerificationEmail(user.email, verifyToken, user.fullName);
      return res.json({ success: true, message: "Verification email resent" });
    } catch (error) {
      return res.status(500).json({ error: "Internal Server Error" });
    }
  }
);

// Route: GET /api/signout/
router.get("/signout/", async (req: Request, res: Response) => {
  try {
    const authReq = req as AuthRequest;
    const email = authReq.user?.email;

    if (email) {
      await User.update({ refreshToken: null }, { where: { email } });
    }

    const clearAccess = serialize("token", "", { path: "/", maxAge: -1 });
    const clearRefresh = serialize("refresh_token", "", {
      path: "/api/refresh",
      maxAge: -1,
    });

    res.setHeader("Set-Cookie", [clearAccess, clearRefresh]);

    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: "Signout failed" });
  }
});

// Route: POST /api/refresh/
router.post("/refresh", async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies?.refresh_token;

    if (!refreshToken) {
      return res.status(401).json({ error: "No refresh token provided" });
    }

    const decoded = jwt.verify(refreshToken, REFRESH_SECRET) as {
      email: string;
    };

    const user = await User.findOne({
      where: {
        email: decoded.email,
        refreshToken: refreshToken,
      },
    });

    if (!user) {
      return res
        .status(403)
        .json({ error: "Invalid or revoked refresh token" });
    }

    const { refreshToken: newRefresh, cookies } = generateAuthCookies(
      user.email,
      user.profileType,
    );

    await user.update({ refreshToken: newRefresh });

    res.setHeader("Set-Cookie", cookies);

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Refresh Error:", error);

    return res
      .status(403)
      .json({ error: "Session expired, please log in again" });
  }
});

// GET /api/user
router.get("/user", isAuthenticated as any, async (req: Request, res: Response) => {
  try{
      const authReq = req as AuthRequest;
      const user = await User.findOne({ where: { email: authReq.user?.email } });
      if (!user) return res.status(404).json({ error: "User not found" });

      return res.json({
        username: user.fullName,
        email: user.email,
        profileType: user.profileType,
        isVerified: user.isVerified, 
      });
    }
    catch (error) {
      console.log(error);
      return res.status(500).json({ error: "Internal Server Error" });
    }
});

// Route: PUT /api/user/profile-type
router.put(
  "/user/profile-type",
  isAuthenticated as any,
  async (req: Request, res: Response) => {
    try {
      const authReq = req as AuthRequest;
      const email = authReq.user?.email;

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
