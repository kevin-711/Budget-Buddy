import express from "express";
import passport from "passport";
import { generateTokenCookie } from "../routes/auth";

const router = express.Router();

router.get(
  "/google",
  passport.authenticate("google", { scope: ["profile", "email"] }),
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "/login",
  }),
  (req, res) => {
    const user = req.user as any;

    res.setHeader(
      "Set-Cookie",
      generateTokenCookie(user.email, user.profileType),
    );

    res.redirect("http://localhost:3000/dashboard");
  },
);

export default router;
