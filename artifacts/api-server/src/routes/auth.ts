import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { signToken } from "../lib/jwt.js";
import { requireAuth } from "../middlewares/auth.js";

const router = Router();

router.post("/auth/login", async (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };

  if (!username || !password) {
    res.status(400).json({ error: "Username and password are required." });
    return;
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.username, username.toLowerCase().trim()))
    .limit(1);

  if (!user) {
    res.status(401).json({ error: "Invalid username or password." });
    return;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid username or password." });
    return;
  }

  const token = signToken({ userId: user.id, username: user.username, role: user.role });

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      createdAt: user.createdAt,
    },
  });
});

router.get("/auth/me", requireAuth, async (req, res) => {
  const dbUser = req.dbUser!;

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, dbUser.userId))
    .limit(1);

  if (!user) {
    res.status(401).json({ error: "User not found." });
    return;
  }

  res.json({
    id: user.id,
    username: user.username,
    role: user.role,
    createdAt: user.createdAt,
  });
});

router.patch("/auth/me", requireAuth, async (req, res) => {
  const dbUser = req.dbUser!;
  const { username, password, currentPassword } = req.body as {
    username?: string;
    password?: string;
    currentPassword?: string;
  };

  if (!username && !password) {
    res.status(400).json({ error: "Provide at least one field to update (username or password)." });
    return;
  }

  const [existing] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, dbUser.userId))
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "User not found." });
    return;
  }

  if (!currentPassword) {
    res.status(400).json({ error: "Current password is required to make changes." });
    return;
  }

  const validCurrent = await bcrypt.compare(currentPassword, existing.passwordHash);
  if (!validCurrent) {
    res.status(401).json({ error: "Current password is incorrect." });
    return;
  }

  const updates: Partial<typeof usersTable.$inferInsert> = {};

  if (username) {
    const trimmed = username.toLowerCase().trim();
    if (trimmed.length < 3) {
      res.status(400).json({ error: "Username must be at least 3 characters." });
      return;
    }
    const [conflict] = await db
      .select({ id: usersTable.id })
      .from(usersTable)
      .where(eq(usersTable.username, trimmed))
      .limit(1);
    if (conflict && conflict.id !== dbUser.userId) {
      res.status(409).json({ error: "Username is already taken." });
      return;
    }
    updates.username = trimmed;
  }

  if (password) {
    if (password.length < 8) {
      res.status(400).json({ error: "New password must be at least 8 characters." });
      return;
    }
    updates.passwordHash = await bcrypt.hash(password, 12);
  }

  const [updated] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, dbUser.userId))
    .returning();

  const token = signToken({ userId: updated.id, username: updated.username, role: updated.role });

  res.json({
    token,
    user: {
      id: updated.id,
      username: updated.username,
      role: updated.role,
      createdAt: updated.createdAt,
    },
  });
});

export default router;
