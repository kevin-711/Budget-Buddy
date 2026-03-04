import type { Request, Response, NextFunction } from "express";
import { body, validationResult } from "express-validator";
import { ProfileType } from "../models/Users";

// Extend session interface to include username
declare module "express-session" {
  interface SessionData {
    username: string;
  }
}

/**
 * Middleware to handle validation errors from express-validator
 */
export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({ error: result.array()[0].msg });
  }
  next();
};

/**
 * Middleware to check if the user is authenticated via session
 */
export const isAuthenticated = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (!req.session.username) {
    return res.status(401).json({ error: "No authentication session found" });
  }
  next();
};

/**
 * Validation rules for User Registration
 * Includes check for the new profileType field
 */
export const validateRegistration = [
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
  body("name").exists().trim().notEmpty().withMessage("Name is required"),
];

/**
 * Validation rules for User Login
 */
export const validateLogin = [
  body("email").exists().isEmail().normalizeEmail().withMessage("Please provide a valid email address"),
  body("password").exists().notEmpty().withMessage("Password must be at least 8 characters long"),
];
