import "dotenv/config";
import bcrypt from "bcryptjs";
import { pool } from "../db.js";

const [email, password, ...nameParts] = process.argv.slice(2);
const fullName = nameParts.join(" ").trim();
if (!email || !password || password.length < 12 || !fullName) {
  console.error('Uso: npm run admin:create -- correo@empresa.com "Contraseña-larga-12+" "Nombre completo"');
  process.exit(1);
}
try {
  const hash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO users (email, full_name, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name, password_hash = EXCLUDED.password_hash, active = true`,
    [email.toLowerCase(), fullName, hash]
  );
  console.log("Usuario administrador creado/actualizado.");
} finally { await pool.end(); }
