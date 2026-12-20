import pg from "pg";

const { Pool } = pg;
if (!process.env.DATABASE_URL) throw new Error("Falta DATABASE_URL");

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

pool.on("error", (err) => console.error("Error inesperado en PostgreSQL:", err.message));
