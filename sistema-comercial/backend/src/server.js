import "dotenv/config";
import express from "express";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { pool } from "./db.js";
import { requireAuth, verifyCredentials } from "./auth.js";

const app = express();
const isProduction = process.env.NODE_ENV === "production";
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  throw new Error("SESSION_SECRET debe tener al menos 32 caracteres.");
}
if (isProduction) app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({
  origin: process.env.APP_ORIGIN ? process.env.APP_ORIGIN.split(",").map(v => v.trim()) : false,
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
const PgStore = connectPgSimple(session);
app.use(session({
  store: new PgStore({ pool, tableName: "user_sessions", createTableIfMissing: true }),
  name: "vicmar.sid",
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, secure: process.env.COOKIE_SECURE === "true", sameSite: "lax", maxAge: 8 * 60 * 60 * 1000 }
}));

app.get("/api/health", async (_req, res, next) => {
  try { await pool.query("SELECT 1"); res.json({ status: "ok", database: "connected" }); }
  catch (e) { next(e); }
});

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 8, standardHeaders: true, legacyHeaders: false });
const loginSchema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(200) });

app.post("/api/auth/login", loginLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Correo o contraseña no válidos." });
    const user = await verifyCredentials(parsed.data.email, parsed.data.password);
    if (!user) return res.status(401).json({ error: "Credenciales incorrectas." });
    req.session.regenerate(err => {
      if (err) return next(err);
      req.session.userId = user.id;
      req.session.save(saveErr => saveErr ? next(saveErr) : res.json({ user }));
    });
  } catch (e) { next(e); }
});

app.get("/api/auth/me", requireAuth, (req, res) => res.json({ user: req.user }));
app.post("/api/auth/logout", (req, res, next) => {
  req.session.destroy(err => {
    if (err) return next(err);
    res.clearCookie("vicmar.sid", { httpOnly: true, sameSite: "lax", secure: process.env.COOKIE_SECURE === "true" });
    res.status(204).end();
  });
});

app.use("/api", requireAuth);
const resources = {
  clients: ["clients", ["name","company","contact","city","identification","email","phone","address","type","notes","active"]],
  leads: ["leads", ["name","company","email","phone","source","status","estimated_value","next_contact_at","notes"]],
  services: ["services", ["name","description","unit","base_cost","default_margin","active"]],
  quotes: ["quotes", ["client_id","quote_number","issue_date","valid_until","status","subtotal","margin_amount","tax_rate","tax_amount","total","notes"]],
  work_orders: ["work_orders", ["client_id","quote_id","order_number","title","description","status","scheduled_at","completed_at","assigned_to","notes"]],
  payments: ["payments", ["client_id","quote_id","work_order_id","amount","payment_date","method","reference","notes"]],
  contracts: ["contracts", ["client_id","name","scope","start_date","end_date","billing_frequency","amount","status","notes"]]
};
for (const [route, [table, fields]] of Object.entries(resources)) {
  app.get(`/api/${route}`, async (req, res, next) => {
    try {
      const result = await pool.query(`SELECT * FROM ${table} ORDER BY created_at DESC LIMIT 500`);
      res.json({ items: result.rows });
    } catch (e) { next(e); }
  });
  app.post(`/api/${route}`, async (req, res, next) => {
    try {
      const data = Object.fromEntries(fields.filter(f => Object.hasOwn(req.body ?? {}, f)).map(f => [f, req.body[f]]));
      if (!Object.keys(data).length) return res.status(400).json({ error: "No hay campos para guardar." });
      const columns = Object.keys(data);
      const values = columns.map(c => data[c]);
      const placeholders = values.map((_, i) => `$${i+1}`);
      const result = await pool.query(
        `INSERT INTO ${table} (${columns.join(",")}) VALUES (${placeholders.join(",")}) RETURNING *`, values
      );
      res.status(201).json({ item: result.rows[0] });
    } catch (e) { next(e); }
  });
  app.patch(`/api/${route}/:id`, async (req, res, next) => {
    try {
      const data = Object.fromEntries(fields.filter(f => Object.hasOwn(req.body ?? {}, f)).map(f => [f, req.body[f]]));
      const columns = Object.keys(data);
      if (!columns.length) return res.status(400).json({ error: "No hay cambios." });
      const values = columns.map(c => data[c]);
      const sets = columns.map((c, i) => `${c} = $${i+1}`);
      values.push(req.params.id);
      const result = await pool.query(
        `UPDATE ${table} SET ${sets.join(",")}, updated_at = now() WHERE id = $${values.length} RETURNING *`, values
      );
      if (!result.rowCount) return res.status(404).json({ error: "Registro no encontrado." });
      res.json({ item: result.rows[0] });
    } catch (e) { next(e); }
  });
}

for (const [route, [table]] of Object.entries(resources)) {
  app.delete(`/api/${route}/:id`, async (req, res, next) => {
    try {
      const result = await pool.query(`DELETE FROM ${table} WHERE id = $1 RETURNING id`, [req.params.id]);
      if (!result.rowCount) return res.status(404).json({ error: "Registro no encontrado." });
      res.status(204).end();
    } catch (e) { next(e); }
  });
}
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Ocurrió un error interno. Revisa los registros del servidor." });
});
const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Vicmar Comercial API activa en puerto ${port}`));
