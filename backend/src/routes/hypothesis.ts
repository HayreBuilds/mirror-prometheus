import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { generateHypotheses, synthesizeAcrossDomains } from "../services/nvidia";
import { db } from "../index";

const router = Router();

// POST /api/hypotheses/generate
router.post("/generate", async (req: Request, res: Response) => {
  try {
    const { domain, question, knowledgeGaps } = req.body;
    if (!domain || !question) return res.status(400).json({ error: "domain and question required" });

    const papers = db.prepare("SELECT parsed_content FROM papers WHERE domain = ? LIMIT 10").all(domain) as any[];
    const gaps = knowledgeGaps ?? papers.map(p => p.parsed_content?.slice(0, 500)).join(" | ") ?? "Unknown gaps";

    const [synthesis, hypotheses] = await Promise.all([
      synthesizeAcrossDomains(gaps, question, [domain]),
      generateHypotheses(domain, gaps),
    ]);

    const id = uuidv4();
    db.prepare("INSERT INTO hypotheses (id, domain, question, synthesis, hypotheses) VALUES (?, ?, ?, ?, ?)").run(id, domain, question, synthesis, hypotheses);

    res.json({ id, domain, question, synthesis, hypotheses, model: "nemotron-3-ultra-550b-a55b + nemotron-super-49b" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/hypotheses
router.get("/", (_req: Request, res: Response) => {
  const hyps = db.prepare("SELECT id, domain, question, created_at FROM hypotheses ORDER BY created_at DESC LIMIT 50").all();
  res.json({ hypotheses: hyps });
});

// GET /api/hypotheses/:id
router.get("/:id", (req: Request, res: Response) => {
  const h = db.prepare("SELECT * FROM hypotheses WHERE id = ?").get(req.params.id);
  if (!h) return res.status(404).json({ error: "Not found" });
  res.json(h);
});

export default router;
