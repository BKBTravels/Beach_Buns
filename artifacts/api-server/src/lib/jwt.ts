import jwt from "jsonwebtoken";
import { createHash } from "crypto";

function resolveJwtSecret(): string {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "JWT_SECRET must be set in production. Add it as a Replit secret.",
    );
  }

  if (process.env.DATABASE_URL) {
    console.warn(
      "[jwt] JWT_SECRET not set — deriving signing key from DATABASE_URL for development. " +
        "Set JWT_SECRET as a Replit secret before deploying to production.",
    );
    return createHash("sha256")
      .update(`beach-buns-jwt:${process.env.DATABASE_URL}`)
      .digest("hex");
  }

  throw new Error(
    "Cannot start: neither JWT_SECRET nor DATABASE_URL is set. " +
      "Set JWT_SECRET as a Replit secret to configure token signing.",
  );
}

const JWT_SECRET = resolveJwtSecret();

export interface JwtPayload {
  userId: number;
  username: string;
  role: string;
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}
