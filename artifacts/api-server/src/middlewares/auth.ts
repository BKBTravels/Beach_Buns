import { Request, Response, NextFunction } from "express";
import { verifyToken, JwtPayload } from "../lib/jwt.js";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";

export interface AuthenticatedUser {
  userId: number;
  username: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      jwtUser?: JwtPayload;
      dbUser?: AuthenticatedUser;
    }
  }
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  const token = authHeader.slice(7);
  let payload: JwtPayload;
  try {
    payload = verifyToken(token);
  } catch {
    res.status(401).json({ error: "Invalid or expired token." });
    return;
  }

  const [user] = await db
    .select({ id: usersTable.id, username: usersTable.username, role: usersTable.role })
    .from(usersTable)
    .where(eq(usersTable.id, payload.userId))
    .limit(1);

  if (!user) {
    res.status(401).json({ error: "Account no longer exists." });
    return;
  }

  req.jwtUser = payload;
  req.dbUser = { userId: user.id, username: user.username, role: user.role };
  next();
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const currentRole = req.dbUser?.role;
    if (!currentRole) {
      res.status(401).json({ error: "Authentication required." });
      return;
    }
    if (!roles.includes(currentRole)) {
      res.status(403).json({ error: "Insufficient permissions." });
      return;
    }
    next();
  };
}
