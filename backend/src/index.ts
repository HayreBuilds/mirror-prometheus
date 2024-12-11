import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import fs from "fs";
import Database from "better-sqlite3";

dotenv.config();

import ingestRoutes from "./routes/ingest";
import queryRoutes from "./routes/query";
import hypothesisRoutes from "./routes/hypothesis";
import simulateRoutes from "./routes/simulate";

const app = express();
const PORT = parseInt(process.env.PORT ?? "3001");
const KNOWLEDGE_DIR = process.env.KNOWLEDGE_STORE_DIR ?? "./knowledge_store";

fs.mkdirSync(KNOWLEDGE_DIR, { recursive: true });

const db = new Database(process.env.DB_PATH ?? "./db.sqlite");
db.exec(`
  CREATE TABLE IF NOT EXISTS papers (
    id TEXT PRIMARY KEY,
    title TEXT,
    domain TEXT,
    content TEXT,
    parsed_content TEXT,
    embedding TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS hypotheses (
    id TEXT PRIMARY KEY,
    domain TEXT,
    question TEXT,
    synthesis TEXT,
    hypotheses TEXT,
    confidence_scores TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS simulations (
    id TEXT PRIMARY KEY,
    type TEXT,
    input TEXT,
    result TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);
export { db };

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CORS_ORIGIN ?? "*", credentials: true }));
app.use(express.json({ limit: "200mb" }));
app.use(morgan("combined"));
app.use("/api/", rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

app.use("/api/ingest", ingestRoutes);
app.use("/api/query", queryRoutes);
app.use("/api/hypotheses", hypothesisRoutes);
app.use("/api/simulate", simulateRoutes);

app.get("/api/health", (_req, res) => {
  const papers = (db.prepare("SELECT COUNT(*) as c FROM papers").get() as any).c;
  const hypotheses = (db.prepare("SELECT COUNT(*) as c FROM hypotheses").get() as any).c;
  res.json({ status: "ok", service: "PROMETHEUS API", version: "1.0.0", papersIngested: papers, hypothesesGenerated: hypotheses });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`\n🔥 PROMETHEUS API running on port ${PORT}`);
  console.log(`   NVIDIA Key: ${process.env.NVIDIA_API_KEY ? "✓ Configured" : "✗ Missing"}\n`);
});

export default app;
