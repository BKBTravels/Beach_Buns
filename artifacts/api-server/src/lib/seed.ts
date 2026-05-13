import bcrypt from "bcryptjs";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { count } from "drizzle-orm";

export async function seedAdminIfNeeded(): Promise<void> {
  const [row] = await db.select({ count: count() }).from(usersTable);
  if (row.count > 0) return;

  const passwordHash = await bcrypt.hash("admin1234", 12);
  await db.insert(usersTable).values({
    username: "admin",
    passwordHash,
    role: "Admin",
  });

  console.log(
    "[seed] Created default admin user: username=admin password=admin1234 — CHANGE THIS PASSWORD IMMEDIATELY",
  );
}
