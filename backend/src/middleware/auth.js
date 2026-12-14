import jwt from "jsonwebtoken";
import User from "../models/user.js";

export function getJwtSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === "production") throw new Error("JWT_SECRET is required in production.");
  return "notesphere-local-development-secret";
}

export async function requireAuth(req, res, next) {
  try {
    const [scheme, token] = (req.headers.authorization || "").split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ message: "Please sign in to continue" });
    }

    const payload = jwt.verify(token, getJwtSecret());
    const user = await User.findById(payload.sub).select("name email");

    if (!user) {
      return res.status(401).json({ message: "Your session is no longer valid" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Please sign in again" });
  }
}
