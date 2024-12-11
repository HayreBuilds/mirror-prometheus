import { Router, Request, Response } from "express";
import multer from "multer";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { parseScientificDocument, embedKnowledge, redactSensitiveData } from "../services/nvidia";
import { db } from "../index";

const router = Router();
const upload = multer({ dest: "./uploads", limits: { fileSize: 100 * 1024 * 1024 } });

// POST /api/ingest/paper
router.post("/paper", upload.single("file"), async (req: Request, res: Response) => {
  try {
    const title = req.body.title ?? req.file?.originalname ?? "Untitled";
    const domain = req.body.domain ?? "general";

    let content = req.body.content ?? "";

    if (req.file) {
      const buffer = fs.readFileSync(req.file.path);
      const base64 = buffer.toString("base64");
      content = await parseScientificDocument(base64, req.file.mimetype);
      fs.unlinkSync(req.file.path);
    }

    if (!content) return res.status(400).json({ error: "Content or file required" });

    // Redact sensitive data
    const cleanContent = await redactSensitiveData(content);

    // Embed
    const embeddings = await embedKnowledge([cleanContent]);

    const paperId = uuidv4();
    db.prepare("INSERT INTO papers (id, title, domain, content, parsed_content, embedding) VALUES (?, ?, ?, ?, ?, ?)")
      .run(paperId, title, domain, content.slice(0, 100000), cleanContent.slice(0, 100000), JSON.stringify(embeddings[0] ?? []));

    res.json({ paperId, title, domain, contentLength: content.length, embeddingDimensions: embeddings[0]?.length ?? 0 });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ingest/batch
router.post("/batch", async (req: Request, res: Response) => {
  const { papers } = req.body;
  if (!papers || !Array.isArray(papers)) return res.status(400).json({ error: "papers array required" });

  const results = [];
  for (const paper of papers.slice(0, 20)) {
    try {
      const embeddings = await embedKnowledge([paper.content]);
      const id = uuidv4();
      db.prepare("INSERT INTO papers (id, title, domain, content, parsed_content, embedding) VALUES (?, ?, ?, ?, ?, ?)")
        .run(id, paper.title ?? "Untitled", paper.domain ?? "general", paper.content, paper.content, JSON.stringify(embeddings[0] ?? []));
      results.push({ id, title: paper.title, status: "ingested" });
    } catch (e: any) {
      results.push({ title: paper.title, status: "failed", error: e.message });
    }
  }

  res.json({ results, total: results.length });
});

// GET /api/ingest/papers
router.get("/papers", (_req: Request, res: Response) => {
  const papers = db.prepare("SELECT id, title, domain, created_at FROM papers ORDER BY created_at DESC").all();
  res.json({ papers, total: papers.length });
});

export default router;
