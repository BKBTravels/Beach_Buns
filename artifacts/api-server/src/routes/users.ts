import { Router } from "express";
import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth.js";

const router = Router();

router.get("/users", requireAuth, requireRole("Admin"), async (_req, res) => {
  const users = await db
    .select({
      id: usersTable.id,
      username: usersTable.username,
      role: usersTable.role,
      createdAt: usersTable.createdAt,
    })
    .from(usersTable)
    .orderBy(usersTable.createdAt);

  res.json(users);
});

router.post("/users", requireAuth, requireRole("Admin"), async (req, res) => {
  const { username, password, role } = req.body as {
    username?: string;
    password?: string;
    role?: string;
  };

  if (!username || !password || !role) {
    res.status(400).json({ error: "Username, password, and role are required." });
    return;
  }

  if (!["Admin", "Manager", "Employee"].includes(role)) {
    res.status(400).json({ error: "Role must be Admin, Manager, or Employee." });
    return;
  }

  if (password.length < 8) {
    res.status(400).json({ error: "Password must be at least 8 characters." });
    return;
  }

  const normalizedUsername = username.toLowerCase().trim();

  const [existing] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.username, normalizedUsername))
    .limit(1);

  if (existing) {
    res.status(409).json({ error: "A user with that username already exists." });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const [created] = await db
    .insert(usersTable)
    .values({ username: normalizedUsername, passwordHash, role })
    .returning({
      id: usersTable.id,
      username: usersTable.username,
      role: usersTable.role,
      createdAt: usersTable.createdAt,
    });

  res.status(201).json(created);
});

router.patch("/users/:id", requireAuth, requireRole("Admin"), async (req, res) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    res.status(400).json({ error: "Invalid user ID." });
    return;
  }

  const { role, password } = req.body as { role?: string; password?: string };

  if (role === undefined && password === undefined) {
    res.status(400).json({ error: "At least one of role or password must be provided." });
    return;
  }

  if (role !== undefined && !["Admin", "Manager", "Employee"].includes(role)) {
    res.status(400).json({ error: "Role must be Admin, Manager, or Employee." });
    return;
  }

  if (password !== undefined && password.length < 8) {
    res.status(400).json({ error: "Password must be at least 8 characters." });
    return;
  }

  const [existing] = await db
    .select({ id: usersTable.id })
    .from(usersTable)
    .where(eq(usersTable.id, id))
    .limit(1);

  if (!existing) {
    res.status(404).json({ error: "User not found." });
    return;
  }

  const updates: Partial<{ role: string; passwordHash: string }> = {};
  if (role) updates.role = role;
  if (password) updates.passwordHash = await bcrypt.hash(password, 12);

  const [updated] = await db
    .update(usersTable)
    .set(updates)
    .where(eq(usersTable.id, id))
    .returning({
      id: usersTable.id,
      username: usersTable.username,
      role: usersTable.role,
      createdAt: usersTable.createdAt,
    });

  res.json(updated);
});

router.delete("/users/:id", requireAuth, requireRole("Admin"), async (req, res) => {
  const id = Number(req.params.id);

  if (Number.isNaN(id)) {
    res.status(400).json({ error: "Invalid user ID." });
    return;
  }

  if (req.dbUser!.userId === id) {
    res.status(400).json({ error: "You cannot delete your own account." });
    return;
  }

  const [deleted] = await db
    .delete(usersTable)
    .where(eq(usersTable.id, id))
    .returning({ id: usersTable.id });

  if (!deleted) {
    res.status(404).json({ error: "User not found." });
    return;
  }

  res.status(204).end();
});

export default router;
