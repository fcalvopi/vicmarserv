import bcrypt from "bcryptjs";
import { pool } from "./db.js";

export async function requireAuth(req, res, next) {
  if (!req.session?.userId) return res.status(401).json({ error: "Debes iniciar sesión." });
  try {
    const result = await pool.query(
      "SELECT id, email, full_name, role, active FROM users WHERE id = $1",
      [req.session.userId]
    );
    const user = result.rows[0];
    if (!user || !user.active) {
      req.session.destroy(() => {});
      return res.status(401).json({ error: "Sesión no válida." });
    }
    req.user = user;
    next();
  } catch (error) { next(error); }
}

export async function verifyCredentials(email, password) {
  const result = await pool.query(
    "SELECT id, email, full_name, role, password_hash, active FROM users WHERE lower(email) = lower($1)",
    [email]
  );
  const user = result.rows[0];
  if (!user || !user.active || !(await bcrypt.compare(password, user.password_hash))) return null;
  return { id: user.id, email: user.email, full_name: user.full_name, role: user.role };
}
