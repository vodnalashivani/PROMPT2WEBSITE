import express from "express";
import passport from "passport";
import { googleAuth, logOut } from "../controllers/auth.controller.js";

const router = express.Router();

// 🔹 Start Google login
router.get("/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// 🔹 Callback
router.get("/google/callback",
  passport.authenticate("google", { session: false }),
  googleAuth
);

// 🔹 Logout
router.get("/logout", logOut);

export default router;