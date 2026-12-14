import express from "express";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import User from "../models/user.js";
import { createPasswordResetTransport } from "../config/mailer.js";
import { getJwtSecret, requireAuth } from "../middleware/auth.js";

const router = express.Router();
const googleClient = new OAuth2Client();

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, theme: user.theme, accent: user.accent };
}

function signToken(user) {
  return jwt.sign({ sub: user._id.toString() }, getJwtSecret(), { expiresIn: "7d" });
}

function getAppUrl() {
  const configuredUrl = process.env.APP_URL?.trim();
  const appUrl = configuredUrl || (process.env.NODE_ENV === "production" ? "" : "http://localhost:5173");
  if (!appUrl) throw new Error("APP_URL is required in production");

  const parsedUrl = new URL(appUrl);
  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new Error("APP_URL must use HTTP or HTTPS");
  }
  if (process.env.NODE_ENV === "production" && parsedUrl.protocol !== "https:") {
    throw new Error("APP_URL must use HTTPS in production");
  }

  return parsedUrl.origin;
}

router.post("/signup", async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (name.length < 2 || password.length < 8) {
      return res.status(400).json({ message: "Use a name and a password with at least 8 characters" });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "An account with that email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, passwordHash });

    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    console.error("signup error", error);
    res.status(500).json({ message: "Unable to create account" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email }).select("+passwordHash name email");

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Email or password is incorrect" });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    console.error("login error", error);
    res.status(500).json({ message: "Unable to sign in" });
  }
});

router.post("/google", async (req, res) => {
  const credential = String(req.body.credential || "");
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  if (!googleClientId) {
    return res.status(503).json({ message: "Google sign-in is not configured on the server" });
  }
  if (!credential || credential.length > 8192) {
    return res.status(400).json({ message: "Google sign-in credential is missing or invalid" });
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: googleClientId,
    });
    payload = ticket.getPayload();
  } catch {
    return res.status(401).json({ message: "Google sign-in could not be verified. Please try again." });
  }

  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    return res.status(401).json({ message: "Use a Google account with a verified email address" });
  }

  try {
    const email = payload.email.trim().toLowerCase();
    let user = await User.findOne({ googleId: payload.sub }).select("+googleId");

    if (!user) {
      user = await User.findOne({ email }).select("+googleId");
      if (user) {
        if (user.googleId && user.googleId !== payload.sub) {
          return res.status(409).json({ message: "This email is linked to a different Google account" });
        }
        user.googleId = payload.sub;
        await user.save();
      } else {
        const name = String(payload.name || email.split("@")[0]).trim().slice(0, 80) || "Google user";
        const passwordHash = await bcrypt.hash(randomBytes(32).toString("hex"), 12);
        user = await User.create({
          name,
          email,
          passwordHash,
          googleId: payload.sub,
        });
      }
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This Google account is already linked. Try signing in again." });
    }
    console.error("Google sign-in error", error);
    res.status(500).json({ message: "Unable to sign in with Google" });
  }
});

router.post("/forgot-password", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Enter a valid email address" });
  }

  try {
    const appUrl = getAppUrl();
    const { from, transporter } = createPasswordResetTransport();
    const user = await User.findOne({ email });

    if (user) {
      const token = randomBytes(32).toString("hex");
      user.passwordResetTokenHash = createHash("sha256").update(token).digest("hex");
      user.passwordResetExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
      await user.save();

      const resetUrl = new URL(`/reset-password/${token}`, appUrl).toString();
      try {
        await transporter.sendMail({
          from,
          to: user.email,
          subject: "Reset your NoteSphere password",
          text: `Use this link to reset your NoteSphere password. It expires in 15 minutes:\n\n${resetUrl}`,
          html: `<p>Use this link to reset your NoteSphere password. It expires in 15 minutes:</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`,
        });
      } catch (error) {
        console.error("password reset email error", error);
        return res.status(503).json({ message: "Could not send the reset email. Check SMTP settings and try again." });
      }
    }

    res.json({
      message: "If an account exists for that email, a password reset link will be sent.",
    });
  } catch (error) {
    console.error("password reset request error", error);
    res.status(503).json({ message: "Password reset is temporarily unavailable. Check the email configuration and try again." });
  }
});

router.post("/reset-password", async (req, res) => {
  const token = String(req.body.token || "").trim();
  const password = String(req.body.password || "");
  if (!/^[a-f0-9]{64}$/i.test(token)) {
    return res.status(400).json({ message: "This password reset link is invalid or expired" });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: "Use a password with at least 8 characters" });
  }

  try {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const user = await User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { $gt: new Date() },
    }).select("+passwordResetTokenHash +passwordResetExpiresAt");

    if (!user) {
      return res.status(400).json({ message: "This password reset link is invalid or expired" });
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpiresAt = undefined;
    await user.save();
    res.json({ message: "Password reset successfully. You can now sign in." });
  } catch (error) {
    console.error("password reset error", error);
    res.status(500).json({ message: "Could not reset your password. Please try again." });
  }
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.patch("/preferences", requireAuth, async (req, res) => {
  const allowedThemes = ["light", "dark", "system"];
  const allowedAccents = ["forest", "ocean", "violet", "amber"];
  const updates = {};

  if (req.body.theme !== undefined) {
    if (!allowedThemes.includes(req.body.theme)) {
      return res.status(400).json({ message: "Unsupported theme" });
    }
    updates.theme = req.body.theme;
  }

  if (req.body.accent !== undefined) {
    if (!allowedAccents.includes(req.body.accent)) {
      return res.status(400).json({ message: "Unsupported accent" });
    }
    updates.accent = req.body.accent;
  }

  req.user.set(updates);
  await req.user.save();
  res.json({ user: publicUser(req.user) });
});

export default router;
