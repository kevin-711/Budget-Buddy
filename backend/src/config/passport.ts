import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { User, ProfileType } from "../models/Users";
import {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  GOOGLE_CALLBACK_URL,
} from "./index";

passport.use(
  new GoogleStrategy(
    {
      clientID: GOOGLE_CLIENT_ID,
      clientSecret: GOOGLE_CLIENT_SECRET,
      callbackURL: GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let email = profile.emails?.[0].value;
        if (!email) return done(new Error("No email found"), false);

        if (email.endsWith("@gmail.com")) {
          const [local, domain] = email.split("@");
          email = `${local.replace(/\./g, "")}@${domain}`;
        }

        let user = await User.findOne({ where: { email } });

        if (!user) {
          user = await User.create({
            email,
            fullName: profile.displayName,
            profileType: ProfileType.Student,
            passwordHash: "",
          });
        }

        return done(null, user);
      } catch (error) {
        return done(error, false);
      }
    },
  ),
);
